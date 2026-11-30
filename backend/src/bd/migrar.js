/**
 * Script de migración: crea todas las tablas de la base de datos si no existen.
 * Ejecutar con: npm run db:migrar
 *
 * Modelo relacional:
 *   usuarios ← (sin FK, tabla base de autenticación)
 *   candidatos ← tabla independiente
 *   solicitudes → candidatos (candidato_id FK)
 *   evaluaciones → solicitudes (solicitud_id FK, relación 1:1)
 *   ofertas ← tabla independiente (portal "Trabaja con nosotros")
 *   postulaciones → ofertas, candidatos y solicitudes (al pasar a evaluación)
 */
const db = require('./conexion');
const { normalizarCiudad } = require('../conocimiento/ciudades');

/** Los 4 roles del caso académico (sección 4.3). */
const ROLES = ['admin', 'analista', 'evaluador', 'jefatura'];

function tablaUsuarios(nombre) {
  return `CREATE TABLE IF NOT EXISTS ${nombre} (
      id               INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre           TEXT    NOT NULL,
      correo           TEXT    NOT NULL UNIQUE,
      alias            TEXT    UNIQUE,
      contrasena_hash  TEXT    NOT NULL,
      rol              TEXT    NOT NULL CHECK(rol IN (${ROLES.map((rol) => `'${rol}'`).join(', ')})),
      cargo            TEXT,
      unidad           TEXT,
      creado_en        TEXT    NOT NULL DEFAULT (datetime('now'))
    );`;
}

/**
 * SQLite no permite cambiar un CHECK: si la tabla usuarios viene de una versión
 * con menos roles, se recrea conservando sus filas.
 */
function actualizarRolesUsuarios() {
  const { sql } = db.prepare("SELECT sql FROM sqlite_master WHERE type = 'table' AND name = 'usuarios'").get();
  if (ROLES.every((rol) => sql.includes(`'${rol}'`))) return;

  db.exec('BEGIN TRANSACTION;');
  try {
    db.exec(tablaUsuarios('usuarios_nueva'));
    db.exec('INSERT INTO usuarios_nueva SELECT * FROM usuarios;');
    db.exec('DROP TABLE usuarios;');
    db.exec('ALTER TABLE usuarios_nueva RENAME TO usuarios;');
    db.exec('COMMIT;');
    console.log('   🔄 Tabla usuarios actualizada con los roles admin y jefatura.');
  } catch (error) {
    db.exec('ROLLBACK;');
    throw error;
  }
}

/** Agrega una columna si la tabla aún no la tiene (SQLite no tiene ADD COLUMN IF NOT EXISTS). */
function agregarColumna(tabla, columna, definicion) {
  const columnas = db.prepare(`PRAGMA table_info(${tabla})`).all().map((c) => c.name);
  if (!columnas.includes(columna)) {
    db.exec(`ALTER TABLE ${tabla} ADD COLUMN ${columna} ${definicion};`);
  }
}

function migrar() {
  db.exec(`
    -- -------------------------------------------------------
    -- Tabla: usuarios (autenticación y control de acceso)
    -- -------------------------------------------------------
    ${tablaUsuarios('usuarios')}

    -- -------------------------------------------------------
    -- Tabla: candidatos
    -- -------------------------------------------------------
    CREATE TABLE IF NOT EXISTS candidatos (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre        TEXT    NOT NULL,
      correo        TEXT    NOT NULL,
      telefono      TEXT    NOT NULL,
      cargo         TEXT    NOT NULL,
      familia_cargo TEXT    NOT NULL,
      origen        TEXT    NOT NULL DEFAULT 'Externo',
      creado_en     TEXT    NOT NULL DEFAULT (datetime('now')),
      actualizado_en TEXT   NOT NULL DEFAULT (datetime('now'))
    );

    -- -------------------------------------------------------
    -- Tabla: solicitudes (solicitudes de evaluación psicolaboral)
    -- -------------------------------------------------------
    CREATE TABLE IF NOT EXISTS solicitudes (
      id                      INTEGER PRIMARY KEY AUTOINCREMENT,
      candidato_id            INTEGER NOT NULL REFERENCES candidatos(id) ON DELETE RESTRICT,
      cargo                   TEXT    NOT NULL,
      familia_cargo           TEXT    NOT NULL,
      fecha_solicitud         TEXT    NOT NULL,
      estado                  TEXT    NOT NULL DEFAULT 'Pendiente'
                                CHECK(estado IN ('Pendiente', 'En proceso', 'Finalizada')),
      profesional_responsable TEXT    NOT NULL DEFAULT '',
      observaciones           TEXT    NOT NULL DEFAULT '',
      tipo_evaluacion         TEXT    NOT NULL DEFAULT '',
      ubicacion               TEXT    NOT NULL DEFAULT '',
      unidad                  TEXT    NOT NULL DEFAULT '',
      ceco                    TEXT    NOT NULL DEFAULT '',
      requiere_referencias    INTEGER NOT NULL DEFAULT 0,
      referido                INTEGER,
      cv                      TEXT    NOT NULL DEFAULT '',
      descriptor_cargo        TEXT    NOT NULL DEFAULT '',
      creado_en               TEXT    NOT NULL DEFAULT (datetime('now')),
      actualizado_en          TEXT    NOT NULL DEFAULT (datetime('now'))
    );

    -- -------------------------------------------------------
    -- Tabla: evaluaciones (relación 1:1 con solicitudes)
    -- -------------------------------------------------------
    CREATE TABLE IF NOT EXISTS evaluaciones (
      id                INTEGER PRIMARY KEY AUTOINCREMENT,
      solicitud_id      INTEGER NOT NULL UNIQUE REFERENCES solicitudes(id) ON DELETE CASCADE,
      fecha_evaluacion  TEXT    NOT NULL,
      resultado         TEXT    NOT NULL
                          CHECK(resultado IN ('Recomendado', 'Recomendado con observaciones', 'No recomendado')),
      observaciones     TEXT    NOT NULL DEFAULT '',
      estado            TEXT    NOT NULL DEFAULT 'Realizada'
                          CHECK(estado IN ('Pendiente', 'Realizada')),
      fecha_informe     TEXT,
      dias_respuesta    INTEGER,
      creado_en         TEXT    NOT NULL DEFAULT (datetime('now')),
      actualizado_en    TEXT    NOT NULL DEFAULT (datetime('now'))
    );
  `);

  db.exec(`
    -- -------------------------------------------------------
    -- Tabla: ofertas (portal "Trabaja con nosotros")
    -- -------------------------------------------------------
    CREATE TABLE IF NOT EXISTS ofertas (
      id                INTEGER PRIMARY KEY AUTOINCREMENT,
      titulo            TEXT    NOT NULL,
      area              TEXT    NOT NULL,
      cargo             TEXT    NOT NULL,
      familia_cargo     TEXT    NOT NULL,
      ubicacion         TEXT    NOT NULL DEFAULT '',
      region            TEXT    NOT NULL DEFAULT '',
      fecha_publicacion TEXT    NOT NULL,
      descripcion       TEXT    NOT NULL DEFAULT '',
      requisitos        TEXT    NOT NULL DEFAULT '[]',
      jornada           TEXT    NOT NULL DEFAULT 'Jornada completa',
      estado            TEXT    NOT NULL DEFAULT 'Abierta' CHECK(estado IN ('Abierta', 'Cerrada'))
    );

    -- -------------------------------------------------------
    -- Tabla: postulaciones (un candidato postula a una oferta)
    -- -------------------------------------------------------
    CREATE TABLE IF NOT EXISTS postulaciones (
      id                INTEGER PRIMARY KEY AUTOINCREMENT,
      oferta_id         INTEGER NOT NULL REFERENCES ofertas(id) ON DELETE RESTRICT,
      candidato_id      INTEGER NOT NULL REFERENCES candidatos(id) ON DELETE CASCADE,
      fecha_postulacion TEXT    NOT NULL,
      estado            TEXT    NOT NULL DEFAULT 'Recibida'
                          CHECK(estado IN ('Recibida', 'En evaluación', 'Descartada')),
      ciudad            TEXT    NOT NULL DEFAULT '',
      cv_nombre         TEXT    NOT NULL DEFAULT '',
      solicitud_id      INTEGER REFERENCES solicitudes(id) ON DELETE SET NULL,
      creado_en         TEXT    NOT NULL DEFAULT (datetime('now'))
    );
  `);

  // Columnas agregadas después de la primera versión del esquema.
  agregarColumna('solicitudes', 'reclutador', "TEXT NOT NULL DEFAULT ''");
  agregarColumna('solicitudes', 'etapa', "TEXT NOT NULL DEFAULT ''");
  agregarColumna('solicitudes', 'fecha_entrevista', "TEXT NOT NULL DEFAULT ''");
  agregarColumna('solicitudes', 'hora_entrevista', "TEXT NOT NULL DEFAULT ''");
  agregarColumna('solicitudes', 'modalidad_entrevista', "TEXT NOT NULL DEFAULT ''");
  // Reunión online de la entrevista: enlace (Meet o Teams), id del evento en el calendario y su proveedor.
  agregarColumna('solicitudes', 'enlace_reunion', "TEXT NOT NULL DEFAULT ''");
  agregarColumna('solicitudes', 'evento_reunion_id', "TEXT NOT NULL DEFAULT ''");
  agregarColumna('solicitudes', 'proveedor_reunion', "TEXT NOT NULL DEFAULT ''");
  // Cuándo cambió por última vez de etapa en el Planner (la entrevista realizada más reciente va primero).
  agregarColumna('solicitudes', 'etapa_cambiada_en', "TEXT NOT NULL DEFAULT ''");
  // Evaluación por competencias (lista JSON: competencia, nivel, fortalezas, oportunidades).
  agregarColumna('evaluaciones', 'competencias', "TEXT NOT NULL DEFAULT '[]'");
  // Cierre sin evaluación (el candidato no se presentó, desistió, etc.).
  agregarColumna('solicitudes', 'motivo_cierre', "TEXT NOT NULL DEFAULT ''");
  agregarColumna('solicitudes', 'comentario_cierre', "TEXT NOT NULL DEFAULT ''");
  agregarColumna('solicitudes', 'fecha_cierre', "TEXT NOT NULL DEFAULT ''");
  agregarColumna('solicitudes', 'cerrada_por', "TEXT NOT NULL DEFAULT ''");
  // Las ofertas existentes ya están publicadas; una nueva puede partir como borrador (0).
  agregarColumna('ofertas', 'publicada', 'INTEGER NOT NULL DEFAULT 1');
  agregarColumna('ofertas', 'descriptor_nombre', "TEXT NOT NULL DEFAULT ''");
  // Datos del aviso que pide el portal: modalidad, cupos, funciones, beneficios y rango de sueldo.
  agregarColumna('ofertas', 'modalidad', "TEXT NOT NULL DEFAULT 'Presencial'");
  agregarColumna('ofertas', 'cupos', 'INTEGER NOT NULL DEFAULT 1');
  agregarColumna('ofertas', 'funciones', "TEXT NOT NULL DEFAULT '[]'");
  agregarColumna('ofertas', 'beneficios', "TEXT NOT NULL DEFAULT '[]'");
  agregarColumna('ofertas', 'sueldo_min', 'INTEGER');
  agregarColumna('ofertas', 'sueldo_max', 'INTEGER');
  // Cuándo se envió al postulante el correo de confirmación (evita enviarlo dos veces).
  agregarColumna('postulaciones', 'confirmacion_enviada_en', "TEXT NOT NULL DEFAULT ''");
  // Descriptor por cargo: se sube una vez y lo reutilizan sus ofertas y solicitudes.
  db.exec(`
    CREATE TABLE IF NOT EXISTS cargos (
      id                INTEGER PRIMARY KEY AUTOINCREMENT,
      clave             TEXT    NOT NULL UNIQUE,
      nombre            TEXT    NOT NULL,
      familia_cargo     TEXT    NOT NULL DEFAULT '',
      descriptor_nombre TEXT    NOT NULL DEFAULT ''
    );
  `);

  actualizarRolesUsuarios();

  // Foto de perfil en una tabla aparte: así la tabla usuarios no cambia (se recrea al
  // actualizar sus roles). Sin FK por lo mismo; se borra junto con el usuario.
  db.exec(`
    CREATE TABLE IF NOT EXISTS fotos_usuario (
      usuario_id     INTEGER PRIMARY KEY,
      foto           TEXT    NOT NULL,
      actualizado_en TEXT    NOT NULL DEFAULT (datetime('now'))
    );
  `);

  // Avisos por usuario; como las fotos, sin FK porque la tabla usuarios puede recrearse.
  db.exec(`
    CREATE TABLE IF NOT EXISTS notificaciones (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      usuario_id INTEGER NOT NULL,
      tipo       TEXT    NOT NULL,
      mensaje    TEXT    NOT NULL,
      enlace     TEXT    NOT NULL DEFAULT '',
      leida      INTEGER NOT NULL DEFAULT 0,
      creado_en  TEXT    NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_notificaciones_usuario ON notificaciones (usuario_id, leida);
  `);

  // Último análisis del CV hecho con IA para cada postulación (sugerencia para el analista).
  db.exec(`
    CREATE TABLE IF NOT EXISTS analisis_cv (
      postulacion_id INTEGER PRIMARY KEY REFERENCES postulaciones(id) ON DELETE CASCADE,
      resultado      TEXT    NOT NULL,
      modelo         TEXT    NOT NULL DEFAULT '',
      descriptor     TEXT    NOT NULL DEFAULT '',
      creado_por     TEXT    NOT NULL DEFAULT '',
      creado_en      TEXT    NOT NULL DEFAULT (datetime('now'))
    );
  `);
  // Cola del análisis automático del CV al recibir una postulación (ver src/ia/colaAnalisis.js).
  // Persistente: si el servidor se reinicia, retoma lo pendiente.
  db.exec(`
    CREATE TABLE IF NOT EXISTS cola_analisis_cv (
      postulacion_id  INTEGER PRIMARY KEY REFERENCES postulaciones(id) ON DELETE CASCADE,
      estado          TEXT    NOT NULL DEFAULT 'pendiente'
                      CHECK (estado IN ('pendiente', 'procesando', 'listo', 'error', 'omitido')),
      turno           INTEGER NOT NULL DEFAULT 0,
      intentos        INTEGER NOT NULL DEFAULT 0,
      ultimo_error    TEXT    NOT NULL DEFAULT '',
      proximo_intento TEXT    NOT NULL DEFAULT (datetime('now')),
      creado_en       TEXT    NOT NULL DEFAULT (datetime('now')),
      iniciado_en     TEXT,
      terminado_en    TEXT
    );
    CREATE INDEX IF NOT EXISTS idx_cola_analisis_estado ON cola_analisis_cv (estado, proximo_intento, turno);
  `);
  // Consumo de IA (tokens de Claude y audio de Azure Speech) para el panel del administrador.
  // No se borra al restablecer los datos de demostración: es el registro de costos.
  db.exec(`
    CREATE TABLE IF NOT EXISTS uso_ia (
      id                     INTEGER PRIMARY KEY AUTOINCREMENT,
      proveedor              TEXT    NOT NULL,
      tarea                  TEXT    NOT NULL,
      modelo                 TEXT    NOT NULL DEFAULT '',
      usuario                TEXT    NOT NULL DEFAULT '',
      rol                    TEXT    NOT NULL DEFAULT '',
      tokens_entrada         INTEGER NOT NULL DEFAULT 0,
      tokens_salida          INTEGER NOT NULL DEFAULT 0,
      tokens_cache_escritura INTEGER NOT NULL DEFAULT 0,
      tokens_cache_lectura   INTEGER NOT NULL DEFAULT 0,
      segundos_audio         REAL    NOT NULL DEFAULT 0,
      costo_usd              REAL    NOT NULL DEFAULT 0,
      resultado              TEXT    NOT NULL DEFAULT 'ok',
      creado_en              TEXT    NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_uso_ia_fecha ON uso_ia (creado_en);
  `);
  // Ajustes del administrador a las ayudas de IA (indicaciones, modelo y esfuerzo) y su historial.
  // Lo que no está aquí usa los valores originales de backend/src/ia/catalogo.js.
  db.exec(`
    CREATE TABLE IF NOT EXISTS config_ia (
      tarea           TEXT PRIMARY KEY,
      indicaciones    TEXT NOT NULL,
      modelo          TEXT NOT NULL DEFAULT '',
      esfuerzo        TEXT NOT NULL,
      actualizado_por TEXT NOT NULL DEFAULT '',
      actualizado_en  TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS config_ia_historial (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      tarea        TEXT NOT NULL,
      accion       TEXT NOT NULL,
      indicaciones TEXT NOT NULL,
      modelo       TEXT NOT NULL DEFAULT '',
      esfuerzo     TEXT NOT NULL,
      usuario      TEXT NOT NULL DEFAULT '',
      creado_en    TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
  // Panel de entrevista de la psicóloga: lo que lleva de la entrevista en curso, guardado
  // automáticamente (notas, transcripción en vivo y preguntas ya hechas). Confidencial.
  db.exec(`
    CREATE TABLE IF NOT EXISTS entrevistas (
      solicitud_id    INTEGER PRIMARY KEY REFERENCES solicitudes(id) ON DELETE CASCADE,
      notas           TEXT NOT NULL DEFAULT '',
      transcripcion   TEXT NOT NULL DEFAULT '[]',
      preguntas       TEXT NOT NULL DEFAULT '[]',
      hablantes       TEXT NOT NULL DEFAULT '{}',
      segundos_audio  REAL NOT NULL DEFAULT 0,
      actualizado_por TEXT NOT NULL DEFAULT '',
      actualizado_en  TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
  // Segundos de audio en vivo ya informados al consumo, para no contarlos dos veces si la
  // entrevista se cierra más de una vez (p. ej. al generar las notas después de marcarla realizada).
  agregarColumna('entrevistas', 'segundos_reportados', 'REAL NOT NULL DEFAULT 0');
  // RUT del candidato: Marea lo usa para confirmar de quién se habla antes de agendar.
  agregarColumna('candidatos', 'rut', "TEXT NOT NULL DEFAULT ''");
  migrarConocimiento();
  console.log('✅ Migración completada: tablas creadas exitosamente.');
}

/**
 * Base de conocimiento de Marea (ver docs/PLAN_MAREA_GEMINI.md): perfil de cada candidato extraído
 * de su CV, sus habilidades, un índice de texto y el historial de la plataforma.
 * Sin datos sensibles ni clínicos: esas columnas no existen.
 */
function migrarConocimiento() {
  db.exec(`
    -- Un perfil por candidato; se reemplaza si sube un CV nuevo.
    CREATE TABLE IF NOT EXISTS perfiles_candidato (
      candidato_id      INTEGER PRIMARY KEY REFERENCES candidatos(id) ON DELETE CASCADE,
      postulacion_id    INTEGER REFERENCES postulaciones(id) ON DELETE SET NULL,
      ciudad            TEXT NOT NULL DEFAULT '',
      region            TEXT NOT NULL DEFAULT '',
      resumen           TEXT NOT NULL DEFAULT '',
      formacion         TEXT NOT NULL DEFAULT '[]',
      experiencia       TEXT NOT NULL DEFAULT '[]',
      anios_experiencia REAL,
      idiomas           TEXT NOT NULL DEFAULT '[]',
      modelo            TEXT NOT NULL DEFAULT '',
      creado_en         TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- Una fila por habilidad: así "Power BI" se filtra con SQL exacto.
    CREATE TABLE IF NOT EXISTS habilidades_candidato (
      candidato_id INTEGER NOT NULL REFERENCES candidatos(id) ON DELETE CASCADE,
      habilidad    TEXT NOT NULL,
      categoria    TEXT NOT NULL,
      evidencia    TEXT NOT NULL DEFAULT '',
      PRIMARY KEY (candidato_id, habilidad)
    );
    CREATE INDEX IF NOT EXISTS idx_habilidades ON habilidades_candidato (habilidad);

    -- Búsqueda libre sobre el extracto profesional (no sobre el CV completo, que trae datos sensibles).
    -- El rowid es el id del candidato.
    CREATE VIRTUAL TABLE IF NOT EXISTS busqueda_cv USING fts5(texto, tokenize = 'unicode61 remove_diacritics 2');

    -- Cola de extracción de perfiles (src/ia/colaPerfiles.js). Persistente, una fila por candidato.
    CREATE TABLE IF NOT EXISTS cola_perfiles (
      candidato_id    INTEGER PRIMARY KEY REFERENCES candidatos(id) ON DELETE CASCADE,
      postulacion_id  INTEGER REFERENCES postulaciones(id) ON DELETE SET NULL,
      solicitud_id    INTEGER REFERENCES solicitudes(id) ON DELETE SET NULL,
      estado          TEXT    NOT NULL DEFAULT 'pendiente'
                      CHECK (estado IN ('pendiente', 'procesando', 'listo', 'error', 'omitido')),
      turno           INTEGER NOT NULL DEFAULT 0,
      intentos        INTEGER NOT NULL DEFAULT 0,
      ultimo_error    TEXT    NOT NULL DEFAULT '',
      proximo_intento TEXT    NOT NULL DEFAULT (datetime('now')),
      terminado_en    TEXT
    );

    -- Historial de la plataforma: qué pasó, quién y cuándo (nunca contenido clínico).
    CREATE TABLE IF NOT EXISTS eventos (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      tipo       TEXT    NOT NULL,
      entidad    TEXT    NOT NULL CHECK (entidad IN ('postulacion', 'solicitud', 'candidato', 'oferta')),
      entidad_id INTEGER NOT NULL,
      usuario    TEXT    NOT NULL DEFAULT '',
      detalle    TEXT    NOT NULL DEFAULT '',
      creado_en  TEXT    NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_eventos_fecha ON eventos (creado_en);
    CREATE INDEX IF NOT EXISTS idx_eventos_entidad ON eventos (entidad, entidad_id);

    -- Al borrar a una persona no quedan rastros en el índice ni en el historial.
    CREATE TRIGGER IF NOT EXISTS borrar_busqueda_cv AFTER DELETE ON perfiles_candidato
      BEGIN DELETE FROM busqueda_cv WHERE rowid = OLD.candidato_id; END;
    CREATE TRIGGER IF NOT EXISTS borrar_eventos_candidato AFTER DELETE ON candidatos
      BEGIN DELETE FROM eventos WHERE entidad = 'candidato' AND entidad_id = OLD.id; END;
    CREATE TRIGGER IF NOT EXISTS borrar_eventos_postulacion AFTER DELETE ON postulaciones
      BEGIN DELETE FROM eventos WHERE entidad = 'postulacion' AND entidad_id = OLD.id; END;
    CREATE TRIGGER IF NOT EXISTS borrar_eventos_solicitud AFTER DELETE ON solicitudes
      BEGIN DELETE FROM eventos WHERE entidad = 'solicitud' AND entidad_id = OLD.id; END;
  `);

  // Ciudad declarada en el portal, normalizada ("pto montt" → "Puerto Montt"); la original no se toca.
  agregarColumna('postulaciones', 'ciudad_normalizada', "TEXT NOT NULL DEFAULT ''");
  const actualizar = db.prepare('UPDATE postulaciones SET ciudad_normalizada = ? WHERE id = ?');
  db.prepare("SELECT id, ciudad FROM postulaciones WHERE ciudad <> '' AND ciudad_normalizada = ''")
    .all()
    .forEach((fila) => actualizar.run(normalizarCiudad(fila.ciudad).ciudad, fila.id));
}

if (require.main === module) {
  migrar();
}

module.exports = { migrar };

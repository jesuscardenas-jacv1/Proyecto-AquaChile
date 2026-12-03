const express = require('express');
const db = require('../bd/conexion');
const { autenticar, requerirRol } = require('../middlewares/auth');
const { formatearPostulacion } = require('../bd/formatos');
const { notificarRol } = require('../bd/notificaciones');
const { registrarEvento } = require('../bd/eventos');
const { normalizarCiudad } = require('../conocimiento/ciudades');
const { obtenerAlmacenamiento } = require('../almacenamiento');
const {
  ErrorAlmacenamiento,
  TAMANO_MAXIMO_CV_PORTAL,
  categoriaDeArchivo,
  claveCarpetaPostulacion,
  nombreArchivo,
  nombreCarpetaPostulacion,
  validarCvPortal,
} = require('../almacenamiento/comun');
const { limitarPorIp } = require('../middlewares/limite');
const { encolar } = require('../ia/colaAnalisis');
const { encolarPerfil } = require('../ia/colaPerfiles');
const { enviarEnSegundoPlano } = require('../correo');
const { correoConfirmacionPostulacion } = require('../correo/plantillas');

/**
 * Postulaciones del portal "Trabaja con nosotros".
 * - Públicas (sin sesión, limitadas por IP): postular y subir el CV.
 * - Con sesión: la bandeja del analista (la jefatura solo consulta) y el cambio de estado.
 * El CV queda en una carpeta de postulación (P0001 - Nombre) hasta que el analista
 * la pasa a evaluación; ahí se copia a la carpeta de la solicitud.
 */
const router = express.Router();

const leerArchivo = express.raw({ type: () => true, limit: TAMANO_MAXIMO_CV_PORTAL + 1024 });
const limite = limitarPorIp({ maximo: 10, ventanaMs: 10 * 60 * 1000 });
const limitePostular = limitarPorIp({ maximo: 10, ventanaMs: 10 * 60 * 1000 });

const ESTADOS = ['Recibida', 'En evaluación', 'Descartada'];
const EVENTO_DE_ESTADO = { Recibida: 'postulacion_reactivada', 'En evaluación': 'pasada_a_evaluacion', Descartada: 'postulacion_descartada' };
const CORREO_VALIDO = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;
const TELEFONO_VALIDO = /^\+?[0-9]{8,15}$/;
const texto = (valor) => (typeof valor === 'string' ? valor.trim() : '');
// Cada postulación con el porcentaje de cumplimiento de su último análisis del CV, si lo tiene.
const CONSULTA_POSTULACIONES = `
  SELECT p.*, a.postulacion_id IS NOT NULL AS cv_analizado,
         json_extract(a.resultado, '$.cumplimiento.porcentaje') AS cv_porcentaje,
         c.estado AS cv_cola_estado
  FROM postulaciones p LEFT JOIN analisis_cv a ON a.postulacion_id = p.id
  LEFT JOIN cola_analisis_cv c ON c.postulacion_id = p.id`;

const obtener = (id) => db.prepare(`${CONSULTA_POSTULACIONES} WHERE p.id = ?`).get(id);

/**
 * Envía al postulante el correo de confirmación, una sola vez por postulación
 * (se marca `confirmacion_enviada_en`). Si el correo falla, la postulación sigue igual.
 */
function confirmarAlPostulante(postulacionId) {
  const datos = db
    .prepare(
      `SELECT p.confirmacion_enviada_en, p.fecha_postulacion, c.nombre, c.correo, o.cargo, o.titulo
       FROM postulaciones p JOIN candidatos c ON c.id = p.candidato_id JOIN ofertas o ON o.id = p.oferta_id
       WHERE p.id = ?`,
    )
    .get(postulacionId);
  if (!datos || datos.confirmacion_enviada_en || !datos.correo) return;
  db.prepare("UPDATE postulaciones SET confirmacion_enviada_en = datetime('now') WHERE id = ?").run(postulacionId);
  enviarEnSegundoPlano({
    para: datos.correo,
    ...correoConfirmacionPostulacion({
      nombre: datos.nombre,
      cargo: datos.cargo,
      oferta: datos.titulo,
      fecha: datos.fecha_postulacion,
      origen: 'portal',
    }),
  });
}

function validarPostulante(datos) {
  if (texto(datos.nombre).length < 3) return 'Ingresa tu nombre completo.';
  if (!CORREO_VALIDO.test(texto(datos.correo))) return 'El correo no tiene un formato válido.';
  if (!TELEFONO_VALIDO.test(texto(datos.telefono).replace(/[\s-]/g, ''))) {
    return 'El teléfono debe contener solo números (8 a 15 dígitos).';
  }
  if (!texto(datos.ciudad)) return 'Indica tu ciudad de residencia.';
  if (!['Interno', 'Externo'].includes(datos.origen)) return 'Indica si trabajas actualmente en AquaChile.';
  if (datos.consentimiento !== true) {
    return 'Debes aceptar el uso de tus datos en los procesos de selección de AquaChile.';
  }
  return null;
}

/**
 * POST /api/postulaciones
 * Público. Registra la postulación a una oferta abierta. Si ya existe un candidato
 * con el mismo correo se reutiliza; si no, se crea con el cargo de la oferta.
 * Responde solo el id de la postulación (para subir el CV), sin datos internos.
 */
router.post('/', limitePostular, (req, res) => {
  const datos = req.body ?? {};
  const error = validarPostulante(datos);
  if (error) return res.status(400).json({ error });

  const oferta = db.prepare("SELECT * FROM ofertas WHERE id = ? AND estado = 'Abierta' AND publicada = 1").get(Number(datos.ofertaId));
  if (!oferta) {
    return res.status(404).json({ error: 'La oferta no existe o ya cerró su proceso de postulación.' });
  }

  const correo = texto(datos.correo).toLowerCase();
  db.exec('BEGIN TRANSACTION;');
  try {
    const existente = db.prepare('SELECT id FROM candidatos WHERE correo = ?').get(correo);
    const candidatoId = existente
      ? existente.id
      : db
          .prepare(
            `INSERT INTO candidatos (nombre, correo, telefono, cargo, familia_cargo, origen)
             VALUES (?, ?, ?, ?, ?, ?)`,
          )
          .run(
            texto(datos.nombre),
            correo,
            texto(datos.telefono).replace(/[\s-]/g, ''),
            oferta.cargo,
            oferta.familia_cargo,
            datos.origen,
          ).lastInsertRowid;

    const { lastInsertRowid } = db
      .prepare(
        `INSERT INTO postulaciones (oferta_id, candidato_id, fecha_postulacion, estado, ciudad, cv_nombre, ciudad_normalizada)
         VALUES (?, ?, ?, 'Recibida', ?, ?, ?)`,
      )
      .run(
        oferta.id, candidatoId, new Date().toISOString().slice(0, 10), texto(datos.ciudad), texto(datos.cvNombre),
        normalizarCiudad(datos.ciudad).ciudad,
      );
    db.exec('COMMIT;');

    registrarEvento({
      tipo: 'postulacion_recibida', entidad: 'postulacion', entidadId: lastInsertRowid, usuario: 'Portal',
      detalle: `${texto(datos.nombre)} · ${oferta.titulo}`,
    });
    notificarRol('analista', {
      tipo: 'postulacion',
      mensaje: `Nueva postulación: ${texto(datos.nombre)} a ${oferta.titulo}`,
      // El número de la postulación le permite a Marea ofrecer «Analizar» desde el aviso.
      enlace: `/postulaciones?postulacion=${Number(lastInsertRowid)}`,
    });
    // Con CV, la confirmación se envía cuando el CV termina de subirse; sin CV, ahora.
    if (!texto(datos.cvNombre)) confirmarAlPostulante(Number(lastInsertRowid));

    res.status(201).json({ ok: true, mensaje: 'Postulación recibida.', postulacion: { id: Number(lastInsertRowid) } });
  } catch (excepcion) {
    db.exec('ROLLBACK;');
    throw excepcion;
  }
});

/**
 * GET /api/postulaciones
 * Bandeja de postulaciones: analista (y admin) gestionan, la jefatura consulta.
 */
router.get('/', autenticar, requerirRol('analista', 'jefatura'), (req, res) => {
  const postulaciones = db
    .prepare(`${CONSULTA_POSTULACIONES} ORDER BY p.fecha_postulacion DESC, p.id DESC`)
    .all()
    .map(formatearPostulacion);
  res.json({ ok: true, total: postulaciones.length, postulaciones });
});

/**
 * PATCH /api/postulaciones/:id
 * El analista descarta, reactiva o pasa a evaluación (con la solicitud creada).
 */
router.patch('/:id', autenticar, requerirRol('analista'), (req, res) => {
  const id = Number(req.params.id);
  const actual = obtener(id);
  if (!actual) return res.status(404).json({ error: `Postulación #${id} no encontrada.` });

  const { estado } = req.body;
  if (estado !== undefined && !ESTADOS.includes(estado)) {
    return res.status(400).json({ error: `Estado inválido. Debe ser uno de: ${ESTADOS.join(', ')}.` });
  }
  let solicitudId = actual.solicitud_id;
  if ('solicitudId' in req.body) {
    solicitudId = req.body.solicitudId === null ? null : Number(req.body.solicitudId);
    if (solicitudId !== null && !db.prepare('SELECT id FROM solicitudes WHERE id = ?').get(solicitudId)) {
      return res.status(404).json({ error: `La solicitud #${req.body.solicitudId} no existe.` });
    }
  }

  db.prepare('UPDATE postulaciones SET estado = ?, solicitud_id = ? WHERE id = ?').run(
    estado ?? actual.estado,
    solicitudId,
    id,
  );
  if (estado && estado !== actual.estado) {
    const { nombre, titulo } = db
      .prepare('SELECT c.nombre, o.titulo FROM postulaciones p JOIN candidatos c ON c.id = p.candidato_id JOIN ofertas o ON o.id = p.oferta_id WHERE p.id = ?')
      .get(id);
    registrarEvento({
      tipo: EVENTO_DE_ESTADO[estado], entidad: 'postulacion', entidadId: id, usuario: req.usuario.nombre, detalle: `${nombre} · ${titulo}`,
    });
  }
  res.json({ ok: true, postulacion: formatearPostulacion(obtener(id)) });
});

const manejar = (fn) => (req, res, next) => fn(req, res).catch(next);

/**
 * POST /api/postulaciones/:id/cv?nombre=cv.pdf
 * Cuerpo: el archivo en binario. Público, limitado por IP, solo PDF o Word de hasta 5 MB.
 */
router.post(
  '/:id/cv',
  limite,
  leerArchivo,
  manejar(async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      throw new ErrorAlmacenamiento('Id de postulación inválido.', 400);
    }
    // Solo se acepta el CV de una postulación que existe y sigue recibida.
    const postulacion = obtener(id);
    if (!postulacion || postulacion.estado !== 'Recibida') {
      throw new ErrorAlmacenamiento('La postulación no existe o ya no recibe documentos.', 404);
    }
    const contenido = Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0);
    validarCvPortal({ nombre: req.query.nombre, tamano: contenido.length });

    let candidato = '';
    try {
      candidato = decodeURIComponent(req.get('X-Candidato') ?? '');
    } catch {
      // Nombre ilegible: la carpeta queda solo con la clave.
    }

    const almacenamiento = obtenerAlmacenamiento();
    const carpeta = await almacenamiento.obtenerCarpeta(
      claveCarpetaPostulacion(id),
      nombreCarpetaPostulacion(id, candidato),
      { crear: true },
    );
    await almacenamiento.subirArchivo(carpeta, nombreArchivo('cv', req.query.nombre), contenido);
    // Análisis con IA en segundo plano, por turnos y con límites (ver src/ia/colaAnalisis.js).
    encolar(id);
    // Perfil para la base de conocimiento de Marea (ver src/ia/colaPerfiles.js).
    encolarPerfil({ candidatoId: postulacion.candidato_id, postulacionId: id });
    // Postulación completa: se confirma al postulante por correo (una sola vez).
    confirmarAlPostulante(id);

    // No se devuelven ids ni rutas internas al público.
    res.status(201).json({ ok: true, mensaje: 'Currículum recibido.' });
  }),
);

/**
 * GET /api/postulaciones/:id/cv
 * Descarga el CV que el postulante subió desde el portal (carpeta P0001 - Nombre).
 * Lo usan el analista y la jefatura para revisar al postulante antes de decidir.
 */
router.get(
  '/:id/cv',
  autenticar,
  requerirRol('analista', 'jefatura'),
  manejar(async (req, res) => {
    const id = Number(req.params.id);
    if (!obtener(id)) return res.status(404).json({ error: `Postulación #${id} no encontrada.` });

    const almacenamiento = obtenerAlmacenamiento();
    const carpeta = await almacenamiento.obtenerCarpeta(claveCarpetaPostulacion(id), null);
    const cv = carpeta
      ? (await almacenamiento.listarArchivos(carpeta)).find((archivo) => categoriaDeArchivo(archivo.nombre) === 'cv')
      : null;
    if (!cv) return res.status(404).json({ error: 'El postulante no tiene un CV cargado.' });

    const { nombre, tipo, contenido } = await almacenamiento.descargarArchivo(carpeta, cv.id);
    res.set({
      'Content-Type': tipo,
      'Content-Length': contenido.length,
      'Content-Disposition': `attachment; filename*=UTF-8''${encodeURIComponent(nombre)}`,
    });
    res.send(contenido);
  }),
);

module.exports = router;

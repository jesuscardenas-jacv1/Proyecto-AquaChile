/**
 * Limpieza de datos de demostración (solo administrador).
 * - Propone qué borrar: personas con nombre real (equipo y docente) o correo de un dominio real,
 *   candidatos repetidos (mismo nombre) y solicitudes repetidas (mismo candidato y cargo).
 * - Antes de borrar siempre deja un respaldo completo de la base (VACUUM INTO).
 * - Borra en una transacción: si algo falla no se borra nada.
 * Las tablas relacionadas se limpian solas por sus ON DELETE CASCADE y triggers (ver migrar.js).
 */
const fs = require('fs');
const path = require('path');
const db = require('./conexion');

const RUTA_BD = process.env.BD_RUTA || path.join(__dirname, '..', '..', 'datos.sqlite');

const normalizar = (texto = '') =>
  String(texto)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();

/** Nombres reales que no deben quedar en la demo (todas las palabras deben aparecer). */
const NOMBRES_REALES = [
  ['lucas', 'saldivia'],
  ['ramon', 'osorio'],
  ['jesus', 'cardenas'],
  ['adrian', 'cardenas'],
  ['marcelo', 'crisostomo'],
];

/** Dominios de correo reales: los datos de prueba usan dominios ficticios (p. ej. correo.cl). */
const DOMINIOS_REALES = /@(gmail|googlemail|hotmail|outlook|live|yahoo|icloud|duocuc|duoc|aquachile)\./i;

const ORDEN_ESTADO = { Finalizada: 3, 'En proceso': 2, Pendiente: 1 };

function motivoReal(candidato) {
  const palabras = new Set(normalizar(candidato.nombre).split(/[^a-z0-9]+/));
  if (NOMBRES_REALES.some((patron) => patron.every((p) => palabras.has(p)))) return 'Nombre de una persona real';
  if (DOMINIOS_REALES.test(candidato.correo ?? '')) return 'Correo de un dominio real';
  return '';
}

/** Arma la propuesta de limpieza sin modificar nada. */
function proponerLimpieza(conexion = db) {
  const candidatos = conexion.prepare('SELECT id, nombre, correo, cargo FROM candidatos ORDER BY id').all();
  const solicitudes = conexion
    .prepare('SELECT id, candidato_id AS candidatoId, cargo, estado FROM solicitudes ORDER BY id')
    .all();
  const solicitudesDe = (id) => solicitudes.filter((s) => s.candidatoId === id);
  const resumen = (c) => ({ id: c.id, nombre: c.nombre, correo: c.correo, cargo: c.cargo, solicitudes: solicitudesDe(c.id).length });

  // 1) Personas reales
  const reales = candidatos
    .map((c) => ({ ...resumen(c), motivo: motivoReal(c) }))
    .filter((c) => c.motivo);
  const borrarCandidatos = new Set(reales.map((c) => c.id));

  // 2) Candidatos repetidos (mismo nombre): se conserva el más avanzado; a igualdad, el más antiguo.
  const avance = (c) => {
    const propias = solicitudesDe(c.id);
    return [Math.max(0, ...propias.map((s) => ORDEN_ESTADO[s.estado] ?? 0)), propias.length, -c.id];
  };
  const compararAvance = (a, b) => {
    const [x, y] = [avance(a), avance(b)];
    for (let i = 0; i < x.length; i += 1) if (x[i] !== y[i]) return y[i] - x[i];
    return 0;
  };
  const porNombre = new Map();
  candidatos
    .filter((c) => !borrarCandidatos.has(c.id))
    .forEach((c) => {
      const clave = normalizar(c.nombre);
      porNombre.set(clave, [...(porNombre.get(clave) ?? []), c]);
    });
  const duplicados = [];
  porNombre.forEach((grupo) => {
    if (grupo.length < 2) return;
    const [conservar, ...resto] = [...grupo].sort(compararAvance);
    resto.forEach((c) => borrarCandidatos.add(c.id));
    duplicados.push({ nombre: conservar.nombre, conservar: resumen(conservar), eliminar: resto.map(resumen) });
  });

  // 3) Solicitudes repetidas del mismo candidato y cargo (entre los candidatos que se quedan).
  const solicitudesRepetidas = [];
  const borrarSolicitudes = new Set(
    solicitudes.filter((s) => borrarCandidatos.has(s.candidatoId)).map((s) => s.id),
  );
  const porCandidatoCargo = new Map();
  solicitudes
    .filter((s) => !borrarCandidatos.has(s.candidatoId))
    .forEach((s) => {
      const clave = `${s.candidatoId}|${normalizar(s.cargo)}`;
      porCandidatoCargo.set(clave, [...(porCandidatoCargo.get(clave) ?? []), s]);
    });
  porCandidatoCargo.forEach((grupo) => {
    if (grupo.length < 2) return;
    const [conservar, ...resto] = [...grupo].sort(
      (a, b) => (ORDEN_ESTADO[b.estado] ?? 0) - (ORDEN_ESTADO[a.estado] ?? 0) || b.id - a.id,
    );
    resto.forEach((s) => borrarSolicitudes.add(s.id));
    const candidato = candidatos.find((c) => c.id === conservar.candidatoId);
    solicitudesRepetidas.push({ candidato: candidato?.nombre ?? '', cargo: conservar.cargo, conservar, eliminar: resto });
  });

  return {
    reales,
    duplicados,
    solicitudesRepetidas,
    propuesta: {
      candidatos: [...borrarCandidatos].sort((a, b) => a - b),
      solicitudes: [...borrarSolicitudes].sort((a, b) => a - b),
    },
    totales: {
      candidatosAntes: candidatos.length,
      candidatosDespues: candidatos.length - borrarCandidatos.size,
      solicitudesAntes: solicitudes.length,
      solicitudesDespues: solicitudes.length - borrarSolicitudes.size,
    },
  };
}

/** Copia completa y consistente de la base (sirve aunque la API esté en uso). */
function crearRespaldo({ carpeta = path.join(path.dirname(RUTA_BD), 'respaldos'), conexion = db } = {}) {
  fs.mkdirSync(carpeta, { recursive: true });
  const marca = new Date().toISOString().replace(/[-:]/g, '').replace('T', '-').slice(0, 15);
  const archivo = path.join(carpeta, `datos-${marca}.sqlite`);
  if (fs.existsSync(archivo)) fs.rmSync(archivo);
  conexion.exec(`VACUUM INTO '${archivo.replace(/'/g, "''")}'`);
  return archivo;
}

/**
 * Borra los candidatos y solicitudes indicados, con respaldo previo y en una sola transacción.
 * Las postulaciones que apuntaban a una solicitud repetida pasan a la que se conserva.
 */
function ejecutarLimpieza({ candidatos = [], solicitudes = [] }, conexion = db) {
  const idsCandidatos = [...new Set(candidatos.map(Number))].filter(Number.isInteger);
  const idsSolicitudes = [...new Set(solicitudes.map(Number))].filter(Number.isInteger);
  const respaldo = crearRespaldo({ conexion });

  const propuesta = proponerLimpieza(conexion);
  const conservadaDe = new Map();
  propuesta.solicitudesRepetidas.forEach((g) => g.eliminar.forEach((s) => conservadaDe.set(s.id, g.conservar.id)));

  const resultado = { candidatos: 0, solicitudes: 0, postulacionesReasignadas: 0, notificaciones: 0 };
  conexion.exec('BEGIN');
  try {
    // Solicitudes de los candidatos que se borran (la FK no deja borrar al candidato con solicitudes).
    const todas = new Set(idsSolicitudes);
    idsCandidatos.forEach((id) =>
      conexion.prepare('SELECT id FROM solicitudes WHERE candidato_id = ?').all(id).forEach((s) => todas.add(s.id)),
    );
    for (const id of todas) {
      const destino = conservadaDe.get(id);
      if (destino) {
        resultado.postulacionesReasignadas += conexion
          .prepare('UPDATE postulaciones SET solicitud_id = ? WHERE solicitud_id = ?')
          .run(destino, id).changes;
      }
      resultado.notificaciones += conexion
        .prepare("DELETE FROM notificaciones WHERE enlace LIKE '%/solicitudes/' || ? OR enlace LIKE '%/solicitudes/' || ? || '/%'")
        .run(String(id), String(id)).changes;
      resultado.solicitudes += conexion.prepare('DELETE FROM solicitudes WHERE id = ?').run(id).changes;
    }
    for (const id of idsCandidatos) {
      resultado.candidatos += conexion.prepare('DELETE FROM candidatos WHERE id = ?').run(id).changes;
    }
    conexion.exec('COMMIT');
  } catch (error) {
    conexion.exec('ROLLBACK');
    throw error;
  }
  return { respaldo: path.basename(respaldo), ...resultado };
}

module.exports = { proponerLimpieza, ejecutarLimpieza, crearRespaldo, normalizar, RUTA_BD };

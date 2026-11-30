/**
 * Convierte las filas de SQLite (snake_case) al formato que usa el frontend (camelCase).
 * Un solo lugar para que todas las rutas respondan con la misma forma.
 */
const { puedeVerNotasClinicas } = require('../middlewares/auth');
const { leerCompetencias } = require('./competencias');

function formatearCandidato(c) {
  return {
    id: c.id,
    nombre: c.nombre,
    correo: c.correo,
    telefono: c.telefono,
    cargo: c.cargo,
    familiaCargo: c.familia_cargo,
    origen: c.origen,
  };
}

function formatearSolicitud(s) {
  return {
    id: s.id,
    candidatoId: s.candidato_id,
    cargo: s.cargo,
    familiaCargo: s.familia_cargo,
    fechaSolicitud: s.fecha_solicitud,
    estado: s.estado,
    etapa: s.etapa ?? '',
    etapaCambiadaEn: s.etapa_cambiada_en ?? '',
    reclutador: s.reclutador ?? '',
    profesionalResponsable: s.profesional_responsable,
    observaciones: s.observaciones,
    tipoEvaluacion: s.tipo_evaluacion,
    ubicacion: s.ubicacion,
    unidad: s.unidad,
    ceco: s.ceco,
    requiereReferencias: Boolean(s.requiere_referencias),
    referido: s.referido === null ? null : Boolean(s.referido),
    cv: s.cv,
    descriptorCargo: s.descriptor_cargo,
    fechaEntrevista: s.fecha_entrevista ?? '',
    horaEntrevista: s.hora_entrevista ?? '',
    modalidadEntrevista: s.modalidad_entrevista ?? '',
    // Enlace para unirse a la reunión online (Google Meet o Teams); '' si es presencial o telefónica.
    enlaceReunion: s.enlace_reunion ?? '',
    // Hay un evento creado por la app en Google Calendar o en Microsoft 365 (se puede cancelar).
    reunionEnCalendario: Boolean(s.evento_reunion_id),
    // Solicitud cerrada sin evaluación: queda Finalizada con el motivo (null si no aplica).
    cierre: s.motivo_cierre
      ? {
          motivo: s.motivo_cierre,
          comentario: s.comentario_cierre ?? '',
          fecha: s.fecha_cierre ?? '',
          responsable: s.cerrada_por ?? '',
        }
      : null,
  };
}

/** Analista y jefatura reciben la evaluación sin las observaciones clínicas. */
function formatearEvaluacion(e, rolUsuario) {
  const confidencial = !puedeVerNotasClinicas(rolUsuario);
  return {
    id: e.id,
    solicitudId: e.solicitud_id,
    fechaEvaluacion: e.fecha_evaluacion,
    resultado: e.resultado,
    estado: e.estado,
    fechaInforme: e.fecha_informe,
    diasRespuesta: e.dias_respuesta,
    observaciones: confidencial ? undefined : e.observaciones,
    // Las competencias son parte del informe oficial: las ve también el analista.
    competencias: leerCompetencias(e.competencias),
    confidencial,
  };
}

/** Lista guardada como JSON; si está ilegible, la oferta se muestra sin ella. */
function listaJson(valor) {
  try {
    const lista = JSON.parse(valor ?? '[]');
    return Array.isArray(lista) ? lista : [];
  } catch {
    return [];
  }
}

function formatearOferta(o) {
  return {
    id: o.id,
    titulo: o.titulo,
    area: o.area,
    cargo: o.cargo,
    familiaCargo: o.familia_cargo,
    ubicacion: o.ubicacion,
    region: o.region,
    fechaPublicacion: o.fecha_publicacion,
    descripcion: o.descripcion,
    requisitos: listaJson(o.requisitos),
    funciones: listaJson(o.funciones),
    beneficios: listaJson(o.beneficios),
    jornada: o.jornada,
    modalidad: o.modalidad ?? 'Presencial',
    cupos: o.cupos ?? 1,
    sueldoMin: o.sueldo_min ?? null,
    sueldoMax: o.sueldo_max ?? null,
    estado: o.publicada === 0 ? 'Borrador' : o.estado,
  };
}

/** Oferta para quien la gestiona: agrega el descriptor interno, que el portal nunca recibe. */
function formatearOfertaGestion(o) {
  return { ...formatearOferta(o), descriptorNombre: o.descriptor_nombre ?? '' };
}

function formatearCargo(c) {
  return { id: c.id, nombre: c.nombre, familiaCargo: c.familia_cargo, descriptorNombre: c.descriptor_nombre };
}

function formatearPostulacion(p) {
  return {
    id: p.id,
    ofertaId: p.oferta_id,
    candidatoId: p.candidato_id,
    fechaPostulacion: p.fecha_postulacion,
    estado: p.estado,
    ciudad: p.ciudad,
    cvNombre: p.cv_nombre,
    solicitudId: p.solicitud_id ?? null,
    // Porcentaje del último análisis del CV con IA (null si no tiene análisis o no hubo requisitos evaluables).
    analisisCv: p.cv_analizado ? { porcentaje: p.cv_porcentaje ?? null } : null,
    // Análisis automático: 'pendiente' (en cola), 'procesando', 'error' u 'omitido'; null si no entró a la cola.
    analisisCvCola: p.cv_analizado ? null : (p.cv_cola_estado ?? null),
  };
}

module.exports = {
  formatearCandidato,
  formatearSolicitud,
  formatearEvaluacion,
  formatearOferta,
  formatearOfertaGestion,
  formatearCargo,
  formatearPostulacion,
};

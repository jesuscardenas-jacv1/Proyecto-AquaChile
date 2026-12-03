import { normalizar } from './texto';

/** Órdenes disponibles en el buscador de candidatos. */
export const ORDENES_CANDIDATOS = [
  { id: 'az', etiqueta: 'A–Z' },
  { id: 'recientes', etiqueta: 'Más recientes' },
  { id: 'cargo', etiqueta: 'Por cargo' },
];

/** Iniciales para el avatar: primera letra del nombre y del primer apellido. */
export function iniciales(nombre = '') {
  return nombre
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((parte) => parte[0]?.toUpperCase() ?? '')
    .join('');
}

/** ¿El candidato coincide con el texto buscado (nombre, correo o cargo, sin tildes ni mayúsculas)? */
export function coincideCandidato(candidato, texto) {
  const busqueda = normalizar(texto.trim());
  if (!busqueda) return true;
  return normalizar([candidato.nombre, candidato.correo, candidato.cargo].join(' ')).includes(busqueda);
}

/** Busca un candidato con exactamente ese nombre (sin tildes ni mayúsculas). */
export function candidatoPorNombre(candidatos, nombre) {
  const buscado = normalizar(nombre.trim());
  if (!buscado) return undefined;
  return candidatos.find((candidato) => normalizar(candidato.nombre.trim()) === buscado);
}

/**
 * Filtra y ordena los candidatos para el buscador y los agrupa para mostrarlos:
 * - "az": por nombre, agrupados por la primera letra.
 * - "recientes": el último registrado primero (id mayor), sin grupos.
 * - "cargo": por cargo y luego por nombre, agrupados por cargo.
 * Devuelve [{ clave, candidatos }] (clave vacía cuando no hay grupos).
 */
export function agruparCandidatos(candidatos = [], { texto = '', orden = 'az' } = {}) {
  const porNombre = (a, b) => a.nombre.localeCompare(b.nombre, 'es');
  const filtrados = candidatos.filter((candidato) => coincideCandidato(candidato, texto));

  if (orden === 'recientes') {
    const lista = [...filtrados].sort((a, b) => Number(b.id) - Number(a.id));
    return lista.length ? [{ clave: '', candidatos: lista }] : [];
  }

  const claveDe =
    orden === 'cargo'
      ? (candidato) => candidato.cargo?.trim() || 'Sin cargo'
      : (candidato) => normalizar(candidato.nombre.trim()[0] ?? '#').toUpperCase();
  const ordenados = [...filtrados].sort((a, b) =>
    orden === 'cargo' ? claveDe(a).localeCompare(claveDe(b), 'es') || porNombre(a, b) : porNombre(a, b),
  );

  const grupos = [];
  ordenados.forEach((candidato) => {
    const clave = claveDe(candidato);
    const ultimo = grupos[grupos.length - 1];
    if (ultimo?.clave === clave) ultimo.candidatos.push(candidato);
    else grupos.push({ clave, candidatos: [candidato] });
  });
  return grupos;
}

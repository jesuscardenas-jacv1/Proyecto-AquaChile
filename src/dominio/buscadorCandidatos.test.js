import { describe, expect, it } from 'vitest';
import { agruparCandidatos, candidatoPorNombre, coincideCandidato, iniciales } from './buscadorCandidatos';

const candidatos = [
  { id: 1, nombre: 'Óscar Díaz', correo: 'oscar@correo.cl', cargo: 'Operario' },
  { id: 3, nombre: 'Ana Pérez', correo: 'ana@correo.cl', cargo: 'Técnico Cosecha' },
  { id: 2, nombre: 'Andrés Soto', correo: 'andres@correo.cl', cargo: 'Operario' },
];

describe('buscador de candidatos', () => {
  it('saca las iniciales del nombre', () => {
    expect(iniciales('ana pérez soto')).toBe('AP');
    expect(iniciales('')).toBe('');
  });

  it('busca por nombre, correo o cargo sin importar tildes ni mayúsculas', () => {
    expect(coincideCandidato(candidatos[0], 'oscar')).toBe(true);
    expect(coincideCandidato(candidatos[1], 'TECNICO')).toBe(true);
    expect(coincideCandidato(candidatos[2], 'andres@')).toBe(true);
    expect(coincideCandidato(candidatos[2], 'pérez')).toBe(false);
    expect(candidatoPorNombre(candidatos, ' ana perez ')?.id).toBe(3);
    expect(candidatoPorNombre(candidatos, '')).toBeUndefined();
  });

  it('ordena de la A a la Z agrupando por letra', () => {
    const grupos = agruparCandidatos(candidatos);
    expect(grupos.map((g) => g.clave)).toEqual(['A', 'O']);
    expect(grupos[0].candidatos.map((c) => c.nombre)).toEqual(['Ana Pérez', 'Andrés Soto']);
  });

  it('ordena por más recientes sin grupos y por cargo agrupando', () => {
    expect(agruparCandidatos(candidatos, { orden: 'recientes' })[0].candidatos.map((c) => c.id)).toEqual([3, 2, 1]);
    const porCargo = agruparCandidatos(candidatos, { orden: 'cargo' });
    expect(porCargo.map((g) => g.clave)).toEqual(['Operario', 'Técnico Cosecha']);
    expect(porCargo[0].candidatos.map((c) => c.nombre)).toEqual(['Andrés Soto', 'Óscar Díaz']);
  });

  it('filtra antes de agrupar y no devuelve grupos vacíos', () => {
    expect(agruparCandidatos(candidatos, { texto: 'cosecha' })).toHaveLength(1);
    expect(agruparCandidatos(candidatos, { texto: 'nadie', orden: 'recientes' })).toEqual([]);
  });
});

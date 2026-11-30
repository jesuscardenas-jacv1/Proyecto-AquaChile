import { describe, expect, it } from 'vitest';
import {
  aplicarEdicionOferta,
  contarPostulacionesPorOferta,
  crearOferta,
  filtrarGestionOfertas,
  montoDesdeTexto,
  requisitosDesdeTexto,
  textoCupos,
  textoSueldo,
  validarOferta,
} from './ofertas';

const completa = {
  titulo: 'Operario de Planta',
  area: 'Producción',
  cargo: 'Operario',
  familiaCargo: 'Operario',
  ubicacion: 'Calbuco',
  region: 'Los Lagos',
  descripcion: 'Apoyo en la línea de proceso.',
  funciones: ['Operar la línea de proceso'],
};

describe('ofertas', () => {
  it('un borrador solo exige título; publicar exige todos los datos', () => {
    expect(validarOferta({ titulo: 'Op' })).toHaveProperty('titulo');
    expect(validarOferta({ titulo: 'Operario' })).toEqual({});
    expect(Object.keys(validarOferta({ titulo: 'Operario' }, { completa: true }))).toEqual([
      'area',
      'cargo',
      'familiaCargo',
      'ubicacion',
      'region',
      'descripcion',
      'funciones',
    ]);
    expect(validarOferta(completa, { completa: true })).toEqual({});
  });

  it('valida cupos, modalidad y rango de sueldo incluso en un borrador', () => {
    const borrador = { titulo: 'Operario' };
    expect(validarOferta({ ...borrador, cupos: 0 })).toHaveProperty('cupos');
    expect(validarOferta({ ...borrador, cupos: '2.5' })).toHaveProperty('cupos');
    expect(validarOferta({ ...borrador, modalidad: 'A distancia' })).toHaveProperty('modalidad');
    expect(validarOferta({ ...borrador, sueldoMin: 'mucho' })).toHaveProperty('sueldoMin');
    expect(validarOferta({ ...borrador, sueldoMin: '900.000', sueldoMax: '800000' })).toEqual({
      sueldoMax: 'El máximo no puede ser menor que el mínimo.',
    });
    expect(validarOferta({ ...borrador, cupos: '3', modalidad: 'Remota', sueldoMin: '$ 700.000', sueldoMax: '' })).toEqual({});
  });

  it('muestra el sueldo como rango, desde, hasta o a convenir, y los cupos', () => {
    expect(montoDesdeTexto('$ 1.200.000')).toBe(1200000);
    expect(montoDesdeTexto('')).toBeNull();
    expect(textoSueldo({ sueldoMin: 800000, sueldoMax: 950000 })).toBe('$800.000 a $950.000');
    expect(textoSueldo({ sueldoMin: 800000, sueldoMax: 800000 })).toBe('$800.000');
    expect(textoSueldo({ sueldoMin: 800000 })).toBe('Desde $800.000');
    expect(textoSueldo({ sueldoMax: 950000 })).toBe('Hasta $950.000');
    expect(textoSueldo({})).toBe('A convenir');
    expect(textoCupos(1)).toBe('1 vacante');
    expect(textoCupos(3)).toBe('3 vacantes');
  });

  it('convierte los requisitos en una lista, sin líneas vacías', () => {
    expect(requisitosDesdeTexto(' Licencia B \n\n  Turnos\n')).toEqual(['Licencia B', 'Turnos']);
  });

  it('crea borradores sin fecha y publicadas con la fecha del día', () => {
    expect(crearOferta(9, completa)).toMatchObject({ id: 9, estado: 'Borrador', fechaPublicacion: '' });
    expect(crearOferta(9, completa, { publicar: true, fecha: '2026-11-05' })).toMatchObject({
      estado: 'Abierta',
      fechaPublicacion: '2026-11-05',
    });
  });

  it('editar publica solo un borrador y conserva la fecha original', () => {
    const borrador = crearOferta(1, completa);
    expect(aplicarEdicionOferta(borrador, completa, { publicar: true, fecha: '2026-11-05' })).toMatchObject({
      estado: 'Abierta',
      fechaPublicacion: '2026-11-05',
    });

    const cerrada = { ...crearOferta(2, completa), estado: 'Cerrada', fechaPublicacion: '2026-01-01' };
    expect(aplicarEdicionOferta(cerrada, completa, { publicar: true, fecha: '2026-11-05' })).toMatchObject({
      estado: 'Cerrada',
      fechaPublicacion: '2026-01-01',
    });
  });

  it('lista borradores primero y filtra por estado y texto, sin distinguir tildes', () => {
    const ofertas = [
      { id: 1, titulo: 'Técnico', estado: 'Abierta', fechaPublicacion: '2026-01-01' },
      { id: 2, titulo: 'Analista', estado: 'Abierta', fechaPublicacion: '2026-02-01' },
      { id: 3, titulo: 'Operario', estado: 'Borrador', fechaPublicacion: '' },
    ];
    expect(filtrarGestionOfertas(ofertas).map((o) => o.id)).toEqual([3, 2, 1]);
    expect(filtrarGestionOfertas(ofertas, { estado: 'Borrador' }).map((o) => o.id)).toEqual([3]);
    expect(filtrarGestionOfertas(ofertas, { busqueda: 'tecnico' }).map((o) => o.id)).toEqual([1]);
  });

  it('cuenta las postulaciones por oferta', () => {
    expect(contarPostulacionesPorOferta([{ ofertaId: 1 }, { ofertaId: 1 }, { ofertaId: 2 }])).toEqual({ 1: 2, 2: 1 });
  });
});

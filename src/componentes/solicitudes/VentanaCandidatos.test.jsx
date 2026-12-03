import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import VentanaCandidatos from './VentanaCandidatos';

const candidatos = [
  { id: 1, nombre: 'María González', correo: 'maria@correo.cl', cargo: 'Jefe de Centro', familiaCargo: 'Jefatura' },
  { id: 2, nombre: 'Ana Pérez', correo: 'ana@correo.cl', cargo: 'Operario', familiaCargo: 'Operario' },
  { id: 3, nombre: 'Bruno Díaz', correo: 'bruno@correo.cl', cargo: 'Operario', familiaCargo: 'Operario' },
];

const renderVentana = (props = {}) => {
  const funciones = { alElegir: vi.fn(), alRegistrarNuevo: vi.fn(), alCerrar: vi.fn() };
  render(<VentanaCandidatos abierta candidatos={candidatos} {...funciones} {...props} />);
  return funciones;
};

const nombresVisibles = () =>
  screen.getAllByRole('button').map((b) => b.querySelector('strong')?.textContent).filter(Boolean);

describe('VentanaCandidatos', () => {
  it('lista los candidatos de la A a la Z agrupados por letra', () => {
    renderVentana();
    expect(screen.getByRole('dialog', { name: 'Elegir candidato/a' })).toBeInTheDocument();
    expect(nombresVisibles()).toEqual(['Ana Pérez', 'Bruno Díaz', 'María González']);
    expect(screen.getByRole('group', { name: 'A' })).toBeInTheDocument();
    expect(screen.getByText('3 resultados')).toBeInTheDocument();
  });

  it('cambia el orden y filtra al escribir', async () => {
    const usuario = userEvent.setup();
    renderVentana();
    await usuario.click(screen.getByRole('button', { name: 'Más recientes' }));
    expect(nombresVisibles()).toEqual(['Bruno Díaz', 'Ana Pérez', 'María González']);
    await usuario.click(screen.getByRole('button', { name: 'Por cargo' }));
    expect(within(screen.getByRole('group', { name: 'Operario' })).getAllByRole('button')).toHaveLength(2);
    await usuario.type(screen.getByRole('searchbox', { name: 'Buscar candidato/a' }), 'maria');
    expect(nombresVisibles()).toEqual(['María González']);
  });

  it('elige con un clic o con las flechas y Enter', async () => {
    const usuario = userEvent.setup();
    const { alElegir } = renderVentana();
    await usuario.click(screen.getByRole('button', { name: /Bruno Díaz/ }));
    expect(alElegir).toHaveBeenLastCalledWith(candidatos[2]);
    const busqueda = screen.getByRole('searchbox', { name: 'Buscar candidato/a' });
    // El cursor dejó marcada a Bruno (2.º); la flecha baja a María (3.º) y Enter la elige.
    await usuario.type(busqueda, '{ArrowDown}{Enter}');
    expect(alElegir).toHaveBeenLastCalledWith(candidatos[0]);
  });

  it('con Enter elige el nombre exacto o registra uno nuevo si no está', async () => {
    const usuario = userEvent.setup();
    const { alElegir, alRegistrarNuevo } = renderVentana();
    const busqueda = screen.getByRole('searchbox', { name: 'Buscar candidato/a' });
    await usuario.type(busqueda, 'ana perez{Enter}');
    expect(alElegir).toHaveBeenLastCalledWith(candidatos[1]);
    await usuario.clear(busqueda);
    await usuario.type(busqueda, 'Pedro Soto{Enter}');
    expect(screen.getByText(/Sin coincidencias/)).toBeInTheDocument();
    expect(alRegistrarNuevo).toHaveBeenCalledWith('Pedro Soto');
  });

  it('registra uno nuevo desde abajo y pide nombre y apellido', async () => {
    const usuario = userEvent.setup();
    const { alRegistrarNuevo } = renderVentana();
    const campo = screen.getByLabelText(/No está en la lista/);
    await usuario.type(campo, 'Pedro');
    await usuario.click(screen.getByRole('button', { name: 'Registrar nuevo' }));
    expect(screen.getByText('Escribe nombre y apellido.')).toBeInTheDocument();
    expect(alRegistrarNuevo).not.toHaveBeenCalled();
    await usuario.type(campo, '  Soto ');
    await usuario.click(screen.getByRole('button', { name: 'Registrar nuevo' }));
    expect(alRegistrarNuevo).toHaveBeenCalledWith('Pedro Soto');
  });

  it('se cierra con Esc, con la X o al hacer clic fuera', async () => {
    const usuario = userEvent.setup();
    const { alCerrar } = renderVentana();
    await usuario.keyboard('{Escape}');
    await usuario.click(screen.getByRole('button', { name: 'Cerrar' }));
    await usuario.click(document.querySelector('.buscador-cand-fondo'));
    expect(alCerrar).toHaveBeenCalledTimes(3);
  });

  it('no muestra nada si está cerrada', () => {
    renderVentana({ abierta: false });
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});

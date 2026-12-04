import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import VentanaConfirmacion from './VentanaConfirmacion';

const renderVentana = (props = {}) => {
  const funciones = { alConfirmar: vi.fn(), alCancelar: vi.fn() };
  render(
    <VentanaConfirmacion abierta titulo="Eliminar" textoConfirmar="Sí, eliminar" peligro {...funciones} {...props}>
      ¿Seguro?
    </VentanaConfirmacion>,
  );
  return funciones;
};

describe('VentanaConfirmacion', () => {
  it('muestra el mensaje, confirma y cancela', async () => {
    const usuario = userEvent.setup();
    const { alConfirmar, alCancelar } = renderVentana();
    expect(screen.getByRole('alertdialog', { name: 'Eliminar' })).toHaveTextContent('¿Seguro?');
    await usuario.click(screen.getByRole('button', { name: 'Sí, eliminar' }));
    expect(alConfirmar).toHaveBeenCalledTimes(1);
    await usuario.click(screen.getByRole('button', { name: 'Cancelar' }));
    await usuario.keyboard('{Escape}');
    await usuario.click(document.querySelector('.confirmacion-fondo'));
    expect(alCancelar).toHaveBeenCalledTimes(3);
  });

  it('mientras procesa muestra «Eliminando…» y no deja cancelar', async () => {
    const usuario = userEvent.setup();
    const { alCancelar } = renderVentana({ procesando: true });
    expect(screen.getByRole('button', { name: /Eliminando/ })).toBeDisabled();
    await usuario.keyboard('{Escape}');
    expect(alCancelar).not.toHaveBeenCalled();
  });

  it('muestra el error y, bloqueada, solo ofrece «Entendido»', () => {
    renderVentana({ error: 'No se pudo eliminar.', bloqueado: true });
    expect(screen.getByRole('alert')).toHaveTextContent('No se pudo eliminar.');
    expect(screen.getByRole('button', { name: 'Entendido' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Sí, eliminar' })).toBeNull();
  });

  it('cerrada no muestra nada', () => {
    renderVentana({ abierta: false });
    expect(screen.queryByRole('alertdialog')).toBeNull();
  });
});

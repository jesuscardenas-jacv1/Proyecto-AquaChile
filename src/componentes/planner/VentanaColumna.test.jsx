import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import VentanaColumna from './VentanaColumna';

const etapa = { id: 'recibida', titulo: 'Evaluación Recibida', icono: 'bi-inbox' };

describe('VentanaColumna', () => {
  it('muestra todas las tarjetas de la etapa y se cierra con la X, Esc o clic fuera', async () => {
    const usuario = userEvent.setup();
    const alCerrar = vi.fn();
    render(
      <VentanaColumna etapa={etapa} cantidad={7} alCerrar={alCerrar}>
        {Array.from({ length: 7 }, (_, i) => (
          <article key={i}>Tarjeta {i + 1}</article>
        ))}
      </VentanaColumna>,
    );
    expect(screen.getByRole('dialog', { name: 'Evaluación Recibida' })).toBeInTheDocument();
    expect(screen.getAllByText(/^Tarjeta/)).toHaveLength(7);
    expect(screen.getByText('7')).toBeInTheDocument();
    await usuario.click(screen.getByRole('button', { name: 'Cerrar' }));
    await usuario.keyboard('{Escape}');
    await usuario.click(document.querySelector('.ventana-columna-fondo'));
    expect(alCerrar).toHaveBeenCalledTimes(3);
  });

  it('sin etapa no muestra nada', () => {
    render(<VentanaColumna etapa={null} cantidad={0} alCerrar={() => {}} />);
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});

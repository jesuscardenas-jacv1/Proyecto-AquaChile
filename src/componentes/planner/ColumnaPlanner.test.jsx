import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import ColumnaPlanner, { AGENDADAS_VISIBLES } from './ColumnaPlanner';

const etapa = { id: 'agendada', titulo: 'Entrevista Agendada', icono: 'bi-calendar' };
const tarjetas = (n) => Array.from({ length: n }, (_, i) => <article key={i}>Tarjeta {i + 1}</article>);

describe('ColumnaPlanner', () => {
  it('con límite muestra solo las primeras tarjetas y el botón para ver todas', () => {
    render(
      <MemoryRouter>
        <ColumnaPlanner
          etapa={etapa}
          cantidad={8}
          limite={AGENDADAS_VISIBLES}
          enlaceVerTodos="/planner/entrevistas"
          textoVerTodos="Ver todas las entrevistas agendadas"
        >
          {tarjetas(8)}
        </ColumnaPlanner>
      </MemoryRouter>,
    );
    expect(screen.getAllByText(/^Tarjeta/)).toHaveLength(AGENDADAS_VISIBLES);
    const enlace = screen.getByRole('link', { name: /Ver todas las entrevistas agendadas/ });
    expect(enlace).toHaveAttribute('href', '/planner/entrevistas');
    expect(enlace).toHaveTextContent('+3');
  });

  it('sin límite muestra todas las tarjetas y ningún botón', () => {
    render(
      <MemoryRouter>
        <ColumnaPlanner etapa={etapa} cantidad={8}>
          {tarjetas(8)}
        </ColumnaPlanner>
      </MemoryRouter>,
    );
    expect(screen.getAllByText(/^Tarjeta/)).toHaveLength(8);
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });

  it('con alVerTodos muestra 5 y un botón que abre la ventana con el resto', async () => {
    const alVerTodos = vi.fn();
    render(
      <MemoryRouter>
        <ColumnaPlanner etapa={etapa} cantidad={8} limite={5} alVerTodos={alVerTodos} textoVerTodos="Ver todas las evaluaciones recibidas">
          {tarjetas(8)}
        </ColumnaPlanner>
      </MemoryRouter>,
    );
    expect(screen.getAllByText(/^Tarjeta/)).toHaveLength(5);
    await userEvent.setup().click(screen.getByRole('button', { name: /Ver todas las evaluaciones recibidas/ }));
    expect(alVerTodos).toHaveBeenCalledTimes(1);
  });

  it('con 5 o menos tarjetas no muestra el botón', () => {
    render(
      <MemoryRouter>
        <ColumnaPlanner etapa={etapa} cantidad={3} limite={5} alVerTodos={() => {}}>
          {tarjetas(3)}
        </ColumnaPlanner>
      </MemoryRouter>,
    );
    expect(screen.queryByRole('button')).toBeNull();
  });
});

import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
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
});

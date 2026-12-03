import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import EntrevistasAgendadas from './EntrevistasAgendadas';
import { ProveedorDatos } from '../datos/DatosContext';
import { ProveedorAuth } from '../datos/AuthContext';

const EVALUADORA = { id: 2, nombre: 'Ignacia Valdés', correo: 'evaluador@aquachile.cl', rol: 'evaluador' };

const agendada = (id, fechaEntrevista, horaEntrevista, extra = {}) => ({
  id,
  candidatoId: id,
  cargo: 'Operario',
  familiaCargo: 'Operario',
  fechaSolicitud: '2026-11-01',
  estado: 'En proceso',
  etapa: 'agendada',
  reclutador: 'Javiera Soto',
  fechaEntrevista,
  horaEntrevista,
  modalidadEntrevista: 'Presencial',
  ...extra,
});

const crearDatos = () => ({
  candidatos: [1, 2, 3, 4, 5].map((id) => ({
    id,
    nombre: `Candidato ${id}`,
    correo: `c${id}@correo.cl`,
    telefono: '+56911112222',
    cargo: 'Operario',
    familiaCargo: 'Operario',
  })),
  solicitudes: [
    agendada(1, '2026-12-04', '09:00'),
    agendada(2, '2026-12-03', '15:30', {
      modalidadEntrevista: 'Google Meet',
      enlaceReunion: 'https://meet.google.com/abc-defg-hij',
    }),
    agendada(3, '2026-12-03', '10:00'),
    agendada(4, '2026-11-20', '11:00'),
    { ...agendada(5, null, null), etapa: 'recibida', estado: 'Pendiente' },
  ],
  evaluaciones: [],
});

const renderAgenda = (ruta = '/planner/entrevistas') =>
  render(
    <MemoryRouter initialEntries={[ruta]}>
      <ProveedorAuth usuarioInicial={EVALUADORA}>
        <ProveedorDatos datosIniciales={crearDatos()}>
          <Routes>
            <Route path="/planner/entrevistas" element={<EntrevistasAgendadas />} />
            <Route path="/planner" element={<h1>Planner</h1>} />
          </Routes>
        </ProveedorDatos>
      </ProveedorAuth>
    </MemoryRouter>,
  );

describe('EntrevistasAgendadas', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-12-03T08:00:00'));
  });
  afterEach(() => vi.useRealTimers());

  it('destaca la próxima entrevista con su día y hora', () => {
    renderAgenda();
    const proxima = screen.getByRole('region', { name: 'Próxima entrevista' });
    expect(within(proxima).getByText('Hoy')).toBeInTheDocument();
    expect(within(proxima).getByText('10:00')).toBeInTheDocument();
    expect(within(proxima).getByText('Candidato 3')).toBeInTheDocument();
  });

  it('ordena los días con hoy primero y cada día por hora; las pasadas al final', () => {
    renderAgenda();
    const dias = screen.getAllByRole('region').filter((r) => r.classList.contains('agenda-dia'));
    expect(dias.map((d) => d.getAttribute('aria-label'))).toEqual(['Hoy', 'Mañana', 'Viernes 20 de noviembre']);
    const hoy = within(dias[0]).getAllByRole('listitem');
    expect(hoy.map((fila) => within(fila).getByRole('link', { name: /^Candidato \d$/ }).textContent)).toEqual([
      'Candidato 3',
      'Candidato 2',
    ]);
    expect(within(dias[2]).getByText(/La fecha ya pasó/)).toBeInTheDocument();
    expect(screen.queryByText('Candidato 5')).not.toBeInTheDocument();
  });

  it('muestra el resumen y el botón para unirse a la reunión online', () => {
    renderAgenda();
    expect(screen.getByText('Hoy: 2')).toBeInTheDocument();
    expect(screen.getByText('Próximas: 3')).toBeInTheDocument();
    expect(screen.getByText('Fecha pasada: 1')).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /Unirse a la reunión/ }).length).toBeGreaterThan(0);
  });

  it('filtra por texto y avisa cuando no hay resultados', async () => {
    const usuario = userEvent.setup();
    renderAgenda('/planner/entrevistas?q=Candidato 1');
    expect(screen.getAllByText('Candidato 1').length).toBeGreaterThan(0);
    expect(screen.queryByText('Candidato 3')).not.toBeInTheDocument();
    await usuario.clear(screen.getByRole('searchbox', { name: 'Buscar entrevistas' }));
    await usuario.type(screen.getByRole('searchbox', { name: 'Buscar entrevistas' }), 'nadie');
    expect(screen.getByText('No hay entrevistas agendadas')).toBeInTheDocument();
  });
});

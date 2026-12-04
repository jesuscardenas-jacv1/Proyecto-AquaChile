import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import Candidatos from './Candidatos';
import { ProveedorDatos } from '../datos/DatosContext';
import { datosDePrueba, datosVacios } from '../pruebas/utilidades';

/** Datos de prueba sin solicitudes para María, así se puede eliminar. */
const sinSolicitudesDeMaria = () => {
  const datos = structuredClone(datosDePrueba);
  const maria = datos.candidatos.find((c) => c.nombre === 'María González');
  datos.solicitudes = datos.solicitudes.filter((s) => s.candidatoId !== maria.id);
  return datos;
};

const renderPagina = (datosIniciales, ruta = '/candidatos', estado = undefined) =>
  render(
    <MemoryRouter initialEntries={[{ pathname: ruta, state: estado }]}>
      <ProveedorDatos datosIniciales={structuredClone(datosIniciales)}>
        <Routes>
          <Route path="/candidatos" element={<Candidatos />} />
          <Route path="/candidatos/nuevo" element={<h1>Formulario nuevo candidato</h1>} />
          <Route path="/candidatos/:id/editar" element={<h1>Formulario edición</h1>} />
        </Routes>
      </ProveedorDatos>
    </MemoryRouter>,
  );

describe('Candidatos', () => {
  it('muestra el total de candidatos registrados', () => {
    renderPagina(datosDePrueba);
    expect(screen.getByText(/2 de 2 registrados/)).toBeInTheDocument();
  });

  it('muestra el mensaje de éxito recibido por navegación', () => {
    renderPagina(datosDePrueba, '/candidatos', {
      mensaje: 'Candidato registrado correctamente.',
      tipo: 'success',
    });
    expect(screen.getByText('Candidato registrado correctamente.')).toBeInTheDocument();
  });

  it('permite cerrar el mensaje de éxito', async () => {
    const usuario = userEvent.setup();
    renderPagina(datosDePrueba, '/candidatos', { mensaje: 'Candidato registrado.' });

    await usuario.click(screen.getByRole('button', { name: /cerrar mensaje/i }));
    expect(screen.queryByText('Candidato registrado.')).toBeNull();
  });

  it('pide confirmación antes de eliminar un candidato', async () => {
    const usuario = userEvent.setup();
    renderPagina(sinSolicitudesDeMaria());

    await usuario.click(screen.getAllByRole('button', { name: 'Eliminar' })[0]);
    const ventana = screen.getByRole('alertdialog', { name: 'Eliminar candidato/a' });
    expect(ventana).toHaveTextContent('¿Deseas eliminar a María González?');
    // El foco parte en Cancelar para no eliminar por accidente.
    expect(screen.getByRole('button', { name: /cancelar/i })).toHaveFocus();

    await usuario.click(screen.getByRole('button', { name: /cancelar/i }));
    expect(screen.queryByRole('alertdialog')).toBeNull();
    expect(screen.getByText(/2 de 2 registrados/)).toBeInTheDocument();
  });

  it('elimina el candidato al confirmar', async () => {
    const usuario = userEvent.setup();
    renderPagina(sinSolicitudesDeMaria());

    await usuario.click(screen.getAllByRole('button', { name: 'Eliminar' })[0]);
    await usuario.click(screen.getByRole('button', { name: /sí, eliminar/i }));

    expect(screen.getByText(/1 de 1 registrados/)).toBeInTheDocument();
    expect(screen.queryByRole('alertdialog')).toBeNull();
    expect(screen.getByText('María González fue eliminado/a.')).toBeInTheDocument();
  });

  it('avisa que no se puede eliminar a quien tiene solicitudes asociadas', async () => {
    const usuario = userEvent.setup();
    const datos = structuredClone(datosDePrueba);
    datos.solicitudes = [{ ...(datos.solicitudes[0] ?? {}), id: 900, candidatoId: datos.candidatos[0].id }];
    renderPagina(datos);

    await usuario.click(screen.getAllByRole('button', { name: 'Eliminar' })[0]);
    const ventana = screen.getByRole('alertdialog', { name: 'No se puede eliminar' });
    expect(ventana).toHaveTextContent('tiene 1 solicitud de evaluación asociada');
    expect(screen.queryByRole('button', { name: /sí, eliminar/i })).toBeNull();
    await usuario.keyboard('{Escape}');
    expect(screen.queryByRole('alertdialog')).toBeNull();
  });

  it('invita a registrar un candidato cuando el listado está vacío', () => {
    renderPagina(datosVacios);
    expect(screen.getByText('Aún no hay candidatos registrados en el sistema.')).toBeInTheDocument();
  });

  it('navega al formulario de edición', async () => {
    const usuario = userEvent.setup();
    renderPagina(datosDePrueba);

    await usuario.click(screen.getAllByRole('button', { name: 'Editar' })[0]);
    expect(screen.getByRole('heading', { name: /formulario edición/i })).toBeInTheDocument();
  });

  it('navega al formulario de registro', async () => {
    const usuario = userEvent.setup();
    renderPagina(datosDePrueba);

    await usuario.click(screen.getByRole('button', { name: /nuevo candidato/i }));
    expect(
      screen.getByRole('heading', { name: /formulario nuevo candidato/i }),
    ).toBeInTheDocument();
  });
});

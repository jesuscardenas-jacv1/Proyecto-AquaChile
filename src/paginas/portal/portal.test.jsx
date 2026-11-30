import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Route, Routes } from 'react-router-dom';
import PortalOfertas from './PortalOfertas';
import PortalOferta from './PortalOferta';
import { datosPortal, renderConContexto } from '../../pruebas/utilidades';

const renderPortal = (ruta, subirCv = vi.fn().mockResolvedValue(true)) =>
  renderConContexto(
    <Routes>
      <Route path="/trabaja-con-nosotros" element={<PortalOfertas />} />
      <Route path="/trabaja-con-nosotros/ofertas/:id" element={<PortalOferta subirCv={subirCv} />} />
    </Routes>,
    { ruta, datosIniciales: structuredClone(datosPortal), usuario: null },
  );

async function completarFormulario(usuario, cambios = {}) {
  const datos = {
    nombre: 'Ana Pérez',
    correo: 'ana.perez@correo.cl',
    telefono: '+56911112222',
    ciudad: 'Puerto Montt',
    ...cambios,
  };
  await usuario.type(screen.getByLabelText(/nombre completo/i), datos.nombre);
  await usuario.type(screen.getByLabelText(/correo electrónico/i), datos.correo);
  await usuario.type(screen.getByLabelText(/^teléfono/i), datos.telefono);
  await usuario.type(screen.getByLabelText(/ciudad de residencia/i), datos.ciudad);
  await usuario.click(screen.getByLabelText('No'));
  await usuario.upload(
    screen.getByLabelText(/currículum \(cv\)/i),
    new File(['%PDF'], 'cv_ana.pdf', { type: 'application/pdf' }),
  );
  await usuario.click(screen.getByLabelText(/acepto que aquachile/i));
}

describe('Portal "Trabaja con nosotros"', () => {
  it('lista las ofertas abiertas y filtra por área', async () => {
    const usuario = userEvent.setup();
    renderPortal('/trabaja-con-nosotros');

    expect(screen.getAllByRole('article')).toHaveLength(2);
    await usuario.selectOptions(screen.getByLabelText('Área'), 'Industrial');
    const ofertas = screen.getAllByRole('article');
    expect(ofertas).toHaveLength(1);
    expect(within(ofertas[0]).getByText('Monitor Producción - Planta Calbuco')).toBeInTheDocument();
  });

  it('abre el detalle de una oferta', async () => {
    const usuario = userEvent.setup();
    renderPortal('/trabaja-con-nosotros');

    await usuario.click(screen.getByRole('link', { name: /ver oferta técnico eléctrico/i }));
    expect(screen.getByRole('heading', { level: 1, name: 'Técnico Eléctrico - Puerto Natales' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Postula a esta oferta' })).toBeInTheDocument();
    // Sin sueldo informado se muestra "A convenir"; modalidad y cupos por defecto.
    expect(screen.getByText('Sueldo bruto: A convenir')).toBeInTheDocument();
    expect(screen.getByText('1 vacante')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Funciones principales' })).toBeInTheDocument();
    expect(screen.getByText('Mantener los equipos eléctricos')).toBeInTheDocument();
  });

  it('muestra modalidad, cupos, sueldo y beneficios de la oferta', () => {
    const datos = structuredClone(datosPortal);
    Object.assign(datos.ofertas[0], {
      modalidad: 'Híbrida',
      cupos: 3,
      sueldoMin: 800000,
      sueldoMax: 950000,
      beneficios: ['Bono de turno'],
    });
    renderConContexto(
      <Routes>
        <Route path="/trabaja-con-nosotros/ofertas/:id" element={<PortalOferta subirCv={vi.fn()} />} />
      </Routes>,
      { ruta: `/trabaja-con-nosotros/ofertas/${datos.ofertas[0].id}`, datosIniciales: datos, usuario: null },
    );

    expect(screen.getByText(/· Híbrida/)).toBeInTheDocument();
    expect(screen.getByText('3 vacantes')).toBeInTheDocument();
    expect(screen.getByText('Sueldo bruto: $800.000 a $950.000')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Beneficios' })).toBeInTheDocument();
    expect(screen.getByText('Bono de turno')).toBeInTheDocument();
  });

  it('muestra los errores si el formulario está incompleto', async () => {
    const usuario = userEvent.setup();
    renderPortal('/trabaja-con-nosotros/ofertas/1');

    await usuario.click(screen.getByRole('button', { name: /enviar postulación/i }));
    expect(screen.getByText('Revisa los datos del formulario')).toBeInTheDocument();
    expect(screen.getByText('Adjunta tu currículum.')).toBeInTheDocument();
    expect(screen.getByText(/debes aceptar/i)).toBeInTheDocument();
  });

  it('registra la postulación, envía el CV y confirma', async () => {
    const usuario = userEvent.setup();
    const subirCv = vi.fn().mockResolvedValue(true);
    renderPortal('/trabaja-con-nosotros/ofertas/1', subirCv);

    await completarFormulario(usuario);
    await usuario.click(screen.getByRole('button', { name: /enviar postulación/i }));

    expect(await screen.findByText(/gracias por postular, ana/i)).toBeInTheDocument();
    // Nueva postulación (id 3) con el nombre del postulante para la carpeta.
    expect(subirCv).toHaveBeenCalledWith(3, expect.any(File), 'Ana Pérez');
  });

  it('avisa si el CV no llegó al servidor y permite reintentar', async () => {
    const usuario = userEvent.setup();
    const subirCv = vi.fn().mockResolvedValueOnce(false).mockResolvedValueOnce(true);
    renderPortal('/trabaja-con-nosotros/ofertas/1', subirCv);

    await completarFormulario(usuario);
    await usuario.click(screen.getByRole('button', { name: /enviar postulación/i }));

    expect(await screen.findByText(/gracias por postular, ana/i)).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent(/currículum no se pudo enviar/i);

    await usuario.click(screen.getByRole('button', { name: /reintentar envío/i }));
    expect(subirCv).toHaveBeenCalledTimes(2);
    expect(screen.queryByText(/currículum no se pudo enviar/i)).toBeNull();
  });

  it('avisa si la oferta no existe', () => {
    renderPortal('/trabaja-con-nosotros/ofertas/99');
    expect(screen.getByText('Oferta no disponible')).toBeInTheDocument();
  });
});

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { apiAdmin, apiDatos, apiNotificaciones, apiPerfil, cerrarSesionApi, iniciarSesionApi, obtenerToken } from './api';
import { apiAgente } from './apiAgente';
import {
  contenidoDescriptorOferta,
  documentoCargo,
  eliminarDocumento,
  obtenerCarpeta,
  sincronizarDescriptor,
  subirDescriptorCargo,
  traerCvDePostulacion,
  traerDescriptorDeCargo,
  traerDescriptorDeOferta,
} from './apiDocumentos';

/**
 * Contrato del cliente con el backend: cada función llama a la ruta y el método que documenta
 * Swagger (/api/docs), envía el cuerpo esperado y devuelve la parte de la respuesta que usa la app.
 */
const respuesta = (datos, status = 200) => Promise.resolve(new Response(JSON.stringify(datos), { status }));
const ultimaLlamada = () => {
  const [url, opciones] = fetch.mock.calls.at(-1);
  return {
    ruta: url.replace(/^.*\/api/, ''),
    metodo: opciones?.method ?? 'GET',
    cuerpo: typeof opciones?.body === 'string' ? JSON.parse(opciones.body) : opciones?.body,
  };
};

beforeEach(() => {
  sessionStorage.clear();
  sessionStorage.setItem('aquachile_token_api', 'jwt-de-prueba');
  vi.stubGlobal('fetch', vi.fn());
});
afterEach(() => vi.unstubAllGlobals());

describe('contrato del cliente de datos (api.js)', () => {
  // [nombre, llamada, respuesta del servidor, ruta, método, cuerpo enviado, valor devuelto]
  const casos = [
    ['crearCandidato', () => apiDatos.crearCandidato({ nombre: 'Ana' }), { candidato: { id: 1 } }, '/candidatos', 'POST', { nombre: 'Ana' }, { id: 1 }],
    ['actualizarCandidato', () => apiDatos.actualizarCandidato(1, { nombre: 'Ana' }), { candidato: { id: 1 } }, '/candidatos/1', 'PUT', { nombre: 'Ana' }, { id: 1 }],
    ['eliminarCandidato', () => apiDatos.eliminarCandidato(1), { ok: true }, '/candidatos/1', 'DELETE', undefined, { ok: true }],
    ['crearSolicitud', () => apiDatos.crearSolicitud({ candidatoId: 1 }), { solicitud: { id: 2 } }, '/solicitudes', 'POST', { candidatoId: 1 }, { id: 2 }],
    ['actualizarSolicitud', () => apiDatos.actualizarSolicitud(2, { profesionalResponsable: 'X' }), { solicitud: { id: 2 } }, '/solicitudes/2/estado', 'PATCH', { profesionalResponsable: 'X' }, { id: 2 }],
    ['editarSolicitud', () => apiDatos.editarSolicitud(2, { cargo: 'Y' }), { solicitud: { id: 2 } }, '/solicitudes/2', 'PATCH', { cargo: 'Y' }, { id: 2 }],
    ['moverEtapa', () => apiDatos.moverEtapa(2, 'agendada', { fecha: '2026-12-01' }), { solicitud: { id: 2 } }, '/solicitudes/2/etapa', 'PATCH', { etapa: 'agendada', fecha: '2026-12-01' }, { solicitud: { id: 2 }, avisoReunion: null }],
    ['cerrarSolicitud', () => apiDatos.cerrarSolicitud(2, { motivo: 'Desiste' }), { solicitud: { id: 2 }, avisoReunion: 'Sin calendario' }, '/solicitudes/2/cierre', 'POST', { motivo: 'Desiste' }, { solicitud: { id: 2 }, avisoReunion: 'Sin calendario' }],
    ['reabrirSolicitud', () => apiDatos.reabrirSolicitud(2), { solicitud: { id: 2 } }, '/solicitudes/2/cierre', 'DELETE', undefined, { id: 2 }],
    ['guardarEvaluacion (nueva)', () => apiDatos.guardarEvaluacion(2, { resultado: 'Recomendable' }), { evaluacion: { id: 3 } }, '/evaluaciones', 'POST', { solicitudId: 2, resultado: 'Recomendable' }, { id: 3 }],
    ['guardarEvaluacion (existente)', () => apiDatos.guardarEvaluacion(2, { resultado: 'Recomendable' }, 3), { evaluacion: { id: 3 } }, '/evaluaciones/3', 'PUT', { resultado: 'Recomendable' }, { id: 3 }],
    ['crearOferta', () => apiDatos.crearOferta({ titulo: 'T' }, true), { oferta: { id: 4 } }, '/ofertas', 'POST', { titulo: 'T', publicar: true }, { id: 4 }],
    ['editarOferta', () => apiDatos.editarOferta(4, { titulo: 'T' }, false), { oferta: { id: 4 } }, '/ofertas/4', 'PUT', { titulo: 'T', publicar: false }, { id: 4 }],
    ['cambiarEstadoOferta', () => apiDatos.cambiarEstadoOferta(4, 'Cerrada'), { oferta: { id: 4 } }, '/ofertas/4/estado', 'PATCH', { estado: 'Cerrada' }, { id: 4 }],
    ['postular', () => apiDatos.postular(4, { nombre: 'Ana' }), { postulacion: { id: 5 } }, '/postulaciones', 'POST', { ofertaId: 4, nombre: 'Ana' }, { id: 5 }],
    ['actualizarPostulacion', () => apiDatos.actualizarPostulacion(5, { estado: 'Descartada' }), { postulacion: { id: 5 } }, '/postulaciones/5', 'PATCH', { estado: 'Descartada' }, { id: 5 }],
    ['reiniciar', () => apiDatos.reiniciar(), { ok: true }, '/admin/reiniciar', 'POST', undefined, { ok: true }],
    ['notificaciones.listar', () => apiNotificaciones.listar(), { notificaciones: [] }, '/notificaciones', 'GET', undefined, { notificaciones: [] }],
    ['notificaciones.marcarLeida', () => apiNotificaciones.marcarLeida(7), { ok: true }, '/notificaciones/7/leida', 'PATCH', undefined, { ok: true }],
    ['notificaciones.marcarTodas', () => apiNotificaciones.marcarTodas(), { ok: true }, '/notificaciones/leidas', 'POST', undefined, { ok: true }],
    ['perfil.guardarFoto', () => apiPerfil.guardarFoto('data:image/png'), { foto: 'data:image/png' }, '/auth/perfil/foto', 'PUT', { foto: 'data:image/png' }, 'data:image/png'],
    ['perfil.quitarFoto', () => apiPerfil.quitarFoto(), { ok: true }, '/auth/perfil/foto', 'DELETE', undefined, { ok: true }],
    ['perfil.cambiarContrasena', () => apiPerfil.cambiarContrasena('a', 'b'), { ok: true }, '/auth/contrasena', 'PUT', { actual: 'a', nueva: 'b' }, { ok: true }],
    ['admin.listarUsuarios', () => apiAdmin.listarUsuarios(), { usuarios: [] }, '/admin/usuarios', 'GET', undefined, []],
    ['admin.crearUsuario', () => apiAdmin.crearUsuario({ correo: 'x' }), { usuario: { id: 8 } }, '/admin/usuarios', 'POST', { correo: 'x' }, { id: 8 }],
    ['admin.actualizarUsuario', () => apiAdmin.actualizarUsuario(8, { rol: 'analista' }), { usuario: { id: 8 } }, '/admin/usuarios/8', 'PUT', { rol: 'analista' }, { id: 8 }],
    ['admin.eliminarUsuario', () => apiAdmin.eliminarUsuario(8), { ok: true }, '/admin/usuarios/8', 'DELETE', undefined, { ok: true }],
    ['admin.usoIa', () => apiAdmin.usoIa({ desde: '2026-11-01' }), { uso: { total: 1 } }, '/admin/uso-ia?desde=2026-11-01', 'GET', undefined, { total: 1 }],
    ['admin.conocimiento', () => apiAdmin.conocimiento(), { conocimiento: { perfiles: 2 } }, '/admin/conocimiento', 'GET', undefined, { perfiles: 2 }],
    ['admin.procesarConocimiento', () => apiAdmin.procesarConocimiento(), { ok: true }, '/admin/conocimiento/procesar', 'POST', undefined, { ok: true }],
    ['admin.configIa', () => apiAdmin.configIa(), { configuracion: { tareas: [] } }, '/admin/config-ia', 'GET', undefined, { tareas: [] }],
    ['admin.guardarConfigIa', () => apiAdmin.guardarConfigIa('analizarCv', { esfuerzo: 'alto' }), { vigente: { esfuerzo: 'alto' } }, '/admin/config-ia/analizarCv', 'PUT', { esfuerzo: 'alto' }, { esfuerzo: 'alto' }],
    ['admin.restablecerConfigIa', () => apiAdmin.restablecerConfigIa('analizarCv'), { vigente: {} }, '/admin/config-ia/analizarCv/restablecer', 'POST', undefined, {}],
    ['agente.enviar', () => apiAgente.enviar({ mensaje: 'hola' }), { texto: 'Hola' }, '/agente/mensaje', 'POST', { mensaje: 'hola', foco: null, accion: null }, { texto: 'Hola' }],
    ['agente.avisos', () => apiAgente.avisos(), { noLeidas: 0, avisos: [] }, '/agente/avisos', 'GET', undefined, { noLeidas: 0, avisos: [] }],
    ['agente.marcarLeido', () => apiAgente.marcarLeido(7), { ok: true }, '/notificaciones/7/leida', 'PATCH', undefined, { ok: true }],
    ['agente.marcarTodos', () => apiAgente.marcarTodos(), { ok: true }, '/notificaciones/leidas', 'POST', undefined, { ok: true }],
  ];

  it.each(casos)('%s', async (_nombre, llamar, datos, ruta, metodo, cuerpo, devuelto) => {
    fetch.mockReturnValueOnce(respuesta(datos));
    await expect(llamar()).resolves.toEqual(devuelto);
    expect(ultimaLlamada()).toEqual({ ruta, metodo, cuerpo });
  });

  it('carga lo público y, con sesión, lo que corresponde al rol', async () => {
    fetch.mockImplementation((url) => {
      const ruta = url.replace(/^.*\/api/, '');
      const clave = ruta.split('/')[1];
      return respuesta({ [clave]: [ruta] });
    });
    expect(await apiDatos.cargarPublico()).toEqual({ ofertas: ['/ofertas'] });

    const analista = await apiDatos.cargarTodo('analista');
    expect(analista.ofertas).toEqual(['/ofertas/gestion']);
    expect(analista.postulaciones).toEqual(['/postulaciones']);

    // La psicóloga no ve postulaciones ni borradores, pero sí los cargos.
    const evaluadora = await apiDatos.cargarTodo('evaluador');
    expect(evaluadora.ofertas).toEqual(['/ofertas']);
    expect(evaluadora.postulaciones).toEqual([]);
    expect(evaluadora.cargos).toEqual(['/cargos']);
  });

  it('inicia sesión guardando el token, rechaza credenciales y cierra sesión', async () => {
    sessionStorage.clear();
    fetch.mockReturnValueOnce(respuesta({ token: 'nuevo', usuario: { rol: 'analista' } }));
    expect(await iniciarSesionApi('a@b.cl', 'clave')).toEqual({ ok: true, usuario: { rol: 'analista' } });
    expect(obtenerToken()).toBe('nuevo');

    fetch.mockReturnValueOnce(respuesta({ error: 'Credenciales inválidas.' }, 401));
    expect(await iniciarSesionApi('a@b.cl', 'mala')).toEqual({ ok: false, error: 'Credenciales inválidas.' });

    cerrarSesionApi();
    expect(obtenerToken()).toBeNull();
  });
});

describe('contrato del cliente de documentos (apiDocumentos.js)', () => {
  const casos = [
    ['traerCvDePostulacion', () => traerCvDePostulacion(2, 5, 'Ana'), '/solicitudes/2/documentos/desde-postulacion', { postulacionId: 5, nombreCandidato: 'Ana' }],
    ['traerDescriptorDeOferta', () => traerDescriptorDeOferta(2, 4, 'Ana'), '/solicitudes/2/documentos/desde-oferta', { ofertaId: 4, nombreCandidato: 'Ana' }],
    ['traerDescriptorDeCargo', () => traerDescriptorDeCargo(2, 6, 'Ana'), '/solicitudes/2/documentos/desde-cargo', { cargoId: 6, nombreCandidato: 'Ana' }],
    ['sincronizarDescriptor', () => sincronizarDescriptor(2, 'Ana'), '/solicitudes/2/documentos/sincronizar-descriptor', { nombreCandidato: 'Ana' }],
  ];

  it.each(casos)('%s', async (_nombre, llamar, ruta, cuerpo) => {
    fetch.mockReturnValueOnce(respuesta({ ok: true }));
    await expect(llamar()).resolves.toEqual({ ok: true });
    expect(ultimaLlamada()).toEqual({ ruta, metodo: 'POST', cuerpo });
    expect(fetch.mock.calls[0][1].headers.Authorization).toBe('Bearer jwt-de-prueba');
  });

  it('obtiene la carpeta, elimina archivos y sube el descriptor del cargo', async () => {
    fetch.mockReturnValueOnce(respuesta({ carpeta: { nombre: 'S0002 - Ana' } }));
    expect(await obtenerCarpeta(2, 'Ana')).toEqual({ nombre: 'S0002 - Ana' });
    expect(ultimaLlamada().ruta).toBe('/solicitudes/2/documentos/carpeta');

    fetch.mockReturnValueOnce(respuesta({ ok: true }));
    await eliminarDocumento(2, 'id/con barra');
    expect(ultimaLlamada()).toMatchObject({ ruta: '/solicitudes/2/documentos/id%2Fcon%20barra', metodo: 'DELETE' });

    const archivo = new File(['%PDF'], 'DC.pdf', { type: 'application/pdf' });
    fetch.mockReturnValueOnce(respuesta({ cargo: { id: 6 } }));
    expect(await subirDescriptorCargo({ cargo: 'Jefe Turno', archivo })).toEqual({ id: 6 });
    const { ruta, metodo, cuerpo } = ultimaLlamada();
    expect(metodo).toBe('POST');
    expect(ruta).toBe('/cargos/descriptor?cargo=Jefe+Turno&familiaCargo=&nombre=DC.pdf');
    expect(cuerpo).toBe(archivo);
  });

  it('lee el descriptor de un cargo o de una oferta como archivo', async () => {
    // Según la versión de Node, Response.blob() entrega un Blob sin .text() (el de jsdom):
    // se lee con FileReader en ese caso, igual en Windows, Linux y el CI.
    const leer = (blob) =>
      typeof blob.text === 'function'
        ? blob.text()
        : new Promise((ok, mal) => {
            const lector = new FileReader();
            lector.onload = () => ok(lector.result);
            lector.onerror = mal;
            lector.readAsText(blob);
          });
    fetch.mockImplementation(() => Promise.resolve(new Response('%PDF', { status: 200 })));
    expect(await leer(await documentoCargo({ id: 6, descriptorNombre: 'DC.pdf' }).contenido())).toBe('%PDF');
    expect(ultimaLlamada().ruta).toBe('/cargos/6/descriptor');
    expect(await leer(await contenidoDescriptorOferta({ id: 4 }))).toBe('%PDF');
    expect(ultimaLlamada().ruta).toBe('/ofertas/4/descriptor');
  });
});

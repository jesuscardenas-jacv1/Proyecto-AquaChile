/**
 * Operaciones que completan la documentación OpenAPI (openapi.js las une a la especificación).
 * Perfil y contraseña, documentos de la solicitud, cargos y descriptores, notificaciones,
 * tiempo real, panel de entrevista, IA y administración. Todos los ejemplos son ficticios.
 */

const error = (descripcion, ejemplo) => ({
  description: descripcion,
  content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' }, example: { error: ejemplo } } },
});

const E400 = (ejemplo = 'Datos inválidos.') => error('Validación: faltan datos o tienen formato incorrecto.', ejemplo);
const E401 = error('Sin sesión o token inválido/vencido.', 'Acceso no autorizado: se requiere token de autenticación.');
const E403 = (ejemplo = 'Acceso denegado: su rol no tiene permiso para esta acción.') =>
  error('El rol del usuario no tiene permiso para esta acción.', ejemplo);
const E404 = (ejemplo = 'Recurso no encontrado.') => error('El recurso no existe.', ejemplo);
const E409 = (ejemplo) => error('Conflicto con el estado actual del recurso.', ejemplo);
const E413 = (ejemplo) => error('El contenido supera el tamaño permitido.', ejemplo);
const E429 = error('Demasiadas solicitudes desde la misma IP.', 'Demasiadas solicitudes. Espera unos minutos.');

// Errores comunes de las ayudas de IA (ver backend/src/ia/cliente.js).
const ERRORES_IA = {
  422: error('La IA no pudo procesar el documento o declinó el contenido.', 'La IA no pudo procesar este documento.'),
  429: E429,
  502: error('El servicio de IA no respondió o su respuesta quedó incompleta.', 'El servicio de IA no respondió. Intenta de nuevo.'),
  503: error('La IA no está configurada en el servidor (sin clave).', 'La IA no está configurada en el servidor.'),
};

const ok = (descripcion, esquema = { type: 'object' }, ejemplo) => ({
  description: descripcion,
  content: { 'application/json': { schema: esquema, ...(ejemplo ? { example: ejemplo } : {}) } },
});

const archivo = (descripcion) => ({
  description: descripcion,
  content: { 'application/octet-stream': { schema: { type: 'string', format: 'binary' } } },
});

const cuerpo = (esquema, ejemplo) => ({
  required: true,
  content: { 'application/json': { schema: esquema, ...(ejemplo ? { example: ejemplo } : {}) } },
});

const cuerpoBinario = (tipo = 'application/octet-stream') => ({
  required: true,
  content: { [tipo]: { schema: { type: 'string', format: 'binary' } } },
});

const entero = (nombre = 'id', descripcion = 'Identificador numérico.') => ({
  name: nombre,
  in: 'path',
  required: true,
  description: descripcion,
  schema: { type: 'integer', minimum: 1 },
  example: 1,
});

const consulta = (nombre, esquema, descripcion, requerido = false, ejemplo) => ({
  name: nombre,
  in: 'query',
  required: requerido,
  description: descripcion,
  schema: esquema,
  ...(ejemplo !== undefined ? { example: ejemplo } : {}),
});

const conJwt = [{ bearerAuth: [] }];
const objeto = (propiedades, requeridos) => ({ type: 'object', ...(requeridos ? { required: requeridos } : {}), properties: propiedades });

/** Operación interna: con JWT y 401 documentado. */
const interna = (etiqueta, resumen, { roles, descripcion, ...resto }) => ({
  tags: [etiqueta],
  summary: resumen,
  security: conJwt,
  ...(roles || descripcion
    ? { description: [roles ? `Rol: ${roles}.` : '', descripcion ?? ''].filter(Boolean).join(' ') }
    : {}),
  ...resto,
  responses: { 401: E401, ...resto.responses },
});

const ARCHIVO_EN_CARPETA = objeto({
  ok: { type: 'boolean' },
  carpeta: objeto({ id: { type: 'string' }, nombre: { type: 'string', example: 'S0104 - Constanza Vera Millán' } }),
  archivo: objeto({ id: { type: 'string' }, nombre: { type: 'string' }, categoria: { type: 'string' }, puedeEliminar: { type: 'boolean' } }),
});

const SOLICITUD = entero('id', 'Id de la solicitud.');

const rutas = {
  // ---------------- Autenticación: perfil ----------------
  '/auth/perfil/foto': {
    put: interna('Autenticación', 'Cambiar la foto de perfil propia', {
      requestBody: cuerpo(objeto({ foto: { type: 'string', description: 'Data URL JPG, PNG o WebP' } }, ['foto']), {
        foto: 'data:image/jpeg;base64,/9j/4AAQSk...',
      }),
      responses: { 200: ok('Foto guardada', objeto({ ok: { type: 'boolean' }, foto: { type: 'string' } })), 400: E400('La foto debe ser una imagen JPG, PNG o WebP.') },
    }),
    delete: interna('Autenticación', 'Quitar la foto de perfil (vuelven las iniciales)', {
      responses: { 200: ok('Foto quitada', objeto({ ok: { type: 'boolean' } }), { ok: true }) },
    }),
  },
  '/auth/contrasena': {
    put: interna('Autenticación', 'Cambiar la contraseña propia', {
      descripcion: 'Pide la contraseña actual. La nueva debe ser distinta.',
      requestBody: cuerpo(
        objeto({ actual: { type: 'string', format: 'password' }, nueva: { type: 'string', format: 'password' } }, ['actual', 'nueva']),
        { actual: 'AquaChile2026!', nueva: 'OtraClaveFicticia2026!' },
      ),
      responses: { 200: ok('Contraseña cambiada', objeto({ ok: { type: 'boolean' } })), 400: E400('La contraseña actual no es correcta.'), 404: E404('Usuario no encontrado.') },
    }),
  },

  // ---------------- Ofertas y postulaciones: archivos ----------------
  '/ofertas/{id}/descriptor': {
    get: interna('Ofertas', 'Descargar el descriptor guardado en una oferta antigua', {
      roles: 'analista',
      descripcion: 'Los descriptores nuevos se guardan por cargo (POST /cargos/descriptor).',
      parameters: [entero()],
      responses: { 200: archivo('Descriptor (PDF o Word)'), 403: E403(), 404: E404('La oferta no tiene un descriptor guardado.') },
    }),
  },
  '/postulaciones/{id}/cv': {
    get: interna('Postulaciones', 'Descargar el CV que subió el postulante', {
      roles: 'analista o jefatura',
      parameters: [entero()],
      responses: { 200: archivo('CV (PDF o Word)'), 403: E403(), 404: E404('El postulante no tiene un CV cargado.') },
    }),
  },

  // ---------------- Cargos ----------------
  '/cargos': {
    get: interna('Cargos', 'Cargos con su descriptor guardado', {
      roles: 'analista, evaluador o jefatura',
      responses: {
        200: ok('Cargos', objeto({ cargos: { type: 'array', items: objeto({ id: { type: 'integer' }, nombre: { type: 'string' }, familiaCargo: { type: 'string' }, descriptorNombre: { type: 'string' } }) } }), {
          cargos: [{ id: 1, nombre: 'Jefe Turno', familiaCargo: 'Jefatura', descriptorNombre: 'DC_Jefe_Turno.pdf' }],
        }),
        403: E403(),
      },
    }),
  },
  '/cargos/descriptor': {
    post: interna('Cargos', 'Subir el descriptor de un cargo (lo reutilizan sus ofertas y solicitudes)', {
      roles: 'analista',
      descripcion: 'Crea el cargo si no existe (carpeta C0001 - Cargo) y reemplaza su descriptor.',
      parameters: [
        consulta('cargo', { type: 'string' }, 'Nombre del cargo', true, 'Jefe Turno'),
        consulta('familiaCargo', { type: 'string' }, 'Familia de cargo', false, 'Jefatura'),
        consulta('nombre', { type: 'string' }, 'Nombre del archivo', true, 'DC_Jefe_Turno.pdf'),
      ],
      requestBody: cuerpoBinario(),
      responses: { 201: ok('Descriptor guardado', objeto({ ok: { type: 'boolean' }, cargo: { type: 'object' } })), 400: E400('Tipo de archivo no permitido.'), 403: E403() },
    }),
  },
  '/cargos/{id}/descriptor': {
    get: interna('Cargos', 'Descargar el descriptor de un cargo', {
      roles: 'analista',
      parameters: [entero()],
      responses: { 200: archivo('Descriptor del cargo'), 403: E403(), 404: E404('El cargo no tiene un descriptor guardado.') },
    }),
  },

  // ---------------- Solicitudes: evaluación por solicitud ----------------
  '/evaluaciones/solicitud/{solicitudId}': {
    get: interna('Evaluaciones', 'Evaluación de una solicitud', {
      descripcion: 'Las notas clínicas solo las reciben la psicóloga evaluadora y el administrador.',
      parameters: [entero('solicitudId', 'Id de la solicitud.')],
      responses: { 200: ok('Evaluación', objeto({ ok: { type: 'boolean' }, evaluacion: { type: 'object' } })), 404: E404('No existe evaluación registrada para la solicitud #104.') },
    }),
  },

  // ---------------- Documentos de la solicitud ----------------
  '/solicitudes/{id}/documentos/informe': {
    post: interna('Documentos', 'Generar el PDF oficial del informe psicolaboral', {
      roles: 'evaluador',
      descripcion: 'Lo guarda en la carpeta (reemplaza el anterior). Las observaciones clínicas no se incluyen: el PDF lo ve el analista.',
      parameters: [SOLICITUD],
      requestBody: cuerpo(objeto({ candidato: { type: 'object' }, solicitud: { type: 'object' }, evaluacion: { type: 'object' } }), {
        candidato: { nombre: 'Constanza Vera Millán' },
        solicitud: { id: 104, cargo: 'Jefe Turno' },
        evaluacion: { resultado: 'Recomendado', fechaEvaluacion: '2026-11-30' },
      }),
      responses: { 201: ok('Informe guardado', ARCHIVO_EN_CARPETA), 403: E403('Solo el profesional evaluador puede generar el informe.') },
    }),
  },
  '/solicitudes/{id}/documentos/desde-postulacion': {
    post: interna('Documentos', 'Copiar el CV de la postulación a la carpeta de la solicitud', {
      roles: 'analista',
      parameters: [SOLICITUD],
      requestBody: cuerpo(objeto({ postulacionId: { type: 'integer' }, nombreCandidato: { type: 'string' } }, ['postulacionId']), { postulacionId: 12, nombreCandidato: 'María González Soto' }),
      responses: {
        201: ok('CV copiado', ARCHIVO_EN_CARPETA),
        400: E400('Id de postulación inválido.'),
        403: E403('Solo el analista puede pasar postulaciones a evaluación.'),
        404: E404('La postulación no tiene un currículum guardado en el servidor.'),
      },
    }),
  },
  '/solicitudes/{id}/documentos/desde-oferta': {
    post: interna('Documentos', 'Copiar el descriptor de una oferta antigua a la carpeta', {
      roles: 'analista',
      parameters: [SOLICITUD],
      requestBody: cuerpo(objeto({ ofertaId: { type: 'integer' }, nombreCandidato: { type: 'string' } }, ['ofertaId']), { ofertaId: 9, nombreCandidato: 'María González Soto' }),
      responses: { 201: ok('Descriptor copiado', ARCHIVO_EN_CARPETA), 400: E400('Id de oferta inválido.'), 403: E403(), 404: E404('La oferta no tiene un descriptor guardado.') },
    }),
  },
  '/solicitudes/{id}/documentos/desde-cargo': {
    post: interna('Documentos', 'Copiar el descriptor del cargo a la carpeta', {
      roles: 'analista',
      parameters: [SOLICITUD],
      requestBody: cuerpo(objeto({ cargoId: { type: 'integer' }, nombreCandidato: { type: 'string' } }, ['cargoId']), { cargoId: 1, nombreCandidato: 'María González Soto' }),
      responses: { 201: ok('Descriptor copiado', ARCHIVO_EN_CARPETA), 400: E400('Id de cargo inválido.'), 403: E403(), 404: E404('El cargo no tiene un descriptor guardado.') },
    }),
  },
  '/solicitudes/{id}/documentos/carpeta': {
    post: interna('Documentos', 'Obtener la carpeta de la solicitud (la crea si no existe)', {
      roles: 'analista o evaluador',
      parameters: [SOLICITUD],
      requestBody: cuerpo(objeto({ nombreCandidato: { type: 'string' } }), { nombreCandidato: 'María González Soto' }),
      responses: { 200: ok('Carpeta', objeto({ ok: { type: 'boolean' }, carpeta: { type: 'object' } })), 403: E403() },
    }),
  },
  '/solicitudes/{id}/documentos/sincronizar-descriptor': {
    post: interna('Documentos', 'Dejar en la carpeta el descriptor del cargo actual', {
      roles: 'analista o evaluador',
      descripcion: 'Se usa al corregir el cargo de la solicitud: quita los descriptores anteriores.',
      parameters: [SOLICITUD],
      requestBody: cuerpo(objeto({ nombreCandidato: { type: 'string' } }), { nombreCandidato: 'María González Soto' }),
      responses: { 200: ok('Carpeta sincronizada'), 403: E403() },
    }),
  },
  '/solicitudes/{id}/documentos/{archivoId}/contenido': {
    get: interna('Documentos', 'Descargar un archivo de la carpeta', {
      descripcion: 'La pauta de entrevista es confidencial: a quien no puede verla se le responde 404.',
      parameters: [SOLICITUD, { name: 'archivoId', in: 'path', required: true, schema: { type: 'string' }, description: 'Id del archivo en el almacenamiento' }],
      responses: { 200: archivo('Contenido del archivo'), 404: E404('Archivo no encontrado.') },
    }),
  },
  '/solicitudes/{id}/documentos/{archivoId}': {
    delete: interna('Documentos', 'Eliminar un archivo de la carpeta', {
      descripcion: 'Solo quien gestiona esa categoría: el analista el CV y el descriptor; la psicóloga el informe y la pauta.',
      parameters: [SOLICITUD, { name: 'archivoId', in: 'path', required: true, schema: { type: 'string' } }],
      responses: { 200: ok('Eliminado', objeto({ ok: { type: 'boolean' }, mensaje: { type: 'string' } }), { ok: true, mensaje: 'Documento eliminado.' }), 403: E403('Su perfil no puede eliminar este documento.'), 404: E404('Archivo no encontrado.') },
    }),
  },

  // ---------------- Notificaciones y tiempo real ----------------
  '/notificaciones': {
    get: interna('Notificaciones', 'Notificaciones recientes del usuario y total sin leer', {
      responses: {
        200: ok('Notificaciones', objeto({ noLeidas: { type: 'integer' }, notificaciones: { type: 'array', items: { type: 'object' } } }), {
          noLeidas: 1,
          notificaciones: [{ id: 7, tipo: 'postulacion', titulo: 'Nueva postulación', leida: false }],
        }),
      },
    }),
  },
  '/notificaciones/leidas': {
    post: interna('Notificaciones', 'Marcar todas como leídas', { responses: { 200: ok('Listo', objeto({ ok: { type: 'boolean' } })) } }),
  },
  '/notificaciones/{id}/leida': {
    patch: interna('Notificaciones', 'Marcar una como leída', {
      descripcion: 'La notificación de otro usuario se responde como inexistente.',
      parameters: [entero()],
      responses: { 200: ok('Listo', objeto({ ok: { type: 'boolean' } })), 404: E404('Notificación no encontrada.') },
    }),
  },
  '/eventos': {
    get: interna('Tiempo real', 'Canal en tiempo real (Server-Sent Events)', {
      descripcion:
        'La conexión queda abierta. Llegan eventos `notificacion` (aviso nuevo para el usuario) y `datos` (algo cambió: las pantallas vuelven a traer sus listas). No se puede probar desde Swagger UI.',
      responses: {
        200: {
          description: 'Flujo de eventos',
          content: { 'text/event-stream': { schema: { type: 'string' }, example: 'event: datos\ndata: {"recurso":"solicitudes"}\n\n' } },
        },
      },
    }),
  },

  // ---------------- Panel de entrevista ----------------
  '/entrevistas/{solicitudId}': {
    get: interna('Entrevistas', 'Notas, transcripción en vivo y análisis del CV de la entrevista', {
      roles: 'evaluador',
      descripcion: 'Información confidencial de la psicóloga.',
      parameters: [entero('solicitudId', 'Id de la solicitud.')],
      responses: { 200: ok('Entrevista guardada'), 403: E403(), 404: E404('Solicitud #99 no encontrada.') },
    }),
    put: interna('Entrevistas', 'Guardado automático durante la entrevista', {
      roles: 'evaluador',
      parameters: [entero('solicitudId', 'Id de la solicitud.')],
      requestBody: cuerpo(
        objeto({
          notas: { type: 'string', maxLength: 20000 },
          transcripcion: { type: 'array', items: objeto({ hablante: { type: 'string' }, texto: { type: 'string' } }) },
          preguntas: { type: 'array', items: { type: 'string' }, maxItems: 40 },
          hablantes: { type: 'object', additionalProperties: { type: 'string' } },
          segundosAudio: { type: 'number' },
        }),
        { notas: 'Responde con ejemplos concretos (dato ficticio).', transcripcion: [{ hablante: 'Hablante 1', texto: 'Buenos días.' }], preguntas: [], hablantes: { 'Hablante 1': 'Psicóloga' } },
      ),
      responses: { 200: ok('Guardado'), 403: E403(), 404: E404(), 413: E413('Las notas superan los 20.000 caracteres.') },
    }),
  },

  // ---------------- IA ----------------
  '/ia/postulaciones/{id}/analisis': {
    post: interna('IA', 'Analizar el CV de una postulación contra los requisitos del cargo', {
      roles: 'analista',
      descripcion: 'Guarda el análisis. El % de cumplimiento lo calcula el servidor con pesos fijos. Límite: 20 llamadas cada 10 min por IP.',
      parameters: [entero()],
      responses: { 200: ok('Análisis', objeto({ ok: { type: 'boolean' }, resultado: { $ref: '#/components/schemas/AnalisisCv' } })), 403: E403(), 404: E404('La postulación no tiene un CV cargado.'), ...ERRORES_IA },
    }),
  },
  '/ia/extraer-cv': {
    post: interna('IA', 'Extraer datos de contacto de un CV (no guarda nada)', {
      roles: 'analista',
      parameters: [consulta('nombre', { type: 'string' }, 'Nombre del archivo', false, 'cv-maria.pdf')],
      requestBody: cuerpoBinario(),
      responses: {
        200: ok('Datos sugeridos', objeto({ ok: { type: 'boolean' }, datos: { type: 'object' } }), { ok: true, datos: { nombre: 'María González Soto', correo: 'maria.gonzalez@correo.cl' } }),
        403: E403(),
        ...ERRORES_IA,
      },
    }),
  },
  '/ia/redactar-oferta': {
    post: interna('IA', 'Borrador de oferta (título, descripción y requisitos) desde el descriptor', {
      roles: 'analista',
      requestBody: cuerpo(
        objeto({ cargo: { type: 'string' }, familiaCargo: { type: 'string' }, area: { type: 'string' }, ubicacion: { type: 'string' }, jornada: { type: 'string' }, ofertaId: { type: 'integer' } }, ['cargo']),
        { cargo: 'Jefe Turno', familiaCargo: 'Jefatura', area: 'Industrial', ubicacion: 'Planta Magallanes', jornada: 'Turnos rotativos' },
      ),
      responses: { 200: ok('Borrador', objeto({ ok: { type: 'boolean' }, borrador: objeto({ titulo: { type: 'string' }, descripcion: { type: 'string' }, requisitos: { type: 'array', items: { type: 'string' } } }) })), 400: E400('Indica el cargo para redactar la oferta.'), 403: E403(), ...ERRORES_IA },
    }),
  },
  '/ia/solicitudes/{id}/borrador-evaluacion': {
    post: interna('IA', 'Borrador de evaluación desde las notas de la psicóloga', {
      roles: 'evaluador',
      descripcion: 'Las notas no se guardan. El resultado solo se sugiere: lo marca la psicóloga.',
      parameters: [SOLICITUD],
      requestBody: cuerpo(objeto({ notas: { type: 'string' } }, ['notas']), { notas: 'Responde con ejemplos, buen manejo de equipos (dato ficticio).' }),
      responses: { 200: ok('Borrador de competencias, observaciones y resultado sugerido'), 400: E400('Escribe tus notas de la entrevista (al menos unas líneas) para generar el borrador.'), 409: E409('La solicitud se cerró sin evaluación.'), 403: E403(), 404: E404(), 413: E413('Las notas superan los 20.000 caracteres. Resume o divide el texto.'), ...ERRORES_IA },
    }),
  },
  '/ia/solicitudes/{id}/transcripcion/audio': {
    post: interna('IA', 'Transcribir el audio de la entrevista (Azure AI Speech)', {
      roles: 'evaluador',
      descripcion: 'Exige consentimiento (Ley 21.719). El audio no se guarda: la transcripción queda como pauta confidencial y se proponen notas por competencia.',
      parameters: [
        SOLICITUD,
        consulta('consentimiento', { type: 'string', enum: ['si'] }, 'Consentimiento del candidato', true, 'si'),
        consulta('origen', { type: 'string', enum: ['microfono', 'reunion'] }, 'Micrófono o micrófono + pestaña de la reunión', false, 'microfono'),
      ],
      requestBody: cuerpoBinario('audio/webm'),
      responses: { 200: ok('Transcripción y notas propuestas'), 400: E400('Confirma que el postulante aceptó que se grabe la entrevista.'), 403: E403(), 404: E404(), 413: E413('El audio supera el tamaño permitido (50 MB).'), 415: error('Formato de audio no admitido.', 'El audio debe ser webm, ogg, wav o mp3.'), ...ERRORES_IA },
    }),
  },
  '/ia/solicitudes/{id}/transcripcion': {
    post: interna('IA', 'Cargar una transcripción exportada (.vtt, .docx o .txt) o texto pegado', {
      roles: 'evaluador',
      parameters: [
        SOLICITUD,
        consulta('consentimiento', { type: 'string', enum: ['si'] }, 'Consentimiento del candidato', true, 'si'),
        consulta('nombre', { type: 'string' }, 'Nombre del archivo', false, 'reunion.vtt'),
        consulta('origen', { type: 'string', enum: ['texto'] }, '"texto" si se pegó el texto', false),
      ],
      requestBody: cuerpoBinario(),
      responses: { 200: ok('Transcripción y notas propuestas'), 400: E400(), 403: E403(), 404: E404(), 413: E413('La transcripción supera los 150.000 caracteres. Divide la entrevista en partes.'), ...ERRORES_IA },
    }),
  },
  '/ia/solicitudes/{id}/transcripcion/ultima': {
    get: interna('IA', 'Última transcripción guardada como pauta, con sus notas', {
      roles: 'evaluador',
      parameters: [SOLICITUD],
      responses: { 200: ok('Transcripción'), 403: E403(), 404: E404('Esta solicitud aún no tiene una transcripción guardada.'), 422: error('La pauta guardada no se pudo leer.', 'La pauta guardada no tiene el formato esperado.') },
    }),
  },
  '/ia/voz/token': {
    post: interna('IA', 'Token de Azure Speech de 10 minutos para transcribir en vivo', {
      roles: 'evaluador',
      descripcion: 'La clave de Azure no sale del servidor. Límite: 30 tokens cada 10 min por IP.',
      responses: { 200: ok('Token', objeto({ token: { type: 'string' }, region: { type: 'string', example: 'eastus2' } })), 403: E403(), 429: E429, 503: error('Voz no configurada.', 'La transcripción de voz no está configurada en el servidor.') },
    }),
  },
  '/ia/solicitudes/{id}/entrevista/cierre': {
    post: interna('IA', 'Cerrar la entrevista del panel (pauta y notas por competencia)', {
      roles: 'evaluador',
      descripcion: 'Registra el audio transcrito en vivo para el consumo y, si hay transcripción, la guarda como pauta y propone notas por competencia.',
      parameters: [SOLICITUD],
      requestBody: cuerpo(
        objeto({ transcripcion: { type: 'string' }, notas: { type: 'string' }, segundosAudio: { type: 'number' }, consentimiento: { type: 'boolean' } }),
        { transcripcion: 'Psicóloga: Cuéntame de tu experiencia... (ficticio)', notas: '', segundosAudio: 1800, consentimiento: true },
      ),
      responses: { 200: ok('Entrevista cerrada'), 403: E403(), 404: E404('Solicitud #99 no encontrada.'), 409: E409('La solicitud se cerró sin evaluación.'), ...ERRORES_IA },
    }),
  },

  // ---------------- Administración ----------------
  '/admin/usuarios/{id}': {
    put: interna('Administración', 'Editar usuario de prueba (con contraseña, la reemplaza)', {
      roles: 'admin',
      parameters: [entero()],
      requestBody: cuerpo(
        objeto({ nombre: { type: 'string' }, correo: { type: 'string', format: 'email' }, rol: { type: 'string', enum: ['admin', 'analista', 'evaluador', 'jefatura'] }, cargo: { type: 'string' }, unidad: { type: 'string' }, contrasena: { type: 'string', format: 'password' } }),
        { nombre: 'Carolina Muñoz', correo: 'carolina.munoz@aquachile.cl', rol: 'analista' },
      ),
      responses: { 200: ok('Actualizado'), 400: E400('Debe quedar al menos un administrador.'), 403: E403(), 404: E404('Usuario #99 no encontrado.'), 409: E409('Ya existe un usuario con ese correo.') },
    }),
    delete: interna('Administración', 'Eliminar usuario de prueba', {
      roles: 'admin',
      parameters: [entero()],
      responses: { 200: ok('Eliminado'), 400: E400('No puede eliminar su propio usuario.'), 403: E403(), 404: E404('Usuario #99 no encontrado.') },
    }),
  },
  '/admin/reiniciar': {
    post: interna('Administración', 'Restablecer los datos de demostración', {
      roles: 'admin',
      descripcion: 'Borra todo y vuelve a cargar la semilla, con los 4 usuarios de prueba originales.',
      responses: { 200: ok('Datos restablecidos'), 403: E403() },
    }),
  },
  '/admin/uso-ia': {
    get: interna('Administración', 'Consumo de IA (tokens, audio y costo estimado)', {
      roles: 'admin',
      parameters: [
        consulta('desde', { type: 'string', format: 'date' }, 'Por defecto, el primer día del mes', false, '2026-11-01'),
        consulta('hasta', { type: 'string', format: 'date' }, 'Por defecto, hoy', false, '2026-11-30'),
      ],
      responses: { 200: ok('Consumo por tarea, usuario y día'), 400: E400('La fecha "desde" debe ser anterior o igual a "hasta".'), 403: E403() },
    }),
  },
  '/admin/conocimiento': {
    get: interna('Administración', 'Estado de la base de conocimiento de Marea', {
      roles: 'admin',
      responses: { 200: ok('Perfiles, cola de CV y habilidades por sumar al catálogo'), 403: E403() },
    }),
  },
  '/admin/conocimiento/procesar': {
    post: interna('Administración', 'Encolar los CV que aún no tienen perfil', {
      roles: 'admin',
      responses: { 200: ok('Encolados', objeto({ ok: { type: 'boolean' }, encolados: { type: 'integer' }, conocimiento: { type: 'object' } })), 403: E403() },
    }),
  },
  '/admin/config-ia': {
    get: interna('Administración', 'Configuración de cada ayuda de IA', {
      roles: 'admin',
      descripcion: 'Partes fijas (rol, reglas, límites, esquema), editables (indicaciones, modelo, esfuerzo), originales e historial.',
      responses: { 200: ok('Configuración'), 403: E403() },
    }),
  },
  '/admin/config-ia/{tarea}': {
    put: interna('Administración', 'Cambiar indicaciones, modelo o esfuerzo de una tarea de IA', {
      roles: 'admin',
      descripcion: 'Queda en el historial. El rol, las reglas comunes, los límites y el esquema no se pueden cambiar.',
      parameters: [{ name: 'tarea', in: 'path', required: true, schema: { type: 'string', enum: ['analizarCv', 'extraerDatosCv', 'redactarOferta', 'borradorEvaluacion', 'notasEntrevista', 'perfilCandidato', 'agenteMarea'] } }],
      requestBody: cuerpo(
        objeto({ indicaciones: { type: 'string' }, modelo: { type: 'string', description: '"" usa el modelo del servidor' }, esfuerzo: { type: 'string', enum: ['low', 'medium', 'high'] } }, ['indicaciones']),
        { indicaciones: 'Compara cada requisito con la evidencia del CV y cita el texto que la respalda.', modelo: '', esfuerzo: 'medium' },
      ),
      responses: { 200: ok('Configuración vigente', objeto({ ok: { type: 'boolean' }, vigente: { type: 'object' } })), 400: E400('Nivel de esfuerzo no permitido.'), 403: E403(), 404: E404('Ayuda de IA desconocida.') },
    }),
  },
  '/admin/config-ia/{tarea}/restablecer': {
    post: interna('Administración', 'Volver a la configuración original de una tarea de IA', {
      roles: 'admin',
      parameters: [{ name: 'tarea', in: 'path', required: true, schema: { type: 'string' }, example: 'analizarCv' }],
      responses: { 200: ok('Configuración original'), 403: E403(), 404: E404('Ayuda de IA desconocida.') },
    }),
  },
};

const etiquetas = [
  { name: 'Cargos', description: 'Cargos y su descriptor, reutilizado por ofertas y solicitudes' },
  { name: 'Notificaciones', description: 'Campana del menú' },
  { name: 'Tiempo real', description: 'Avisos y cambios al instante (Server-Sent Events)' },
  { name: 'Entrevistas', description: 'Panel de entrevista de la psicóloga (confidencial)' },
];

module.exports = { rutas, etiquetas };

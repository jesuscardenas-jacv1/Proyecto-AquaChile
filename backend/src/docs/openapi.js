/**
 * Documentación OpenAPI 3 de la API REST de AquaChile (Gestión Psicolaboral).
 * Se publica con Swagger UI en /api/docs y en JSON en /api/docs/openapi.json.
 *
 * Cubre todas las operaciones de la API: autenticación, ofertas, portal de postulación, candidatos,
 * solicitudes, Planner, evaluaciones, documentos, cargos, notificaciones, entrevistas, IA, Marea y
 * administración (las últimas en openapiComplementos.js). La prueba test:docs exige que cada ruta esté aquí.
 * Todos los ejemplos usan datos ficticios.
 */

const error = (descripcion, ejemplo) => ({
  description: descripcion,
  content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' }, example: { error: ejemplo } } },
});

const E400 = (ejemplo = 'Datos inválidos.') => error('Validación: faltan datos o tienen formato incorrecto.', ejemplo);
const E401 = error('Sin sesión o token inválido/vencido.', 'Acceso no autorizado: se requiere token de autenticación.');
const E403 = error('El rol del usuario no tiene permiso para esta acción.', 'Acceso denegado: se requiere uno de los siguientes roles: evaluador.');
const E404 = (ejemplo = 'Recurso no encontrado.') => error('El recurso no existe.', ejemplo);
const E409 = (ejemplo) => error('Conflicto con el estado actual del recurso.', ejemplo);
const E429 = error('Demasiadas solicitudes desde la misma IP.', 'Demasiados intentos. Espera unos minutos.');

const ok = (descripcion, esquema, ejemplo) => ({
  description: descripcion,
  content: { 'application/json': { schema: esquema, ...(ejemplo ? { example: ejemplo } : {}) } },
});

const cuerpo = (esquema, ejemplo, requerido = true) => ({
  required: requerido,
  content: { 'application/json': { schema: esquema, ...(ejemplo ? { example: ejemplo } : {}) } },
});

const id = (nombre = 'id', descripcion = 'Identificador numérico.') => ({
  name: nombre,
  in: 'path',
  required: true,
  description: descripcion,
  schema: { type: 'integer', minimum: 1 },
  example: 1,
});

const ref = (nombre) => ({ $ref: `#/components/schemas/${nombre}` });
const conJwt = [{ bearerAuth: [] }];

const OFERTA_EJEMPLO = {
  titulo: 'Asistente Laboratorio - Planta Alimentos, Pargua',
  area: 'Planta de Alimentos',
  cargo: 'Asistente Laboratorio',
  familiaCargo: 'Técnico B C',
  ubicacion: 'Planta Alimentos Pargua',
  region: 'Los Lagos',
  descripcion: 'Apoyar los análisis de calidad del alimento en planta.',
  requisitos: ['Técnico en laboratorio o química', 'Deseable: experiencia en plantas de alimentos'],
  jornada: 'Turnos rotativos',
  modalidad: 'Presencial',
  cupos: 2,
  funciones: ['Realizar análisis físicos de materias primas y producto terminado', 'Tomar muestras y enviarlas al laboratorio externo'],
  beneficios: ['Bono de turno', 'Casino en planta', 'Transporte de acercamiento'],
  sueldoMin: 650000,
  sueldoMax: 800000,
};

const especificacion = {
  openapi: '3.0.3',
  info: {
    title: 'AquaChile · API de Gestión Psicolaboral',
    version: '1.0.0',
    description: [
      'API REST del MVP de Reclutamiento y Selección de AquaChile (DSY1104 Full Stack II).',
      '',
      '**Autenticación:** `POST /auth/login` entrega un **JWT** (8 h). Pulsa **Authorize** y pega el token',
      'para probar las rutas internas. El rol del token define qué puede hacer cada usuario (RBAC en el backend):',
      '`analista`, `evaluador`, `admin` (pasa todas las restricciones) y `jefatura` (solo lectura).',
      '',
      '**Usuarios de prueba (ficticios):** `analista@aquachile.cl`, `evaluador@aquachile.cl`, `admin@aquachile.cl`,',
      '`jefatura@aquachile.cl` — contraseña `AquaChile2026!`.',
      '',
      '**Errores:** siempre `{ "error": "mensaje" }` con 400 validación, 401 sin sesión, 403 sin permiso,',
      '404 no existe, 409 conflicto de estado y 429 límite de solicitudes.',
    ].join('\n'),
  },
  servers: [{ url: '/api', description: 'Este servidor' }],
  tags: [
    { name: 'Salud', description: 'Estado del servicio' },
    { name: 'Autenticación', description: 'Login con JWT y perfil' },
    { name: 'Ofertas', description: 'Portal público y administración de ofertas laborales' },
    { name: 'Postulaciones', description: 'Postulación pública con CV y bandeja del analista' },
    { name: 'Candidatos', description: 'CRUD de candidatos' },
    { name: 'Solicitudes', description: 'Solicitudes de evaluación psicolaboral y Planner' },
    { name: 'Evaluaciones', description: 'Dictamen de la psicóloga' },
    { name: 'Documentos', description: 'Carpeta privada de cada solicitud' },
    { name: 'IA', description: 'Apoyo con IA: sugiere, no decide' },
    { name: 'Marea', description: 'Agente de reclutamiento' },
    { name: 'Administración', description: 'Usuarios de prueba y datos de demostración' },
  ],
  components: {
    securitySchemes: {
      bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT', description: 'Token de POST /auth/login' },
    },
    schemas: {
      Error: { type: 'object', required: ['error'], properties: { error: { type: 'string' } } },
      Login: {
        type: 'object',
        required: ['correo', 'contrasena'],
        properties: { correo: { type: 'string', example: 'analista@aquachile.cl' }, contrasena: { type: 'string', format: 'password', example: 'AquaChile2026!' } },
      },
      Usuario: {
        type: 'object',
        properties: {
          id: { type: 'integer' },
          nombre: { type: 'string' },
          correo: { type: 'string' },
          rol: { type: 'string', enum: ['analista', 'evaluador', 'admin', 'jefatura'] },
          cargo: { type: 'string' },
        },
      },
      OfertaEntrada: {
        type: 'object',
        required: ['titulo'],
        description:
          'Un borrador solo necesita título; para publicar se exigen área, cargo, familia, ubicación, región, descripción y al menos una función. Sueldo y beneficios son opcionales (sin sueldo, el portal muestra "A convenir").',
        properties: {
          titulo: { type: 'string', minLength: 3 },
          area: { type: 'string' },
          cargo: { type: 'string' },
          familiaCargo: { type: 'string' },
          ubicacion: { type: 'string' },
          region: { type: 'string' },
          descripcion: { type: 'string' },
          requisitos: { type: 'array', items: { type: 'string' } },
          jornada: { type: 'string', example: 'Jornada completa' },
          modalidad: { type: 'string', enum: ['Presencial', 'Híbrida', 'Remota'], default: 'Presencial' },
          cupos: { type: 'integer', minimum: 1, maximum: 50, default: 1, description: 'Vacantes disponibles' },
          funciones: { type: 'array', items: { type: 'string' }, description: 'Funciones principales del cargo' },
          beneficios: { type: 'array', items: { type: 'string' } },
          sueldoMin: { type: 'integer', nullable: true, description: 'Sueldo bruto mensual mínimo, en pesos' },
          sueldoMax: { type: 'integer', nullable: true, description: 'Sueldo bruto mensual máximo, en pesos' },
          publicar: { type: 'boolean', description: 'true para publicarla al guardar' },
        },
      },
      Oferta: {
        allOf: [
          ref('OfertaEntrada'),
          {
            type: 'object',
            properties: {
              id: { type: 'integer' },
              fechaPublicacion: { type: 'string', format: 'date' },
              estado: { type: 'string', enum: ['Borrador', 'Abierta', 'Cerrada'] },
            },
          },
        ],
      },
      PostulacionEntrada: {
        type: 'object',
        required: ['ofertaId', 'nombre', 'correo', 'telefono', 'ciudad', 'origen', 'consentimiento'],
        properties: {
          ofertaId: { type: 'integer' },
          nombre: { type: 'string', minLength: 3 },
          correo: { type: 'string', format: 'email' },
          telefono: { type: 'string', description: '8 a 15 dígitos' },
          ciudad: { type: 'string' },
          origen: { type: 'string', enum: ['Interno', 'Externo'] },
          consentimiento: { type: 'boolean', enum: [true] },
          cvNombre: { type: 'string', description: 'Nombre del CV que se subirá después' },
        },
      },
      Postulacion: {
        type: 'object',
        properties: {
          id: { type: 'integer' },
          ofertaId: { type: 'integer' },
          candidatoId: { type: 'integer' },
          estado: { type: 'string', enum: ['Recibida', 'En evaluación', 'Descartada'] },
          fechaPostulacion: { type: 'string', format: 'date' },
          cvNombre: { type: 'string' },
          solicitudId: { type: 'integer', nullable: true },
        },
      },
      CandidatoEntrada: {
        type: 'object',
        required: ['nombre', 'correo', 'cargo', 'familiaCargo'],
        properties: {
          nombre: { type: 'string' },
          correo: { type: 'string', format: 'email' },
          telefono: { type: 'string' },
          cargo: { type: 'string' },
          familiaCargo: { type: 'string' },
          origen: { type: 'string', enum: ['Interno', 'Externo'] },
        },
      },
      Candidato: { allOf: [{ type: 'object', properties: { id: { type: 'integer' }, rut: { type: 'string' } } }, ref('CandidatoEntrada')] },
      SolicitudEntrada: {
        type: 'object',
        required: ['candidatoId', 'cargo', 'familiaCargo'],
        properties: {
          candidatoId: { type: 'integer' },
          cargo: { type: 'string' },
          familiaCargo: { type: 'string' },
          fechaSolicitud: { type: 'string', format: 'date' },
          tipoEvaluacion: { type: 'string' },
          ubicacion: { type: 'string' },
          reclutador: { type: 'string' },
          profesionalResponsable: { type: 'string', description: 'Psicóloga responsable' },
          observaciones: { type: 'string' },
        },
      },
      Solicitud: {
        allOf: [
          ref('SolicitudEntrada'),
          {
            type: 'object',
            properties: {
              id: { type: 'integer' },
              estado: { type: 'string', enum: ['Pendiente', 'En proceso', 'Finalizada'] },
              etapa: { type: 'string', enum: ['recibida', 'agendada', 'realizada', 'informe'] },
              fechaEntrevista: { type: 'string', format: 'date' },
              horaEntrevista: { type: 'string', example: '10:00' },
              modalidadEntrevista: { type: 'string', example: 'Google Meet' },
              enlaceReunion: { type: 'string' },
            },
          },
        ],
      },
      CambioEtapa: {
        type: 'object',
        required: ['etapa'],
        properties: {
          etapa: { type: 'string', enum: ['recibida', 'agendada', 'realizada', 'informe'] },
          fechaEntrevista: { type: 'string', format: 'date' },
          horaEntrevista: { type: 'string', pattern: '^([01]\\d|2[0-3]):[0-5]\\d$' },
          modalidadEntrevista: { type: 'string', enum: ['Presencial', 'Google Meet', 'Teams'] },
          enlaceReunion: { type: 'string', description: 'https:// de Meet o Teams (opcional)' },
        },
      },
      EvaluacionEntrada: {
        type: 'object',
        required: ['solicitudId', 'resultado', 'observaciones'],
        properties: {
          solicitudId: { type: 'integer' },
          fechaEvaluacion: { type: 'string', format: 'date' },
          resultado: { type: 'string', enum: ['Recomendado', 'Recomendado con observaciones', 'No recomendado'] },
          observaciones: { type: 'string', description: 'Notas clínicas (solo evaluador y admin las ven)' },
          competencias: { type: 'array', items: { type: 'object' } },
        },
      },
      AnalisisCv: {
        type: 'object',
        description: 'La IA clasifica cada requisito; el % lo calcula cumplimiento.js con pesos fijos (obligatorio 2, deseable 1).',
        properties: {
          resumen: { type: 'string' },
          criterios: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                requisito: { type: 'string' },
                tipo: { type: 'string', enum: ['obligatorio', 'deseable'] },
                nivel: { type: 'string', enum: ['cumple', 'parcial', 'sin-evidencia', 'no-evaluable'] },
                evidencia: { type: 'string' },
              },
            },
          },
          cumplimiento: { type: 'object', properties: { porcentaje: { type: 'integer', nullable: true } } },
          preguntasSugeridas: { type: 'array', items: { type: 'string' } },
        },
      },
      MensajeMarea: {
        type: 'object',
        properties: {
          mensaje: { type: 'string', example: 'agenda a Constanza Vera Millán' },
          foco: { type: 'object', description: 'Memoria corta: de quién se está hablando' },
          accion: { type: 'object', description: 'Acción directa de un botón (sin interpretar texto)' },
        },
      },
      RespuestaMarea: {
        type: 'object',
        properties: {
          texto: { type: 'string' },
          tarjetas: { type: 'array', items: { type: 'object' } },
          opciones: { type: 'array', items: { type: 'object' } },
          foco: { type: 'object' },
        },
      },
    },
  },
  paths: {
    '/salud': {
      get: {
        tags: ['Salud'],
        summary: 'Estado del servicio',
        responses: { 200: ok('Servicio operativo', { type: 'object' }, { ok: true, estado: 'operativo' }) },
      },
    },

    // ---------------- Autenticación ----------------
    '/auth/login': {
      post: {
        tags: ['Autenticación'],
        summary: 'Iniciar sesión (entrega el JWT)',
        requestBody: cuerpo(ref('Login'), { correo: 'analista@aquachile.cl', contrasena: 'AquaChile2026!' }),
        responses: {
          200: ok('Token JWT de 8 horas y datos del usuario', {
            type: 'object',
            properties: { ok: { type: 'boolean' }, token: { type: 'string' }, usuario: ref('Usuario') },
          }),
          400: E400('Debe ingresar su correo corporativo y contraseña.'),
          401: error('Credenciales inválidas.', 'Credenciales inválidas. Verifique su correo corporativo y contraseña.'),
        },
      },
    },
    '/auth/perfil': {
      get: {
        tags: ['Autenticación'],
        summary: 'Perfil del usuario de la sesión',
        security: conJwt,
        responses: { 200: ok('Usuario', { type: 'object', properties: { usuario: ref('Usuario') } }), 401: E401 },
      },
    },

    // ---------------- Ofertas ----------------
    '/ofertas': {
      get: {
        tags: ['Ofertas'],
        summary: 'Ofertas publicadas y abiertas (público, sin sesión)',
        responses: { 200: ok('Listado', { type: 'object', properties: { ofertas: { type: 'array', items: ref('Oferta') } } }) },
      },
      post: {
        tags: ['Ofertas'],
        summary: 'Crear oferta (borrador o publicada)',
        security: conJwt,
        description: 'Rol: analista (o admin).',
        requestBody: cuerpo(ref('OfertaEntrada'), { ...OFERTA_EJEMPLO, publicar: true }),
        responses: {
          201: ok('Oferta creada', { type: 'object', properties: { oferta: ref('Oferta') } }),
          400: E400('El título debe tener al menos 3 caracteres.'),
          401: E401,
          403: E403,
        },
      },
    },
    '/ofertas/gestion': {
      get: {
        tags: ['Ofertas'],
        summary: 'Todas las ofertas, incluidos borradores y cerradas',
        security: conJwt,
        description: 'Rol: analista o jefatura.',
        responses: { 200: ok('Listado completo', { type: 'object' }), 401: E401, 403: E403 },
      },
    },
    '/ofertas/{id}': {
      get: {
        tags: ['Ofertas'],
        summary: 'Detalle de una oferta publicada (público)',
        parameters: [id()],
        responses: { 200: ok('Oferta', { type: 'object', properties: { oferta: ref('Oferta') } }), 404: E404('Oferta no encontrada.') },
      },
      put: {
        tags: ['Ofertas'],
        summary: 'Editar oferta',
        security: conJwt,
        parameters: [id()],
        requestBody: cuerpo(ref('OfertaEntrada'), OFERTA_EJEMPLO),
        responses: { 200: ok('Oferta actualizada', { type: 'object' }), 400: E400(), 401: E401, 403: E403, 404: E404('Oferta #99 no encontrada.') },
      },
    },
    '/ofertas/{id}/estado': {
      patch: {
        tags: ['Ofertas'],
        summary: 'Publicar, cerrar o reabrir (despublicar) una oferta',
        security: conJwt,
        description: 'Transiciones: Borrador → Abierta, Abierta → Cerrada, Cerrada → Abierta.',
        parameters: [id()],
        requestBody: cuerpo({ type: 'object', required: ['estado'], properties: { estado: { type: 'string', enum: ['Abierta', 'Cerrada'] } } }, { estado: 'Cerrada' }),
        responses: {
          200: ok('Estado actualizado', { type: 'object' }),
          400: E400('Una oferta en estado Cerrada no puede pasar a Cerrada.'),
          401: E401,
          403: E403,
          404: E404('Oferta #99 no encontrada.'),
        },
      },
    },

    // ---------------- Postulaciones ----------------
    '/postulaciones': {
      post: {
        tags: ['Postulaciones'],
        summary: 'Postular a una oferta (público, sin sesión)',
        description: 'Reutiliza al candidato si el correo ya existe. Luego se sube el CV con POST /postulaciones/{id}/cv.',
        requestBody: cuerpo(ref('PostulacionEntrada'), {
          ofertaId: 9,
          nombre: 'María González Soto',
          correo: 'maria.gonzalez@correo.cl',
          telefono: '+56912345678',
          ciudad: 'Puerto Montt',
          origen: 'Externo',
          consentimiento: true,
          cvNombre: 'cv-maria.pdf',
        }),
        responses: {
          201: ok('Postulación recibida', { type: 'object' }, { ok: true, mensaje: 'Postulación recibida.', postulacion: { id: 12 } }),
          400: E400('Debes aceptar el uso de tus datos en los procesos de selección de AquaChile.'),
          404: E404('La oferta no existe o ya cerró su proceso de postulación.'),
          429: E429,
        },
      },
      get: {
        tags: ['Postulaciones'],
        summary: 'Bandeja de postulaciones',
        security: conJwt,
        description: 'Rol: analista o jefatura.',
        responses: { 200: ok('Listado', { type: 'object', properties: { postulaciones: { type: 'array', items: ref('Postulacion') } } }), 401: E401, 403: E403 },
      },
    },
    '/postulaciones/{id}': {
      patch: {
        tags: ['Postulaciones'],
        summary: 'Pasar a evaluación o descartar',
        security: conJwt,
        parameters: [id()],
        requestBody: cuerpo(
          { type: 'object', properties: { estado: { type: 'string', enum: ['Recibida', 'En evaluación', 'Descartada'] }, solicitudId: { type: 'integer', nullable: true } } },
          { estado: 'En evaluación', solicitudId: 109 },
        ),
        responses: { 200: ok('Postulación actualizada', { type: 'object' }), 400: E400('Estado inválido.'), 401: E401, 403: E403, 404: E404('Postulación #99 no encontrada.') },
      },
    },
    '/postulaciones/{id}/cv': {
      post: {
        tags: ['Postulaciones'],
        summary: 'Subir el CV de la postulación (público, PDF o Word ≤ 5 MB)',
        description: 'Crea la carpeta privada `P0012 - Nombre` y guarda el CV ligado a la postulación y la oferta.',
        parameters: [id(), { name: 'nombre', in: 'query', required: true, schema: { type: 'string' }, example: 'cv-maria.pdf' }],
        requestBody: { required: true, content: { 'application/octet-stream': { schema: { type: 'string', format: 'binary' } } } },
        responses: {
          201: ok('CV guardado', { type: 'object' }),
          400: E400('Tipo de archivo no permitido.'),
          404: E404('La postulación no existe o ya no recibe documentos.'),
          429: E429,
        },
      },
    },

    // ---------------- Candidatos ----------------
    '/candidatos': {
      get: { tags: ['Candidatos'], summary: 'Listar candidatos', security: conJwt, responses: { 200: ok('Listado', { type: 'object' }), 401: E401 } },
      post: {
        tags: ['Candidatos'],
        summary: 'Registrar candidato',
        security: conJwt,
        requestBody: cuerpo(ref('CandidatoEntrada'), {
          nombre: 'Tomás Barrientos Leal',
          correo: 'tomas.barrientos@correo.cl',
          telefono: '+56987654321',
          cargo: 'Operador Grúa Horquilla',
          familiaCargo: 'Operario Calificado',
          origen: 'Externo',
        }),
        responses: { 201: ok('Candidato creado', { type: 'object', properties: { candidato: ref('Candidato') } }), 400: E400('El correo no tiene un formato válido.'), 401: E401, 403: E403 },
      },
    },
    '/candidatos/{id}': {
      get: { tags: ['Candidatos'], summary: 'Detalle de un candidato', security: conJwt, parameters: [id()], responses: { 200: ok('Candidato', { type: 'object' }), 401: E401, 404: E404() } },
      put: {
        tags: ['Candidatos'],
        summary: 'Editar candidato',
        security: conJwt,
        parameters: [id()],
        requestBody: cuerpo(ref('CandidatoEntrada')),
        responses: { 200: ok('Candidato actualizado', { type: 'object' }), 400: E400(), 401: E401, 403: E403, 404: E404() },
      },
      delete: { tags: ['Candidatos'], summary: 'Eliminar candidato (no si tiene solicitudes)', security: conJwt, parameters: [id()], responses: { 200: ok('Eliminado', { type: 'object' }), 401: E401, 403: E403, 404: E404('Candidato #99 no encontrado.'), 409: E409('El candidato tiene solicitudes asociadas.') } },
    },

    // ---------------- Solicitudes ----------------
    '/solicitudes': {
      get: {
        tags: ['Solicitudes'],
        summary: 'Listar y filtrar solicitudes',
        security: conJwt,
        parameters: [
          { name: 'estado', in: 'query', schema: { type: 'string', enum: ['Pendiente', 'En proceso', 'Finalizada'] } },
          { name: 'busqueda', in: 'query', schema: { type: 'string' }, description: 'Candidato, cargo o reclutador' },
          { name: 'responsable', in: 'query', schema: { type: 'string' } },
          { name: 'desde', in: 'query', schema: { type: 'string', format: 'date' } },
          { name: 'hasta', in: 'query', schema: { type: 'string', format: 'date' } },
        ],
        responses: { 200: ok('Listado', { type: 'object', properties: { solicitudes: { type: 'array', items: ref('Solicitud') } } }), 401: E401 },
      },
      post: {
        tags: ['Solicitudes'],
        summary: 'Crear solicitud de evaluación (crea su carpeta S0001 - Nombre)',
        security: conJwt,
        requestBody: cuerpo(ref('SolicitudEntrada'), {
          candidatoId: 1,
          cargo: 'Supervisor Centro de Cultivo',
          familiaCargo: 'Supervisor B',
          fechaSolicitud: '2026-11-30',
                    reclutador: 'Carolina Muñoz',
          profesionalResponsable: 'Ignacia Valdés Ortiz',
        }),
        responses: {
          201: ok('Solicitud creada en estado Pendiente', { type: 'object', properties: { solicitud: ref('Solicitud') } }),
          400: E400('Debe especificar el candidato, el cargo y la familia de cargo.'),
          401: E401,
          403: E403,
          404: E404('El candidato #99 no existe.'),
        },
      },
    },
    '/solicitudes/{id}': {
      get: { tags: ['Solicitudes'], summary: 'Detalle de una solicitud', security: conJwt, parameters: [id()], responses: { 200: ok('Solicitud', { type: 'object' }), 401: E401, 404: E404() } },
      patch: {
        tags: ['Solicitudes'],
        summary: 'Editar datos de la solicitud',
        security: conJwt,
        parameters: [id()],
        requestBody: cuerpo({ type: 'object' }, { observaciones: 'Requiere turno rotativo.' }),
        responses: { 200: ok('Solicitud actualizada', { type: 'object' }), 400: E400(), 401: E401, 403: E403, 404: E404() },
      },
    },
    '/solicitudes/{id}/estado': {
      patch: {
        tags: ['Solicitudes'],
        summary: 'Asignar psicóloga responsable (el estado lo cambia solo el Planner)',
        security: conJwt,
        description: 'Rol: analista asigna; la evaluadora no puede reasignar (403). Enviar otro estado responde 409.',
        parameters: [id()],
        requestBody: cuerpo({ type: 'object', properties: { profesionalResponsable: { type: 'string' } } }, { profesionalResponsable: 'Ignacia Valdés Ortiz' }),
        responses: {
          200: ok('Asignada', { type: 'object' }),
          401: E401,
          403: E403,
          404: E404('Solicitud #99 no encontrada.'),
          409: E409('El estado de la solicitud se gestiona únicamente en el Planner.'),
        },
      },
    },
    '/solicitudes/{id}/etapa': {
      patch: {
        tags: ['Solicitudes'],
        summary: 'Mover en el Planner (agendar, realizada, informe). Cambia el estado.',
        security: conJwt,
        description: 'Rol: evaluador. recibida → Pendiente · agendada/realizada → En proceso · informe → Finalizada. Con "Google Meet" crea el evento en Google Calendar.',
        parameters: [id()],
        requestBody: cuerpo(ref('CambioEtapa'), { etapa: 'agendada', fechaEntrevista: '2026-12-01', horaEntrevista: '10:00', modalidadEntrevista: 'Google Meet' }),
        responses: {
          200: ok('Etapa actualizada', { type: 'object' }),
          400: E400('La hora de la entrevista debe tener el formato HH:MM.'),
          401: E401,
          403: E403,
          404: E404('Solicitud #99 no encontrada.'),
          409: E409('La solicitud se cerró sin evaluación: reábrala para moverla en el Planner.'),
        },
      },
    },
    '/solicitudes/{id}/cierre': {
      post: {
        tags: ['Solicitudes'],
        summary: 'Cerrar sin evaluación (queda Finalizada con motivo)',
        security: conJwt,
        parameters: [id()],
        requestBody: cuerpo({ type: 'object', required: ['motivo'], properties: { motivo: { type: 'string', example: 'No se presentó a la entrevista' }, comentario: { type: 'string' } } }, { motivo: 'Desistió del proceso', comentario: '' }),
        responses: { 200: ok('Cerrada', { type: 'object' }), 400: E400(), 401: E401, 403: E403, 404: E404(), 409: E409('La solicitud ya tiene una evaluación registrada.') },
      },
      delete: {
        tags: ['Solicitudes'],
        summary: 'Reabrir una solicitud cerrada sin evaluación',
        security: conJwt,
        parameters: [id()],
        responses: { 200: ok('Reabierta', { type: 'object' }), 401: E401, 403: E403, 404: E404() },
      },
    },

    // ---------------- Evaluaciones ----------------
    '/evaluaciones': {
      get: { tags: ['Evaluaciones'], summary: 'Listar evaluaciones (sin notas clínicas para jefatura)', security: conJwt, responses: { 200: ok('Listado', { type: 'object' }), 401: E401 } },
      post: {
        tags: ['Evaluaciones'],
        summary: 'Registrar el dictamen (finaliza la solicitud)',
        security: conJwt,
        description: 'Rol: evaluador. Solo con la entrevista realizada.',
        requestBody: cuerpo(ref('EvaluacionEntrada'), {
          solicitudId: 104,
          fechaEvaluacion: '2026-11-30',
          resultado: 'Recomendado',
          observaciones: 'Muestra buen manejo de equipos y seguridad (dato ficticio).',
        }),
        responses: {
          201: ok('Evaluación registrada', { type: 'object' }),
          400: E400('Resultado inválido. Opciones permitidas: Recomendado, Recomendado con observaciones, No recomendado.'),
          401: E401,
          403: E403,
          404: E404('La solicitud #99 no existe.'),
          409: E409('Primero marque la entrevista de la solicitud #104 como realizada en el Planner.'),
        },
      },
    },
    '/evaluaciones/{id}': {
      put: { tags: ['Evaluaciones'], summary: 'Editar evaluación', security: conJwt, parameters: [id()], requestBody: cuerpo(ref('EvaluacionEntrada')), responses: { 200: ok('Actualizada', { type: 'object' }), 400: E400(), 401: E401, 403: E403, 404: E404() } },
    },

    // ---------------- Documentos ----------------
    '/solicitudes/{id}/documentos': {
      get: {
        tags: ['Documentos'],
        summary: 'Archivos de la carpeta privada de la solicitud',
        security: conJwt,
        parameters: [id()],
        responses: { 200: ok('Carpeta y archivos', { type: 'object' }), 401: E401, 403: E403, 404: E404() },
      },
      post: {
        tags: ['Documentos'],
        summary: 'Subir un archivo a la carpeta (CV, descriptor, informe, pauta)',
        security: conJwt,
        parameters: [
          id(),
          { name: 'categoria', in: 'query', required: true, schema: { type: 'string', enum: ['cv', 'descriptor', 'informe', 'pauta'] } },
          { name: 'nombre', in: 'query', required: true, schema: { type: 'string' } },
        ],
        requestBody: { required: true, content: { 'application/octet-stream': { schema: { type: 'string', format: 'binary' } } } },
        responses: { 201: ok('Archivo guardado', { type: 'object' }), 400: E400('Tipo de archivo no permitido.'), 401: E401, 403: E403, 404: E404() },
      },
    },

    // ---------------- IA ----------------
    '/ia/estado': {
      get: { tags: ['IA'], summary: '¿Hay IA disponible en el servidor?', responses: { 200: ok('Estado', { type: 'object' }, { ok: true, disponible: true, modelo: 'claude-opus-5-5', voz: false }) } },
    },
    '/ia/postulaciones/{id}/analisis': {
      get: {
        tags: ['IA'],
        summary: 'Análisis del CV de una postulación (% de cumplimiento y criterios)',
        security: conJwt,
        description: 'Rol: analista o jefatura. La IA sugiere y no decide: no recomienda contratar ni descartar.',
        parameters: [id()],
        responses: { 200: ok('Análisis guardado', { type: 'object', properties: { resultado: ref('AnalisisCv') } }), 401: E401, 403: E403, 404: E404('Esta postulación aún no tiene análisis.') },
      },
    },
    '/ia/solicitudes/{id}/analisis': {
      get: {
        tags: ['IA'],
        summary: 'Análisis del CV ligado a una solicitud (guía de entrevista)',
        security: conJwt,
        parameters: [id()],
        responses: { 200: ok('Análisis', { type: 'object' }), 401: E401, 403: E403, 404: E404() },
      },
    },

    // ---------------- Marea ----------------
    '/agente/mensaje': {
      post: {
        tags: ['Marea'],
        summary: 'Conversar con Marea, el agente de reclutamiento',
        security: conJwt,
        description: 'Interpreta la intención, valida el rol por herramienta y responde con tarjetas. Solo escribe al recibir una acción de confirmación.',
        requestBody: cuerpo(ref('MensajeMarea'), { mensaje: 'agenda a Constanza Vera Millán' }),
        responses: { 200: ok('Respuesta de Marea', ref('RespuestaMarea')), 400: E400(), 401: E401 },
      },
    },
    '/agente/avisos': {
      get: { tags: ['Marea'], summary: 'Avisos recientes del usuario con acciones', security: conJwt, responses: { 200: ok('Avisos', { type: 'object' }), 401: E401 } },
    },

    // ---------------- Administración ----------------
    '/admin/usuarios': {
      get: { tags: ['Administración'], summary: 'Usuarios de prueba', security: conJwt, description: 'Rol: admin.', responses: { 200: ok('Usuarios', { type: 'object' }), 401: E401, 403: E403 } },
      post: {
        tags: ['Administración'],
        summary: 'Crear usuario de prueba',
        security: conJwt,
        requestBody: cuerpo({ type: 'object', required: ['nombre', 'correo', 'rol', 'contrasena'] }),
        responses: { 201: ok('Creado', { type: 'object' }), 400: E400(), 401: E401, 403: E403 },
      },
    },
    '/admin/limpieza': {
      get: {
        tags: ['Administración'],
        summary: 'Vista previa de la limpieza de datos de demostración',
        security: conJwt,
        description: 'Rol: admin. No cambia nada. Lista personas con nombre o correo real, candidatos repetidos y solicitudes repetidas, y devuelve la `propuesta` de ids a borrar.',
        responses: { 200: ok('Propuesta', { type: 'object' }), 401: E401, 403: E403 },
      },
      post: {
        tags: ['Administración'],
        summary: 'Ejecutar la limpieza (con respaldo previo)',
        security: conJwt,
        description: 'Rol: admin. Crea un respaldo completo de la base y borra en una sola transacción los candidatos y solicitudes indicados. Exige `confirmar: "LIMPIAR"`.',
        requestBody: cuerpo({
          type: 'object',
          required: ['candidatos', 'solicitudes', 'confirmar'],
          properties: {
            candidatos: { type: 'array', items: { type: 'integer' } },
            solicitudes: { type: 'array', items: { type: 'integer' } },
            confirmar: { type: 'string', example: 'LIMPIAR' },
          },
        }),
        responses: { 200: ok('Limpieza hecha', { type: 'object' }), 400: E400('Para limpiar envía confirmar: "LIMPIAR".'), 401: E401, 403: E403 },
      },
    },
    '/admin/respaldo': {
      get: { tags: ['Administración'], summary: 'Descargar un respaldo completo de la base', security: conJwt, description: 'Rol: admin. Archivo SQLite.', responses: { 200: { description: 'Archivo .sqlite' }, 401: E401, 403: E403 } },
    },
  },
};

// Operaciones complementarias (perfil, documentos, cargos, notificaciones, IA, administración…).
const complementos = require('./openapiComplementos');

especificacion.tags.push(...complementos.etiquetas);
for (const [ruta, operaciones] of Object.entries(complementos.rutas)) {
  especificacion.paths[ruta] = { ...especificacion.paths[ruta], ...operaciones };
}

module.exports = especificacion;

# Documento técnico · Gestión Psicolaboral AquaChile

MVP académico de **DSY1104 Full Stack II** (Duoc UC). Este documento describe la arquitectura, el modelo de datos,
la API, la seguridad, las integraciones y el despliegue. Complementa el [manual de usuario](MANUAL_USUARIO.md) y el
[informe de pruebas](INFORME_PRUEBAS.md).

## 1. Alcance

Digitaliza el flujo de evaluación psicolaboral de Reclutamiento y Selección:

**Postulación en el portal → Revisión del analista → Solicitud de evaluación → Entrevista (Planner) → Evaluación →
Informe → Consulta e indicadores**

| Requisito del caso | Implementación |
|---|---|
| RF01 Login con usuarios ficticios | `POST /api/auth/login` con JWT; 4 usuarios de prueba |
| RF02–RF03 Registrar, editar y consultar candidatos | `/api/candidatos` y vistas Candidatos |
| RF04–RF05 Solicitud asociada a candidato, con cargo, familia, fecha y responsable | `/api/solicitudes` y Nueva solicitud |
| RF06–RF07 Listado, detalle, búsqueda y filtros | `GET /api/solicitudes?estado=&busqueda=&responsable=&desde=&hasta=` |
| RF08 Estados Pendiente → En proceso → Finalizada | Planner (`PATCH /api/solicitudes/:id/etapa`) y registro de la evaluación |
| RF09 Fecha, observaciones y resultado de la evaluación | `/api/evaluaciones` |
| RF10 Dashboard con indicadores | `src/dominio/indicadores.js` y vista Dashboard |
| Roles que limitan acciones | RBAC en el backend y en la interfaz (4 roles) |
| Persistencia en base de datos | SQLite (`node:sqlite`) |
| Despliegue gratuito | GitHub Pages (frontend) y Azure App Service (backend) |

**Evolución futura incluida como mejora acotada** (el caso la deja fuera del alcance obligatorio):

- análisis de CV con IA;
- transcripción de entrevistas;
- Marea, el agente de reclutamiento;
- carpetas en Google Drive;
- reuniones en Google Meet;
- correos.

Todas son **opcionales**: sin su clave, la app oculta esas opciones y el resto funciona igual.

## 2. Arquitectura

Arquitectura obligatoria del caso: **React + Bootstrap 5 → backend monolítico Node.js → base de datos**. Sin
microservicios ni licencias de pago.

```mermaid
flowchart LR
  subgraph Navegador
    P[Portal público<br>Trabaja con nosotros]
    A[App interna<br>React 18 + Bootstrap 5]
  end
  subgraph "Backend monolítico (Node 22 + Express)"
    R[Rutas REST /api] --> M[Middlewares<br>JWT · RBAC · límites]
    R --> D[(SQLite<br>node:sqlite)]
    R --> S[Almacenamiento<br>local · Drive · Graph]
    R --> T[Tiempo real<br>SSE /api/eventos]
    R --> I[IA opcional<br>Claude · Gemini · Azure Speech]
    R --> C[Correo opcional<br>Resend]
    R --> G[Reuniones opcional<br>Google Calendar/Meet]
  end
  P -- REST/JSON --> R
  A -- REST/JSON + JWT --> R
  T -- eventos --> A
```

- **Frontend (raíz del repo):** React 18 + Vite + Bootstrap 5 + React Router 6. `DatosContext` trabaja en dos modos:
  - **api:** hay backend; los datos se leen y guardan vía `src/servicios/api.js`.
  - **local:** sin backend, como demostración; los datos van en `localStorage`.
- **Backend (`backend/`):** Express monolítico, separado en rutas, middlewares, acceso a datos, formatos de respuesta
  y servicios (almacenamiento, IA, correo, reuniones, agente).
- **Base de datos:** SQLite embebida (`node:sqlite`, sin dependencias nativas). En Azure vive en el disco persistente
  (`BD_RUTA=/home/data/datos.sqlite`).

### 2.1 Estructura del código

```
src/
  paginas/        una vista por ruta (App.jsx define rutas y roles)
  componentes/    layout, comunes, candidatos, solicitudes, evaluacion, dashboard, planner, ofertas, portal, marea, admin
  dominio/        lógica pura y probada: consultas, indicadores, validaciones, planner, ofertas
  datos/          contextos (Auth, Datos), constantes, catálogos y semilla compartida con el backend
  servicios/      clientes de la API, documentos, IA, tiempo real y grabadora
backend/src/
  servidor.js     app Express, montaje de rutas, CORS y arranque
  rutas/          auth, candidatos, solicitudes, evaluaciones, ofertas, postulaciones, documentos, cargos,
                  notificaciones, eventos, entrevistas, ia, agente, admin
  middlewares/    auth (JWT + RBAC), límites por IP, errores
  bd/             conexión, migración, semilla, formatos, eventos, planner, notificaciones
  almacenamiento/ proveedores local, Google Drive y Microsoft Graph
  ia/             Claude, Gemini, Azure Speech, catálogo de tareas, consumo y presupuesto
  agente/         Marea: intérprete, herramientas deterministas y RBAC por herramienta
  conocimiento/   perfiles normalizados de CV y búsquedas para Marea
  docs/           especificación OpenAPI (Swagger UI en /api/docs)
```

La regla del proyecto es que la lógica de negocio va en `src/dominio/` (frontend) y en `backend/src/bd/` o los
servicios (backend), no en los componentes.

## 3. Modelo de datos

```mermaid
erDiagram
  candidatos ||--o{ solicitudes : "tiene"
  solicitudes ||--o| evaluaciones : "dictamen"
  ofertas ||--o{ postulaciones : "recibe"
  candidatos ||--o{ postulaciones : "postula"
  postulaciones |o--o| solicitudes : "pasa a evaluación"
  postulaciones ||--o| analisis_cv : "análisis IA"
  solicitudes ||--o| entrevistas : "panel"
  candidatos ||--o| perfiles_candidato : "perfil CV"
  candidatos ||--o{ habilidades_candidato : ""
```

| Tabla | Contenido |
|---|---|
| `usuarios` | Usuarios de prueba: nombre, correo, alias, rol, contraseña con **bcrypt** |
| `candidatos` | Contacto, origen (interno/externo), cargo, familia y RUT ficticio |
| `solicitudes` | Cargo, familia, fechas, reclutador, psicóloga responsable, estado, etapa del Planner, entrevista, cierre y descriptor |
| `evaluaciones` | Fecha, resultado, observaciones (notas clínicas) y competencias |
| `ofertas` | Aviso del portal: datos, modalidad, cupos, funciones, requisitos, beneficios, sueldo, estado y publicación |
| `postulaciones` | Oferta, candidato, fecha, estado (Recibida, En evaluación, Descartada), CV y solicitud creada |
| `cargos` | Descriptor de cargo guardado una vez por cargo |
| `notificaciones`, `fotos_usuario` | Campana del menú y foto de perfil |
| `entrevistas` | Notas y transcripción en vivo del panel de entrevista (confidencial) |
| `analisis_cv`, `cola_analisis_cv` | Análisis de CV con IA y su cola |
| `uso_ia`, `config_ia`, `config_ia_historial` | Consumo de IA y configuración editable por el administrador |
| `perfiles_candidato`, `habilidades_candidato`, `busqueda_cv` (FTS5), `cola_perfiles` | Base de conocimiento de Marea (sin datos sensibles) |
| `eventos` | Historial del proceso (trazabilidad), sin notas clínicas |

- **Migraciones:** `backend/src/bd/migrar.js` es idempotente. Crea las tablas y agrega columnas nuevas con
  `agregarColumna`, y corre en cada arranque del servidor.
- **Semilla:** `src/datos/semillaBase.js` se comparte entre frontend y backend. Trae 116 candidatos, 108 solicitudes,
  24 ofertas reales del portal público de AquaChile y 8 ficticias cerradas.

### 3.1 Estados y Planner

| Etapa del Planner | Estado de la solicitud |
|---|---|
| `recibida` | Pendiente |
| `agendada`, `realizada` | En proceso |
| `informe` (al registrar la evaluación) o cierre sin evaluación | Finalizada |

El estado no se edita a mano: lo deriva `backend/src/bd/planner.js` (`cambiarEtapa`) y cada cambio queda en `eventos`.

## 4. API REST

- **Base:** `/api` (local `http://localhost:3001/api`, producción `https://aquachile-psicolaboral-api.azurewebsites.net/api`).
- **Documentación interactiva:** **Swagger UI en `/api/docs`** (JSON en `/api/docs/openapi.json`). Tiene las 78
  operaciones, con roles, ejemplos ficticios y errores reales. La prueba `test:docs` falla si una ruta no está
  documentada.
- **Formato:** JSON. Los errores siempre son `{ "error": "mensaje" }`:

| Código | Significado |
|---|---|
| 400 | Validación |
| 401 | Sin sesión |
| 403 | Sin permiso |
| 404 | No existe |
| 409 | Conflicto de estado |
| 413 | Demasiado grande |
| 429 | Límite de solicitudes |
| 422 / 502 / 503 | IA |

![Swagger UI](capturas/21-swagger.png)

| Recurso | Operaciones principales |
|---|---|
| Autenticación | `POST /auth/login`, `GET /auth/perfil`, foto y contraseña |
| Ofertas (públicas y gestión) | `GET /ofertas`, `GET /ofertas/:id`, `GET /ofertas/gestion`, `POST`, `PUT`, `PATCH /:id/estado` |
| Postulaciones | `POST /postulaciones` (pública, con límite por IP), `POST /:id/cv`, `GET`, `PATCH /:id` |
| Candidatos | CRUD en `/candidatos` |
| Solicitudes | `GET` con filtros, `POST`, `PATCH`, `/etapa` (Planner), `/estado` (asignar), `/cierre` |
| Evaluaciones | `GET`, `POST`, `PUT`, `GET /solicitud/:id` |
| Documentos | Carpeta por solicitud: listar, subir, descargar, eliminar, informe PDF |
| IA | Análisis de CV, extraer datos, redactar oferta, borrador de evaluación, transcripción |
| Marea | `POST /agente/mensaje`, `GET /agente/avisos` |
| Administración | Usuarios de prueba, reinicio, consumo y configuración de IA |

## 5. Seguridad y privacidad

- **Autenticación:**
  - JWT firmado con `JWT_SECRETO`, de 8 horas. El secreto es obligatorio en producción y nunca va en el código.
  - Contraseñas con bcrypt.
  - El frontend guarda el token en `sessionStorage`; un 401 cierra la sesión.
- **Autorización (RBAC en el backend):** `requerirRol(...)` protege cada ruta y el administrador pasa todas las
  restricciones. La interfaz oculta las acciones que el rol no puede hacer, pero **quien decide es el servidor**.

| Acción | Analista | Psicóloga | Jefatura | Admin |
|---|---|---|---|---|
| Ofertas y postulaciones | Gestiona | — | Ve | Gestiona |
| Candidatos y solicitudes | Crea y edita | Ve las suyas | Ve | Todo |
| Planner, entrevista y evaluación | Ve el dictamen | Gestiona | Ve | Todo |
| Notas clínicas y pauta de entrevista | **No** | Sí | **No** | Sí |
| Administración | — | — | — | Sí |

- **Datos sensibles:**
  - Las notas clínicas y la pauta solo las reciben la psicóloga y el administrador. Para los demás, la pauta
    «no existe» (404).
  - El informe PDF no incluye notas clínicas.
  - Marea nunca las muestra, y la base de conocimiento no guarda datos sensibles ni permite buscar por ellos.
- **Límites:** 20 llamadas de IA cada 10 minutos por IP, y límite por IP en la postulación pública.
- **Archivos:** se valida el tipo (PDF, Word, imagen, audio según la categoría) y el tamaño. Las carpetas son privadas
  y el navegador descarga a través del backend, nunca directo del proveedor.
- **Datos ficticios:** el repositorio es público. No se versionan `.env`, tokens, llaves ni bases `.sqlite`
  (`.gitignore`), y el zip de entrega revisa que no haya secretos (`npm run entrega`).
- **IA responsable:** la IA solo sugiere. El único número es el % de cumplimiento de requisitos, que calcula el
  servidor con pesos fijos (`backend/src/ia/cumplimiento.js`). No recomienda contratar ni descartar, y la grabación
  de entrevistas exige consentimiento (Ley 21.719) y no guarda el audio.

## 6. Integraciones opcionales

| Integración | Para qué | Variable que la activa |
|---|---|---|
| Anthropic Claude (Opus 5.5) | Análisis de CV, extraer datos, redactar ofertas, borrador de evaluación, notas de entrevista | `ANTHROPIC_API_KEY` |
| Google Gemini | Marea entiende mensajes y lee perfiles de CV, con tope de gasto acumulado | `GEMINI_API_KEY`, `GEMINI_TOPE_USD` |
| Azure AI Speech | Transcripción de entrevistas (el audio no se guarda) | `AZURE_SPEECH_KEY`, `AZURE_SPEECH_REGION` |
| Google Drive / Microsoft Graph | Carpetas de documentos (por defecto, disco local) | `ALMACENAMIENTO=drive\|graph` |
| Google Calendar (Meet) / Teams | Evento con enlace al agendar la entrevista | Cuenta OAuth de Drive; `REUNIONES_TEAMS` |
| Resend | Correos de solicitud nueva, asignación y confirmación de postulación | `RESEND_API_KEY` |

Las pruebas nunca llaman a estos servicios: usan clientes simulados (ver el informe de pruebas).

## 7. Tiempo real

`GET /api/eventos` es un canal **Server-Sent Events** por usuario. Trae dos tipos de evento:

- `notificacion`: aviso al instante en pantalla y en la campana;
- `datos`: tras un cambio, las pantallas vuelven a traer sus listas.

Es en memoria, válido para una sola instancia del backend (plan B1).

## 8. Despliegue (gratuito)

| Parte | Dónde | Cómo |
|---|---|---|
| Frontend | GitHub Pages | `.github/workflows/pages.yml`: al hacer merge a `main` corre pruebas, compila con `VITE_API_URL` y publica |
| Backend | Azure App Service (Linux, Node 22) | `.github/workflows/backend-azure.yml`: corre 12 suites, empaqueta (`backend/scripts/empaquetar-azure.sh`) y despliega con OIDC, sin contraseñas guardadas |

- **Ramas:** `feature/...` o `fix/...` con PR a `main`. No se hace push directo a `main`, porque eso despliega.
- **Configuración:** las claves viven en las *App Settings* de Azure y la plantilla está en `backend/.env.example`.
  CORS permite solo el origen de GitHub Pages (`CORS_ORIGENES`).
- **Arranque:** el servidor migra la BD. Si está vacía la siembra; si ya tiene datos, completa lo que falte de la
  semilla sin pisar ediciones.

## 9. Instalación local

```bash
npm install && npm --prefix backend install
npm run backend:migrar && npm run backend:semilla
npm run backend:dev     # API en http://localhost:3001 (Swagger en /api/docs)
npm run dev             # frontend en http://localhost:5173 (el proxy de Vite reenvía /api al backend)
```

Sin `backend/.env` funciona con almacenamiento local y sin IA. Los usuarios de prueba están en el README.

## 10. Decisiones y limitaciones

- **SQLite embebida:** gratuita y sin servidor aparte, suficiente para el MVP. Al crecer, se migraría a PostgreSQL
  sin cambiar la API.
- **Vitest en vez de Jasmine/Karma:** el docente dejó la herramienta a elección del equipo. Vitest usa los mismos
  conceptos y la cobertura V8.
- **Tiempo real en memoria:** sirve para una instancia; con varias se necesitaría Redis u otro bus.
- **Plan gratuito:** el backend puede tardar unos segundos en responder al despertar.
- **Fuera del alcance:** Power Automate, Copilot, Planner y SharePoint corporativos. Las integraciones de la tabla
  anterior son alternativas gratuitas u opcionales.

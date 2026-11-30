# Informe de pruebas · Gestión Psicolaboral AquaChile

MVP académico de **DSY1104 Full Stack II** (Duoc UC). Este informe resume la estrategia, las herramientas, los
resultados, la cobertura y la trazabilidad de las pruebas con los requisitos del caso. El detalle de la cobertura
está en [COBERTURA.md](COBERTURA.md).

**Fecha de ejecución:** 30-11-2026, sobre la rama `main` (commit `0bfd50c` y siguientes).

## 1. Resumen

| Capa | Archivos de prueba | Pruebas | Resultado | Líneas | Funciones | Ramas |
|---|---|---|---|---|---|---|
| Frontend (React) | 102 | **758** | 758 pasan, 0 fallan | 95,65 % | 85,62 % | 88,71 % |
| Backend (API REST) | 12 suites | **243** | 243 pasan, 0 fallan | 93,35 % | 92,33 % | 81,68 % |
| **Total** | | **1.001** | **100 % pasan** | | | |

Meta de la rúbrica: **85 % de cobertura en cada capa**. La cumplen las líneas y las funciones de ambas capas; las ramas
del backend quedan en 81,7 % (ver §6).

## 2. Estrategia

| Nivel | Qué valida | Herramienta | Dónde |
|---|---|---|---|
| **Unitarias de dominio** | Lógica pura: validaciones, filtros (RF07), indicadores (RF10), Planner, ofertas, fechas | Vitest | `src/dominio/*.test.js` |
| **Componentes y páginas** | Formularios, mensajes de error, permisos por rol en la interfaz, flujos de cada vista | Vitest + Testing Library + user-event | `src/componentes/**`, `src/paginas/**` |
| **Contexto de datos** | Modo API y modo local; errores del servidor (`errorOperacion`) | Vitest con `fetch` simulado | `src/datos/*.test.jsx` |
| **Contrato del cliente** | Cada llamada usa la ruta, el método y el cuerpo que documenta Swagger | Vitest | `src/servicios/contratoApi.test.js` |
| **Integración de la API** | Endpoints reales con BD SQLite sembrada: CRUD, Planner, documentos, IA, ofertas | `node:test` + `fetch` | `backend/src/integracion.test.js` |
| **Seguridad y roles** | JWT, RBAC de los 4 roles, notas clínicas, solo lectura de la jefatura | `node:test` | `roles.test.js`, `middlewares/auth.test.js` |
| **Servicios** | Almacenamiento (local, Drive, Graph), correo, reuniones, IA, Gemini, Marea | `node:test` con clientes simulados | `backend/src/**` |
| **Documentación** | Swagger publicado; cada ruta documentada existe y cada ruta existente está documentada | `node:test` | `backend/src/docs/docs.test.js` |
| **Manuales** | Recorrido de punta a punta en el navegador (§7) | Navegador | Versión local y producción |

**Principios:**

- **Datos ficticios:** las pruebas usan la semilla o datos inventados.
- **Sin servicios reales:** ninguna prueba llama a Claude, Gemini, Azure, Google ni Resend. Se usan dobles
  (`establecerClienteIa`, `establecerClienteGemini`, `establecerTranscriptor`, `establecerClienteCorreo`,
  `establecerReuniones`, `establecerAlmacenamiento`) y `vi.fn` / `vi.stubGlobal('fetch')` en el frontend. Así son
  gratuitas, repetibles y no dependen de la red.
- **Base desechable:** el backend crea una base SQLite temporal, la migra y la siembra. Nunca toca `datos.sqlite`.
- **Cada componente o página nueva lleva su `*.test.jsx` al lado** (regla del proyecto).
- **Herramienta:** el docente dejó la herramienta a elección del equipo. Vitest + Testing Library cubre los mismos
  conceptos de la rúbrica (Jasmine/Karma): suites (`describe`), casos (`it`), aserciones (`expect`), dobles (`vi.fn`,
  `vi.spyOn`) y cobertura (V8).

## 3. Resultados por suite del backend

| Suite (`npm --prefix backend run test:…`) | Pruebas | Qué cubre |
|---|---|---|
| `integracion` | 41 | API usada por el frontend: candidatos, solicitudes, Planner, evaluación, ofertas, postulaciones, documentos, IA, administración |
| `almacenamiento` | 48 | Carpetas y archivos con proveedores local, Google Drive y Graph (simulados); validación de tipo y tamaño |
| `gemini` | 27 | Cliente Gemini, tope de gasto, cola de perfiles y respaldo sin saldo |
| `reuniones` | 25 | Google Calendar/Meet y Teams con respuestas simuladas |
| `ia` | 24 | Tareas de IA, cálculo del % de cumplimiento, errores 422/502/503 |
| `agente` | 22 | Marea: intenciones, RBAC por herramienta, confirmación antes de escribir, nunca llama a Claude |
| `correo` | 17 | Plantillas y envío con Resend simulado; redirección de prueba |
| `perfil` | 16 | Base de conocimiento: catálogos, privacidad, búsquedas y permisos |
| `cola` | 8 | Cola de análisis de CV y reintentos |
| `auth` | 5 | Clave de sesiones (`JWT_SECRETO`) y tokens |
| `roles` | 5 | Permisos de los 4 roles con la BD sembrada |
| `docs` | 5 | Swagger: publicación, rutas documentadas que existen, rutas sin documentar, JWT y 401 |
| **Total** | **243** | 0 fallas |

## 4. Resultados del frontend

758 pruebas en 102 archivos, 0 fallas.

| Área | Archivos | Ejemplos de lo que se prueba |
|---|---|---|
| Páginas (`src/paginas`) | 18 | Login, Dashboard, Candidatos, Solicitudes, Planner, Postulaciones, Ofertas, Informe, Administración, portal |
| Componentes (`src/componentes`) | 51 | Formularios con validaciones, tarjetas del Planner, evaluación por competencias, Marea (14), documentos |
| Dominio (`src/dominio`) | 16 | Validaciones (RUT, correo, teléfono), filtros, indicadores, transiciones del Planner, ofertas y sueldo |
| Datos (`src/datos`) | 7 | Contextos de sesión y datos en modo API y local, catálogos, semilla |
| Servicios (`src/servicios`) | 9 | Cliente de la API (contrato), documentos, IA, tiempo real, grabadora |
| Raíz y scripts | 3 | Rutas y roles de `App`, revisión de secretos del zip de entrega |

## 5. Trazabilidad con los requisitos

| Requisito | Pruebas que lo verifican (ejemplos) |
|---|---|
| **RF01** Login con usuarios ficticios | `paginas/Login.test.jsx` · `datos/AuthContext*.test.jsx` · integración: «los usuarios de admin y jefatura pueden iniciar sesión» · `middlewares/auth.test.js` |
| **RF02** Registrar candidato | `paginas/NuevoCandidato.test.jsx` (validaciones y mensajes) · `dominio/validaciones.test.js` · integración: CRUD de candidatos |
| **RF03** Editar y consultar candidato | `paginas/EditarCandidato.test.jsx` · `paginas/DetalleCandidato.test.jsx` · `paginas/Candidatos.test.jsx` |
| **RF04** Solicitud asociada a candidato | `componentes/solicitudes/FormularioSolicitud.test.jsx` · integración: «pasa una postulación a evaluación: crea la solicitud y la vincula» |
| **RF05** Cargo, familia, fecha y responsable | `FormularioSolicitud.test.jsx` · integración: «asigna y quita la psicóloga responsable» |
| **RF06** Listado y detalle de solicitudes | `paginas/solicitudes.test.jsx` · `paginas/DetalleSolicitud.test.jsx` |
| **RF07** Buscar y filtrar por estado, fecha, cargo o candidato | `dominio/consultas.test.js` · integración: «filtra solicitudes por fecha y por psicóloga responsable (RF07)» |
| **RF08** Estados Pendiente → En proceso → Finalizada | `dominio/planner.test.js` · `paginas/Planner.test.jsx` · integración: «el evaluador mueve la etapa del Planner y el estado se sincroniza» y «el estado solo avanza en el Planner» |
| **RF09** Fecha, observaciones y resultado | `componentes/evaluacion/*.test.jsx` · integración: «la evaluación guarda competencias, visibles para el analista sin las notas clínicas» |
| **RF10** Dashboard con indicadores | `paginas/Dashboard.test.jsx` · `dominio/indicadoresEvaluacion.test.js` |
| **Roles que limitan acciones** | `roles.test.jsx` (interfaz) · `backend/src/roles.test.js` · integración: «la jefatura no puede crear, editar ni cambiar estados», «solo evaluador y admin ven las notas clínicas» |
| **Persistencia en BD** | Integración completa contra SQLite sembrada; semilla y migración probadas (`datos/semilla.test.js`) |
| **Validaciones con mensajes claros** | Pruebas de formularios que verifican el texto del mensaje (por ejemplo, «Indica al menos una función principal del cargo») |
| **Portal y ofertas** | `paginas/portal/portal.test.jsx` · `paginas/Ofertas.test.jsx` · integración: «el analista crea, publica y cierra ofertas; el portal solo ve las abiertas» |
| **API documentada** | `docs/docs.test.js` (78 operaciones) |

## 6. Cobertura

Ver [COBERTURA.md](COBERTURA.md). En resumen:

| Capa | Líneas | Funciones | Ramas | Umbral que hace fallar el comando |
|---|---|---|---|---|
| Frontend | 95,65 % | 85,62 % | 88,71 % | 85 % en todo (`vite.config.js`) |
| Backend | 93,35 % | 92,33 % | 81,68 % | 85 % líneas y funciones; 80 % ramas (`backend/scripts/cobertura.js`) |

Las ramas del backend que faltan son, sobre todo:

- caminos de error de proveedores externos (Drive, Graph, Azure Speech), que dependen de fallas reales;
- combinaciones de mensajes de Marea (`agente/herramientas.js`).

## 7. Pruebas manuales (de punta a punta)

Lista para recorrer el flujo completo en producción (GitHub Pages + Azure) con datos ficticios antes de la
presentación. Las filas con ✅ ya están verificadas, con su evidencia; el resto debe completarlo el equipo al
ejecutarlas.

| # | Caso | Resultado esperado | Resultado |
|---|---|---|---|
| 1 | Postular a una oferta desde el portal, con CV | Postulación en la bandeja y CV en su carpeta | ☐ |
| 2 | Analista revisa la bandeja, ve el CV y pasa a evaluación | Se crea la solicitud con CV y descriptor | ☐ |
| 3 | Psicóloga agenda (Google Meet), marca realizada y registra la evaluación | Pendiente → En proceso → Finalizada | ☐ |
| 4 | Analista abre el informe psicolaboral | Imprimible y sin notas clínicas | ☐ |
| 5 | Jefatura navega por todas las vistas | Solo lectura, sin botones de edición | ☐ |
| 6 | Administrador crea un usuario de prueba y restablece los datos | Usuario creado; semilla restaurada | ☐ |
| 7 | Analista edita una oferta (2 cupos, sueldo $800.000 a $950.000) | El portal muestra «2 vacantes» y el rango | ✅ Local, 29-11-2026 |
| 8 | Portal en el celular (390 px) | Se adapta al ancho | ✅ Captura `capturas/04-portal-movil.png` |
| 9 | Swagger en producción | Documenta todas las operaciones | ✅ `/api/docs/openapi.json`: 79 operaciones, 30-11-2026 |
| 10 | Ofertas del portal en producción | Las 24 tienen funciones principales | ✅ `GET /api/ofertas`, 30-11-2026 |

## 8. Defectos encontrados y corregidos

| Defecto | Cómo se detectó | Corrección |
|---|---|---|
| Tras desplegar los campos de la oferta, las 24 ofertas de producción quedaron sin funciones (sus ids eran distintos a los de la semilla) | Revisión manual de la API en producción | PR #95: se completan por título; prueba de integración con otro id |
| Gemini traducía «tableros de datos» literal y no encontraba candidatos | Uso de Marea con Gemini | PR #92: se le entrega el catálogo de habilidades |
| Sin saldo en Gemini, la cola de perfiles gastaba intentos y perdía CV | Uso con la cuenta de Gemini sin saldo | PR #91: la cola se pausa sin gastar intentos; pruebas en `test:gemini` |
| Las pruebas dependían de ofertas de demostración que pasaron a cerradas | Falla de `test:integracion` al cargar las ofertas reales | Las pruebas reabren las ofertas que usan |

## 9. Cómo reproducir

```bash
npm install && npm --prefix backend install
npm test                                   # frontend (758)
npm run cobertura                          # cobertura de las dos capas, con umbrales
npm --prefix backend run test:integracion  # o cualquier suite del backend (§3)
```

El despliegue del backend corre las 12 suites antes de publicar (`.github/workflows/backend-azure.yml`), y el del
frontend corre `npm test` antes de compilar (`.github/workflows/pages.yml`). **Si una prueba falla, no se despliega.**

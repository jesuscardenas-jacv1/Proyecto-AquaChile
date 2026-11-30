# Cobertura de pruebas

Evidencia de cobertura por capa para la rúbrica (meta: **85 % o más en cada capa**).
Medido el 29-11-2026 sobre `main` + esta rama.

## Resultado

| Capa | Pruebas | Líneas | Funciones | Ramas | Herramienta |
|---|---|---|---|---|---|
| **Frontend** (React, `src/`) | 755 | **95,65 %** | **85,62 %** | **88,71 %** | Vitest + Testing Library, cobertura V8 |
| **Backend** (Node/Express, `backend/src/`) | 242 | **93,06 %** | **92,19 %** | 81,51 % | `node:test`, cobertura V8 |

Las líneas y las funciones superan el 85 % en las dos capas. En el backend, las ramas quedan en 81,5 %. La mayor
parte de lo que falta está en `agente/herramientas.js` (Marea), en las rutas de IA y en los proveedores externos
(Drive, Graph, Azure Speech), cuyos caminos de error dependen de servicios reales.

## Cómo reproducirlo

```bash
npm install && npm --prefix backend install
npm run cobertura          # las dos capas, una tras otra
```

O cada capa por separado:

```bash
npm run test:coverage                     # frontend: tabla en consola + HTML en cobertura/index.html
npm --prefix backend run test:cobertura   # backend: tabla en consola + backend/cobertura/lcov.info
```

- **Frontend:** `vite.config.js` define los umbrales (85 % en sentencias, líneas, funciones y ramas). Si alguno baja, el comando falla.
- **Backend:** `backend/scripts/cobertura.js` crea una base SQLite desechable, la migra y la siembra. Luego corre las 12 suites
  (las mismas del despliegue a Azure), una tras otra. Falla si las líneas o las funciones bajan de 85 %, o las ramas de 80 %.
- **Sin servicios reales:** ninguna prueba llama a Claude, Gemini, Resend, Google ni Azure. Se usan clientes simulados
  (`establecerClienteIa`, `establecerClienteGemini`, `establecerClienteCorreo`, `establecerTranscriptor`, etc.).
- **Fuera de la medición:** los archivos de prueba, `src/main.jsx` y las utilidades de prueba. En el backend tampoco se mide la
  semilla compartida con el frontend (`src/datos`), que ya mide la capa de frontend.

## Qué cubren las pruebas

| Capa | Suites principales |
|---|---|
| Frontend | Páginas y componentes (cada uno con su `*.test.jsx`), lógica de dominio (`src/dominio`), contextos de datos y sesión, y el contrato del cliente de la API (`src/servicios/contratoApi.test.js`: ruta, método y respuesta de cada llamada) |
| Backend | Integración de la API REST con JWT (`integracion`), permisos de los 4 roles (`roles`), autenticación, almacenamiento de documentos, IA, Gemini y cola de perfiles, Marea, base de conocimiento, correo, reuniones y Swagger (`docs`) |

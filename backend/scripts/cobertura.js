/**
 * Cobertura del backend: corre todas las suites de node:test sobre una base de pruebas
 * desechable (migrada y sembrada) y mide la cobertura con el motor de Node (V8).
 * Ejecutar con: npm --prefix backend run test:cobertura
 *
 * - Muestra la tabla por archivo en la consola y deja backend/cobertura/lcov.info.
 * - Falla si las líneas o las funciones bajan de 85 %, o las ramas de 80 %.
 * - Usa clientes simulados (IA, correo, Gemini, calendario): no llama a servicios externos.
 */
const { spawnSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const RAIZ = path.join(__dirname, '..');
const SALIDA = path.join(RAIZ, 'cobertura');
const UMBRALES = { lines: 85, functions: 85, branches: 80 };

// Mismas suites que corre el despliegue (.github/workflows/backend-azure.yml).
const SUITES = [
  'src/almacenamiento/almacenamiento.test.js',
  'src/middlewares/auth.test.js',
  'src/roles.test.js',
  'src/integracion.test.js',
  'src/ia/ia.test.js',
  'src/ia/colaAnalisis.test.js',
  'src/reuniones/reuniones.test.js',
  'src/correo/correo.test.js',
  'src/agente/agente.test.js',
  'src/conocimiento/conocimiento.test.js',
  'src/ia/gemini.test.js',
  'src/docs/docs.test.js',
  'src/bd/limpieza.test.js',
];

const temporal = fs.mkdtempSync(path.join(os.tmpdir(), 'aquachile-cobertura-'));
const entorno = { ...process.env, BD_RUTA: path.join(temporal, 'pruebas.sqlite') };
const correr = (argumentos) => spawnSync(process.execPath, argumentos, { cwd: RAIZ, env: entorno, stdio: 'inherit' });

try {
  for (const paso of ['src/bd/migrar.js', 'src/bd/semilla.js']) {
    if (correr([paso]).status !== 0) throw new Error(`Falló ${paso}`);
  }
  fs.mkdirSync(SALIDA, { recursive: true });
  const { status } = correr([
    '--test',
    '--test-concurrency=1', // una suite a la vez: comparten la base de pruebas
    '--experimental-test-coverage',
    '--test-coverage-exclude=**/*.test.js',
    '--test-coverage-exclude=../src/**', // datos de la semilla compartidos con el frontend
    `--test-coverage-lines=${UMBRALES.lines}`,
    `--test-coverage-functions=${UMBRALES.functions}`,
    `--test-coverage-branches=${UMBRALES.branches}`,
    '--test-reporter=spec',
    '--test-reporter-destination=stdout',
    '--test-reporter=lcov',
    `--test-reporter-destination=${path.join(SALIDA, 'lcov.info')}`,
    ...SUITES,
  ]);
  process.exitCode = status ?? 1;
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  fs.rmSync(temporal, { recursive: true, force: true });
}

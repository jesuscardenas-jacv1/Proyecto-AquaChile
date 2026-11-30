/**
 * Arma el zip de entrega del proyecto (frontend + backend) sin secretos.
 * Ejecutar con: npm run entrega   →   entrega/AquaChile-Psicolaboral-<fecha>-<commit>.zip
 *
 * - Se arma con `git archive` desde el último commit: entra solo lo versionado, así que nunca
 *   entran .env, node_modules, bases *.sqlite, tokens ni llaves (están en .gitignore).
 *   Los cambios sin commit NO entran (se avisa).
 * - Antes de crear el zip revisa los archivos y su contenido: si encuentra un archivo prohibido
 *   o algo con forma de clave (Anthropic, Gemini/Google, Resend, GitHub, llaves privadas,
 *   JWT_SECRETO con valor), se detiene y no genera nada.
 * Funciona en macOS, Linux y Windows (solo necesita git y Node).
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const DESTINO = path.join(RAIZ, 'entrega');
const NOMBRE = 'AquaChile-Psicolaboral';

const git = (...argumentos) => execFileSync('git', argumentos, { cwd: RAIZ, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });

/** Archivos que nunca deben ir en la entrega (el .env.example sí: no tiene valores). */
export const ARCHIVOS_PROHIBIDOS = [
  [/(^|\/)\.env(\.(?!example$)[^/]*)?$/, 'archivo .env con variables reales'],
  [/(^|\/)node_modules\//, 'dependencias (node_modules)'],
  [/\.sqlite(-wal|-shm)?$/, 'base de datos SQLite'],
  [/(^|\/)credenciales-[^/]*\.json$/, 'llave de cuenta de servicio'],
  [/(^|\/)\.gdrive-token\.json$/, 'token de Google Drive'],
  [/\.(pem|key|p12|pfx)$/, 'llave o certificado'],
  [/(^|\/)Documentación\//, 'material interno de AquaChile'],
];

/** Contenido con forma de secreto. */
export const PATRONES_SECRETOS = [
  [/sk-ant-[A-Za-z0-9_-]{20,}/, 'clave de Anthropic'],
  [/AIza[0-9A-Za-z_-]{35}/, 'clave de Google/Gemini'],
  [/\bre_[A-Za-z0-9]{8,}_[A-Za-z0-9]{8,}/, 'clave de Resend'],
  [/\bgh[pousr]_[A-Za-z0-9]{30,}/, 'token de GitHub'],
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, 'llave privada'],
  [/^[ \t]*JWT_SECRETO[ \t]*=[ \t]*\S{8,}/m, 'JWT_SECRETO con valor'],
  [/^[ \t]*(ANTHROPIC_API_KEY|GEMINI_API_KEY|RESEND_API_KEY|AZURE_SPEECH_KEY|GDRIVE_REFRESH_TOKEN|GRAPH_CLIENT_SECRET)[ \t]*=[ \t]*\S{8,}/m, 'variable de clave con valor'],
];

/** Problemas encontrados en una lista de { ruta, contenido }. */
export function revisar(archivos) {
  const problemas = [];
  for (const { ruta, contenido } of archivos) {
    const prohibido = ARCHIVOS_PROHIBIDOS.find(([patron]) => patron.test(ruta));
    if (prohibido) problemas.push(`${ruta}: ${prohibido[1]}`);
    const secreto = contenido && PATRONES_SECRETOS.find(([patron]) => patron.test(contenido));
    if (secreto) problemas.push(`${ruta}: contiene ${secreto[1]}`);
  }
  return problemas;
}

const esTexto = (buffer) => !buffer.subarray(0, 8000).includes(0);

function principal() {
  const commit = git('rev-parse', '--short', 'HEAD').trim();
  const pendientes = git('status', '--porcelain', '--untracked-files=no').trim();
  if (pendientes) {
    console.warn('⚠️  Hay cambios sin commit: el zip lleva solo lo que está en el último commit.\n');
  }

  const rutas = git('ls-tree', '-r', '--name-only', '-z', 'HEAD').split('\0').filter(Boolean);
  const archivos = rutas.map((ruta) => {
    const contenido = execFileSync('git', ['show', `HEAD:${ruta}`], { cwd: RAIZ, maxBuffer: 64 * 1024 * 1024 });
    return { ruta, contenido: esTexto(contenido) ? contenido.toString('utf8') : '' };
  });

  const problemas = revisar(archivos);
  if (problemas.length) {
    console.error(`❌ No se generó el zip. Se encontraron posibles secretos:\n  ${problemas.join('\n  ')}`);
    process.exit(1);
  }

  const fecha = new Date().toISOString().slice(0, 10);
  const zip = path.join(DESTINO, `${NOMBRE}-${fecha}-${commit}.zip`);
  fs.mkdirSync(DESTINO, { recursive: true });
  git('archive', '--format=zip', `--prefix=${NOMBRE}/`, '-o', zip, 'HEAD');

  const megas = (fs.statSync(zip).size / 1024 / 1024).toFixed(1);
  console.log(`✅ ${path.relative(RAIZ, zip)} (${rutas.length} archivos, ${megas} MB)`);
  console.log('   Sin .env, node_modules, bases de datos, tokens ni llaves. Revisión de secretos: sin hallazgos.');
  console.log('   Para usarlo: npm install && npm --prefix backend install (ver README.md).');
}

// Solo se ejecuta al llamarlo directo (la prueba importa revisar() sin generar el zip).
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) principal();

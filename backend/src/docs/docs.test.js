/**
 * Pruebas de la documentación OpenAPI (Swagger UI en /api/docs).
 * Comprueban que se publica y que cada ruta documentada existe de verdad en la API.
 * Usan una BD temporal (no tocan datos.sqlite). Ejecutar con: npm run test:docs
 */
const fs = require('fs');
const os = require('os');
const path = require('path');

const temporal = fs.mkdtempSync(path.join(os.tmpdir(), 'docs-'));
process.env.BD_RUTA = path.join(temporal, 'docs.sqlite');
process.env.ALMACENAMIENTO = 'local';
process.env.ALMACENAMIENTO_LOCAL_RUTA = path.join(temporal, 'documentos');
process.env.REUNIONES_GOOGLE = 'no';
process.env.IA_ANALISIS_AUTOMATICO = 'no';

const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const especificacion = require('./openapi');

describe('documentación OpenAPI', () => {
  let servidor;
  let base;

  before(async () => {
    await require('../bd/semilla').sembrar({ silencioso: true });
    servidor = require('../servidor').listen(0);
    base = `http://localhost:${servidor.address().port}`;
  });
  after(() => {
    servidor.close();
    require('../bd/conexion').close();
    fs.rmSync(temporal, { recursive: true, force: true });
  });

  it('es OpenAPI 3 con seguridad JWT y los recursos del caso', () => {
    assert.match(especificacion.openapi, /^3\./);
    assert.equal(especificacion.components.securitySchemes.bearerAuth.bearerFormat, 'JWT');
    for (const ruta of ['/auth/login', '/ofertas', '/ofertas/{id}/estado', '/postulaciones', '/postulaciones/{id}/cv',
      '/candidatos/{id}', '/solicitudes', '/solicitudes/{id}/etapa', '/evaluaciones', '/agente/mensaje']) {
      assert.ok(especificacion.paths[ruta], `falta ${ruta}`);
    }
  });

  it('cada operación tiene resumen y respuestas, y las internas piden JWT y documentan 401', () => {
    for (const [ruta, metodos] of Object.entries(especificacion.paths)) {
      for (const [metodo, op] of Object.entries(metodos)) {
        assert.ok(op.summary, `${metodo} ${ruta} sin resumen`);
        assert.ok(Object.keys(op.responses).length, `${metodo} ${ruta} sin respuestas`);
        if (op.security) assert.ok(op.responses[401], `${metodo} ${ruta} no documenta 401`);
      }
    }
  });

  it('publica Swagger UI en /api/docs y el JSON en /api/docs/openapi.json', async () => {
    const ui = await fetch(`${base}/api/docs/`);
    assert.equal(ui.status, 200);
    assert.match(await ui.text(), /swagger-ui/i);
    const json = await fetch(`${base}/api/docs/openapi.json`);
    assert.equal(json.status, 200);
    assert.equal((await json.json()).info.title, especificacion.info.title);
  });

  it('cada ruta de la API está documentada (toda ruta nueva debe agregarse a Swagger)', () => {
    // Prefijos tal como servidor.js monta cada archivo de rutas.
    const servidor = fs.readFileSync(path.join(__dirname, '..', 'servidor.js'), 'utf8');
    const archivos = Object.fromEntries(
      [...servidor.matchAll(/const (\w+) = require\('\.\/(rutas\/[^']+)'\)/g)].map(([, variable, archivo]) => [variable, archivo]),
    );
    const montajes = [...servidor.matchAll(/app\.use\('\/api([^']*)',\s*(\w+)\)/g)].filter(([, , variable]) => archivos[variable]);
    assert.ok(montajes.length >= 10, 'no se encontraron los montajes de rutas en servidor.js');

    const documentadas = new Set(
      Object.entries(especificacion.paths).flatMap(([ruta, metodos]) => Object.keys(metodos).map((metodo) => `${metodo.toUpperCase()} ${ruta}`)),
    );
    const sinDocumentar = montajes.flatMap(([, prefijo, variable]) =>
      require(path.join('..', archivos[variable])).stack
        .filter((capa) => capa.route)
        .flatMap((capa) =>
          Object.keys(capa.route.methods).map((metodo) => {
            const ruta = `${prefijo}${capa.route.path}`.replace(/\/$/, '').replace(/:(\w+)/g, '{$1}');
            return `${metodo.toUpperCase()} ${ruta}`;
          }),
        )
        .filter((operacion) => !documentadas.has(operacion)),
    );
    assert.deepEqual(sinDocumentar, [], `rutas sin documentar en src/docs/openapi.js:\n${sinDocumentar.join('\n')}`);
  });

  it('todas las rutas documentadas existen en la API (ninguna responde «Ruta no encontrada»)', async () => {
    for (const [ruta, metodos] of Object.entries(especificacion.paths)) {
      for (const [metodo, op] of Object.entries(metodos)) {
        const url = `${base}/api${ruta.replace(/\{[^}]+\}/g, '1')}`;
        // Sin token: las internas responden 401 antes de tocar datos; las públicas validan el cuerpo vacío.
        const res = await fetch(url, { method: metodo.toUpperCase(), headers: { 'Content-Type': 'application/json' }, body: metodo === 'get' ? undefined : '{}' });
        const cuerpo = await res.text();
        assert.doesNotMatch(cuerpo, /Ruta no encontrada/, `${metodo.toUpperCase()} ${ruta} no existe en la API`);
        if (op.security) assert.equal(res.status, 401, `${metodo.toUpperCase()} ${ruta} debería exigir JWT`);
      }
    }
  });
});

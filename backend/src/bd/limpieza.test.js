/**
 * Pruebas de la limpieza de datos de demostración. Usan una BD temporal (no tocan datos.sqlite).
 * Ejecutar con: npm run test:limpieza
 */
const fs = require('fs');
const os = require('os');
const path = require('path');

const temporal = fs.mkdtempSync(path.join(os.tmpdir(), 'limpieza-'));
process.env.BD_RUTA = path.join(temporal, 'limpieza.sqlite');
process.env.ALMACENAMIENTO = 'local';
process.env.ALMACENAMIENTO_LOCAL_RUTA = path.join(temporal, 'documentos');

const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');
const db = require('./conexion');
const { migrar } = require('./migrar');
const { proponerLimpieza } = require('./limpieza');

const insertarCandidato = (nombre, correo, cargo = 'Operario') =>
  Number(
    db
      .prepare(
        "INSERT INTO candidatos (nombre, correo, telefono, cargo, familia_cargo) VALUES (?, ?, '+56911112222', ?, 'Operario')",
      )
      .run(nombre, correo, cargo).lastInsertRowid,
  );
const insertarSolicitud = (candidatoId, cargo, estado = 'Pendiente') =>
  Number(
    db
      .prepare(
        "INSERT INTO solicitudes (candidato_id, cargo, familia_cargo, fecha_solicitud, estado) VALUES (?, ?, 'Operario', '2026-11-01', ?)",
      )
      .run(candidatoId, cargo, estado).lastInsertRowid,
  );

describe('limpieza de datos de demostración', () => {
  const ids = {};
  let servidor;
  let base;

  before(async () => {
    migrar();
    ids.ana = insertarCandidato('Ana Pérez', 'ana@correo.cl');
    ids.anaRepetida = insertarCandidato('ANA PEREZ', 'ana2@correo.cl');
    ids.lucas = insertarCandidato('Lucas Issac Saldivia Belmar', 'lucas@correo.cl');
    ids.gmail = insertarCandidato('Diego Díaz', 'diego.prueba@gmail.com');
    ids.bruno = insertarCandidato('Bruno Soto', 'bruno@correo.cl');
    ids.solAna = insertarSolicitud(ids.ana, 'Operario', 'Pendiente');
    ids.solAnaRep = insertarSolicitud(ids.anaRepetida, 'Operario', 'Finalizada');
    ids.solLucas = insertarSolicitud(ids.lucas, 'Técnico Cosecha');
    ids.solBruno1 = insertarSolicitud(ids.bruno, 'Operario', 'Finalizada');
    ids.solBruno2 = insertarSolicitud(ids.bruno, 'operario ', 'Pendiente');
    ids.solBrunoOtro = insertarSolicitud(ids.bruno, 'Monitor', 'Pendiente');
    db.prepare(
      "INSERT INTO notificaciones (usuario_id, tipo, mensaje, enlace) VALUES (1, 'solicitud', 'Nueva', ?)",
    ).run(`/solicitudes/${ids.solBruno2}`);

    const app = require('../servidor');
    servidor = app.listen(0);
    base = `http://localhost:${servidor.address().port}/api`;
  });

  after(() => {
    servidor?.close();
    fs.rmSync(temporal, { recursive: true, force: true });
  });

  const { JWT_SECRETO } = require('../middlewares/auth');
  const pedir = (rol, ruta, opciones = {}) =>
    fetch(`${base}${ruta}`, {
      ...opciones,
      headers: {
        Authorization: `Bearer ${jwt.sign({ id: 1, nombre: 'Prueba', rol }, JWT_SECRETO)}`,
        'Content-Type': 'application/json',
      },
    });

  it('propone borrar personas reales, el repetido menos avanzado y la solicitud repetida', () => {
    const p = proponerLimpieza();
    assert.deepEqual(p.reales.map((r) => r.id).sort(), [ids.lucas, ids.gmail].sort());
    assert.equal(p.reales.find((r) => r.id === ids.gmail).motivo, 'Correo de un dominio real');
    // De los dos "Ana Pérez" se conserva la que tiene la solicitud finalizada.
    assert.equal(p.duplicados[0].conservar.id, ids.anaRepetida);
    assert.deepEqual(p.duplicados[0].eliminar.map((c) => c.id), [ids.ana]);
    // De las dos solicitudes "Operario" de Bruno se conserva la finalizada; la de "Monitor" no se toca.
    assert.equal(p.solicitudesRepetidas[0].conservar.id, ids.solBruno1);
    assert.deepEqual(p.solicitudesRepetidas[0].eliminar.map((s) => s.id), [ids.solBruno2]);
    assert.deepEqual(p.propuesta.candidatos, [ids.ana, ids.lucas, ids.gmail].sort((a, b) => a - b));
    assert.deepEqual(p.propuesta.solicitudes, [ids.solAna, ids.solLucas, ids.solBruno2].sort((a, b) => a - b));
    assert.equal(p.totales.candidatosDespues, 2);
  });

  it('solo el administrador puede ver la vista previa y limpiar', async () => {
    assert.equal((await pedir('analista', '/admin/limpieza')).status, 403);
    assert.equal((await pedir('jefatura', '/admin/limpieza', { method: 'POST', body: '{}' })).status, 403);
    assert.equal((await pedir('admin', '/admin/limpieza')).status, 200);
  });

  it('sin confirmar no borra nada', async () => {
    const r = await pedir('admin', '/admin/limpieza', {
      method: 'POST',
      body: JSON.stringify({ candidatos: [ids.ana], solicitudes: [] }),
    });
    assert.equal(r.status, 400);
    assert.equal(db.prepare('SELECT COUNT(*) AS n FROM candidatos').get().n, 5);
  });

  it('respalda, borra la propuesta en una transacción y limpia lo relacionado', async () => {
    const { propuesta } = await (await pedir('admin', '/admin/limpieza')).json();
    const r = await pedir('admin', '/admin/limpieza', {
      method: 'POST',
      body: JSON.stringify({ ...propuesta, confirmar: 'LIMPIAR' }),
    });
    assert.equal(r.status, 200);
    const cuerpo = await r.json();
    assert.equal(cuerpo.candidatos, 3);
    assert.equal(cuerpo.solicitudes, 3);
    assert.equal(cuerpo.notificaciones, 1);
    assert.ok(fs.existsSync(path.join(temporal, 'respaldos', cuerpo.respaldo)), 'el respaldo quedó en disco');
    // El respaldo tiene los datos de antes.
    const { DatabaseSync } = require('node:sqlite');
    const copia = new DatabaseSync(path.join(temporal, 'respaldos', cuerpo.respaldo));
    assert.equal(copia.prepare('SELECT COUNT(*) AS n FROM candidatos').get().n, 5);
    copia.close();
    assert.deepEqual(
      db.prepare('SELECT nombre FROM candidatos ORDER BY id').all().map((c) => c.nombre),
      ['ANA PEREZ', 'Bruno Soto'],
    );
    assert.equal(db.prepare('SELECT COUNT(*) AS n FROM solicitudes').get().n, 3);
    // Ya no queda nada por limpiar.
    const despues = proponerLimpieza();
    assert.equal(despues.propuesta.candidatos.length + despues.propuesta.solicitudes.length, 0);
  });

  it('permite descargar un respaldo completo', async () => {
    const r = await pedir('admin', '/admin/respaldo');
    assert.equal(r.status, 200);
    const datos = Buffer.from(await r.arrayBuffer());
    assert.equal(datos.subarray(0, 15).toString(), 'SQLite format 3');
  });
});

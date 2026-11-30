/**
 * Genera los descriptores de cargo de la demostración en public/descriptores: uno por cada cargo
 * del catálogo (src/datos/bdSimulada.json) y uno por cada cargo ofertado en el portal
 * (src/datos/ofertasAquaChile.js, contenido en datos-descriptores-portal.js).
 * Ejecutar con: npm --prefix backend run descriptores:generar
 */
const fs = require('fs');
const path = require('path');
const PDFDocument = require('pdfkit');
const contenidos = require('./datos-descriptores');
const contenidosPortal = require('./datos-descriptores-portal');

const RAIZ = path.join(__dirname, '..', '..');
const DESTINO = path.join(RAIZ, 'public', 'descriptores');
const COLORES = { primario: '#2E3D48', acento: '#FE5000', texto: '#24303A', secundario: '#6E6259' };
const AVISO = 'Documento ficticio, creado para la demostración de un proyecto académico (DSY1104, Duoc UC).';
const AVISO_PORTAL =
  'Redactado para un proyecto académico (DSY1104, Duoc UC) a partir del aviso público. No es un documento oficial.';

/** Nombre en disco sin tildes: evita diferencias de codificación entre sistemas de archivos. */
const archivoEnDisco = (nombre) => nombre.normalize('NFD').replace(/[̀-ͯ]/g, '');

function cargosDelCatalogo() {
  const { solicitudes } = JSON.parse(fs.readFileSync(path.join(RAIZ, 'src', 'datos', 'bdSimulada.json'), 'utf8'));
  const cargos = new Map();
  solicitudes.forEach(({ cargo, familiaCargo, descriptorCargo }) => {
    const nombre = cargo?.trim();
    if (nombre && !cargos.has(nombre.toLowerCase())) cargos.set(nombre.toLowerCase(), { nombre, familiaCargo, descriptorCargo });
  });
  return [...cargos.values()];
}

/** Nombre del PDF del descriptor de un cargo del portal: "Jefe Turno" → "DC_Jefe_Turno.pdf". */
const nombreDescriptor = (cargo) => `DC_${cargo.trim().replace(/\s+/g, '_')}.pdf`;

async function cargosDelPortal() {
  const { ofertasAquaChile } = await import(path.join(RAIZ, 'src', 'datos', 'ofertasAquaChile.js'));
  const cargos = new Map();
  ofertasAquaChile.forEach(({ cargo, familiaCargo }) => {
    if (!cargos.has(cargo)) cargos.set(cargo, { nombre: cargo, familiaCargo, descriptorCargo: nombreDescriptor(cargo), portal: true });
  });
  return [...cargos.values()];
}

function seccion(doc, titulo) {
  doc.moveDown(0.9).font('Helvetica-Bold').fontSize(11).fillColor(COLORES.primario).text(titulo);
  doc.moveDown(0.25).font('Helvetica').fontSize(10.5).fillColor(COLORES.texto);
}

/** Cuerpo con el formato completo: misión, resultados, atribuciones y conocimientos. */
function cuerpoPortal(doc, contenido, ancho) {
  seccion(doc, 'Misión / objetivo del cargo');
  doc.text(contenido.mision, { align: 'justify' });

  seccion(doc, 'Resultados principales');
  contenido.resultados.forEach(({ accion, resultado }, indice) => {
    doc.font('Helvetica-Bold').text(`${indice + 1}. `, { continued: true }).font('Helvetica').text(accion);
    doc.font('Helvetica-Oblique').fillColor(COLORES.secundario).text(`Para qué: ${resultado}`, 70, doc.y, { width: ancho - 126 });
    doc.font('Helvetica').fillColor(COLORES.texto).moveDown(0.35);
    doc.x = 56;
  });

  seccion(doc, 'Atribuciones del cargo');
  [['Decide', contenido.atribuciones.decide], ['Sugiere', contenido.atribuciones.sugiere]].forEach(([titulo, lista]) => {
    doc.font('Helvetica-Bold').text(titulo);
    doc.font('Helvetica').list(lista, { bulletRadius: 1.8, textIndent: 12, paragraphGap: 2 });
    doc.moveDown(0.3);
  });

  seccion(doc, 'Principales conocimientos, experiencia y habilidades');
  [['Conocimientos', contenido.conocimientos], ['Experiencia', contenido.experiencia], ['Habilidades', contenido.habilidades]].forEach(
    ([titulo, texto]) => {
      doc.font('Helvetica-Bold').text(`${titulo}: `, { continued: true }).font('Helvetica').text(texto);
      doc.moveDown(0.3);
    },
  );
}

function generar({ nombre, familiaCargo, descriptorCargo, portal }) {
  const contenido = portal ? contenidosPortal[nombre] : contenidos[nombre];
  if (!contenido) throw new Error(`Falta el contenido del descriptor de "${nombre}".`);

  return new Promise((resolver, rechazar) => {
    // CreationDate fijo: volver a generar no cambia los archivos si no cambió el contenido.
    const doc = new PDFDocument({
      size: 'A4',
      margin: 56,
      info: { Title: `Descriptor de cargo - ${nombre}`, CreationDate: new Date('2026-11-05T00:00:00Z') },
    });
    const salida = fs.createWriteStream(path.join(DESTINO, archivoEnDisco(descriptorCargo)));
    doc.pipe(salida);
    salida.on('finish', resolver);
    salida.on('error', rechazar);

    const ancho = doc.page.width;
    doc.rect(0, 0, ancho, 92).fill(COLORES.primario);
    doc.rect(0, 92, ancho, 4).fill(COLORES.acento);
    doc.font('Helvetica').fontSize(10).fillColor('#FFFFFF').text('DESCRIPTOR DE CARGO', 56, 26);
    doc.font('Helvetica-Bold').fontSize(19).text(nombre, 56, 44, { width: ancho - 112 });

    doc.y = 116;
    doc.x = 56;
    doc.font('Helvetica-Bold').fontSize(10.5).fillColor(COLORES.texto).text('Familia de cargo: ', { continued: true });
    doc.font('Helvetica').text(familiaCargo ?? '');
    doc.font('Helvetica-Bold').text('Reporta a: ', { continued: true });
    doc.font('Helvetica').text(contenido.reportaA);

    if (portal) {
      cuerpoPortal(doc, contenido, ancho);
      // Aviso al pie de la última página.
      doc.font('Helvetica-Oblique').fontSize(8.5).fillColor(COLORES.secundario);
      doc.text(AVISO_PORTAL, 56, doc.page.height - 74, { width: ancho - 112, align: 'center', lineBreak: false });
      doc.end();
      return;
    }

    seccion(doc, 'Objetivo del cargo');
    doc.text(contenido.objetivo);
    if (contenido.resultados) {
      // Resultados principales: qué hace el cargo y para qué, numerados.
      seccion(doc, 'Resultados principales');
      contenido.resultados.forEach(({ accion, resultado }, indice) => {
        doc.font('Helvetica-Bold').text(`${indice + 1}. `, { continued: true }).font('Helvetica').text(accion);
        // Sangría de todo el párrafo (no solo de la primera línea).
        doc.font('Helvetica-Oblique').fillColor(COLORES.secundario).text(`Para qué: ${resultado}`, 70, doc.y, { width: ancho - 126 });
        doc.font('Helvetica').fillColor(COLORES.texto).moveDown(0.35);
        doc.x = 56;
      });
    } else {
      seccion(doc, 'Funciones principales');
      doc.list(contenido.funciones, { bulletRadius: 1.8, textIndent: 12, paragraphGap: 2 });
    }
    seccion(doc, 'Requisitos');
    doc.list(contenido.requisitos, { bulletRadius: 1.8, textIndent: 12, paragraphGap: 2 });
    seccion(doc, 'Competencias clave');
    doc.list(contenido.competencias, { bulletRadius: 1.8, textIndent: 12, paragraphGap: 2 });

    doc.font('Helvetica-Oblique').fontSize(8.5).fillColor(COLORES.secundario);
    doc.text(AVISO, 56, doc.page.height - 74, { width: ancho - 112, align: 'center', lineBreak: false });
    doc.end();
  });
}

async function principal() {
  fs.mkdirSync(DESTINO, { recursive: true });
  const cargos = [...cargosDelCatalogo(), ...(await cargosDelPortal())];
  const repetidos = cargos.filter((c, i) => cargos.findIndex((o) => archivoEnDisco(o.descriptorCargo) === archivoEnDisco(c.descriptorCargo)) !== i);
  if (repetidos.length) throw new Error(`Descriptores repetidos: ${repetidos.map((c) => c.nombre).join(', ')}`);
  await Promise.all(cargos.map(generar));
  console.log(`${cargos.length} descriptores en ${path.relative(RAIZ, DESTINO)}`);
}

principal().catch((error) => {
  console.error(error);
  process.exit(1);
});

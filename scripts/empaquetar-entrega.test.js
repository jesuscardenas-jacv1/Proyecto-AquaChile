import { describe, expect, it } from 'vitest';
import { revisar } from './empaquetar-entrega.mjs';

// Valores con forma de clave armados por partes: así este archivo no parece un secreto real.
const clave = (prefijo, largo) => prefijo + 'x'.repeat(largo);

describe('revisión de secretos del zip de entrega', () => {
  it('acepta el código y el .env.example sin valores', () => {
    expect(
      revisar([
        { ruta: 'src/App.jsx', contenido: 'export default function App() {}' },
        { ruta: 'backend/.env.example', contenido: 'ANTHROPIC_API_KEY=\nJWT_SECRETO=\n# GEMINI_API_KEY=' },
        { ruta: 'public/descriptores/DC_Jefe_Turno.pdf', contenido: '' },
      ]),
    ).toEqual([]);
  });

  it('rechaza archivos que nunca deben entregarse', () => {
    const problemas = revisar(
      ['backend/.env', '.env.local', 'backend/datos.sqlite', 'node_modules/react/index.js', 'backend/credenciales-drive.json', 'backend/.gdrive-token.json', 'llave.pem', 'Documentación/caso.docx'].map(
        (ruta) => ({ ruta, contenido: '' }),
      ),
    );
    expect(problemas).toHaveLength(8);
  });

  it('rechaza contenido con forma de clave', () => {
    const casos = [
      `const clave = '${clave('sk-ant-', 30)}';`,
      clave('AIza', 35),
      `token: ${clave('ghp_', 36)}`,
      ['-----BEGIN', 'PRIVATE KEY-----'].join(' '),
      'JWT_SECRETO=un-secreto-de-verdad',
      'GEMINI_API_KEY=valorrealdelaclave',
    ];
    casos.forEach((contenido) => {
      expect(revisar([{ ruta: 'archivo.txt', contenido }]), contenido).toHaveLength(1);
    });
  });
});

import { useEffect, useState } from 'react';

/** Milisegundos por letra: rápido, como quien escribe con soltura. */
export const MS_POR_LETRA = 22;

const sinAnimacion = () =>
  typeof window === 'undefined' ||
  typeof window.matchMedia !== 'function' ||
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Título de bienvenida que Marea "escribe" letra por letra.
 * `partes`: lista de { texto, destacado } (lo destacado va en <em>, p. ej. "Marea").
 * El título completo queda en aria-label, así el lector de pantalla lo lee de una vez.
 * Con "reducir movimiento" activado se muestra entero, sin animación.
 */
export default function TituloEscrito({ partes, className = '' }) {
  const completo = partes.map((parte) => parte.texto).join('');
  const [visibles, setVisibles] = useState(() => (sinAnimacion() ? completo.length : 0));

  useEffect(() => {
    if (sinAnimacion()) {
      setVisibles(completo.length);
      return undefined;
    }
    setVisibles(0);
    const intervalo = setInterval(() => {
      setVisibles((actual) => {
        if (actual >= completo.length) {
          clearInterval(intervalo);
          return actual;
        }
        return actual + 1;
      });
    }, MS_POR_LETRA);
    return () => clearInterval(intervalo);
  }, [completo]);

  let restantes = visibles;
  const escribiendo = visibles < completo.length;
  return (
    <h3 className={className} aria-label={completo}>
      <span aria-hidden="true">
        {partes.map((parte, indice) => {
          const trozo = parte.texto.slice(0, Math.max(0, restantes));
          restantes -= parte.texto.length;
          if (!trozo) return null;
          return parte.destacado ? <em key={indice}>{trozo}</em> : <span key={indice}>{trozo}</span>;
        })}
        {escribiendo ? <span className="marea-cursor-escritura" /> : null}
      </span>
    </h3>
  );
}

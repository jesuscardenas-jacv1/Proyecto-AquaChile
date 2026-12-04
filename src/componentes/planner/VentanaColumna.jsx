import { useEffect, useRef } from 'react';

/**
 * Ventana con todas las tarjetas de una columna del Planner (p. ej. "Evaluación recibida"),
 * para que la columna muestre solo las primeras y el tablero no crezca hacia abajo.
 * Las tarjetas conservan sus acciones. Esc, la X o un clic fuera la cierran.
 */
export default function VentanaColumna({ etapa, cantidad, alCerrar, children }) {
  const refCerrar = useRef(null);

  useEffect(() => {
    if (!etapa) return undefined;
    refCerrar.current?.focus();
    const alTeclado = (evento) => {
      if (evento.key === 'Escape') alCerrar();
    };
    document.addEventListener('keydown', alTeclado);
    return () => document.removeEventListener('keydown', alTeclado);
  }, [etapa, alCerrar]);

  if (!etapa) return null;

  // Se dibuja dentro de la página (no en document.body) para heredar los estilos de las tarjetas.
  return (
    <div
      className="ventana-columna-fondo"
      onMouseDown={(evento) => {
        if (evento.target === evento.currentTarget) alCerrar();
      }}
    >
      <section className="ventana-columna" role="dialog" aria-modal="true" aria-labelledby="ventana-columna-titulo">
        <header className="ventana-columna-cabecera">
          <i className={`bi ${etapa.icono}`} aria-hidden="true" />
          <h2 id="ventana-columna-titulo">{etapa.titulo}</h2>
          <span className="planner-contador">{cantidad}</span>
          <button ref={refCerrar} type="button" className="ventana-columna-cerrar" aria-label="Cerrar" onClick={alCerrar}>
            <i className="bi bi-x-lg" aria-hidden="true" />
          </button>
        </header>
        <div className="ventana-columna-cuerpo">{children}</div>
      </section>
    </div>
  );
}

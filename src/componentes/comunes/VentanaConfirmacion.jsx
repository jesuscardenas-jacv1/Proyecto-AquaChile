import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

/**
 * Ventana pequeña de confirmación, centrada sobre la pantalla (p. ej. "¿Eliminar a …?").
 * El foco parte en "Cancelar" para no confirmar por accidente; Esc o clic fuera cancelan.
 *
 * Props: abierta, titulo, children (mensaje), textoConfirmar, peligro (botón rojo), procesando,
 * error (texto bajo el mensaje), bloqueado (oculta el botón de confirmar), alConfirmar, alCancelar.
 */
export default function VentanaConfirmacion({
  abierta,
  titulo,
  children,
  textoConfirmar = 'Confirmar',
  peligro = false,
  procesando = false,
  error = null,
  bloqueado = false,
  alConfirmar,
  alCancelar,
}) {
  const refCancelar = useRef(null);

  useEffect(() => {
    if (!abierta) return undefined;
    refCancelar.current?.focus();
    const alTeclado = (evento) => {
      if (evento.key === 'Escape' && !procesando) alCancelar();
    };
    document.addEventListener('keydown', alTeclado);
    return () => document.removeEventListener('keydown', alTeclado);
  }, [abierta, procesando, alCancelar]);

  if (!abierta) return null;

  return createPortal(
    <div
      className="confirmacion-fondo"
      onMouseDown={(evento) => {
        if (evento.target === evento.currentTarget && !procesando) alCancelar();
      }}
    >
      <section
        className="confirmacion-ventana"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirmacion-titulo"
        aria-describedby="confirmacion-mensaje"
      >
        <div className={`confirmacion-icono${peligro ? ' peligro' : ''}`} aria-hidden="true">
          <i className={`bi ${peligro ? 'bi-trash3' : 'bi-question-lg'}`} />
        </div>
        <h2 id="confirmacion-titulo">{titulo}</h2>
        <div id="confirmacion-mensaje" className="confirmacion-mensaje">
          {children}
        </div>
        {error ? (
          <div className="confirmacion-error" role="alert">
            <i className="bi bi-exclamation-circle me-1" aria-hidden="true" />
            {error}
          </div>
        ) : null}
        <div className="confirmacion-botones">
          <button ref={refCancelar} type="button" className="btn btn-outline-secondary" onClick={alCancelar} disabled={procesando}>
            {bloqueado ? 'Entendido' : 'Cancelar'}
          </button>
          {bloqueado ? null : (
            <button
              type="button"
              className={`btn ${peligro ? 'btn-danger' : 'btn-primary'}`}
              onClick={alConfirmar}
              disabled={procesando}
            >
              {procesando ? (
                <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
              ) : null}
              {procesando ? 'Eliminando…' : textoConfirmar}
            </button>
          )}
        </div>
      </section>
    </div>,
    document.body,
  );
}

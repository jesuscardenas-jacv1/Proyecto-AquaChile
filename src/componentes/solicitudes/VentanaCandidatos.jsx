import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ORDENES_CANDIDATOS,
  agruparCandidatos,
  candidatoPorNombre,
  iniciales,
} from '../../dominio/buscadorCandidatos';

/**
 * Ventana para elegir el candidato/a de una solicitud: buscador, orden (A–Z, más recientes,
 * por cargo) y la lista agrupada. Abajo, "¿No está en la lista?" registra uno nuevo con su nombre.
 * Teclado: ↑ ↓ para moverse, Enter para elegir (o registrar lo escrito si no está) y Esc para cerrar.
 *
 * Props: abierta, candidatos, alElegir(candidato), alRegistrarNuevo(nombre), alCerrar().
 */
export default function VentanaCandidatos({ abierta, candidatos = [], alElegir, alRegistrarNuevo, alCerrar }) {
  const [texto, setTexto] = useState('');
  const [orden, setOrden] = useState('az');
  const [activo, setActivo] = useState(-1);
  const [nuevo, setNuevo] = useState('');
  const [error, setError] = useState('');
  const refBusqueda = useRef(null);
  const refLista = useRef(null);

  const grupos = useMemo(() => agruparCandidatos(candidatos, { texto, orden }), [candidatos, texto, orden]);
  const planos = useMemo(() => grupos.flatMap((grupo) => grupo.candidatos), [grupos]);

  useEffect(() => {
    if (!abierta) return undefined;
    setTexto('');
    setNuevo('');
    setError('');
    setActivo(-1);
    refBusqueda.current?.focus();
    const alTeclado = (evento) => {
      if (evento.key === 'Escape') alCerrar();
    };
    document.addEventListener('keydown', alTeclado);
    return () => {
      document.removeEventListener('keydown', alTeclado);
    };
  }, [abierta, alCerrar]);

  useEffect(() => {
    if (activo < 0) return;
    refLista.current?.querySelector(`[data-indice="${activo}"]`)?.scrollIntoView?.({ block: 'nearest' });
  }, [activo]);

  if (!abierta) return null;

  const registrar = (nombre) => {
    const limpio = nombre.trim().replace(/\s+/g, ' ');
    if (limpio.split(' ').length < 2) {
      setError('Escribe nombre y apellido.');
      return;
    }
    const existente = candidatoPorNombre(candidatos, limpio);
    if (existente) alElegir(existente);
    else alRegistrarNuevo(limpio);
  };

  const teclaBusqueda = (evento) => {
    if (evento.key === 'ArrowDown') {
      evento.preventDefault();
      setActivo((actual) => Math.min(planos.length - 1, actual + 1));
    } else if (evento.key === 'ArrowUp') {
      evento.preventDefault();
      setActivo((actual) => Math.max(-1, actual - 1));
    } else if (evento.key === 'Enter') {
      evento.preventDefault();
      if (activo >= 0 && planos[activo]) {
        alElegir(planos[activo]);
        return;
      }
      const exacto = candidatoPorNombre(candidatos, texto);
      if (exacto) alElegir(exacto);
      else if (texto.trim()) registrar(texto);
    }
  };

  let indice = -1;
  return createPortal(
    <div
      className="buscador-cand-fondo"
      onMouseDown={(evento) => {
        if (evento.target === evento.currentTarget) alCerrar();
      }}
    >
      <section className="buscador-cand" role="dialog" aria-modal="true" aria-labelledby="buscador-cand-titulo">
        <header className="buscador-cand-cabecera">
          <span className="buscador-cand-icono" aria-hidden="true">
            <i className="bi bi-people" />
          </span>
          <div className="flex-grow-1">
            <h2 id="buscador-cand-titulo">Elegir candidato/a</h2>
            <p>
              {candidatos.length} registrado{candidatos.length === 1 ? '' : 's'} · elige uno o registra uno nuevo
            </p>
          </div>
          <button type="button" className="buscador-cand-cerrar" aria-label="Cerrar" onClick={alCerrar}>
            <i className="bi bi-x-lg" aria-hidden="true" />
          </button>
        </header>

        <div className="buscador-cand-herramientas">
          <div className="buscador-cand-campo">
            <i className="bi bi-search" aria-hidden="true" />
            <input
              ref={refBusqueda}
              type="search"
              aria-label="Buscar candidato/a"
              placeholder="Buscar por nombre, correo o cargo"
              value={texto}
              autoComplete="off"
              onChange={(evento) => {
                setTexto(evento.target.value);
                setActivo(-1);
              }}
              onKeyDown={teclaBusqueda}
            />
          </div>
          <div className="buscador-cand-orden" role="group" aria-label="Ordenar">
            <span>Ordenar:</span>
            {ORDENES_CANDIDATOS.map((opcion) => (
              <button
                key={opcion.id}
                type="button"
                className={`buscador-cand-chip${orden === opcion.id ? ' activo' : ''}`}
                aria-pressed={orden === opcion.id}
                onClick={() => {
                  setOrden(opcion.id);
                  setActivo(-1);
                }}
              >
                {opcion.etiqueta}
              </button>
            ))}
            <span className="ms-auto buscador-cand-cuenta">
              {planos.length} resultado{planos.length === 1 ? '' : 's'}
            </span>
          </div>
        </div>

        <div ref={refLista} className="buscador-cand-lista">
          {grupos.length === 0 ? (
            <p className="buscador-cand-vacio">
              Sin coincidencias. Puedes registrarlo/a abajo o presionar Enter.
            </p>
          ) : (
            grupos.map((grupo) => (
              <div key={grupo.clave || 'todos'} role="group" aria-label={grupo.clave || 'Más recientes'}>
                {grupo.clave ? <div className="buscador-cand-grupo">{grupo.clave}</div> : null}
                <ul className="list-unstyled mb-0">
                  {grupo.candidatos.map((candidato) => {
                    indice += 1;
                    const miIndice = indice;
                    return (
                      <li key={candidato.id}>
                        <button
                          type="button"
                          data-indice={miIndice}
                          className={`buscador-cand-fila${activo === miIndice ? ' activa' : ''}`}
                          onMouseEnter={() => setActivo(miIndice)}
                          onClick={() => alElegir(candidato)}
                        >
                          <span className="buscador-cand-avatar" aria-hidden="true">
                            {iniciales(candidato.nombre)}
                          </span>
                          <span className="buscador-cand-datos">
                            <strong>{candidato.nombre}</strong>
                            <small>
                              {[candidato.cargo, candidato.familiaCargo].filter(Boolean).join(' · ') || candidato.correo}
                            </small>
                          </span>
                          <span className="buscador-cand-elegir" aria-hidden="true">
                            Elegir <i className="bi bi-chevron-right" />
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))
          )}
        </div>

        <form
          className="buscador-cand-nuevo"
          onSubmit={(evento) => {
            evento.preventDefault();
            registrar(nuevo || texto);
          }}
        >
          <label htmlFor="buscador-cand-nuevo">
            <i className="bi bi-person-plus me-1" aria-hidden="true" />
            ¿No está en la lista? Regístralo/a junto con la solicitud
          </label>
          <div className="d-flex gap-2">
            <input
              id="buscador-cand-nuevo"
              type="text"
              className={`form-control${error ? ' is-invalid' : ''}`}
              placeholder={texto.trim() && planos.length === 0 ? texto : 'Nombre completo del candidato/a'}
              value={nuevo}
              autoComplete="off"
              onChange={(evento) => {
                setNuevo(evento.target.value);
                setError('');
              }}
            />
            <button type="submit" className="btn btn-primary text-nowrap">
              Registrar nuevo
            </button>
          </div>
          {error ? <div className="buscador-cand-error">{error}</div> : null}
        </form>
      </section>
    </div>,
    document.body,
  );
}

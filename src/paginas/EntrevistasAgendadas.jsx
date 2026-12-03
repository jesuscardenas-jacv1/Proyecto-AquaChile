import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useDatos } from '../datos/DatosContext';
import { useAuth } from '../datos/AuthContext';
import { agruparAgendadasPorDia, etapaDeSolicitud, hoyIso, nombreDia } from '../dominio/planner';
import { normalizar } from '../dominio/texto';
import EstadoVacio from '../componentes/comunes/EstadoVacio';
import BotonReunion from '../componentes/comunes/BotonReunion';

/**
 * Todas las entrevistas agendadas del Planner, como una agenda: arriba la próxima entrevista
 * destacada con su día y hora, y debajo cada día en orden (hoy primero) con sus entrevistas
 * en orden del reloj. Al final, las que ya pasaron sin marcarse como realizadas.
 * Los filtros del Planner llegan por la URL (?q=&solicitante=).
 */
export default function EntrevistasAgendadas() {
  const { solicitudes, candidatos } = useDatos();
  const { esEvaluador, soloLectura } = useAuth();
  const [parametros, setParametros] = useSearchParams();
  const texto = parametros.get('q') ?? '';
  const solicitante = parametros.get('solicitante') ?? '';
  const hoy = hoyIso();

  const candidatosPorId = useMemo(
    () => Object.fromEntries(candidatos.map((candidato) => [candidato.id, candidato])),
    [candidatos],
  );

  const agendadas = useMemo(() => {
    const busqueda = normalizar(texto.trim());
    return solicitudes.filter((solicitud) => {
      if (etapaDeSolicitud(solicitud) !== 'agendada') return false;
      if (solicitante && solicitud.reclutador !== solicitante) return false;
      if (!busqueda) return true;
      const candidato = candidatosPorId[solicitud.candidatoId];
      return normalizar([candidato?.nombre, solicitud.cargo, solicitud.familiaCargo].join(' ')).includes(busqueda);
    });
  }, [solicitudes, texto, solicitante, candidatosPorId]);

  const dias = useMemo(() => agruparAgendadasPorDia(agendadas, hoy), [agendadas, hoy]);
  const proximos = dias.filter((dia) => !dia.pasada && dia.fecha);
  const pasados = dias.filter((dia) => dia.pasada || !dia.fecha);
  const siguiente = proximos[0]?.entrevistas[0];
  const totalHoy = dias.find((dia) => dia.hoy)?.entrevistas.length ?? 0;
  const totalProximas = proximos.reduce((suma, dia) => suma + dia.entrevistas.length, 0);
  const totalPasadas = pasados.reduce((suma, dia) => suma + dia.entrevistas.length, 0);

  const cambiarBusqueda = (valor) =>
    setParametros(
      (actuales) => {
        const nuevos = new URLSearchParams(actuales);
        if (valor) nuevos.set('q', valor);
        else nuevos.delete('q');
        return nuevos;
      },
      { replace: true },
    );

  const nombreDe = (solicitud) => candidatosPorId[solicitud.candidatoId]?.nombre ?? 'Candidato eliminado';

  const filaEntrevista = (solicitud, { pasada, deHoy }) => {
    const nombre = nombreDe(solicitud);
    return (
      <li key={solicitud.id} className={`agenda-fila ${deHoy ? 'agenda-fila-hoy' : ''} ${pasada ? 'agenda-fila-pasada' : ''}`.trim()}>
        <div className="agenda-hora" aria-label={`Hora ${solicitud.horaEntrevista ?? 'sin hora'}`}>
          <strong>{solicitud.horaEntrevista ?? '--:--'}</strong>
          <span>{solicitud.modalidadEntrevista ?? 'Por definir'}</span>
        </div>
        <div className="agenda-datos">
          <Link to={esEvaluador ? `/planner/entrevista/${solicitud.id}` : `/solicitudes/${solicitud.id}`} className="fw-semibold text-decoration-none">
            {nombre}
          </Link>
          <span className="text-secondary small">
            {solicitud.cargo} · {solicitud.familiaCargo} · #{solicitud.id}
          </span>
          {pasada ? (
            <span className="small text-acento fw-semibold">La fecha ya pasó: marcar como realizada o reagendar</span>
          ) : null}
        </div>
        <div className="agenda-acciones">
          {!pasada && solicitud.enlaceReunion ? (
            <BotonReunion enlace={solicitud.enlaceReunion} modalidad={solicitud.modalidadEntrevista} soloLectura={soloLectura} />
          ) : null}
          {esEvaluador ? (
            <Link to={`/planner/entrevista/${solicitud.id}`} className="btn btn-sm btn-outline-primary">
              <i className="bi bi-mic me-1" aria-hidden="true" />
              Abrir panel
              <span className="visually-hidden"> de {nombre}</span>
            </Link>
          ) : null}
        </div>
      </li>
    );
  };

  const bloqueDia = (dia) => (
    <section key={dia.fecha || 'sin-fecha'} className="agenda-dia" aria-label={dia.titulo}>
      <header className="agenda-dia-cabecera">
        <span className={`agenda-dia-titulo ${dia.hoy ? 'es-hoy' : ''}`.trim()}>
          {dia.hoy ? <i className="bi bi-circle-fill me-2" aria-hidden="true" /> : null}
          {dia.titulo}
        </span>
        {dia.fecha ? <span className="text-secondary small">{dia.fecha.split('-').reverse().join('-')}</span> : null}
        <span className="badge rounded-pill bg-light text-secondary border ms-auto">
          {dia.entrevistas.length} entrevista{dia.entrevistas.length === 1 ? '' : 's'}
        </span>
      </header>
      <ol className="list-unstyled mb-0">
        {dia.entrevistas.map((solicitud) => filaEntrevista(solicitud, { pasada: dia.pasada, deHoy: dia.hoy }))}
      </ol>
    </section>
  );

  return (
    <div className="d-flex flex-column gap-3">
      <nav aria-label="miga de pan">
        <ol className="breadcrumb mb-0 small">
          <li className="breadcrumb-item">
            <Link to="/planner">Planner</Link>
          </li>
          <li className="breadcrumb-item active" aria-current="page">
            Entrevistas agendadas
          </li>
        </ol>
      </nav>

      <header className="d-flex flex-column flex-md-row justify-content-between gap-2 align-items-md-center">
        <div>
          <h1 className="h4 mb-1">Entrevistas agendadas</h1>
          <p className="text-secondary mb-0">Tu agenda por día y en orden del reloj: hoy primero.</p>
        </div>
        <Link to="/planner" className="btn btn-outline-primary align-self-start align-self-md-center">
          <i className="bi bi-kanban me-1" aria-hidden="true" />
          Volver al Planner
        </Link>
      </header>

      {siguiente ? (
        <section className="agenda-proxima" aria-label="Próxima entrevista">
          <div className="agenda-proxima-cuando">
            <span className="agenda-proxima-etiqueta">Próxima entrevista</span>
            <strong>{nombreDia(siguiente.fechaEntrevista, hoy)}</strong>
            <span className="agenda-proxima-hora">{siguiente.horaEntrevista ?? '--:--'}</span>
          </div>
          <div className="agenda-proxima-quien">
            <span className="fw-semibold">{nombreDe(siguiente)}</span>
            <span className="small">
              {siguiente.cargo} · {siguiente.modalidadEntrevista ?? 'Modalidad por definir'}
            </span>
          </div>
          <div className="d-flex flex-wrap gap-2 align-items-center">
            {siguiente.enlaceReunion ? (
              <BotonReunion enlace={siguiente.enlaceReunion} modalidad={siguiente.modalidadEntrevista} soloLectura={soloLectura} />
            ) : null}
            {esEvaluador ? (
              <Link to={`/planner/entrevista/${siguiente.id}`} className="btn btn-sm btn-light">
                <i className="bi bi-mic me-1" aria-hidden="true" />
                Abrir panel
              </Link>
            ) : null}
          </div>
        </section>
      ) : null}

      <div className="d-flex flex-wrap gap-2 align-items-center">
        <span className="badge rounded-pill agenda-resumen es-hoy">Hoy: {totalHoy}</span>
        <span className="badge rounded-pill agenda-resumen">Próximas: {totalProximas}</span>
        <span className="badge rounded-pill agenda-resumen">Fecha pasada: {totalPasadas}</span>
        <div className="input-group input-group-sm ms-md-auto agenda-busqueda">
          <span className="input-group-text bg-white">
            <i className="bi bi-search" aria-hidden="true" />
          </span>
          <input
            type="search"
            className="form-control"
            placeholder="Buscar candidato o cargo"
            aria-label="Buscar entrevistas"
            value={texto}
            onChange={(evento) => cambiarBusqueda(evento.target.value)}
          />
        </div>
      </div>

      {agendadas.length === 0 ? (
        <div className="card border-0 shadow-sm">
          <EstadoVacio
            titulo="No hay entrevistas agendadas"
            descripcion={texto || solicitante ? 'Prueba con otro texto o quita los filtros.' : 'Cuando agendes una entrevista en el Planner aparecerá aquí.'}
            icono="bi-calendar-x"
          />
        </div>
      ) : (
        <>
          {proximos.map(bloqueDia)}
          {pasados.length > 0 ? (
            <>
              <h2 className="h6 text-secondary mt-2 mb-0">
                <i className="bi bi-exclamation-circle me-1" aria-hidden="true" />
                Pendientes: la fecha ya pasó
              </h2>
              {pasados.map(bloqueDia)}
            </>
          ) : null}
        </>
      )}
    </div>
  );
}

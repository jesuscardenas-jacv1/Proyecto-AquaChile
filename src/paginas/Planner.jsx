import { useCallback, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useDatos } from '../datos/DatosContext';
import { useAuth } from '../datos/AuthContext';
import { ETAPAS_PLANNER, RECLUTADORES } from '../datos/constantes';
import {
  agruparPorEtapa,
  etapaAnterior,
  etapaDeSolicitud,
  hoyIso,
  obtenerEtapa,
  textoEntrevista,
} from '../dominio/planner';
import { normalizar } from '../dominio/texto';
import Mensaje from '../componentes/comunes/Mensaje';
import AvisoEsquina from '../componentes/comunes/AvisoEsquina';
import ColumnaPlanner, { AGENDADAS_VISIBLES, TARJETAS_VISIBLES } from '../componentes/planner/ColumnaPlanner';
import VentanaColumna from '../componentes/planner/VentanaColumna';
import TarjetaPlanner from '../componentes/planner/TarjetaPlanner';
import VentanaAgenda from '../componentes/planner/VentanaAgenda';
import VentanaCierre from '../componentes/planner/VentanaCierre';
import ListaCerradas from '../componentes/planner/ListaCerradas';

/**
 * Planner de la psicóloga: tablero con las 4 etapas del proceso
 * (Evaluación Recibida → Entrevista Agendada → Entrevista Realizada → Informe enviado),
 * equivalente al Microsoft Planner "Status Evaluaciones" que usa hoy AquaChile.
 *
 * - Perfil evaluador: agenda entrevistas, las marca como realizadas y pasa a registrar el informe.
 * - Perfil analista: ve en qué etapa está cada solicitud, sin poder moverlas.
 */
export default function Planner() {
  const navegar = useNavigate();
  const ubicacion = useLocation();
  const { esEvaluador, soloLectura } = useAuth();
  const { solicitudes, candidatos, evaluaciones, moverEtapa, cerrarSolicitud, reabrirSolicitud } = useDatos();
  const [texto, setTexto] = useState('');
  const [solicitante, setSolicitante] = useState('');
  const [ventana, setVentana] = useState(null);
  const [ventanaCierre, setVentanaCierre] = useState(null);
  const [aviso, setAviso] = useState(null);
  const [realizando, setRealizando] = useState(null);
  // Columna abierta en ventana con todas sus tarjetas (recibida o realizada).
  const [columnaAbierta, setColumnaAbierta] = useState(null);
  const cerrarColumna = useCallback(() => setColumnaAbierta(null), []);
  // Aviso de esquina: entrevista realizada, o un mensaje que llega desde otra pantalla (p. ej. evaluación guardada).
  const [toast, setToast] = useState(() =>
    ubicacion.state?.mensaje ? { texto: ubicacion.state.mensaje, tipo: ubicacion.state.tipo } : null,
  );
  const hoy = hoyIso();

  const candidatosPorId = useMemo(
    () => Object.fromEntries(candidatos.map((candidato) => [candidato.id, candidato])),
    [candidatos],
  );
  const evaluacionesPorSolicitud = useMemo(
    () => Object.fromEntries(evaluaciones.map((evaluacion) => [evaluacion.solicitudId, evaluacion])),
    [evaluaciones],
  );

  const filtradas = useMemo(() => {
    const busqueda = normalizar(texto.trim());
    return solicitudes.filter((solicitud) => {
      if (solicitante && solicitud.reclutador !== solicitante) return false;
      if (!busqueda) return true;
      const candidato = candidatosPorId[solicitud.candidatoId];
      return normalizar(
        [candidato?.nombre, solicitud.cargo, solicitud.familiaCargo, solicitud.reclutador].join(' '),
      ).includes(busqueda);
    });
  }, [solicitudes, texto, solicitante, candidatosPorId]);

  const grupos = useMemo(() => agruparPorEtapa(filtradas, evaluaciones, hoy), [filtradas, evaluaciones, hoy]);
  const hayFiltros = Boolean(texto || solicitante);
  // Los filtros del Planner se mantienen al abrir la pantalla de informes enviados.
  const consulta = hayFiltros
    ? `?${new URLSearchParams({ ...(texto ? { q: texto } : {}), ...(solicitante ? { solicitante } : {}) })}`
    : '';
  const enlaceInformes = `/planner/informes${consulta}`;
  const enlaceAgendadas = `/planner/entrevistas${consulta}`;

  const nombreDe = (solicitud) => candidatosPorId[solicitud.candidatoId]?.nombre ?? 'el candidato';

  const guardarAgenda = async (agenda) => {
    const { solicitud, reagendar } = ventana;
    setVentana(null);
    const agendada = await moverEtapa(solicitud.id, 'agendada', agenda);
    if (!agendada) return;
    const texto = `${reagendar ? 'Entrevista reagendada' : 'Entrevista agendada'}: ${nombreDe(solicitud)}. ${textoEntrevista(
      { ...solicitud, ...agenda },
    )} (${agenda.modalidadEntrevista}).`;
    const conMeet = agenda.modalidadEntrevista === 'Google Meet' && agendada.enlaceReunion;
    // Si el calendario falló, la agenda quedó guardada igual: se avisa el motivo.
    setAviso(
      agendada.avisoReunion
        ? { tipo: 'warning', texto: `${texto} ${agendada.avisoReunion}` }
        : { tipo: 'success', texto: conMeet ? `${texto} Se creó el evento en Google Calendar con su enlace de Meet.` : texto },
    );
  };

  const marcarRealizada = async (solicitud) => {
    setRealizando(solicitud.id);
    const movida = await moverEtapa(solicitud.id, 'realizada');
    setRealizando(null);
    if (!movida) return;
    setToast({ texto: `Entrevista realizada: ${nombreDe(solicitud)}. Ahora está en "Entrevista Realizada".` });
  };

  const retroceder = async (solicitud, etapaActual) => {
    const destino = etapaAnterior(etapaActual);
    if (!(await moverEtapa(solicitud.id, destino))) return;
    setAviso({
      tipo: 'info',
      texto: `${nombreDe(solicitud)} volvió a "${obtenerEtapa(destino).titulo}".`,
    });
  };

  const cerrarSinEvaluacion = async (cierre) => {
    const solicitud = ventanaCierre;
    setVentanaCierre(null);
    const cerrada = await cerrarSolicitud(solicitud.id, cierre);
    if (!cerrada) return;
    const texto = `Solicitud de ${nombreDe(solicitud)} cerrada sin evaluación (${cierre.motivo}). Queda en "Cerradas sin informe".`;
    setAviso(
      cerrada.avisoReunion
        ? { tipo: 'warning', texto: `${texto} ${cerrada.avisoReunion}` }
        : { tipo: 'info', texto: cierre.cancelarReunion ? `${texto} La reunión se canceló en el calendario.` : texto },
    );
  };

  const reabrir = async (solicitud) => {
    const reabierta = await reabrirSolicitud(solicitud.id);
    if (!reabierta) return;
    setAviso({
      tipo: 'success',
      texto: `${nombreDe(solicitud)} volvió a "${obtenerEtapa(reabierta.etapa)?.titulo ?? 'Evaluación Recibida'}".`,
    });
  };

  const tarjeta = (solicitud, etapaId) => (
    <TarjetaPlanner
      key={solicitud.id}
      solicitud={solicitud}
      candidato={candidatosPorId[solicitud.candidatoId]}
      evaluacion={evaluacionesPorSolicitud[solicitud.id]}
      etapa={etapaId}
      hoy={hoy}
      editable={esEvaluador}
      soloLectura={soloLectura}
      alAgendar={() => setVentana({ solicitud, reagendar: false })}
      alReagendar={() => setVentana({ solicitud, reagendar: true })}
      alMarcarRealizada={() => marcarRealizada(solicitud)}
      realizando={realizando === solicitud.id}
      alRegistrarInforme={() => navegar(`/solicitudes/${solicitud.id}`)}
      alRetroceder={() => retroceder(solicitud, etapaId)}
      alCerrarSinEvaluacion={() => setVentanaCierre(solicitud)}
    />
  );

  const TEXTOS_VER_TODAS = {
    recibida: 'Ver todas las evaluaciones recibidas',
    agendada: 'Ver todas las entrevistas agendadas',
    realizada: 'Ver todas las entrevistas realizadas',
  };
  const etapaAbierta = ETAPAS_PLANNER.find((etapa) => etapa.id === columnaAbierta) ?? null;

  return (
    <div className="d-flex flex-column gap-3">
      <header className="d-flex flex-column flex-md-row justify-content-between gap-2 align-items-md-center">
        <div>
          <h1 className="h4 mb-1">Planner de evaluaciones</h1>
          <p className="text-secondary mb-0">
            Seguimiento de cada solicitud desde que se recibe hasta el envío del informe psicolaboral.
          </p>
        </div>
        {!esEvaluador ? (
          <span className="badge bg-light text-secondary border align-self-start align-self-md-center">
            <i className="bi bi-eye me-1" aria-hidden="true" />
            Vista de solo lectura
          </span>
        ) : null}
      </header>

      <div aria-live="polite">
        {aviso ? (
          <Mensaje tipo={aviso.tipo} alCerrar={() => setAviso(null)}>
            {aviso.texto}
          </Mensaje>
        ) : null}
      </div>

      <section className="card border-0 shadow-sm" aria-label="Filtros del Planner">
        <div className="card-body">
          <div className="row g-2 align-items-end">
            <div className="col-12 col-md-6 col-lg-5">
              <label className="form-label small text-secondary mb-1" htmlFor="planner-busqueda">
                Buscar
              </label>
              <div className="input-group">
                <span className="input-group-text bg-white">
                  <i className="bi bi-search" aria-hidden="true" />
                </span>
                <input
                  id="planner-busqueda"
                  type="search"
                  className="form-control"
                  placeholder="Candidato, cargo o familia"
                  value={texto}
                  onChange={(evento) => setTexto(evento.target.value)}
                />
              </div>
            </div>
            <div className="col-12 col-md-4 col-lg-3">
              <label className="form-label small text-secondary mb-1" htmlFor="planner-solicitante">
                Solicitado por
              </label>
              <select
                id="planner-solicitante"
                className="form-select"
                value={solicitante}
                onChange={(evento) => setSolicitante(evento.target.value)}
              >
                <option value="">Todos los reclutadores/as</option>
                {RECLUTADORES.map((nombre) => (
                  <option key={nombre} value={nombre}>
                    {nombre}
                  </option>
                ))}
              </select>
            </div>
            {hayFiltros ? (
              <div className="col-12 col-md-2 col-lg-auto">
                <button
                  type="button"
                  className="btn btn-outline-primary w-100"
                  onClick={() => {
                    setTexto('');
                    setSolicitante('');
                  }}
                >
                  Limpiar
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      <div className="row g-3 planner-tablero">
        {ETAPAS_PLANNER.map((etapa) => (
          <div key={etapa.id} className="col-12 col-md-6 col-xl-3">
            <ColumnaPlanner
              etapa={etapa}
              cantidad={grupos[etapa.id].length}
              completadas={etapa.id === 'informe'}
              limite={etapa.id === 'agendada' ? AGENDADAS_VISIBLES : etapa.id === 'informe' ? undefined : TARJETAS_VISIBLES}
              textoVerTodos={TEXTOS_VER_TODAS[etapa.id]}
              iconoVerTodos={etapa.id === 'agendada' ? 'bi-calendar-week' : etapa.id === 'informe' ? undefined : 'bi-arrows-angle-expand'}
              enlaceVerTodos={
                etapa.id === 'informe' ? enlaceInformes : etapa.id === 'agendada' ? enlaceAgendadas : undefined
              }
              alVerTodos={etapa.id === 'recibida' || etapa.id === 'realizada' ? () => setColumnaAbierta(etapa.id) : undefined}
            >
              {grupos[etapa.id].map((solicitud) => tarjeta(solicitud, etapa.id))}
            </ColumnaPlanner>
          </div>
        ))}
      </div>

      <VentanaColumna
        etapa={etapaAbierta}
        cantidad={etapaAbierta ? grupos[etapaAbierta.id].length : 0}
        alCerrar={cerrarColumna}
      >
        {etapaAbierta ? grupos[etapaAbierta.id].map((solicitud) => tarjeta(solicitud, etapaAbierta.id)) : null}
      </VentanaColumna>

      <ListaCerradas
        solicitudes={grupos.cerrada}
        candidatosPorId={candidatosPorId}
        editable={esEvaluador}
        alReabrir={reabrir}
      />

      {toast ? (
        <AvisoEsquina
          mensaje={toast.texto}
          icono={toast.tipo === 'warning' ? 'bi-exclamation-circle' : 'bi-person-check'}
          duracion={toast.tipo === 'warning' ? null : 4000}
          alCerrar={() => setToast(null)}
        />
      ) : null}

      {ventanaCierre ? (
        <VentanaCierre
          solicitud={ventanaCierre}
          candidato={candidatosPorId[ventanaCierre.candidatoId]}
          alConfirmar={cerrarSinEvaluacion}
          alReagendar={
            etapaDeSolicitud(ventanaCierre) === 'agendada'
              ? () => {
                  setVentana({ solicitud: ventanaCierre, reagendar: true });
                  setVentanaCierre(null);
                }
              : undefined
          }
          alCerrar={() => setVentanaCierre(null)}
        />
      ) : null}

      {ventana ? (
        <VentanaAgenda
          solicitud={ventana.solicitud}
          candidato={candidatosPorId[ventana.solicitud.candidatoId]}
          reagendar={ventana.reagendar}
          alGuardar={guardarAgenda}
          alCerrar={() => setVentana(null)}
        />
      ) : null}
    </div>
  );
}

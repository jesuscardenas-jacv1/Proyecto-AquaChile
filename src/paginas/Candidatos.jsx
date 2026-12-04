import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useDatos } from '../datos/DatosContext';
import { useAuth } from '../datos/AuthContext';
import ListaCandidatos from '../componentes/candidatos/ListaCandidatos';
import Mensaje from '../componentes/comunes/Mensaje';
import VentanaConfirmacion from '../componentes/comunes/VentanaConfirmacion';
import { candidatosVisibles, idsCandidatosEnEvaluacion } from '../dominio/postulaciones';

/** Listado de candidatos con buscador; cada uno abre su ficha con la carpeta de documentos. */
export default function Candidatos() {
  const { candidatos, solicitudes, eliminarCandidato, errorOperacion } = useDatos();
  const { esAnalista, soloEnEvaluacion } = useAuth();
  const visibles = candidatosVisibles(candidatos, solicitudes, { soloEnEvaluacion });
  const navegar = useNavigate();
  const ubicacion = useLocation();
  const [confirmando, setConfirmando] = useState(null);
  const [eliminando, setEliminando] = useState(false);
  const [fallo, setFallo] = useState(false);
  const [eliminado, setEliminado] = useState('');

  const mensaje = ubicacion.state?.mensaje;
  const tipo = ubicacion.state?.tipo ?? 'success';

  // Solicitudes del candidato: con alguna asociada el servidor no permite eliminarlo.
  const solicitudesDe = (candidato) =>
    candidato ? solicitudes.filter((solicitud) => solicitud.candidatoId === candidato.id).length : 0;
  const conSolicitudes = solicitudesDe(confirmando);

  const abrirConfirmacion = (candidato) => {
    setFallo(false);
    setEliminado('');
    setConfirmando(candidato);
  };
  const cerrarConfirmacion = () => {
    setConfirmando(null);
    setFallo(false);
  };

  const confirmarEliminar = async () => {
    const candidato = confirmando;
    setEliminando(true);
    setFallo(false);
    const resultado = await eliminarCandidato(candidato.id);
    setEliminando(false);
    if (resultado) {
      setConfirmando(null);
      setEliminado(`${candidato.nombre} fue eliminado/a.`);
    } else {
      setFallo(true);
    }
  };

  return (
    <div className="d-flex flex-column gap-3">
      <header className="d-flex flex-column flex-md-row justify-content-between gap-2 align-items-md-center">
        <div>
          <h1 className="h4 mb-1">Candidatos</h1>
          <p className="text-secondary mb-0">
            {soloEnEvaluacion
              ? 'Candidatos que el equipo de reclutamiento pasó a evaluación psicolaboral.'
              : 'Registro de postulantes de AquaChile.'}
          </p>
        </div>
        {esAnalista ? (
          <button
            type="button"
            className="btn btn-primary align-self-start"
            onClick={() => navegar('/candidatos/nuevo')}
          >
            <i className="bi bi-person-plus me-1" aria-hidden="true" />
            Nuevo candidato
          </button>
        ) : null}
      </header>

      {mensaje ? (
        <Mensaje tipo={tipo} alCerrar={() => navegar('/candidatos', { replace: true })}>
          {mensaje}
        </Mensaje>
      ) : null}

      {eliminado ? (
        <Mensaje tipo="success" alCerrar={() => setEliminado('')}>
          {eliminado}
        </Mensaje>
      ) : null}

      <VentanaConfirmacion
        abierta={Boolean(confirmando)}
        titulo={conSolicitudes ? 'No se puede eliminar' : 'Eliminar candidato/a'}
        peligro
        bloqueado={conSolicitudes > 0}
        textoConfirmar="Sí, eliminar"
        procesando={eliminando}
        error={fallo ? errorOperacion ?? 'No se pudo eliminar. Intenta de nuevo.' : null}
        alConfirmar={confirmarEliminar}
        alCancelar={cerrarConfirmacion}
      >
        {conSolicitudes ? (
          <p className="mb-0">
            <strong>{confirmando?.nombre}</strong> tiene {conSolicitudes} solicitud
            {conSolicitudes === 1 ? '' : 'es'} de evaluación asociada{conSolicitudes === 1 ? '' : 's'}. Para
            conservar el historial, no se puede eliminar.
          </p>
        ) : (
          <p className="mb-0">
            ¿Deseas eliminar a <strong>{confirmando?.nombre}</strong>? Esta acción no se puede deshacer.
          </p>
        )}
      </VentanaConfirmacion>

      <ListaCandidatos
        candidatos={visibles}
        enEvaluacion={soloEnEvaluacion ? undefined : idsCandidatosEnEvaluacion(solicitudes)}
        alEditar={esAnalista ? (candidato) => navegar(`/candidatos/${candidato.id}/editar`) : undefined}
        alEliminar={esAnalista ? abrirConfirmacion : undefined}
        mostrarNuevo={esAnalista}
      />
    </div>
  );
}

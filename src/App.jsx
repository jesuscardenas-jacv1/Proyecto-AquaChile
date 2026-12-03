import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './componentes/layout/Layout';
import Dashboard from './paginas/Dashboard';
import Candidatos from './paginas/Candidatos';
import NuevoCandidato from './paginas/NuevoCandidato';
import EditarCandidato from './paginas/EditarCandidato';
import DetalleCandidato from './paginas/DetalleCandidato';
import Solicitudes from './paginas/Solicitudes';
import NuevaSolicitud from './paginas/NuevaSolicitud';
import DetalleSolicitud from './paginas/DetalleSolicitud';
import InformePsicolaboral from './paginas/InformePsicolaboral';
import Planner from './paginas/Planner';
import InformesEnviados from './paginas/InformesEnviados';
import EntrevistasAgendadas from './paginas/EntrevistasAgendadas';
import PanelEntrevista from './paginas/PanelEntrevista';
import Login from './paginas/Login';
import Administracion from './paginas/Administracion';
import Postulaciones from './paginas/Postulaciones';
import Ofertas from './paginas/Ofertas';
import NuevaOferta from './paginas/NuevaOferta';
import EditarOferta from './paginas/EditarOferta';
import PortalOfertas from './paginas/portal/PortalOfertas';
import PortalOferta from './paginas/portal/PortalOferta';
import LayoutPublico from './componentes/layout/LayoutPublico';
import NoEncontrada from './paginas/NoEncontrada';
import RutaProtegida from './componentes/comunes/RutaProtegida';

/** Definición de rutas de la aplicación con control de acceso por roles. */
export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      {/* Portal público de postulación (no requiere sesión) */}
      <Route element={<LayoutPublico />}>
        <Route path="/trabaja-con-nosotros" element={<PortalOfertas />} />
        <Route path="/trabaja-con-nosotros/ofertas/:id" element={<PortalOferta />} />
      </Route>

      <Route element={<RutaProtegida />}>
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/candidatos" element={<Candidatos />} />
          <Route
            path="/candidatos/nuevo"
            element={
              <RutaProtegida rolesPermitidos={['analista']}>
                <NuevoCandidato />
              </RutaProtegida>
            }
          />
          <Route path="/candidatos/:id" element={<DetalleCandidato />} />
          <Route
            path="/candidatos/:id/editar"
            element={
              <RutaProtegida rolesPermitidos={['analista']}>
                <EditarCandidato />
              </RutaProtegida>
            }
          />
          <Route
            path="/ofertas"
            element={
              <RutaProtegida rolesPermitidos={['analista', 'jefatura']}>
                <Ofertas />
              </RutaProtegida>
            }
          />
          <Route
            path="/ofertas/nueva"
            element={
              <RutaProtegida rolesPermitidos={['analista']}>
                <NuevaOferta />
              </RutaProtegida>
            }
          />
          <Route
            path="/ofertas/:id/editar"
            element={
              <RutaProtegida rolesPermitidos={['analista']}>
                <EditarOferta />
              </RutaProtegida>
            }
          />
          <Route
            path="/postulaciones"
            element={
              <RutaProtegida rolesPermitidos={['analista', 'jefatura']}>
                <Postulaciones />
              </RutaProtegida>
            }
          />
          <Route path="/solicitudes" element={<Solicitudes />} />
          <Route
            path="/solicitudes/nueva"
            element={
              <RutaProtegida rolesPermitidos={['analista']}>
                <NuevaSolicitud />
              </RutaProtegida>
            }
          />
          <Route path="/solicitudes/:id" element={<DetalleSolicitud />} />
          <Route path="/solicitudes/:id/informe" element={<InformePsicolaboral />} />
          <Route
            path="/planner"
            element={
              <RutaProtegida rolesPermitidos={['evaluador', 'jefatura']}>
                <Planner />
              </RutaProtegida>
            }
          />
          <Route
            path="/planner/entrevista/:id"
            element={
              <RutaProtegida rolesPermitidos={['evaluador']}>
                <PanelEntrevista />
              </RutaProtegida>
            }
          />
          <Route
            path="/planner/entrevistas"
            element={
              <RutaProtegida rolesPermitidos={['evaluador', 'jefatura']}>
                <EntrevistasAgendadas />
              </RutaProtegida>
            }
          />
          <Route
            path="/planner/informes"
            element={
              <RutaProtegida rolesPermitidos={['evaluador', 'jefatura']}>
                <InformesEnviados />
              </RutaProtegida>
            }
          />
          <Route
            path="/administracion"
            element={
              <RutaProtegida rolesPermitidos={['admin']}>
                <Administracion />
              </RutaProtegida>
            }
          />
          <Route path="/candidatos-inexistente" element={<Navigate to="/" replace />} />
          <Route path="*" element={<NoEncontrada />} />
        </Route>
      </Route>
    </Routes>
  );
}

import { Navigate, Route, Routes } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Recepciones from './pages/Recepciones';
import Productores from './pages/Productores';
import Envases from './pages/Envases';
import Alertas from './pages/Alertas';
import Historial from './pages/Historial';
import AppLayout from './components/layout/AppLayout';

function ProtectedLayout() {
  const session =
    localStorage.getItem('agrienvex_session') ||
    sessionStorage.getItem('agrienvex_session');

  return session
    ? <AppLayout />
    : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route element={<ProtectedLayout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/recepciones" element={<Recepciones />} />
        <Route path="/productores" element={<Productores />} />
        <Route path="/envases" element={<Envases />} />
        <Route path="/alertas" element={<Alertas />} />
        <Route path="/historial" element={<Historial />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
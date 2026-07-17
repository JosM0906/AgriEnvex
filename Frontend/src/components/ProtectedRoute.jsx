import { Navigate, Outlet } from 'react-router-dom';

import { haySesionActiva } from '../services/sessionService';

export default function ProtectedRoute() {
  return haySesionActiva() ? (
    <Outlet />
  ) : (
    <Navigate to="/login" replace />
  );
}
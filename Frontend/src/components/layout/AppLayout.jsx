import { LogOut } from 'lucide-react';
import { Outlet, useNavigate } from 'react-router-dom';

import { cerrarSesion } from '../../services/sessionService';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

export default function AppLayout() {
  const navigate = useNavigate();

  const handleLogout = () => {
    cerrarSesion();
    navigate('/login', { replace: true });
  };

  return (
    <div className="app-shell">
      <Sidebar />

      <main className="app-main">
        <Topbar />

        <div className="app-content">
          <Outlet />
        </div>

        <button
          type="button"
          className="logout-button"
          onClick={handleLogout}
        >
          <LogOut size={18} />
          Cerrar sesión
        </button>
      </main>
    </div>
  );
}
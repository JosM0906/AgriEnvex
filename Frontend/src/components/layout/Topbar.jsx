import {
  Bell,
  ChevronDown,
  Search,
  UserRound,
} from 'lucide-react';
import {
  useLocation,
  useSearchParams,
} from 'react-router-dom';

const titles = {
  '/': 'Dashboard',
  '/recepciones': 'Nueva recepción',
  '/productores': 'Productores',
  '/envases': 'Control de envases',
  '/alertas': 'Alertas',
  '/historial': 'Historial',
};

const placeholders = {
  '/': 'Buscar...',
  '/recepciones': 'Buscar...',
  '/productores': 'Buscar productores...',
  '/envases': 'Buscar envases...',
  '/alertas': 'Buscar alertas...',
  '/historial': 'Buscar en el historial...',
};

export default function Topbar() {
  const { pathname } = useLocation();

  const [searchParams, setSearchParams] =
    useSearchParams();

  const searchValue =
    searchParams.get('q') || '';

  const handleSearch = (event) => {
    const value = event.target.value;
    const nextParams =
      new URLSearchParams(searchParams);

    if (value.trim()) {
      nextParams.set('q', value);
    } else {
      nextParams.delete('q');
    }

    setSearchParams(nextParams, {
      replace: true,
    });
  };

  return (
    <header className="topbar">
      <h1>
        {titles[pathname] || 'AgriEnvex'}
      </h1>

      <label className="topbar__search">
        <Search
          size={20}
          strokeWidth={1.8}
          aria-hidden="true"
        />

        <input
          type="search"
          value={searchValue}
          onChange={handleSearch}
          placeholder={
            placeholders[pathname] || 'Buscar...'
          }
          aria-label={
            placeholders[pathname] || 'Buscar'
          }
        />
      </label>

      <div className="topbar__actions">
        <button
          className="icon-button"
          type="button"
          aria-label="Notificaciones"
        >
          <Bell
            size={22}
            strokeWidth={1.7}
          />

          <span className="notification-badge">
            3
          </span>
        </button>

        <button
          className="topbar__user"
          type="button"
        >
          <span className="topbar__avatar">
            <UserRound
              size={23}
              strokeWidth={1.7}
            />
          </span>

          <span className="topbar__user-info">
            <strong>Josmary Osorio</strong>
            <small>Supervisor</small>
          </span>

          <ChevronDown size={17} />
        </button>
      </div>
    </header>
  );
}
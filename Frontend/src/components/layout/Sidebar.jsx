import {
  Bell,
  Boxes,
  ChevronDown,
  History,
  LayoutDashboard,
  Leaf,
  PackagePlus,
  UserRound,
  UsersRound,
} from 'lucide-react';
import { NavLink } from 'react-router-dom';

import Logo from '../ui/Logo';

const menu = [
  {
    to: '/',
    label: 'Dashboard',
    icon: LayoutDashboard,
    end: true,
  },
  {
    to: '/recepciones',
    label: 'Recepciones',
    icon: PackagePlus,
  },
  {
    to: '/productores',
    label: 'Productores',
    icon: UsersRound,
  },
  {
    to: '/envases',
    label: 'Envases',
    icon: Boxes,
  },
  {
    to: '/alertas',
    label: 'Alertas',
    icon: Bell,
  },
  {
    to: '/historial',
    label: 'Historial',
    icon: History,
  },
];

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <Logo />

      <nav
        className="sidebar__nav"
        aria-label="Navegación principal"
      >
        {menu.map(
          ({
            to,
            label,
            icon: Icon,
            end,
          }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `sidebar__link ${
                  isActive
                    ? 'sidebar__link--active'
                    : ''
                }`
              }
            >
              <Icon
                size={21}
                strokeWidth={1.7}
              />

              <span>{label}</span>
            </NavLink>
          ),
        )}
      </nav>

      <div
        className="sidebar__divider"
        aria-hidden="true"
      >
        <Leaf
          size={15}
          fill="currentColor"
          strokeWidth={1.4}
        />
      </div>

      <button
        className="profile-card"
        type="button"
      >
        <span className="profile-card__avatar">
          <UserRound
            size={24}
            strokeWidth={1.7}
          />
        </span>

        <span className="profile-card__info">
          <strong>Josmary Osorio</strong>
          <small>Supervisor</small>
        </span>

        <ChevronDown
          className="profile-card__chevron"
          size={17}
        />
      </button>
    </aside>
  );
}
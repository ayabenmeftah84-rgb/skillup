import { NavLink } from 'react-router-dom';
import Icon from './Icon';
import useTheme from '../hooks/useTheme';

const links = [
  ['/', 'Accueil', 'home'],
  ['/ressources', 'Ressources', 'book'],
  ['/favoris', 'Favoris', 'star'],
  ['/revisions', 'Révisions', 'tasks'],
  ['/assistant', 'Assistant IA', 'sparkles'],
];

// Sidebar sur ordinateur, barre d'onglets en bas sur mobile (voir app.css)
export default function Navbar({ favCount }) {
  const [theme, toggleTheme] = useTheme();

  return (
    <aside className="sidebar">
      <div className="logo">
        <span className="logo-mark">S</span>
        <span>Skill<b>Up</b></span>
      </div>

      <nav>
        {links.map(([to, label, icon]) => (
          <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `nav-link ${isActive ? 'on' : ''}`}>
            <Icon name={icon} />
            <span>{label}</span>
            {to === '/favoris' && favCount > 0 && <i className="badge">{favCount}</i>}
          </NavLink>
        ))}
      </nav>

      <button className="theme-btn" onClick={toggleTheme} aria-label="Changer de thème">
        <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
        <span>{theme === 'dark' ? 'Mode clair' : 'Mode sombre'}</span>
      </button>
    </aside>
  );
}
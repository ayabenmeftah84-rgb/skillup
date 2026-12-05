import { Link } from 'react-router-dom';
import Icon from '../components/Icon';

function Ring({ pct }) {
  const r = 42;
  const c = 2 * Math.PI * r;
  return (
    <svg className="ring" viewBox="0 0 100 100" role="img" aria-label={`${pct}% terminé`}>
      <circle cx="50" cy="50" r={r} className="ring-bg" />
      <circle
        cx="50" cy="50" r={r} className="ring-fg"
        strokeDasharray={c} strokeDashoffset={c * (1 - pct / 100)}
        transform="rotate(-90 50 50)"
      />
      <text x="50" y="56" textAnchor="middle">{pct}%</text>
    </svg>
  );
}

export default function Home({ favs, tasks }) {
  const done = tasks.filter((t) => t.done).length;
  const pending = tasks.length - done;
  const pct = tasks.length ? Math.round((done / tasks.length) * 100) : 0;
  const upcoming = tasks.filter((t) => !t.done).sort((a, b) => a.due.localeCompare(b.due)).slice(0, 3);

  return (
    <section>
      <div className="hero-card">
        <div>
          <span className="pill">🎓 Ton espace de révisions</span>
          <h1>Apprends. Organise.<br /><span className="grad">Progresse.</span></h1>
          <p>Ressources, planning et un assistant IA qui répond à tes questions de cours.</p>
          <div className="row">
            <Link className="btn light" to="/assistant"><Icon name="sparkles" size={18} /> Demander à l'IA</Link>
            <Link className="btn glass" to="/ressources">Explorer <Icon name="arrow" size={18} /></Link>
          </div>
        </div>
        <Ring pct={pct} />
      </div>

      <div className="stats">
        <Link to="/favoris" className="stat"><Icon name="star" /><b>{favs.length}</b><span>favoris</span></Link>
        <Link to="/revisions" className="stat"><Icon name="tasks" /><b>{pending}</b><span>tâches en cours</span></Link>
        <Link to="/revisions" className="stat"><Icon name="check" /><b>{done}</b><span>terminées</span></Link>
      </div>

      <div className="panel">
        <div className="panel-head">
          <h3>À faire bientôt</h3>
          <Link to="/revisions" className="link">Tout voir</Link>
        </div>
        {upcoming.length === 0 ? (
          <p className="muted">Rien de prévu. <Link to="/revisions" className="link">Planifie une révision</Link></p>
        ) : (
          <ul className="mini-list">
            {upcoming.map((t) => (
              <li key={t.id}><span>{t.title}</span><small><Icon name="calendar" size={14} /> {t.due}</small></li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
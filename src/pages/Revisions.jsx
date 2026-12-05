import { useState } from 'react';
import Icon from '../components/Icon';

const EMPTY = { title: '', description: '', due: '' };
const today = () => new Date().toISOString().slice(0, 10);

// ✅ Correction : la page reçoit onAdd / onToggle / onRemove (comme App les envoie)
export default function Revisions({ tasks, onAdd, onToggle, onRemove }) {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [filter, setFilter] = useState('all');

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const add = (e) => {
    e.preventDefault();
    const err = {};
    if (!form.title.trim()) err.title = 'Le titre est obligatoire.';
    if (!form.due) err.due = 'La date limite est obligatoire.';
    setErrors(err);
    if (Object.keys(err).length) return;
    onAdd({ ...form, title: form.title.trim() });
    setForm(EMPTY);
  };

  const done = tasks.filter((t) => t.done).length;
  const pct = tasks.length ? Math.round((done / tasks.length) * 100) : 0;
  const shown = tasks
    .filter((t) => filter === 'all' || (filter === 'done' ? t.done : !t.done))
    .sort((a, b) => a.due.localeCompare(b.due));

  return (
    <section>
      <h2 className="title">Planning de révisions</h2>

      <div className="panel">
        <div className="progress-head"><b>Progression</b><span>{done}/{tasks.length} · {pct}%</span></div>
        <div className="progress" role="progressbar" aria-valuenow={pct} aria-valuemin="0" aria-valuemax="100">
          <div style={{ width: `${pct}%` }} />
        </div>
      </div>

      <form className="panel form" onSubmit={add} noValidate>
        <div className="field">
          <input name="title" value={form.title} onChange={change} placeholder="Que dois-tu réviser ? *" />
          {errors.title && <small className="err">{errors.title}</small>}
        </div>
        <div className="field">
          <textarea name="description" value={form.description} onChange={change} placeholder="Détails (facultatif)" />
        </div>
        <div className="row">
          <div className="field">
            <input type="date" name="due" value={form.due} onChange={change} />
            {errors.due && <small className="err">{errors.due}</small>}
          </div>
          <button className="btn"><Icon name="plus" size={18} /> Ajouter</button>
        </div>
      </form>

      <div className="segmented">
        {[['all', 'Toutes'], ['todo', 'En cours'], ['done', 'Terminées']].map(([k, l]) => (
          <button key={k} className={filter === k ? 'on' : ''} onClick={() => setFilter(k)}>{l}</button>
        ))}
      </div>

      {shown.length === 0 && <p className="alert">Aucune tâche à afficher.</p>}
      <ul className="tasks">
        {shown.map((t) => {
          const late = !t.done && t.due < today();
          return (
            <li key={t.id} className={`${t.done ? 'done' : ''} ${late ? 'late' : ''}`}>
              <button className="check" onClick={() => onToggle(t.id)} aria-label={t.done ? 'Marquer en cours' : 'Marquer terminée'}>
                {t.done && <Icon name="check" size={16} />}
              </button>
              <div className="task-text">
                <b>{t.title}</b>
                {t.description && <p className="muted">{t.description}</p>}
                <small><Icon name="calendar" size={14} /> {t.due}{late && ' · en retard'}</small>
              </div>
              <button className="icon-btn danger" onClick={() => onRemove(t.id)} aria-label="Supprimer"><Icon name="trash" size={18} /></button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
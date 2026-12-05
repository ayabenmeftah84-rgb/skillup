import { useState, useEffect } from 'react';
import { searchBooks } from '../services/api';
import ResourceCard from '../components/ResourceCard';
import { SkeletonGrid } from '../components/Loader';
import Icon from '../components/Icon';

const CATEGORIES = [
  ['', 'Tout'], ['programming', 'Programmation'], ['javascript', 'JavaScript'], ['python', 'Python'],
  ['databases', 'Bases de données'], ['web design', 'Web design'], ['algorithms', 'Algorithmes'],
];

export default function Resources({ favs, onToggleFav }) {
  const [keyword, setKeyword] = useState('');   // champ contrôlé
  const [query, setQuery] = useState('react');  // valeur validée -> déclenche l'API
  const [subject, setSubject] = useState('');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    searchBooks(query, subject)
      .then((data) => { if (!cancelled) { setItems(data); setError(''); } })
      .catch((e) => { if (!cancelled) setError(e.message); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [query, subject]);

  const submit = (e) => {
    e.preventDefault();
    const q = keyword.trim();
    if (q !== query) { setLoading(true); setQuery(q); }
  };

  const changeSubject = (s) => {
    if (s === subject) return;
    setLoading(true);
    setSubject(s);
  };

  return (
    <section>
      <h2 className="title">Catalogue</h2>
      <p className="muted">Livres et ressources pour réviser, avec recherche par mot-clé.</p>

      <form className="searchbar" onSubmit={submit}>
        <Icon name="search" />
        <input value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="Rechercher : react, sql, algorithmes…" />
        <button className="btn small">Rechercher</button>
      </form>

      <div className="chips scroll">
        {CATEGORIES.map(([v, l]) => (
          <button key={v} className={`chip ${subject === v ? 'on' : ''}`} onClick={() => changeSubject(v)}>{l}</button>
        ))}
      </div>

      {error && <p className="alert">⚠ {error}</p>}
      {loading && <SkeletonGrid />}
      {!loading && !error && items.length === 0 && <p className="alert">Aucun résultat pour ces critères.</p>}

      {!loading && (
        <div className="grid">
          {items.map((r) => (
            <ResourceCard key={r.id} resource={r} isFav={favs.some((f) => f.id === r.id)} onToggleFav={onToggleFav} />
          ))}
        </div>
      )}
    </section>
  );
}
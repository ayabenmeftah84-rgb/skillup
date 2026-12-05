import { Link } from 'react-router-dom';
import ResourceCard from '../components/ResourceCard';

export default function Favorites({ favs, onToggleFav }) {
  return (
    <section>
      <h2 className="title">Mes favoris <span className="count">{favs.length}</span></h2>
      {favs.length === 0 && (
        <div className="empty">
          <div className="empty-emoji">⭐</div>
          <p>Aucun favori pour l'instant.</p>
          <Link className="btn" to="/ressources">Parcourir le catalogue</Link>
        </div>
      )}
      <div className="grid">
        {favs.map((r) => <ResourceCard key={r.id} resource={r} isFav onToggleFav={onToggleFav} />)}
      </div>
    </section>
  );
}
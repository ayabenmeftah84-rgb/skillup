import { Link } from 'react-router-dom';
import Icon from './Icon';

export default function ResourceCard({ resource, isFav, onToggleFav }) {
  return (
    <article className="card">
      <div className="cover">
        {resource.cover ? (
          <img src={resource.cover} alt={resource.title} loading="lazy" />
        ) : (
          <div className="nocover">{resource.title?.[0]?.toUpperCase() || '?'}</div>
        )}
        <button
          className={`fav-btn ${isFav ? 'on' : ''}`}
          onClick={() => onToggleFav(resource)}
          aria-label={isFav ? 'Retirer des favoris' : 'Ajouter aux favoris'}
          aria-pressed={isFav}
        >
          <Icon name="star" size={18} fill={isFav} />
        </button>
      </div>
      <div className="card-body">
        <span className="tag">{resource.category}</span>
        <h3>{resource.title}</h3>
        <p className="muted">{resource.author} · {resource.year}</p>
        <Link className="card-link" to={`/ressources/${resource.id}`}>
          Voir les détails <Icon name="arrow" size={16} />
        </Link>
      </div>
    </article>
  );
}
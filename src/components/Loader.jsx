export default function Loader({ text = 'Chargement…' }) {
  return (
    <div className="loader" role="status">
      <span className="spin" /> {text}
    </div>
  );
}

// Cartes "squelette" pendant le chargement du catalogue
export function SkeletonGrid({ n = 8 }) {
  return (
    <div className="grid">
      {Array.from({ length: n }, (_, i) => (
        <div className="card skeleton" key={i}>
          <div className="sk-cover" />
          <div className="card-body">
            <div className="sk-line w60" />
            <div className="sk-line" />
            <div className="sk-line w40" />
          </div>
        </div>
      ))}
    </div>
  );
}
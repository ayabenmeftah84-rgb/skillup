import { useState, useRef, useEffect } from 'react';
import { askAI } from '../services/api';
import useLocalStorage from '../hooks/useLocalStorage';
import Markdown from '../components/Markdown';
import Icon from '../components/Icon';

const SUGGESTIONS = [
  'Explique la différence entre props et state en React',
  'Comment fonctionne une jointure SQL ?',
  "C'est quoi la complexité O(n log n) ?",
  'Donne-moi un plan de révision pour un examen en 3 jours',
];

export default function Assistant() {
  const [messages, setMessages] = useLocalStorage('skillup-chat', []); // [{role, text}]
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, loading, error]);

  // Envoie l'historique complet à l'IA (les 20 derniers messages)
  const run = async (history) => {
    setLoading(true);
    setError('');
    try {
      const reply = await askAI(history.slice(-20));
      setMessages([...history, { role: 'model', text: reply }]);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const send = (text) => {
    const q = text.trim();
    if (!q || loading) return;
    const history = [...messages, { role: 'user', text: q }];
    setMessages(history);
    setInput('');
    run(history);
  };

  const onKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      send(input);
    }
  };

  const lastIsUser = messages.length > 0 && messages[messages.length - 1].role === 'user';

  return (
    <section className="chat">
      <header className="chat-head">
        <div className="ai-avatar"><Icon name="sparkles" size={22} /></div>
        <div>
          <h2>Assistant SkillUp</h2>
          <p className="muted">Pose tes questions de cours, je t'explique simplement.</p>
        </div>
        {messages.length > 0 && (
          <button className="icon-btn" onClick={() => { setMessages([]); setError(''); }} title="Nouvelle conversation">
            <Icon name="trash" size={18} />
          </button>
        )}
      </header>

      <div className="chat-body">
        {messages.length === 0 && !loading && (
          <div className="chat-empty">
            <div className="ai-avatar big"><Icon name="sparkles" size={34} /></div>
            <h3>Salut ! Sur quoi on bosse aujourd'hui ?</h3>
            <div className="chips">
              {SUGGESTIONS.map((s) => (
                <button key={s} className="chip" onClick={() => send(s)}>{s}</button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m, i) => (
          <div key={i} className={`bubble ${m.role === 'user' ? 'me' : 'ai'}`}>
            {m.role === 'user' ? m.text : <Markdown text={m.text} />}
          </div>
        ))}

        {loading && (
          <div className="bubble ai typing" role="status" aria-label="L'assistant réfléchit">
            <span /><span /><span />
          </div>
        )}

        {error && (
          <div className="bubble error">
            <p>⚠ {error}</p>
            {lastIsUser && (
              <button className="btn small" onClick={() => run(messages)}>
                <Icon name="retry" size={14} /> Réessayer
              </button>
            )}
          </div>
        )}
        <div ref={endRef} />
      </div>

      <form className="composer" onSubmit={(e) => { e.preventDefault(); send(input); }}>
        <textarea
          rows={1}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Écris ta question… (Entrée pour envoyer)"
        />
        <button className="send-btn" disabled={!input.trim() || loading} aria-label="Envoyer">
          <Icon name="send" size={20} />
        </button>
      </form>
    </section>
  );
}
// ============================================================
// Open Library : catalogue de ressources (aucune clé nécessaire)
// ============================================================
const OL = 'https://openlibrary.org';

export async function searchBooks(q, subject) {
  const p = new URLSearchParams({
    q: q || 'programming',
    limit: '24',
    fields: 'key,title,author_name,first_publish_year,cover_i,subject',
  });
  if (subject) p.set('subject', subject);

  const res = await fetch(`${OL}/search.json?${p}`);
  if (!res.ok) throw new Error(`Erreur réseau (${res.status})`);
  const data = await res.json();

  return data.docs.map((b) => ({
    id: b.key.replace('/works/', ''),
    title: b.title,
    author: (b.author_name || ['Auteur inconnu'])[0],
    year: b.first_publish_year || '—',
    category: (b.subject || ['Général'])[0],
    cover: b.cover_i
      ? `https://covers.openlibrary.org/b/id/${b.cover_i}-M.jpg`
      : null,
  }));
}

export async function getWork(id) {
  const res = await fetch(`${OL}/works/${id}.json`);
  if (!res.ok) throw new Error(`Ressource introuvable (${res.status})`);
  const w = await res.json();
  const d = w.description;

  return {
    id,
    title: w.title,
    description:
      typeof d === 'string' ? d : d?.value || 'Aucune description disponible.',
    subjects: (w.subjects || []).slice(0, 8),
    cover: w.covers?.[0]
      ? `https://covers.openlibrary.org/b/id/${w.covers[0]}-L.jpg`
      : null,
  };
}

// ============================================================
// Assistant IA : Google Gemini (clé dans .env.local)
// ============================================================
const MODELS = [
  import.meta.env.VITE_AI_MODEL || 'gemini-flash-latest',
  'gemini-flash-lite-latest', // modèle de secours, plus léger
];

// Erreurs temporaires : on réessaie, puis on passe au modèle de secours
const RETRYABLE = [429, 500, 502, 503, 504];

const SYSTEM_PROMPT =
  "Tu es SkillUp AI, un assistant pédagogique pour étudiants en informatique. " +
  "Réponds toujours en français, de façon claire et structurée, avec des exemples simples. " +
  "Utilise du Markdown : listes, **gras**, et blocs de code ```langage pour le code. " +
  "Réponds à toute question posée.";

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// messages = [{ role: 'user' | 'model', text: '...' }, ...]
async function callModel(model, key, messages) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 30000);

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
        signal: controller.signal,
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
          contents: messages.map((m) => ({ role: m.role, parts: [{ text: m.text }] })),
        }),
      }
    );

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      const err = new Error(data.error?.message || `Service IA indisponible (${res.status})`);
      err.status = res.status;
      throw err;
    }

    const candidate = data.candidates?.[0];
    const text = (candidate?.content?.parts || [])
      .filter((p) => p.text && !p.thought)
      .map((p) => p.text)
      .join('');

    if (!text) {
      const reason = data.promptFeedback?.blockReason || candidate?.finishReason;
      throw new Error(
        reason
          ? `Le modèle n'a pas pu répondre (${reason}). Reformule ta question.`
          : 'Le modèle a renvoyé une réponse vide.'
      );
    }
    return text;
  } catch (e) {
    if (e.name === 'AbortError') {
      const err = new Error('Délai dépassé, réessaie.');
      err.status = 503;
      throw err;
    }
    if (e instanceof TypeError) {
      // fetch() échoue : pas de réseau, clé bloquée, extension qui bloque…
      throw new Error('Connexion impossible à Gemini. Vérifie ta connexion internet.');
    }
    throw e;
  } finally {
    clearTimeout(timer);
  }
}

export async function askAI(messages) {
  const key = (import.meta.env.VITE_AI_API_KEY || '').trim();
  if (!key) throw new Error('Clé API manquante : ajoute VITE_AI_API_KEY dans .env.local puis relance npm run dev.');

  let lastError;
  for (const model of [...new Set(MODELS)]) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        return await callModel(model, key, messages);
      } catch (e) {
        lastError = e;
        if (!RETRYABLE.includes(e.status)) throw e; // clé invalide, requête incorrecte… inutile de réessayer
        await wait(800 * (attempt + 1));
      }
    }
  }
  throw lastError || new Error('Tous les modèles ont échoué.');
}
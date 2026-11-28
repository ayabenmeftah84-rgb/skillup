# SkillUp 📚

Application web de révisions pour étudiants : catalogue de ressources, favoris,
planning de tâches et assistant pédagogique basé sur l'IA.

Projet réalisé dans le cadre du cours React.js — IIT, 3ᵉ année Licence GLSI.

## Fonctionnalités

- 🔎 **Catalogue** : recherche par mot-clé et par catégorie (API Open Library)
- 📖 **Détails** : page dédiée pour chaque ressource (route dynamique)
- ⭐ **Favoris** : ajout et retrait, sauvegardés dans le navigateur
- ✅ **Révisions** : création, validation et suppression de tâches avec barre de progression
- 🤖 **Assistant IA** : réponses aux questions de cours (API Google Gemini)
- 🛟 Gestion des états de chargement, des erreurs et des résultats vides

## Technologies

| Outil | Usage |
|---|---|
| React 18 + Vite | Interface et outillage |
| React Router | Navigation entre les pages |
| Open Library API | Données et couvertures des ressources |
| Google Gemini API | Assistant pédagogique |
| localStorage | Persistance des favoris et des tâches |

## Installation

1. Cloner le dépôt
   ```bash
   git clone https://github.com/TON-PSEUDO/skillup.git
   cd skillup
   ```
2. Installer les dépendances
   ```bash
   npm install
   ```
3. Configurer la clé API : copier `.env.example` en `.env.local`, puis y mettre
   sa clé Gemini (gratuite sur [Google AI Studio](https://aistudio.google.com))
   ```
   VITE_AI_API_KEY=ta_cle
   VITE_AI_MODEL=gemini-flash-latest
   ```
4. Lancer le projet
   ```bash
   npm run dev
   ```
   Puis ouvrir http://localhost:5173

## Structure du projet

```
src/
├── components/   Navbar, ResourceCard, Loader
├── pages/        Home, Resources, ResourceDetail, Favorites, Revisions, Assistant
├── services/     api.js (Open Library + Gemini)
├── hooks/        useLocalStorage.js
├── styles/       app.css
├── App.jsx       Routes et état partagé
└── main.jsx      Point d'entrée
```

## Concepts React utilisés

`useState` · `useEffect` · formulaires contrôlés · props · rendu conditionnel ·
listes avec `key` · hook personnalisé · React Router (`NavLink`, `useParams`)

## Captures d'écran

### Accueil
![Accueil](docs/acceuill.png)

### Catalogue de ressources
![Ressources](docs/ressource.png)

### Assistant IA
![Assistant IA](docs/api7.png)
```mermaid
flowchart TB
    S((Étudiant)) -->|ouvre l'app| M["main.jsx"]

    subgraph Shell["App shell"]
        M --> A["App.jsx<br/>(routeur)"]
        A --> N["Navbar.jsx"]
    end

    subgraph Pages["Learning features"]
        H["Home.jsx"]
        R["Resources.jsx"]
        D["ResourceDetail.jsx"]
        F["Favorites.jsx"]
        V["Revisions.jsx"]
        AS["Assistant.jsx"]
        C["ResourceCard.jsx"]
    end

    subgraph State["User state"]
        UF["useFavorites.js"]
        UT["useTasks.js"]
        UL["useLocalStorage.js"]
        LS[("localStorage")]
    end

    subgraph Ext["Services externes"]
        API["api.js"]
        G["Google Gemini"]
        O["Open Library"]
    end

    A -->|routes| H & R & D & F & V & AS
    R --> C
    F --> C

    A -->|utilise| UF & UT
    UF -->|persiste| UL
    UT -->|persiste| UL
    UL -->|lit / écrit| LS

    R -->|recherche| API
    D -->|charge| API
    AS -->|question| API
    API -->|prompts| G
    API -->|catalogue| O

    classDef shell fill:#dbeafe,stroke:#2563eb,color:#1e1b4b
    classDef page fill:#fef3c7,stroke:#d97706,color:#78350f
    classDef state fill:#dcfce7,stroke:#16a34a,color:#14532d
    classDef ext fill:#ffe4e6,stroke:#e11d48,color:#881337
    class M,A,N shell
    class H,R,D,F,V,AS,C page
    class UF,UT,UL,LS state
    class API,G,O ext
```*
### Flux de l'assistant IA

```mermaid
sequenceDiagram
    actor E as Étudiant
    participant AS as Assistant.jsx
    participant API as api.js
    participant G as Google Gemini

    E->>AS: Écrit une question
    AS->>API: Envoie le prompt
    API->>G: Requête vers Gemini
    G-->>API: Réponse générée
    API-->>AS: Texte de la réponse
    AS-->>E: Affiche la réponse
```
### Recherche d'une ressource et ajout aux favoris

```mermaid
sequenceDiagram
    actor E as Étudiant
    participant R as Resources.jsx
    participant API as api.js
    participant O as Open Library
    participant UF as useFavorites.js
    participant LS as localStorage

    E->>R: Tape une recherche
    R->>API: Recherche de ressources
    API->>O: Requête catalogue
    O-->>API: Liste de livres
    API-->>R: Résultats
    R-->>E: Affiche les ResourceCard
    E->>R: Clique sur le cœur
    R->>UF: Ajoute aux favoris
    UF->>LS: Sauvegarde
```
### Cycle de vie d'une tâche

```mermaid
stateDiagram-v2
    [*] --> AFaire : Création
    AFaire --> Terminee : Marquer comme faite
    Terminee --> AFaire : Décocher
    AFaire --> [*] : Suppression
    Terminee --> [*] : Suppression
```

## Auteurs

- Eya Benmefteh

## Licence

MIT

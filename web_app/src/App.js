import { useState } from 'react';
import Connexion from './components/Connexion.js';
import Signalements from './components/Signalements.js';
import Interventions from './components/Interventions.js';
import Points from './components/Points.js';
import Collectes from './components/Collectes.js';
import Categories from './components/Categories.js';
import Campagnes from './components/Campagnes.js';
import Indicateurs from './components/Indicateurs.js';
import Mesures from './components/Mesures.js';

const ECRANS = {
  'Tableau de bord': <Signalements key="resume" resume />,
  'Signalements': <Signalements key="liste" />,
  'Interventions': <Interventions />,
  'Points de collecte': <Points />,
  'Planning': <Collectes />,
  'Catégories': <Categories />,
  'Campagnes': <Campagnes />,
  'Indicateurs ODD': <Indicateurs />,
  'Mesures': <Mesures />,
};

export default function App() {
  const [connecte, setConnecte] = useState(!!localStorage.getItem('token'));
  const [page, setPage] = useState('Tableau de bord');

  if (!connecte) return <Connexion entrer={() => setConnecte(true)} />;

  return (
    <div className="app">
      <nav>
        <h2>♻️ EcoCollecte</h2>
        {Object.keys(ECRANS).map((p) => (
          <button key={p} className={p === page ? 'actif' : ''} onClick={() => setPage(p)}>{p}</button>
        ))}
        <button onClick={() => { localStorage.clear(); setConnecte(false); }}>Se déconnecter</button>
      </nav>
      <main>
        <h1>{page}</h1>
        {ECRANS[page]}
      </main>
    </div>
  );
}
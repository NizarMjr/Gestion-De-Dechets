import Crud from './Crud.js';
import { PAGES } from './data.js';
import Connexion from './components/Connexion.js';
import Signalements from './components/Signalements.js';
import { useState } from 'react';


export default function App() {
  const [connecte, setConnecte] = useState(!!localStorage.getItem('token'));
  const [page, setPage] = useState('Tableau de bord');
  if (!connecte) return <Connexion entrer={() => setConnecte(true)} />;
  return (
    <div className="app">
      <nav>
        <h2>♻️ EcoCollecte</h2>
        {Object.keys(PAGES).map((p) => (
          <button key={p} className={p === page ? 'actif' : ''} onClick={() => setPage(p)}>{p}</button>
        ))}
        <button onClick={() => { localStorage.clear(); setConnecte(false); }}>Se déconnecter</button>
      </nav>
      <main>
        <h1>{page}</h1>
        {PAGES[page]
          ? <Crud key={page} nom={PAGES[page][0]} champs={PAGES[page][1]} />
          : <Signalements key={page} resume={page === 'Tableau de bord'} />}
      </main>
    </div>
  );
}

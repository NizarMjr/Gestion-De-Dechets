import { useEffect, useState } from "react";
import { api, URL_API } from "../api";
import { STATUTS } from "../data";

function Signalements({ resume }) {
  const [liste, setListe] = useState([]);
  const [filtre, setFiltre] = useState('');
  const [erreur, setErreur] = useState('');
  const charger = () => api('/signalements').then(setListe).catch((e) => setErreur(e.message));
  useEffect(() => { charger(); }, []);

  const changer = (id, statut) =>
    api(`/signalements/${id}/statut`, 'PATCH', { statut }).then(charger).catch((e) => setErreur(e.message));

  if (resume) {
    const traites = liste.filter((s) => s.statut === 'traite').length;
    return (
      <>
        {erreur && <p className="erreur">{erreur}</p>}
        <div className="grille">
          {Object.entries(STATUTS).map(([k, l]) => (
            <div key={k} className={'carte stat ' + k}><strong>{liste.filter((s) => s.statut === k).length}</strong>{l}</div>
          ))}
        </div>
        <div className="carte">
          <h3>Taux de traitement : {liste.length ? Math.round((100 * traites) / liste.length) : 0} %</h3>
          <progress value={traites} max={liste.length || 1} />
        </div>
      </>
    );
  }
  return (
    <>
      {erreur && <p className="erreur">{erreur}</p>}
      <select value={filtre} onChange={(e) => setFiltre(e.target.value)}>
        <option value="">Tous les statuts</option>
        {Object.entries(STATUTS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
      </select>
      <div className="grille">
        {liste.filter((s) => !filtre || s.statut === filtre).map((s) => (
          <article key={s.id} className="carte">
            {s.photo && <img src={`${URL_API}/${s.photo}`} alt="Déchet signalé" />}
            <h3>#{s.id} {s.description || 'Sans description'}</h3>
            <p>{String(s.date_creation).slice(0, 10)} · <a target="_blank" rel="noreferrer"
              href={`https://www.openstreetmap.org/?mlat=${s.latitude}&mlon=${s.longitude}#map=17/${s.latitude}/${s.longitude}`}>Voir sur la carte</a></p>
            <select value={s.statut} onChange={(e) => changer(s.id, e.target.value)}>
              {Object.entries(STATUTS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
            </select>
          </article>
        ))}
      </div>
    </>
  );
}

export default Signalements;
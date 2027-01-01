import { useEffect, useState } from 'react';
import { api } from '../api';

const vide = { nom: '', numero_odd: '', unite: '', valeur_cible: '' };

export default function Indicateurs() {
  const [liste, setListe] = useState([]);
  const [form, setForm] = useState(vide);
  const [id, setId] = useState(null);

  const charger = () => api('/gestion/indicateurs').then(setListe).catch((e) => alert(e.message));
  useEffect(() => { charger(); }, []);

  const saisir = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const enregistrer = async (e) => {
    e.preventDefault();
    try {
      await api('/gestion/indicateurs' + (id ? '/' + id : ''), id ? 'PUT' : 'POST', form);
      setForm(vide); setId(null); charger();
    } catch (x) { alert(x.message); }
  };

  const modifier = (i) => {
    setId(i.id);
    setForm({ nom: i.nom, numero_odd: i.numero_odd,
      unite: i.unite || '', valeur_cible: i.valeur_cible ?? '' });
  };

  const supprimer = (num) =>
    api('/gestion/indicateurs/' + num, 'DELETE').then(charger).catch((e) => alert(e.message));

  return (
    <>
      <form className="carte formulaire" onSubmit={enregistrer}>
        <input name="nom" placeholder="Indicateur" value={form.nom} onChange={saisir} required />
        <input name="numero_odd" type="number" placeholder="ODD n°" value={form.numero_odd} onChange={saisir} required />
        <input name="unite" placeholder="Unité" value={form.unite} onChange={saisir} />
        <input name="valeur_cible" type="number" step="any" placeholder="Cible" value={form.valeur_cible} onChange={saisir} />
        <button>{id ? 'Modifier' : 'Ajouter'}</button>
      </form>
      {liste.map((i) => (
        <div className="carte" key={i.id}>
          <h3>{i.nom}</h3>
          <p>ODD {i.numero_odd} : cible {i.valeur_cible} {i.unite}</p>
          <button onClick={() => modifier(i)}>Modifier</button>
          <button className="danger" onClick={() => supprimer(i.id)}>Supprimer</button>
        </div>
      ))}
    </>
  );
}
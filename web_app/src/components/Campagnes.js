import { useEffect, useState } from 'react';
import { api } from '../api';

const vide = { titre: '', description: '', date_debut: '', date_fin: '' };

export default function Campagnes() {
    const [liste, setListe] = useState([]);
    const [form, setForm] = useState(vide);
    const [id, setId] = useState(null);

    const charger = () => api('/gestion/campagnes').then(setListe).catch((e) => alert(e.message));
    useEffect(() => { charger(); }, []);

    const saisir = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const enregistrer = async (e) => {
        e.preventDefault();
        try {
            await api('/gestion/campagnes' + (id ? '/' + id : ''), id ? 'PUT' : 'POST', form);
            setForm(vide); setId(null); charger();
        } catch (x) { alert(x.message); }
    };

    const modifier = (c) => {
        setId(c.id);
        setForm({
            titre: c.titre, description: c.description || '',
            date_debut: c.date_debut.slice(0, 10), date_fin: c.date_fin.slice(0, 10)
        });
    };

    const supprimer = (num) =>
        api('/gestion/campagnes/' + num, 'DELETE').then(charger).catch((e) => alert(e.message));

    return (
        <>
            <form className="carte formulaire" onSubmit={enregistrer}>
                <input name="titre" placeholder="Titre" value={form.titre} onChange={saisir} required />
                <input name="description" placeholder="Description" value={form.description} onChange={saisir} />
                <input name="date_debut" type="date" value={form.date_debut} onChange={saisir} required />
                <input name="date_fin" type="date" value={form.date_fin} onChange={saisir} required />
                <button>{id ? 'Modifier' : 'Ajouter'}</button>
            </form>
            {liste.map((c) => (
                <div className="carte" key={c.id}>
                    <h3>{c.titre}</h3>
                    <p>{c.description} : du {c.date_debut} au {c.date_fin}</p>
                    <button onClick={() => modifier(c)}>Modifier</button>
                    <button className="danger" onClick={() => supprimer(c.id)}>Supprimer</button>
                </div>
            ))}
        </>
    );
}
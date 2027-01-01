import { useEffect, useState } from 'react';
import { api } from '../api';

const vide = { nom: '', consigne_tri: '' };

export default function Categories() {
    const [liste, setListe] = useState([]);
    const [form, setForm] = useState(vide);
    const [id, setId] = useState(null);

    const charger = () => api('/gestion/categories').then(setListe).catch((e) => alert(e.message));
    useEffect(() => { charger(); }, []);

    const saisir = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const enregistrer = async (e) => {
        e.preventDefault();
        try {
            await api('/gestion/categories' + (id ? '/' + id : ''), id ? 'PUT' : 'POST', form);
            setForm(vide); setId(null); charger();
        } catch (x) { alert(x.message); }
    };

    const modifier = (c) => {
        setId(c.id);
        setForm({ nom: c.nom, consigne_tri: c.consigne_tri || '' });
    };

    const supprimer = (num) =>
        api('/gestion/categories/' + num, 'DELETE').then(charger).catch((e) => alert(e.message));

    return (
        <>
            <form className="carte formulaire" onSubmit={enregistrer}>
                <input name="nom" placeholder="Nom" value={form.nom} onChange={saisir} required />
                <input name="consigne_tri" placeholder="Consigne de tri" value={form.consigne_tri} onChange={saisir} />
                <button>{id ? 'Modifier' : 'Ajouter'}</button>
            </form>
            {liste.map((c) => (
                <div className="carte" key={c.id}>
                    <h3>{c.nom}</h3>
                    <p>{c.consigne_tri}</p>
                    <button onClick={() => modifier(c)}>Modifier</button>
                    <button className="danger" onClick={() => supprimer(c.id)}>Supprimer</button>
                </div>
            ))}
        </>
    );
}
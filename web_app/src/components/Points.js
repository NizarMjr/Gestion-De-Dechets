import { useEffect, useState } from 'react';
import { api } from '../api';

const vide = { nom: '', adresse: '', latitude: '', longitude: '' };

export default function Points() {
    const [liste, setListe] = useState([]);
    const [form, setForm] = useState(vide);
    const [id, setId] = useState(null);

    const charger = () => api('/gestion/points').then(setListe).catch((e) => alert(e.message));
    useEffect(() => { charger(); }, []);

    const saisir = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const enregistrer = async (e) => {
        e.preventDefault();
        try {
            await api('/gestion/points' + (id ? '/' + id : ''), id ? 'PUT' : 'POST', form);
            setForm(vide); setId(null); charger();
        } catch (x) { alert(x.message); }
    };

    const modifier = (p) => {
        setId(p.id);
        setForm({ nom: p.nom, adresse: p.adresse || '', latitude: p.latitude, longitude: p.longitude });
    };

    const supprimer = (num) =>
        api('/gestion/points/' + num, 'DELETE').then(charger).catch((e) => alert(e.message));

    return (
        <>
            <form className="carte formulaire" onSubmit={enregistrer}>
                <input name="nom" placeholder="Nom" value={form.nom} onChange={saisir} required />
                <input name="adresse" placeholder="Adresse" value={form.adresse} onChange={saisir} />
                <input name="latitude" type="number" step="any" placeholder="Latitude" value={form.latitude} onChange={saisir} required />
                <input name="longitude" type="number" step="any" placeholder="Longitude" value={form.longitude} onChange={saisir} required />
                <button>{id ? 'Modifier' : 'Ajouter'}</button>
            </form>
            {liste.map((p) => (
                <div className="carte" key={p.id}>
                    <h3>{p.nom}</h3>
                    <p>{p.adresse} ({p.latitude}, {p.longitude})</p>
                    <button onClick={() => modifier(p)}>Modifier</button>
                    <button className="danger" onClick={() => supprimer(p.id)}>Supprimer</button>
                </div>
            ))}
        </>
    );
}
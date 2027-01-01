import { useEffect, useState } from 'react';
import { api } from '../api';

const vide = { indicateur_id: '', valeur: '', date_mesure: '' };

export default function Mesures() {
    const [liste, setListe] = useState([]);
    const [indicateurs, setIndicateurs] = useState([]);
    const [form, setForm] = useState(vide);
    const [id, setId] = useState(null);

    const charger = () => api('/gestion/mesures').then(setListe).catch((e) => alert(e.message));
    useEffect(() => {
        charger();
        api('/gestion/indicateurs').then(setIndicateurs).catch((e) => alert(e.message));
    }, []);

    const saisir = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const enregistrer = async (e) => {
        e.preventDefault();
        try {
            await api('/gestion/mesures' + (id ? '/' + id : ''), id ? 'PUT' : 'POST', form);
            setForm(vide); setId(null); charger();
        } catch (x) { alert(x.message); }
    };

    const modifier = (m) => {
        setId(m.id);
        setForm({
            indicateur_id: m.indicateur_id, valeur: m.valeur,
            date_mesure: m.date_mesure.slice(0, 10)
        });
    };

    const supprimer = (num) =>
        api('/gestion/mesures/' + num, 'DELETE').then(charger).catch((e) => alert(e.message));

    return (
        <>
            <form className="carte formulaire" onSubmit={enregistrer}>
                <select name="indicateur_id" value={form.indicateur_id} onChange={saisir} required>
                    <option value="">Indicateur…</option>
                    {indicateurs.map((i) => <option key={i.id} value={i.id}>{i.nom}</option>)}
                </select>
                <input name="valeur" type="number" step="any" placeholder="Valeur" value={form.valeur} onChange={saisir} required />
                <input name="date_mesure" type="date" value={form.date_mesure} onChange={saisir} required />
                <button>{id ? 'Modifier' : 'Ajouter'}</button>
            </form>
            {liste.map((m) => (
                <div className="carte" key={m.id}>
                    <h3>{indicateurs.find((i) => i.id === m.indicateur_id)?.nom}</h3>
                    <p>{m.valeur} le {m.date_mesure}</p>
                    <button onClick={() => modifier(m)}>Modifier</button>
                    <button className="danger" onClick={() => supprimer(m.id)}>Supprimer</button>
                </div>
            ))}
        </>
    );
}
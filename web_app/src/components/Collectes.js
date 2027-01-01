import { useEffect, useState } from 'react';
import { api } from '../api';

const vide = { point_id: '', categorie_id: '', date_collecte: '', statut: 'planifiee' };

export default function Collectes() {
    const [liste, setListe] = useState([]);
    const [points, setPoints] = useState([]);
    const [categories, setCategories] = useState([]);
    const [form, setForm] = useState(vide);
    const [id, setId] = useState(null);

    const charger = () => api('/gestion/collectes').then(setListe).catch((e) => alert(e.message));
    useEffect(() => {
        charger();
        api('/gestion/points').then(setPoints).catch((e) => alert(e.message));
        api('/gestion/categories').then(setCategories).catch((e) => alert(e.message));
    }, []);

    const saisir = (e) => setForm({ ...form, [e.target.name]: e.target.value });
    const nomDe = (tab, num) => tab.find((x) => x.id === num)?.nom;

    const enregistrer = async (e) => {
        e.preventDefault();
        try {
            await api('/gestion/collectes' + (id ? '/' + id : ''), id ? 'PUT' : 'POST', form);
            setForm(vide); setId(null); charger();
        } catch (x) { alert(x.message); }
    };

    const modifier = (c) => {
        setId(c.id);
        setForm({
            point_id: c.point_id, categorie_id: c.categorie_id, statut: c.statut,
            date_collecte: c.date_collecte.replace(' ', 'T').slice(0, 16)
        });
    };

    const supprimer = (num) =>
        api('/gestion/collectes/' + num, 'DELETE').then(charger).catch((e) => alert(e.message));

    return (
        <>
            <form className="carte formulaire" onSubmit={enregistrer}>
                <select name="point_id" value={form.point_id} onChange={saisir} required>
                    <option value="">Point…</option>
                    {points.map((p) => <option key={p.id} value={p.id}>{p.nom}</option>)}
                </select>
                <select name="categorie_id" value={form.categorie_id} onChange={saisir} required>
                    <option value="">Catégorie…</option>
                    {categories.map((c) => <option key={c.id} value={c.id}>{c.nom}</option>)}
                </select>
                <input name="date_collecte" type="datetime-local" value={form.date_collecte} onChange={saisir} required />
                <select name="statut" value={form.statut} onChange={saisir}>
                    <option>planifiee</option><option>effectuee</option><option>annulee</option>
                </select>
                <button>{id ? 'Modifier' : 'Ajouter'}</button>
            </form>
            {liste.map((c) => (
                <div className="carte" key={c.id}>
                    <h3>{nomDe(points, c.point_id)} : {nomDe(categories, c.categorie_id)}</h3>
                    <p>{c.date_collecte} ({c.statut})</p>
                    <button onClick={() => modifier(c)}>Modifier</button>
                    <button className="danger" onClick={() => supprimer(c.id)}>Supprimer</button>
                </div>
            ))}
        </>
    );
}
import { useEffect, useState } from 'react';
import { api } from '../api';

const vide = { signalement_id: '', equipe: '', date_prevue: '', date_fin: '', commentaire: '' };
const date = (d) => (d ? d.replace(' ', 'T').slice(0, 16) : '');

export default function Interventions() {
    const [liste, setListe] = useState([]);
    const [signalements, setSignalements] = useState([]);
    const [form, setForm] = useState(vide);
    const [id, setId] = useState(null);

    const charger = () => api('/gestion/interventions').then(setListe).catch((e) => alert(e.message));
    useEffect(() => {
        charger();
        api('/signalements').then(setSignalements).catch((e) => alert(e.message));
    }, []);

    const saisir = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const enregistrer = async (e) => {
        e.preventDefault();
        try {
            await api('/gestion/interventions' + (id ? '/' + id : ''), id ? 'PUT' : 'POST', form);
            setForm(vide); setId(null); charger();
        } catch (x) { alert(x.message); }
    };

    const modifier = (i) => {
        setId(i.id);
        setForm({
            signalement_id: i.signalement_id, equipe: i.equipe || '',
            date_prevue: date(i.date_prevue), date_fin: date(i.date_fin),
            commentaire: i.commentaire || ''
        });
    };

    const supprimer = (num) =>
        api('/gestion/interventions/' + num, 'DELETE').then(charger).catch((e) => alert(e.message));

    return (
        <>
            <form className="carte formulaire" onSubmit={enregistrer}>
                <select name="signalement_id" value={form.signalement_id} onChange={saisir} required>
                    <option value="">Signalement…</option>
                    {signalements.map((s) => <option key={s.id} value={s.id}>#{s.id} {s.description}</option>)}
                </select>
                <input name="equipe" placeholder="Équipe" value={form.equipe} onChange={saisir} required />
                <label>Prévue le <input name="date_prevue" type="datetime-local" value={form.date_prevue} onChange={saisir} /></label>
                <label>Terminée le <input name="date_fin" type="datetime-local" value={form.date_fin} onChange={saisir} /></label>
                <input name="commentaire" placeholder="Commentaire" value={form.commentaire} onChange={saisir} />
                <button>{id ? 'Modifier' : 'Ajouter'}</button>
            </form>
            {liste.map((i) => (
                <div className="carte" key={i.id}>
                    <h3>Signalement #{i.signalement_id} : {i.equipe}</h3>
                    <p>Prévue : {i.date_prevue || '—'} | Terminée : {i.date_fin || '—'}</p>
                    <p>{i.commentaire}</p>
                    <button onClick={() => modifier(i)}>Modifier</button>
                    <button className="danger" onClick={() => supprimer(i.id)}>Supprimer</button>
                </div>
            ))}
        </>
    );
}
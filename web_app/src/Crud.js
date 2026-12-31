import { useEffect, useState } from 'react';
import { api } from './api';

// Champ : [nom, libellé, type, source (options ou ressource)]
export default function Crud({ nom, champs }) {
    const [lignes, setLignes] = useState([]);
    const [refs, setRefs] = useState({});
    const [form, setForm] = useState({});
    const [erreur, setErreur] = useState('');

    const essayer = async (f) => {
        try {
            setErreur('');
            await f();
        }
        catch (e) {
            setErreur(e.message);
            console.error(e);
        }
    };
    const charger = async () => setLignes(await api('/gestion/' + nom));

    useEffect(() => {
        essayer(async () => {
            await charger();
            for (const [c, , type, src] of champs) {
                if (type === 'ref') {
                    const liste = await api(src === 'signalements' ? '/signalements' : '/gestion/' + src);
                    setRefs((r) => ({ ...r, [c]: liste }));
                }
            }
        });
    }, []);

    const libelle = (o) => `#${o.id} ${o.nom || o.titre || o.description || ''}`;
    const court = (v, type) => String(v).replace(' ', 'T').slice(0, type === 'date' ? 10 : 16);
    const texte = ([c, , type], v) => {
        if (v == null) return '—';
        if (type === 'ref') { const o = refs[c]?.find((x) => x.id === v); return o ? libelle(o) : v; }
        return type.startsWith('date') ? court(v, type).replace('T', ' ') : v;
    };

    const envoyer = (e) => {
        e.preventDefault();
        essayer(async () => {
            const { id, ...corps } = form;
            await api(`/gestion/${nom}${id ? '/' + id : ''}`, id ? 'PUT' : 'POST', corps);
            setForm({});
            await charger();
        });
    };

    const modifier = (l) => setForm(Object.fromEntries([['id', l.id], ...champs.map(([c, , type]) =>
        [c, l[c] == null ? '' : type.startsWith('date') ? court(l[c], type) : l[c]])]));

    const supprimer = (id) => window.confirm('Supprimer ?') && essayer(async () => {
        await api(`/gestion/${nom}/${id}`, 'DELETE');
        await charger();
    });

    return (
        <>
            {erreur && <p className="erreur">{erreur}</p>}
            <form className="carte formulaire" onSubmit={envoyer}>
                {champs.map(([c, label, type, src]) => (
                    <label key={c}>{label}
                        {type === 'ref' || type === 'select' ? (
                            <select value={form[c] ?? ''} onChange={(e) => setForm({ ...form, [c]: e.target.value })} required>
                                <option value="">Choisir…</option>
                                {type === 'select'
                                    ? src.map((o) => <option key={o}>{o}</option>)
                                    : refs[c]?.map((o) => <option key={o.id} value={o.id}>{libelle(o)}</option>)}
                            </select>
                        ) : (
                            <input type={type} step="any" value={form[c] ?? ''} onChange={(e) => setForm({ ...form, [c]: e.target.value })} />
                        )}
                    </label>
                ))}
                <button>{form.id ? 'Enregistrer' : 'Ajouter'}</button>
                {form.id && <button type="button" className="secondaire" onClick={() => setForm({})}>Annuler</button>}
            </form>
            <div className="carte defile">
                <table>
                    <thead><tr>{champs.map(([c, l]) => <th key={c}>{l}</th>)}<th /></tr></thead>
                    <tbody>
                        {lignes.map((l) => (
                            <tr key={l.id}>
                                {champs.map((ch) => <td key={ch[0]}>{texte(ch, l[ch[0]])}</td>)}
                                <td className="actions">
                                    <button className="secondaire" onClick={() => modifier(l)}>Modifier</button>
                                    <button className="danger" onClick={() => supprimer(l.id)}>Supprimer</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {!lignes.length && <p>Aucune donnée.</p>}
            </div>
        </>
    );
}

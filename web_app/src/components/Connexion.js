import { useState } from "react";
import { api } from "../api";

function Connexion({ entrer }) {
    const [erreur, setErreur] = useState('');
    const envoyer = async (e) => {
        e.preventDefault();
        try {
            const s = await api('/auth/connexion', 'POST', Object.fromEntries(new FormData(e.target)));
            if (s.role === 'citoyen') throw new Error('Accès réservé aux gestionnaires');
            localStorage.setItem('token', s.token);
            entrer();
        } catch (x) { setErreur(x.message); }
    };
    return (
        <main className="connexion">
            <form className="carte" onSubmit={envoyer}>
                <h1>♻️ EcoCollecte</h1>
                <p>Espace gestionnaires</p>
                <input name="email" type="email" placeholder="Email" required />
                <input name="mot_de_passe" type="password" placeholder="Mot de passe" required />
                <button>Se connecter</button>
                {erreur && <p className="erreur">{erreur}</p>}
            </form>
        </main>
    );
}
export default Connexion;
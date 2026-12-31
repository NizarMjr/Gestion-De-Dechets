export const URL_API = 'http://localhost:3000';

export async function api(chemin, methode = 'GET', corps) {
    const token = localStorage.getItem('token');
    const r = await fetch(URL_API + chemin, {
        method: methode,
        headers: { 'Content-Type': 'application/json', ...(token && { Authorization: 'Bearer ' + token }) },
        body: corps && JSON.stringify(corps),
    }).catch(() => { throw new Error('Serveur inaccessible'); });
    const data = await r.json().catch(() => ({}));
    // if (r.status === 401 && token) { localStorage.clear(); location.reload(); }
    if (!r.ok) throw new Error(data.message || 'Erreur ' + r.status);
    return data;
}

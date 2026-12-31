const db = require('../config/db');
const AppError = require('../utils/AppError');

// Liste blanche : tables et colonnes autorisées
const T = {
  categories: ['categories_dechets', 'nom', 'consigne_tri'],
  points: ['points_collecte', 'nom', 'adresse', 'latitude', 'longitude'],
  collectes: ['collectes', 'point_id', 'categorie_id', 'date_collecte', 'statut'],
  interventions: ['interventions', 'signalement_id', 'equipe', 'date_prevue', 'date_fin', 'commentaire'],
  campagnes: ['campagnes', 'titre', 'description', 'date_debut', 'date_fin'],
  indicateurs: ['indicateurs', 'nom', 'numero_odd', 'unite', 'valeur_cible'],
  mesures: ['mesures', 'indicateur_id', 'valeur', 'date_mesure'],
};

function lire(nom, corps = {}) {
  if (!Object.hasOwn(T, nom)) throw new AppError(404, 'Ressource inconnue');
  const [table, ...colonnes] = T[nom];
  const cols = colonnes.filter((c) => corps[c] !== undefined);
  return { table, cols, vals: cols.map((c) => (corps[c] === '' ? null : corps[c])) };
}

async function executer(sql, vals) {
  try {
    const [r] = await db.query(sql, vals);
    return r;
  } catch (e) {
    if (e.code === 'ER_ROW_IS_REFERENCED_2') throw new AppError(409, 'Élément utilisé ailleurs');
    if (['ER_BAD_NULL_ERROR', 'ER_NO_DEFAULT_FOR_FIELD', 'ER_DUP_ENTRY'].includes(e.code)) {
      throw new AppError(400, 'Champ manquant ou en double');
    }
    throw e;
  }
}

exports.lister = (nom) => executer(`SELECT * FROM ${lire(nom).table} ORDER BY id DESC`);

exports.ajouter = async (nom, corps, userId) => {
  const { table, cols, vals } = lire(nom, corps);
  if (!cols.length) throw new AppError(400, 'Données vides');
  if (nom === 'interventions') { cols.push('gestionnaire_id'); vals.push(userId); }
  const r = await executer(`INSERT INTO ${table} (${cols}) VALUES (?)`, [vals]);
  return { id: r.insertId };
};

exports.modifier = async (nom, id, corps) => {
  const { table, cols, vals } = lire(nom, corps);
  if (!cols.length) throw new AppError(400, 'Données vides');
  await executer(`UPDATE ${table} SET ${cols.map((c) => c + ' = ?')} WHERE id = ?`, [...vals, id]);
  return { id };
};

exports.supprimer = async (nom, id) => {
  const { table } = lire(nom);
  if (nom === 'points') await executer('DELETE FROM point_categories WHERE point_id = ?', [id]);
  await executer(`DELETE FROM ${table} WHERE id = ?`, [id]);
  return { id };
};
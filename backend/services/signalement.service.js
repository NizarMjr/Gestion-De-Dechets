const db = require('../config/db');
const AppError = require('../utils/AppError');
const STATUTS = ['en_attente', 'en_cours', 'traite', 'rejete'];

exports.creer = async (citoyenId, { description, latitude, longitude, categorie_id }, photo) => {
  if (!latitude || !longitude) throw new AppError(400, 'La position est obligatoire');
  const [r] = await db.execute(
    `INSERT INTO signalements
     (citoyen_id, categorie_id, description, photo, latitude, longitude)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [citoyenId, categorie_id || null, description || null, photo, latitude, longitude]);
  return { id: r.insertId, photo, statut: 'en_attente' };
};

exports.lister = async ({ id, role }) => {
  const citoyen = role === 'citoyen';
  const [rows] = await db.execute(
    'SELECT * FROM signalements' + (citoyen ? ' WHERE citoyen_id = ?' : '') +
      ' ORDER BY date_creation DESC',
    citoyen ? [id] : []);
  return rows;
};

exports.changerStatut = async (id, statut) => {
  if (!STATUTS.includes(statut)) throw new AppError(400, 'Statut invalide');
  const [r] = await db.execute('UPDATE signalements SET statut = ? WHERE id = ?', [statut, id]);
  if (!r.affectedRows) throw new AppError(404, 'Introuvable');
  return { id, statut };
};

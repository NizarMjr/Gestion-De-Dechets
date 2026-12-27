const db = require('../config/db');
const AppError = require('../utils/AppError');

exports.lister = async () => {
  const [rows] = await db.query('SELECT * FROM categories_dechets');
  return rows;
};

exports.ajouter = async ({ nom, consigne_tri }) => {
  if (!nom) throw new AppError(400, 'Le nom est obligatoire');
  const [r] = await db.execute(
    'INSERT INTO categories_dechets (nom, consigne_tri) VALUES (?, ?)',
    [nom, consigne_tri || null]);
  return { id: r.insertId, nom, consigne_tri };
};

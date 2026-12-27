const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../config/db');
const { SECRET } = require('../config/env');
const AppError = require('../utils/AppError');

exports.inscrire = async ({ nom, email, mot_de_passe }) => {
  console.log({ nom, email, mot_de_passe });
  if (!nom || !email || !mot_de_passe) throw new AppError(400, 'Tous les champs sont obligatoires');
  const hash = await bcrypt.hash(mot_de_passe, 10);
  try {
    const [r] = await db.execute(
      'INSERT INTO utilisateurs (nom, email, mot_de_passe) VALUES (?, ?, ?)',
      [nom, email, hash]);
    return { id: r.insertId, nom, email };
  } catch (e) {
    if (e.code === 'ER_DUP_ENTRY') throw new AppError(409, 'Email déjà utilisé');
    throw e;
  }
};

exports.connecter = async ({ email, mot_de_passe }) => {
  if (!email || !mot_de_passe) throw new AppError(400, 'Email et mot de passe obligatoires');
  const [[user]] = await db.execute('SELECT * FROM utilisateurs WHERE email = ?', [email]);
  if (!user || !(await bcrypt.compare(mot_de_passe, user.mot_de_passe))) {
    throw new AppError(401, 'Identifiants incorrects');
  }
  const token = jwt.sign({ id: user.id, role: user.role }, SECRET, { expiresIn: '7d' });
  return { token, nom: user.nom, role: user.role };
};
exports.profil = async (id) => {
  const [[user]] = await db.execute(
    'SELECT id, nom, email, role FROM utilisateurs WHERE id = ?', [id]);
  if (!user) throw new AppError(401, 'Compte introuvable');
  return user;
};

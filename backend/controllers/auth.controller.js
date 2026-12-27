const service = require('../services/auth.service');

exports.inscription = async (req, res) =>
  res.status(201).json(await service.inscrire(req.body || {}));

exports.connexion = async (req, res) =>
  res.json(await service.connecter(req.body || {}));

exports.profil = async (req, res) =>
  res.json(await service.profil(req.user.id));

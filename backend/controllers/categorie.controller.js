const service = require('../services/categorie.service');

exports.lister = async (req, res) => res.json(await service.lister());

exports.ajouter = async (req, res) =>
  res.status(201).json(await service.ajouter(req.body || {}));

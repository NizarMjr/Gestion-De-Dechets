const service = require('../services/signalement.service');

exports.creer = async (req, res) => {
  const photo = req.file ? 'uploads/' + req.file.filename : null;
  res.status(201).json(await service.creer(req.user.id, req.body || {}, photo));
};

exports.lister = async (req, res) => res.json(await service.lister(req.user));

exports.changerStatut = async (req, res) =>
  res.json(await service.changerStatut(Number(req.params.id), (req.body || {}).statut));

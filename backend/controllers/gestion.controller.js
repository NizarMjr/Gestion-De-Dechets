const s = require('../services/gestion.service');

exports.lister = async (req, res) => res.json(await s.lister(req.params.nom));
exports.ajouter = async (req, res) => 
res.status(201).json(await s.ajouter(req.params.nom, req.body, req.user.id));
exports.modifier = async (req, res) =>
    res.json(await s.modifier(req.params.nom, req.params.id, req.body));
exports.supprimer = async (req, res) =>
    res.json(await s.supprimer(req.params.nom, req.params.id));
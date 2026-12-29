const service = require('../services/point.service');

exports.lister = async (req, res) => res.json(await service.lister());

exports.definirCategories = async (req, res) =>
    res.json(await service.definirCategories(Number(req.params.id), req.body?.categories));
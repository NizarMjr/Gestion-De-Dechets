const jwt = require('jsonwebtoken');
const { SECRET } = require('../config/env');
const AppError = require('../utils/AppError');

exports.connecte = (req, res, next) => {
  try {
    const token = (req.headers.authorization || '').replace('Bearer ', '');
    req.user = jwt.verify(token, SECRET);
    next();
    console.log(req.user);
  } catch {
    next(new AppError(401, 'Connexion requise'));
  }
};

exports.roles = (...autorises) => (req, res, next) =>
  next(autorises.includes(req.user.role) ? undefined : new AppError(403, 'Accès refusé'));

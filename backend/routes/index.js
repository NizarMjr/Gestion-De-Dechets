const router = require('express').Router();

router.use('/auth', require('./auth.routes'));
router.use('/categories', require('./categorie.routes'));
router.use('/signalements', require('./signalement.routes'));
router.use('/gestion', require('./gestion.routes'));
router.use('/points', require('./point.routes'));

module.exports = router;
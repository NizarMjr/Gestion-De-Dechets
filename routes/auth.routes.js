const router = require('express').Router();
const c = require('../controllers/auth.controller');
const { connecte } = require('../middlewares/auth');

router.post('/inscription', c.inscription);
router.post('/connexion', c.connexion);
router.get('/profil', connecte, c.profil); // route protégée

module.exports = router;

const router = require('express').Router();
const c = require('../controllers/gestion.controller');
const { connecte, roles } = require('../middlewares/auth');

router.use(connecte, roles('gestionnaire', 'responsable'));
router.get('/:nom', c.lister);
router.post('/:nom', c.ajouter);
router.put('/:nom/:id', c.modifier);
router.delete('/:nom/:id', c.supprimer);

module.exports = router;
const router = require('express').Router();
const c = require('../controllers/signalement.controller');
const { connecte, roles } = require('../middlewares/auth');
const upload = require('../middlewares/upload');

router.use(connecte);
router.post('/', upload.single('photo'), c.creer);
router.get('/', c.lister);
router.patch('/:id/statut', roles('gestionnaire', 'responsable'), c.changerStatut);

module.exports = router;

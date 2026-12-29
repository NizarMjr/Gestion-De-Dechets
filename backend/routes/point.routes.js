const router = require('express').Router();
const c = require('../controllers/point.controller');
const { connecte, roles } = require('../middlewares/auth');

router.get('/', connecte, c.lister);
router.put('/:id/categories', connecte, roles('gestionnaire', 'responsable'), c.definirCategories);

module.exports = router;
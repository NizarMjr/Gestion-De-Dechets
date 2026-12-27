const router = require('express').Router();
const c = require('../controllers/categorie.controller');

router.get('/', c.lister);
router.post('/', c.ajouter);

module.exports = router;

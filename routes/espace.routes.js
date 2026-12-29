const express = require('express');
const espaceController = require('../controllers/espace.controller');
const { exigerConnexion } = require('../middlewares/auth');

const router = express.Router();

router.use(exigerConnexion);

router.get('/', espaceController.afficherEspace);
router.get('/mot-de-passe', espaceController.afficherChangementMotDePasse);
router.post('/mot-de-passe', espaceController.traiterChangementMotDePasse);

module.exports = router;
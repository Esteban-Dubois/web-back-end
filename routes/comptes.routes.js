const express = require('express');
const comptesController = require('../controllers/comptes.controller');
const reinitialisationController = require('../controllers/reinitialisation.controller');
const { exigerConnexion, exigerDeconnexion } = require('../middlewares/auth');

const router = express.Router();

router.get('/', comptesController.afficherAccueil);

router.get('/inscription', exigerDeconnexion, comptesController.afficherInscription);
router.post('/inscription', exigerDeconnexion, comptesController.traiterInscription);

router.get('/connexion', exigerDeconnexion, comptesController.afficherConnexion);
router.post('/connexion', exigerDeconnexion, comptesController.traiterConnexion);

router.post('/deconnexion', exigerConnexion, comptesController.traiterDeconnexion);

router.get('/mot-de-passe-oublie', exigerDeconnexion, reinitialisationController.afficherDemandeCode);
router.post('/mot-de-passe-oublie', exigerDeconnexion, reinitialisationController.traiterDemandeCode);

router.get('/reinitialiser-mot-de-passe', exigerDeconnexion, reinitialisationController.afficherReinitialisation);
router.post('/reinitialiser-mot-de-passe', exigerDeconnexion, reinitialisationController.traiterReinitialisation);

module.exports = router;
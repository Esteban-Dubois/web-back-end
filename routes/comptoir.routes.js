const express = require('express');
const comptoirController = require('../controllers/comptoir.controller');
const verifierCleComptoir = require('../middlewares/cle-comptoir');

const router = express.Router();

router.get('/code-reinitialisation', verifierCleComptoir, comptoirController.consulterCodeClient);

module.exports = router;
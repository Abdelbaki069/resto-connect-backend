const express = require('express');
const router = express.Router();
const { inscrire, connecter, motDePasseOublie } = require('../controllers/authController');

router.post('/inscription', inscrire);
router.post('/connexion', connecter);
router.post('/mot-de-passe-oublie', motDePasseOublie);

module.exports = router;

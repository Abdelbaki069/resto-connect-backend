const express = require('express');
const router = express.Router();
const {
  getProfil, modifierProfil, consulterSolde,
  consulterMenu, consulterHistorique, afficherQRCode,
} = require('../controllers/etudiantController');
const { proteger } = require('../middleware/authMiddleware');

router.use(proteger);

router.get('/profil', getProfil);
router.put('/profil', modifierProfil);
router.get('/solde', consulterSolde);
router.get('/menu', consulterMenu);
router.get('/transactions', consulterHistorique);
router.get('/qr-code/:reservationId', afficherQRCode);module.exports = router;

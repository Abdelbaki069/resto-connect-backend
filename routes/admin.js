const express = require('express');
const router = express.Router();
const {
  getEtudiants, getUtilisateur, gererUtilisateur,
  activerCompte, bloquerCompte, rechargerSolde,
  scannerQRCode, validerRepas, consulterStats, consulterTableauDeBord,
} = require('../controllers/adminController');
const { proteger, adminSeulement } = require('../middleware/authMiddleware');

router.use(proteger, adminSeulement);

router.get('/etudiants', getEtudiants);
router.get('/etudiants/:id', getUtilisateur);
router.put('/etudiants/:id/gerer', gererUtilisateur);
router.put('/etudiants/:id/activer', activerCompte);
router.put('/etudiants/:id/bloquer', bloquerCompte);
router.put('/etudiants/:id/recharger', rechargerSolde);

router.post('/scanner-qr', scannerQRCode);
router.post('/valider-repas', validerRepas);

router.get('/stats', consulterStats);
router.get('/tableau-de-bord', consulterTableauDeBord);

module.exports = router;

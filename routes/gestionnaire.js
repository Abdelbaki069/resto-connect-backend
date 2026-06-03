const express = require('express');
const router = express.Router();
const {
  ajouterPlat, modifierPlat, supprimerPlat,
  creerMenu, modifierMenu, supprimerMenu, consulterMenus,
} = require('../controllers/gestionnaireController');
const { proteger, gestionnaireSeulement } = require('../middleware/authMiddleware');

router.use(proteger, gestionnaireSeulement);

router.post('/plats', ajouterPlat);
router.put('/plats/:id', modifierPlat);
router.delete('/plats/:id', supprimerPlat);

router.post('/menus', creerMenu);
router.put('/menus/:id', modifierMenu);
router.delete('/menus/:id', supprimerMenu);
router.get('/menus', consulterMenus);

module.exports = router;

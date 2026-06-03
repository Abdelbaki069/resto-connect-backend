const express = require('express');
const router = express.Router();
const { getPlats, getPlat, creerPlat, modifierPlat, supprimerPlat } = require('../controllers/platController');
const { proteger, gestionnaireSeulement } = require('../middleware/authMiddleware');

router.get('/', getPlats);
router.get('/:id', getPlat);

router.post('/', proteger, gestionnaireSeulement, creerPlat);
router.put('/:id', proteger, gestionnaireSeulement, modifierPlat);
router.delete('/:id', proteger, gestionnaireSeulement, supprimerPlat);

module.exports = router;
const express = require('express');
const router = express.Router();
const {
  creerReservation, getMesReservations, annulerReservation,
  validerQR, getQRCode,
} = require('../controllers/reservationController');
const { proteger, adminSeulement } = require('../middleware/authMiddleware');

router.post('/', proteger, creerReservation);
router.get('/mes-reservations', proteger, getMesReservations);
router.put('/:id/annuler', proteger, annulerReservation);
router.get('/:id/qr-code', proteger, getQRCode);

router.post('/valider-qr', proteger, adminSeulement, validerQR);

module.exports = router;

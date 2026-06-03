const express = require('express');
const router = express.Router();
const {
  getDashboard, getStats, getFrequentation,
  exporterRapport, actualiser, previsionProduction, getPopularite,
} = require('../controllers/dashboardController');
const { proteger, adminSeulement } = require('../middleware/authMiddleware');

router.use(proteger, adminSeulement);

router.get('/', getDashboard);
router.get('/stats', getStats);
router.get('/frequentation', getFrequentation);
router.get('/rapport', exporterRapport);
router.post('/actualiser', actualiser);
router.get('/prevision', previsionProduction);
router.get('/popularite', getPopularite);

module.exports = router;

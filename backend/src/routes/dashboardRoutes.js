const express = require('express');
const router = express.Router();
const { getDashboardStats } = require('../controllers/dashboardController');

router.get('/stats', getDashboardStats);
router.get('/summary', getDashboardStats);

module.exports = router;

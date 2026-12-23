const express = require('express');
const router = express.Router();
const {
  getDailyReport,
  getMonthlyReport,
  getStudentReport,
  exportReport,
} = require('../controllers/reportsController');

router.get('/daily', getDailyReport);
router.get('/monthly', getMonthlyReport);
router.get('/student', getStudentReport);
router.get('/export', exportReport);

module.exports = router;

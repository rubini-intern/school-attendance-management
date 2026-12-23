const express = require('express');
const router = express.Router();
const {
  getAttendancePercentages,
  getDefaulters,
} = require('../controllers/analyticsController');

router.get('/percentages', getAttendancePercentages);
router.get('/defaulters', getDefaulters);

module.exports = router;

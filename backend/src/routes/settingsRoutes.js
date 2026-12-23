const express = require('express');
const router = express.Router();
const {
  getThresholdSettings,
  updateThresholdSettings,
} = require('../controllers/settingsController');

router.get('/threshold', getThresholdSettings);
router.put('/threshold', updateThresholdSettings);

module.exports = router;

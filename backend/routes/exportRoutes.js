const express = require('express');
const router = express.Router();
const {
  exportTasksAsPDF,
  exportTasksAsCSV,
  generateWeeklyReport,
} = require('../controllers/exportController');
const { protect } = require('../middleware/authMiddleware');

router.get('/pdf', protect, exportTasksAsPDF);
router.get('/csv', protect, exportTasksAsCSV);
router.get('/weekly-report', protect, generateWeeklyReport);

module.exports = router;

const express = require('express');
const router = express.Router();
const {
  getProductivityAnalytics,
  getCompletionTrends,
  getTeamAnalytics,
  getUpcomingDeadlines,
} = require('../controllers/analyticsController');
const { protect } = require('../middleware/authMiddleware');
const { isManagerOrAdmin } = require('../middleware/roleMiddleware');

// User analytics routes
router.get('/productivity', protect, getProductivityAnalytics);
router.get('/trends', protect, getCompletionTrends);
router.get('/deadlines', protect, getUpcomingDeadlines);

// Team analytics (Manager/Admin only)
router.get('/team', protect, isManagerOrAdmin, getTeamAnalytics);

module.exports = router;

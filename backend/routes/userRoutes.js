const express = require('express');
const router = express.Router();
const {
  getAllUsers,
  getUserById,
  updateUserRole,
  getUserStats,
  getTeamMembers,
  updateProfile,
} = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const { isAdmin, isManagerOrAdmin } = require('../middleware/roleMiddleware');

// Public routes (none for users)

// Protected routes
router.get('/team', protect, getTeamMembers);
router.put('/profile', protect, updateProfile);

// Manager/Admin routes
router.get('/stats', protect, isAdmin, getUserStats);

// Admin only routes
router.get('/', protect, isAdmin, getAllUsers);
router.get('/:id', protect, isAdmin, getUserById);
router.put('/:id/role', protect, isAdmin, updateUserRole);

module.exports = router;

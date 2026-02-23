const express = require('express');
const router = express.Router();
const {
  addComment,
  deleteComment,
  shareTask,
  assignTask,
  addAttachment,
  deleteAttachment,
  getActivityLog,
} = require('../controllers/collaborationController');
const { protect } = require('../middleware/authMiddleware');
const { isManagerOrAdmin } = require('../middleware/roleMiddleware');
const upload = require('../middleware/upload');

// Comment routes
router.post('/:id/comments', protect, addComment);
router.delete('/:id/comments/:commentId', protect, deleteComment);

// Sharing routes
router.post('/:id/share', protect, shareTask);

// Assignment routes (Manager/Admin only)
router.post('/:id/assign', protect, isManagerOrAdmin, assignTask);

// Attachment routes
router.post('/:id/attachments', protect, upload.single('file'), addAttachment);
router.delete('/:id/attachments/:attachmentId', protect, deleteAttachment);

// Activity log
router.get('/:id/activity', protect, getActivityLog);

module.exports = router;

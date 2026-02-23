const express = require('express');
const router = express.Router();
const {
  getTasks,
  getTaskStats,
  createTask,
  updateTask,
  deleteTask,
  reorderTasks,
  bulkCreateTasks,
  bulkUpdateTasks,
  bulkDeleteTasks,
} = require('../controllers/taskController');
const { protect } = require('../middleware/authMiddleware');
const {
  createTaskValidation,
  updateTaskValidation,
  mongoIdValidation,
  taskQueryValidation,
  handleValidationErrors,
} = require('../utils/validators');

// All routes are protected
router.use(protect);

/**
 * @route   GET /api/tasks
 * @desc    Get all tasks for logged-in user with pagination, filtering, and search
 * @access  Private
 */
router.get('/', taskQueryValidation, handleValidationErrors, getTasks);

/**
 * @route   GET /api/tasks/stats
 * @desc    Get task statistics
 * @access  Private
 */
router.get('/stats', getTaskStats);

/**
 * @route   POST /api/tasks
 * @desc    Create a new task
 * @access  Private
 */
router.post('/', createTaskValidation, handleValidationErrors, createTask);

/**
 * @route   PUT /api/tasks/:id
 * @desc    Update a task
 * @access  Private
 */
router.put('/:id', updateTaskValidation, handleValidationErrors, updateTask);
/**
 * @route   DELETE /api/tasks/:id
 * @desc    Delete a task
 * @access  Private
 */
router.delete('/:id', mongoIdValidation, handleValidationErrors, deleteTask);

/**
 * @route   PUT /api/tasks/reorder
 * @desc    Reorder tasks (for drag and drop)
 * @access  Private
 */
router.put('/reorder', reorderTasks);

/**
 * @route   POST /api/tasks/bulk
 * @desc    Create multiple tasks at once
 * @access  Private
 */
router.post('/bulk', bulkCreateTasks);

/**
 * @route   PUT /api/tasks/bulk
 * @desc    Update multiple tasks at once
 * @access  Private
 */
router.put('/bulk', bulkUpdateTasks);

/**
 * @route   DELETE /api/tasks/bulk
 * @desc    Delete multiple tasks at once
 * @access  Private
 */
router.delete('/bulk', bulkDeleteTasks);

module.exports = router;

const taskService = require('../services/taskService');
const { validationResult } = require('express-validator');

/**
 * @desc    Get all tasks for logged-in user with pagination, filtering, and search
 * @route   GET /api/tasks
 * @access  Private
 */
const getTasks = async (req, res, next) => {
  try {
    const { status, priority, search, sortBy, page, limit } = req.query;

    const result = await taskService.getTasks(req.user._id, {
      status,
      priority,
      search,
      sortBy,
      page,
      limit,
    });

    res.status(200).json({
      success: true,
      message: 'Tasks retrieved successfully',
      data: result.tasks,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get task statistics for dashboard
 * @route   GET /api/tasks/stats
 * @access  Private
 */
const getTaskStats = async (req, res, next) => {
  try {
    const stats = await taskService.getTaskStats(req.user._id);

    res.status(200).json({
      success: true,
      message: 'Task statistics retrieved successfully',
      data: stats,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create new task
 * @route   POST /api/tasks
 * @access  Private
 */
const createTask = async (req, res, next) => {
  try {
    // Validate request
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const task = await taskService.createTask(req.user._id, req.body);

    res.status(201).json({
      success: true,
      message: 'Task created successfully',
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update task
 * @route   PUT /api/tasks/:id
 * @access  Private
 */
const updateTask = async (req, res, next) => {
  try {
    const updatedTask = await taskService.updateTask(
      req.params.id,
      req.user._id,
      req.body
    );

    res.status(200).json({
      success: true,
      message: 'Task updated successfully',
      data: updatedTask,
    });
  } catch (error) {
    if (error.statusCode) {
      res.status(error.statusCode);
    }
    next(error);
  }
};

/**
 * @desc    Delete task
 * @route   DELETE /api/tasks/:id
 * @access  Private
 */
const deleteTask = async (req, res, next) => {
  try {
    await taskService.deleteTask(req.params.id, req.user._id);

    res.status(200).json({
      success: true,
      message: 'Task deleted successfully',
      data: { id: req.params.id },
    });
  } catch (error) {
    if (error.statusCode) {
      res.status(error.statusCode);
    }
    next(error);
  }
};

/**
 * @desc    Update task order (for drag and drop)
 * @route   PUT /api/tasks/reorder
 * @access  Private
 */
const reorderTasks = async (req, res, next) => {
  try {
    const { tasks } = req.body;

    const result = await taskService.reorderTasks(req.user._id, tasks);

    res.status(200).json({
      success: true,
      message: 'Tasks reordered successfully',
      data: result,
    });
  } catch (error) {
    if (error.statusCode) {
      res.status(error.statusCode);
    }
    next(error);
  }
};

/**
 * @desc    Bulk create tasks
 * @route   POST /api/tasks/bulk
 * @access  Private
 */
const bulkCreateTasks = async (req, res, next) => {
  try {
    const { tasks } = req.body;

    if (!tasks || !Array.isArray(tasks) || tasks.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide an array of tasks',
      });
    }

    if (tasks.length > 50) {
      return res.status(400).json({
        success: false,
        message: 'Maximum 50 tasks can be created at once',
      });
    }

    const result = await taskService.bulkCreateTasks(req.user._id, tasks);

    res.status(201).json({
      success: true,
      message: `${result.created} task(s) created successfully`,
      data: result.tasks,
      stats: {
        created: result.created,
        failed: result.failed,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Bulk update tasks
 * @route   PUT /api/tasks/bulk
 * @access  Private
 */
const bulkUpdateTasks = async (req, res, next) => {
  try {
    const { updates } = req.body;

    if (!updates || !Array.isArray(updates) || updates.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide an array of task updates',
      });
    }

    if (updates.length > 100) {
      return res.status(400).json({
        success: false,
        message: 'Maximum 100 tasks can be updated at once',
      });
    }

    const result = await taskService.bulkUpdateTasks(req.user._id, updates);

    res.status(200).json({
      success: true,
      message: `${result.updated} task(s) updated successfully`,
      stats: {
        updated: result.updated,
        failed: result.failed,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Bulk delete tasks
 * @route   DELETE /api/tasks/bulk
 * @access  Private
 */
const bulkDeleteTasks = async (req, res, next) => {
  try {
    const { taskIds } = req.body;

    if (!taskIds || !Array.isArray(taskIds) || taskIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide an array of task IDs',
      });
    }

    if (taskIds.length > 100) {
      return res.status(400).json({
        success: false,
        message: 'Maximum 100 tasks can be deleted at once',
      });
    }

    const result = await taskService.bulkDeleteTasks(req.user._id, taskIds);

    res.status(200).json({
      success: true,
      message: `${result.deleted} task(s) deleted successfully`,
      stats: {
        deleted: result.deleted,
        failed: result.failed,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTasks,
  getTaskStats,
  createTask,
  updateTask,
  deleteTask,
  reorderTasks,
  bulkCreateTasks,
  bulkUpdateTasks,
  bulkDeleteTasks,
};

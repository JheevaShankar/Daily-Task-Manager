const Task = require('../models/Task');

/**
 * Task Repository Layer
 * Handles all database operations for tasks
 */
class TaskRepository {
  /**
   * Find tasks with filters and pagination
   */
  async findWithFilters({ userId, status, priority, search, sortBy, page, limit }) {
    const query = { user: userId };

    // Apply filters
    if (status && status !== 'all') {
      query.status = status;
    }

    if (priority && priority !== 'all') {
      query.priority = priority;
    }

    // Search using text index
    if (search) {
      query.$text = { $search: search };
    }

    // Sort options
    let sortOptions = {};
    switch (sortBy) {
      case 'dueDate':
        sortOptions = { dueDate: 1 };
        break;
      case 'priority':
        sortOptions = { priority: -1 };
        break;
      case 'status':
        sortOptions = { status: 1 };
        break;
      case 'createdAt':
        sortOptions = { createdAt: -1 };
        break;
      default:
        sortOptions = { order: 1, createdAt: -1 };
    }

    // Calculate pagination
    const skip = (page - 1) * limit;

    // Execute query with lean for better performance
    const tasks = await Task.find(query)
      .sort(sortOptions)
      .limit(limit)
      .skip(skip)
      .lean();

    // Get total count
    const total = await Task.countDocuments(query);

    return { tasks, total };
  }

  /**
   * Get task statistics for a user
   */
  async getStatsByUserId(userId) {
    // Use Promise.all for parallel execution
    const [totalTasks, completedTasks, pendingTasks, overdueTasks] = await Promise.all([
      Task.countDocuments({ user: userId }),
      Task.countDocuments({ user: userId, status: 'Completed' }),
      Task.countDocuments({ user: userId, status: 'Pending' }),
      Task.countDocuments({
        user: userId,
        dueDate: { $lt: new Date() },
        status: { $ne: 'Completed' },
      }),
    ]);

    return {
      totalTasks,
      completedTasks,
      pendingTasks,
      overdueTasks,
    };
  }

  /**
   * Create a new task
   */
  async create(taskData) {
    const task = await Task.create(taskData);
    return task;
  }

  /**
   * Find task by ID
   */
  async findById(taskId) {
    return await Task.findById(taskId);
  }

  /**
   * Update task by ID
   */
  async updateById(taskId, updateData) {
    return await Task.findByIdAndUpdate(taskId, updateData, {
      new: true,
      runValidators: true,
    });
  }

  /**
   * Delete task by ID
   */
  async deleteById(taskId) {
    return await Task.findByIdAndDelete(taskId);
  }

  /**
   * Bulk update tasks (for reordering)
   */
  async bulkUpdate(operations) {
    return await Task.bulkWrite(operations);
  }

  /**
   * Check if task belongs to user
   */
  async belongsToUser(taskId, userId) {
    const task = await Task.findOne({ _id: taskId, user: userId }).lean();
    return !!task;
  }

  /**
   * Get tasks due soon for reminders
   */
  async getTasksDueSoon(hours = 24) {
    const now = new Date();
    const soon = new Date(now.getTime() + hours * 60 * 60 * 1000);

    return await Task.find({
      dueDate: { $gte: now, $lte: soon },
      status: { $ne: 'Completed' },
      'reminders.reminderSent': false,
    })
      .populate('user', 'name email emailNotifications')
      .lean();
  }
}

module.exports = new TaskRepository();

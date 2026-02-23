const taskRepository = require('../repositories/taskRepository');

/**
 * Task Service Layer
 * Contains business logic for task operations
 */
class TaskService {
  /**
   * Get tasks with filters and pagination
   */
  async getTasks(userId, filters) {
    const {
      status,
      priority,
      search,
      sortBy = 'createdAt',
      page = 1,
      limit = 10,
    } = filters;

    // Validate pagination
    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit)));

    const result = await taskRepository.findWithFilters({
      userId,
      status,
      priority,
      search,
      sortBy,
      page: pageNum,
      limit: limitNum,
    });

    return {
      tasks: result.tasks,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total: result.total,
        pages: Math.ceil(result.total / limitNum),
      },
    };
  }

  /**
   * Get task statistics
   */
  async getTaskStats(userId) {
    return await taskRepository.getStatsByUserId(userId);
  }

  /**
   * Create a new task
   */
  async createTask(userId, taskData) {
    const newTask = {
      ...taskData,
      user: userId,
    };

    return await taskRepository.create(newTask);
  }

  /**
   * Update a task
   */
  async updateTask(taskId, userId, updateData) {
    // Check if task exists and belongs to user
    const task = await taskRepository.findById(taskId);

    if (!task) {
      const error = new Error('Task not found');
      error.statusCode = 404;
      throw error;
    }

    if (task.user.toString() !== userId.toString()) {
      const error = new Error('Not authorized to update this task');
      error.statusCode = 403;
      throw error;
    }

    // Update the task
    return await taskRepository.updateById(taskId, updateData);
  }

  /**
   * Delete a task
   */
  async deleteTask(taskId, userId) {
    // Check if task exists and belongs to user
    const task = await taskRepository.findById(taskId);

    if (!task) {
      const error = new Error('Task not found');
      error.statusCode = 404;
      throw error;
    }

    if (task.user.toString() !== userId.toString()) {
      const error = new Error('Not authorized to delete this task');
      error.statusCode = 403;
      throw error;
    }

    // Delete the task
    await taskRepository.deleteById(taskId);
    return { id: taskId };
  }

  /**
   * Reorder tasks
   */
  async reorderTasks(userId, tasksArray) {
    if (!Array.isArray(tasksArray)) {
      const error = new Error('Tasks must be an array');
      error.statusCode = 400;
      throw error;
    }

    // Create bulk operations
    const bulkOps = tasksArray.map((task) => ({
      updateOne: {
        filter: { _id: task.id, user: userId },
        update: { order: task.order },
      },
    }));

    const result = await taskRepository.bulkUpdate(bulkOps);
    return { modified: result.modifiedCount };
  }

  /**
   * Get task by ID
   */
  async getTaskById(taskId, userId) {
    const task = await taskRepository.findById(taskId);

    if (!task) {
      const error = new Error('Task not found');
      error.statusCode = 404;
      throw error;
    }

    if (task.user.toString() !== userId.toString()) {
      const error = new Error('Not authorized to view this task');
      error.statusCode = 403;
      throw error;
    }

    return task;
  }

  /**
   * Mark task as completed
   */
  async markAsCompleted(taskId, userId) {
    return await this.updateTask(taskId, userId, { status: 'Completed' });
  }

  /**
   * Get overdue tasks
   */
  async getOverdueTasks(userId) {
    const { tasks } = await taskRepository.findWithFilters({
      userId,
      status: 'Pending',
      page: 1,
      limit: 1000,
    });

    const now = new Date();
    return tasks.filter((task) => new Date(task.dueDate) < now);
  }

  /**
   * Bulk create tasks
   */
  async bulkCreateTasks(userId, tasksData) {
    const results = {
      tasks: [],
      created: 0,
      failed: 0,
      errors: [],
    };

    for (const taskData of tasksData) {
      try {
        const newTask = await this.createTask(userId, taskData);
        results.tasks.push(newTask);
        results.created++;
      } catch (error) {
        results.failed++;
        results.errors.push({
          task: taskData,
          error: error.message,
        });
      }
    }

    return results;
  }

  /**
   * Bulk update tasks
   */
  async bulkUpdateTasks(userId, updates) {
    const results = {
      updated: 0,
      failed: 0,
      errors: [],
    };

    for (const update of updates) {
      try {
        if (!update.id) {
          throw new Error('Task ID is required for update');
        }
        
        await this.updateTask(update.id, userId, update.data);
        results.updated++;
      } catch (error) {
        results.failed++;
        results.errors.push({
          taskId: update.id,
          error: error.message,
        });
      }
    }

    return results;
  }

  /**
   * Bulk delete tasks
   */
  async bulkDeleteTasks(userId, taskIds) {
    const results = {
      deleted: 0,
      failed: 0,
      errors: [],
    };

    for (const taskId of taskIds) {
      try {
        await this.deleteTask(taskId, userId);
        results.deleted++;
      } catch (error) {
        results.failed++;
        results.errors.push({
          taskId: taskId,
          error: error.message,
        });
      }
    }

    return results;
  }
}

module.exports = new TaskService();

const Task = require('../models/Task');
const User = require('../models/User');

/**
 * @desc    Get productivity analytics
 * @route   GET /api/analytics/productivity
 * @access  Private
 */
const getProductivityAnalytics = async (req, res) => {
  try {
    const userId = req.user.id;
    const { days = 7 } = req.query;

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));

    // Tasks completed per day
    const completedPerDay = await Task.aggregate([
      {
        $match: {
          user: req.user._id,
          status: 'Completed',
          updatedAt: { $gte: startDate },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$updatedAt' },
          },
          count: { $sum: 1 },
        },
      },
      {
        $sort: { _id: 1 },
      },
    ]);

    // Tasks by priority
    const tasksByPriority = await Task.aggregate([
      {
        $match: {
          user: req.user._id,
        },
      },
      {
        $group: {
          _id: '$priority',
          count: { $sum: 1 },
        },
      },
    ]);

    // Tasks by status
    const tasksByStatus = await Task.aggregate([
      {
        $match: {
          user: req.user._id,
        },
      },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);

    // Calculate productivity score (percentage of completed tasks in last 7 days)
    const totalTasksWeek = await Task.countDocuments({
      user: req.user._id,
      createdAt: { $gte: startDate },
    });

    const completedTasksWeek = await Task.countDocuments({
      user: req.user._id,
      status: 'Completed',
      updatedAt: { $gte: startDate },
    });

    const productivityScore = totalTasksWeek > 0 
      ? Math.round((completedTasksWeek / totalTasksWeek) * 100)
      : 0;

    res.status(200).json({
      success: true,
      data: {
        completedPerDay,
        tasksByPriority,
        tasksByStatus,
        productivityScore,
        totalTasksThisWeek: totalTasksWeek,
        completedTasksThisWeek: completedTasksWeek,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

/**
 * @desc    Get tasks completion trend
 * @route   GET /api/analytics/trends
 * @access  Private
 */
const getCompletionTrends = async (req, res) => {
  try {
    const { months = 3 } = req.query;
    
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - parseInt(months));

    const trends = await Task.aggregate([
      {
        $match: {
          user: req.user._id,
          createdAt: { $gte: startDate },
        },
      },
      {
        $group: {
          _id: {
            month: { $month: '$createdAt' },
            year: { $year: '$createdAt' },
            status: '$status',
          },
          count: { $sum: 1 },
        },
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1 },
      },
    ]);

    res.status(200).json({
      success: true,
      data: trends,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

/**
 * @desc    Get team analytics (Admin/Manager)
 * @route   GET /api/analytics/team
 * @access  Private (Admin/Manager)
 */
const getTeamAnalytics = async (req, res) => {
  try {
    // Get all users in the same team or all users for admin
    let userQuery = {};
    if (req.user.role === 'manager') {
      const currentUser = await User.findById(req.user.id);
      userQuery.team = currentUser.team;
    }

    const teamMembers = await User.find(userQuery).select('_id name');
    const userIds = teamMembers.map(u => u._id);

    // Tasks by user
    const tasksByUser = await Task.aggregate([
      {
        $match: {
          user: { $in: userIds },
        },
      },
      {
        $group: {
          _id: '$user',
          total: { $sum: 1 },
          completed: {
            $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, 1, 0] },
          },
          pending: {
            $sum: { $cond: [{ $eq: ['$status', 'Pending'] }, 1, 0] },
          },
          inProgress: {
            $sum: { $cond: [{ $eq: ['$status', 'In Progress'] }, 1, 0] },
          },
        },
      },
    ]);

    // Combine with user names
    const analytics = tasksByUser.map(stat => {
      const user = teamMembers.find(u => u._id.toString() === stat._id.toString());
      return {
        userId: stat._id,
        userName: user ? user.name : 'Unknown',
        ...stat,
      };
    });

    res.status(200).json({
      success: true,
      data: analytics,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

/**
 * @desc    Get upcoming deadlines
 * @route   GET /api/analytics/deadlines
 * @access  Private
 */
const getUpcomingDeadlines = async (req, res) => {
  try {
    const today = new Date();
    const nextWeek = new Date();
    nextWeek.setDate(today.getDate() + 7);

    const upcomingTasks = await Task.find({
      $or: [
        { user: req.user._id },
        { assignedTo: req.user._id },
        { sharedWith: req.user._id },
      ],
      dueDate: { $gte: today, $lte: nextWeek },
      status: { $ne: 'Completed' },
    })
      .sort({ dueDate: 1 })
      .populate('user', 'name email')
      .populate('assignedTo', 'name email');

    res.status(200).json({
      success: true,
      count: upcomingTasks.length,
      data: upcomingTasks,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

module.exports = {
  getProductivityAnalytics,
  getCompletionTrends,
  getTeamAnalytics,
  getUpcomingDeadlines,
};

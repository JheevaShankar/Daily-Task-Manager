const Task = require('../models/Task');
const User = require('../models/User');

/**
 * @desc    Add comment to task
 * @route   POST /api/tasks/:id/comments
 * @access  Private
 */
const addComment = async (req, res) => {
  try {
    const { text } = req.body;
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
      });
    }

    // Check if user has access to this task
    const hasAccess = 
      task.user.toString() === req.user.id ||
      task.sharedWith.includes(req.user.id) ||
      task.assignedTo.includes(req.user.id) ||
      ['admin', 'manager'].includes(req.user.role);

    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to comment on this task',
      });
    }

    const comment = {
      user: req.user.id,
      text,
      createdAt: Date.now(),
    };

    task.comments.push(comment);
    
    // Add to activity log
    task.activityLog.push({
      user: req.user.id,
      action: `added a comment`,
      timestamp: Date.now(),
    });

    await task.save();

    // Populate user details in comment
    await task.populate('comments.user', 'name email avatar');

    res.status(201).json({
      success: true,
      data: task.comments[task.comments.length - 1],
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
 * @desc    Delete comment from task
 * @route   DELETE /api/tasks/:id/comments/:commentId
 * @access  Private
 */
const deleteComment = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
      });
    }

    const comment = task.comments.id(req.params.commentId);
    
    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found',
      });
    }

    // Check if user owns the comment or is admin
    if (comment.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this comment',
      });
    }

    comment.remove();
    await task.save();

    res.status(200).json({
      success: true,
      message: 'Comment deleted',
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
 * @desc    Share task with users
 * @route   POST /api/tasks/:id/share
 * @access  Private
 */
const shareTask = async (req, res) => {
  try {
    const { userIds } = req.body; // Array of user IDs
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
      });
    }

    // Only task owner, manager, or admin can share
    if (
      task.user.toString() !== req.user.id &&
      !['admin', 'manager'].includes(req.user.role)
    ) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to share this task',
      });
    }

    // Validate user IDs
    const users = await User.find({ _id: { $in: userIds } });
    if (users.length !== userIds.length) {
      return res.status(400).json({
        success: false,
        message: 'One or more user IDs are invalid',
      });
    }

    // Add users to sharedWith (avoid duplicates)
    userIds.forEach((userId) => {
      if (!task.sharedWith.includes(userId)) {
        task.sharedWith.push(userId);
      }
    });

    // Add to activity log
    task.activityLog.push({
      user: req.user.id,
      action: `shared task with ${users.map(u => u.name).join(', ')}`,
      timestamp: Date.now(),
    });

    await task.save();

    res.status(200).json({
      success: true,
      data: task,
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
 * @desc    Assign task to users
 * @route   POST /api/tasks/:id/assign
 * @access  Private (Manager/Admin)
 */
const assignTask = async (req, res) => {
  try {
    const { userIds } = req.body; // Array of user IDs
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
      });
    }

    // Only manager or admin can assign tasks
    if (!['admin', 'manager'].includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Manager or Admin access required to assign tasks',
      });
    }

    // Validate user IDs
    const users = await User.find({ _id: { $in: userIds } });
    if (users.length !== userIds.length) {
      return res.status(400).json({
        success: false,
        message: 'One or more user IDs are invalid',
      });
    }

    // Add users to assignedTo (avoid duplicates)
    userIds.forEach((userId) => {
      if (!task.assignedTo.includes(userId)) {
        task.assignedTo.push(userId);
      }
    });

    // Add to activity log
    task.activityLog.push({
      user: req.user.id,
      action: `assigned task to ${users.map(u => u.name).join(', ')}`,
      timestamp: Date.now(),
    });

    await task.save();

    res.status(200).json({
      success: true,
      data: task,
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
 * @desc    Add attachment to task
 * @route   POST /api/tasks/:id/attachments
 * @access  Private
 */
const addAttachment = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
      });
    }

    // Check if user has access
    const hasAccess = 
      task.user.toString() === req.user.id ||
      task.sharedWith.includes(req.user.id) ||
      task.assignedTo.includes(req.user.id) ||
      ['admin', 'manager'].includes(req.user.role);

    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to add attachments to this task',
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a file',
      });
    }

    const attachment = {
      filename: req.file.originalname,
      url: req.file.path, // or cloudinary URL if using cloudinary
      fileType: req.file.mimetype,
      size: req.file.size,
      uploadedBy: req.user.id,
      uploadedAt: Date.now(),
    };

    task.attachments.push(attachment);
    
    // Add to activity log
    task.activityLog.push({
      user: req.user.id,
      action: `uploaded file: ${req.file.originalname}`,
      timestamp: Date.now(),
    });

    await task.save();

    res.status(201).json({
      success: true,
      data: attachment,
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
 * @desc    Delete attachment from task
 * @route   DELETE /api/tasks/:id/attachments/:attachmentId
 * @access  Private
 */
const deleteAttachment = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
      });
    }

    const attachment = task.attachments.id(req.params.attachmentId);
    
    if (!attachment) {
      return res.status(404).json({
        success: false,
        message: 'Attachment not found',
      });
    }

    // Check if user owns the attachment or is admin/manager
    if (
      attachment.uploadedBy.toString() !== req.user.id &&
      !['admin', 'manager'].includes(req.user.role)
    ) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this attachment',
      });
    }

    attachment.remove();
    await task.save();

    res.status(200).json({
      success: true,
      message: 'Attachment deleted',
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
 * @desc    Get task activity log
 * @route   GET /api/tasks/:id/activity
 * @access  Private
 */
const getActivityLog = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('activityLog.user', 'name email avatar');

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
      });
    }

    // Check if user has access
    const hasAccess = 
      task.user.toString() === req.user.id ||
      task.sharedWith.includes(req.user.id) ||
      task.assignedTo.includes(req.user.id) ||
      ['admin', 'manager'].includes(req.user.role);

    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view activity log',
      });
    }

    res.status(200).json({
      success: true,
      data: task.activityLog,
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
  addComment,
  deleteComment,
  shareTask,
  assignTask,
  addAttachment,
  deleteAttachment,
  getActivityLog,
};

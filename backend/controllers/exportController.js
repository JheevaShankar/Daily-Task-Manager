const Task = require('../models/Task');
const PDFDocument = require('pdfkit');
const { createObjectCsvWriter } = require('csv-writer');
const path = require('path');
const fs = require('fs');

/**
 * @desc    Export tasks as PDF
 * @route   GET /api/export/pdf
 * @access  Private
 */
const exportTasksAsPDF = async (req, res) => {
  try {
    const { status, priority, startDate, endDate } = req.query;

    // Build query
    const query = {
      $or: [
        { user: req.user._id },
        { assignedTo: req.user._id },
        { sharedWith: req.user._id },
      ],
    };

    if (status && status !== 'all') {
      query.status = status;
    }

    if (priority && priority !== 'all') {
      query.priority = priority;
    }

    if (startDate || endDate) {
      query.dueDate = {};
      if (startDate) query.dueDate.$gte = new Date(startDate);
      if (endDate) query.dueDate.$lte = new Date(endDate);
    }

    const tasks = await Task.find(query)
      .populate('user', 'name email')
      .sort({ dueDate: 1 });

    // Create PDF
    const doc = new PDFDocument({ margin: 50 });

    // Set response headers
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=tasks-export.pdf');

    // Pipe PDF to response
    doc.pipe(res);

    // Add content
    doc.fontSize(20).text('Task Report', { align: 'center' });
    doc.moveDown();
    doc.fontSize(10).text(`Generated on: ${new Date().toLocaleDateString()}`, { align: 'right' });
    doc.moveDown();

    // Add summary
    doc.fontSize(14).text('Summary', { underline: true });
    doc.fontSize(10);
    doc.text(`Total Tasks: ${tasks.length}`);
    doc.text(`Completed: ${tasks.filter(t => t.status === 'Completed').length}`);
    doc.text(`Pending: ${tasks.filter(t => t.status === 'Pending').length}`);
    doc.text(`In Progress: ${tasks.filter(t => t.status === 'In Progress').length}`);
    doc.moveDown(2);

    // Add tasks
    doc.fontSize(14).text('Tasks', { underline: true });
    doc.moveDown();

    tasks.forEach((task, index) => {
      doc.fontSize(12).text(`${index + 1}. ${task.title}`, { bold: true });
      doc.fontSize(10);
      doc.text(`Status: ${task.status}`);
      doc.text(`Priority: ${task.priority}`);
      doc.text(`Due Date: ${new Date(task.dueDate).toLocaleDateString()}`);
      if (task.description) {
        doc.text(`Description: ${task.description}`);
      }
      doc.moveDown();

      // Add page break if needed
      if (doc.y > 700) {
        doc.addPage();
      }
    });

    // Finalize PDF
    doc.end();
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error generating PDF',
      error: error.message,
    });
  }
};

/**
 * @desc    Export tasks as CSV
 * @route   GET /api/export/csv
 * @access  Private
 */
const exportTasksAsCSV = async (req, res) => {
  try {
    const { status, priority, startDate, endDate } = req.query;

    // Build query
    const query = {
      $or: [
        { user: req.user._id },
        { assignedTo: req.user._id },
        { sharedWith: req.user._id },
      ],
    };

    if (status && status !== 'all') {
      query.status = status;
    }

    if (priority && priority !== 'all') {
      query.priority = priority;
    }

    if (startDate || endDate) {
      query.dueDate = {};
      if (startDate) query.dueDate.$gte = new Date(startDate);
      if (endDate) query.dueDate.$lte = new Date(endDate);
    }

    const tasks = await Task.find(query)
      .populate('user', 'name email')
      .sort({ dueDate: 1 });

    // Create CSV
    const csvFilePath = path.join(__dirname, `../exports/tasks-${Date.now()}.csv`);
    
    // Ensure exports directory exists
    const exportsDir = path.join(__dirname, '../exports');
    if (!fs.existsSync(exportsDir)) {
      fs.mkdirSync(exportsDir, { recursive: true });
    }

    const csvWriter = createObjectCsvWriter({
      path: csvFilePath,
      header: [
        { id: 'title', title: 'Title' },
        { id: 'description', title: 'Description' },
        { id: 'status', title: 'Status' },
        { id: 'priority', title: 'Priority' },
        { id: 'dueDate', title: 'Due Date' },
        { id: 'tags', title: 'Tags' },
        { id: 'owner', title: 'Owner' },
        { id: 'createdAt', title: 'Created At' },
      ],
    });

    const records = tasks.map(task => ({
      title: task.title,
      description: task.description || '',
      status: task.status,
      priority: task.priority,
      dueDate: new Date(task.dueDate).toLocaleDateString(),
      tags: task.tags.join(', '),
      owner: task.user.name,
      createdAt: new Date(task.createdAt).toLocaleDateString(),
    }));

    await csvWriter.writeRecords(records);

    // Send file
    res.download(csvFilePath, 'tasks-export.csv', (err) => {
      // Delete file after sending
      if (fs.existsSync(csvFilePath)) {
        fs.unlinkSync(csvFilePath);
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error generating CSV',
      error: error.message,
    });
  }
};

/**
 * @desc    Generate weekly report
 * @route   GET /api/export/weekly-report
 * @access  Private
 */
const generateWeeklyReport = async (req, res) => {
  try {
    const userId = req.user._id;
    
    // Get date range for this week
    const today = new Date();
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay());
    startOfWeek.setHours(0, 0, 0, 0);

    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);
    endOfWeek.setHours(23, 59, 59, 999);

    // Get tasks for this week
    const tasksCreated = await Task.countDocuments({
      user: userId,
      createdAt: { $gte: startOfWeek, $lte: endOfWeek },
    });

    const tasksCompleted = await Task.countDocuments({
      user: userId,
      status: 'Completed',
      updatedAt: { $gte: startOfWeek, $lte: endOfWeek },
    });

    const tasksPending = await Task.countDocuments({
      user: userId,
      status: 'Pending',
    });

    const tasksOverdue = await Task.countDocuments({
      user: userId,
      dueDate: { $lt: today },
      status: { $ne: 'Completed' },
    });

    // Calculate productivity score
    const total = tasksCreated > 0 ? tasksCreated : 1;
    const productivityScore = Math.round((tasksCompleted / total) * 100);

    res.status(200).json({
      success: true,
      data: {
        weekRange: {
          start: startOfWeek.toLocaleDateString(),
          end: endOfWeek.toLocaleDateString(),
        },
        summary: {
          tasksCreated,
          tasksCompleted,
          tasksPending,
          tasksOverdue,
          productivityScore: `${productivityScore}%`,
        },
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error generating weekly report',
      error: error.message,
    });
  }
};

module.exports = {
  exportTasksAsPDF,
  exportTasksAsCSV,
  generateWeeklyReport,
};

const cron = require('node-cron');
const Task = require('../models/Task');
const User = require('../models/User');
const { sendTaskReminder } = require('./emailService');

/**
* Check and send task reminders
*/
const checkReminders = async () => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const dayAfterTomorrow = new Date(today);
    dayAfterTomorrow.setDate(dayAfterTomorrow.getDate() + 2);

    // Find tasks due today or tomorrow that haven't sent reminders
    const tasks = await Task.find({
      status: { $ne: 'Completed' },
      dueDate: { $gte: today, $lt: dayAfterTomorrow },
      'reminders.reminderSent': false,
    }).populate('user assignedTo', 'name email emailNotifications');

    console.log(`Found ${tasks.length} tasks requiring reminders`);

    for (const task of tasks) {
      const taskDueDate = new Date(task.dueDate);
      taskDueDate.setHours(0, 0, 0, 0);
      
      const isDueToday = taskDueDate.getTime() === today.getTime();
      const isDueTomorrow = taskDueDate.getTime() === tomorrow.getTime();

      // Send reminder to task owner
      if (task.user.emailNotifications) {
        if (isDueToday && task.reminders.onDueDate) {
          await sendTaskReminder(task.user, task, 'dueToday');
          console.log(`Sent due-today reminder to ${task.user.email} for task: ${task.title}`);
        } else if (isDueTomorrow && task.reminders.oneDayBefore) {
          await sendTaskReminder(task.user, task, 'dueTomorrow');
          console.log(`Sent due-tomorrow reminder to ${task.user.email} for task: ${task.title}`);
        }
      }

      // Send reminder to assigned users
      if (task.assignedTo && task.assignedTo.length > 0) {
        for (const assignedUser of task.assignedTo) {
          if (assignedUser.emailNotifications) {
            if (isDueToday && task.reminders.onDueDate) {
              await sendTaskReminder(assignedUser, task, 'dueToday');
              console.log(`Sent due-today reminder to ${assignedUser.email} for task: ${task.title}`);
            } else if (isDueTomorrow && task.reminders.oneDayBefore) {
              await sendTaskReminder(assignedUser, task, 'dueTomorrow');
              console.log(`Sent due-tomorrow reminder to ${assignedUser.email} for task: ${task.title}`);
            }
          }
        }
      }

      // Mark reminder as sent if it's due today
      if (isDueToday) {
        task.reminders.reminderSent = true;
        await task.save();
      }
    }
  } catch (error) {
    console.error('Error in checkReminders:', error);
  }
};

/**
 * Initialize cron jobs
 */
const initializeCronJobs = () => {
  // Check reminders every day at 8:00 AM
  cron.schedule('0 8 * * *', async () => {
    console.log('Running daily reminder check at', new Date().toLocaleString());
    await checkReminders();
  });

  console.log('Cron jobs initialized. Reminders will be checked daily at 8:00 AM');
  
  // For testing: run immediately on startup (comment out in production)
  // checkReminders();
};

module.exports = {
  initializeCronJobs,
  checkReminders,
};

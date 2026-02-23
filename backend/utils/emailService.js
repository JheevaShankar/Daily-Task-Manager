const nodemailer = require('nodemailer');

// Create reusable transporter
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

/**
 * Send email
 */
const sendEmail = async (options) => {
  const mailOptions = {
    from: process.env.EMAIL_FROM,
    to: options.email,
    subject: options.subject,
    html: options.html,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Error sending email:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Send task reminder email
 */
const sendTaskReminder = async (user, task, reminderType) => {
  const subject = `Reminder: Task "${task.title}" ${reminderType === 'dueToday' ? 'is due today' : 'is due tomorrow'}`;
  
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #4f46e5;">Task Reminder</h2>
      <p>Hello ${user.name},</p>
      <p>This is a reminder about your task:</p>
      
      <div style="background-color: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <h3 style="margin-top: 0; color: #1f2937;">${task.title}</h3>
        ${task.description ? `<p><strong>Description:</strong> ${task.description}</p>` : ''}
        <p><strong>Priority:</strong> <span style="color: ${task.priority === 'High' ? '#ef4444' : task.priority === 'Medium' ? '#f59e0b' : '#10b981'}">${task.priority}</span></p>
        <p><strong>Status:</strong> ${task.status}</p>
        <p><strong>Due Date:</strong> ${new Date(task.dueDate).toLocaleDateString()}</p>
      </div>
      
      <p>Don't forget to complete this task${reminderType === 'dueToday' ? ' today' : ' soon'}!</p>
      
      <p style="margin-top: 30px;">
        <a href="${process.env.CLIENT_URL || 'http://localhost:8080'}/dashboard" 
           style="background-color: #4f46e5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
          View Task
        </a>
      </p>
      
      <p style="color: #6b7280; font-size: 14px; margin-top: 30px;">
        You're receiving this email because you have task reminders enabled.<br>
        To manage your notification settings, visit your profile page.
      </p>
    </div>
  `;

  return await sendEmail({
    email: user.email,
    subject,
    html,
  });
};

/**
 * Send task assignment notification
 */
const sendTaskAssignmentEmail = async (user, task, assignedBy) => {
  const subject = `New Task Assigned: "${task.title}"`;
  
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #4f46e5;">New Task Assigned</h2>
      <p>Hello ${user.name},</p>
      <p>${assignedBy.name} has assigned you a new task:</p>
      
      <div style="background-color: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <h3 style="margin-top: 0; color: #1f2937;">${task.title}</h3>
        ${task.description ? `<p>${task.description}</p>` : ''}
        <p><strong>Priority:</strong> <span style="color: ${task.priority === 'High' ? '#ef4444' : task.priority === 'Medium' ? '#f59e0b' : '#10b981'}">${task.priority}</span></p>
        <p><strong>Due Date:</strong> ${new Date(task.dueDate).toLocaleDateString()}</p>
      </div>
      
      <p>
        <a href="${process.env.CLIENT_URL || 'http://localhost:8080'}/dashboard" 
           style="background-color: #4f46e5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
          View Task
        </a>
      </p>
    </div>
  `;

  return await sendEmail({
    email: user.email,
    subject,
    html,
  });
};

/**
 * Send comment notification
 */
const sendCommentNotification = async (user, task, comment, commentBy) => {
  const subject = `New Comment on Task: "${task.title}"`;
  
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #4f46e5;">New Comment</h2>
      <p>Hello ${user.name},</p>
      <p>${commentBy.name} commented on a task you're involved with:</p>
      
      <div style="background-color: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <h3 style="margin-top: 0; color: #1f2937;">${task.title}</h3>
        <div style="border-left: 3px solid #4f46e5; padding-left: 15px; margin-top: 15px;">
          <p style="margin: 0; color: #6b7280; font-size: 14px;">${commentBy.name} commented:</p>
          <p style="margin: 10px 0 0 0;">${comment}</p>
        </div>
      </div>
      
      <p>
        <a href="${process.env.CLIENT_URL || 'http://localhost:8080'}/dashboard" 
           style="background-color: #4f46e5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
          View Task
        </a>
      </p>
    </div>
  `;

  return await sendEmail({
    email: user.email,
    subject,
    html,
  });
};

module.exports = {
  sendEmail,
  sendTaskReminder,
  sendTaskAssignmentEmail,
  sendCommentNotification,
};

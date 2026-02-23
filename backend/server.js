const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const mongoSanitize = require('express-mongo-sanitize');
const morgan = require('morgan');
const compression = require('compression');
const session = require('express-session');
const passport = require('passport');
const path = require('path');
const http = require('http');
const socketio = require('socket.io');
const connectDB = require('./config/db');
const { errorHandler, notFound } = require('./middleware/errorMiddleware');
const requestIdMiddleware = require('./middleware/requestIdMiddleware');
const { initializeCronJobs } = require('./utils/cronJobs');

// Load env variables
dotenv.config();

// Load passport config
require('./config/passport');

// Connect to database
connectDB();

// Initialize cron jobs for reminders
initializeCronJobs();

// Initialize app
const app = express();
const server = http.createServer(app);

// Initialize Socket.io with CORS
const io = socketio(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:8080',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true,
  },
});

// Make io accessible to routes
app.set('io', io);

// Request ID tracking middleware (should be first)
app.use(requestIdMiddleware);

// Compression middleware - compress all responses
app.use(compression({
  filter: (req, res) => {
    if (req.headers['x-no-compression']) {
      return false;
    }
    return compression.filter(req, res);
  },
  level: 6, // Balance between speed and compression ratio
}));

// Security Middleware
app.use(helmet()); // Set security headers

// Rate limiting
const limiter = rateLimit({
  windowMs: 10 * 60 * 1000, // 10 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
});
app.use('/api', limiter);

// Sanitize data
app.use(mongoSanitize()); // Prevent MongoDB injection

// CORS
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:8080',
  credentials: true,
}));

// Body parser
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: false, limit: '10mb' }));

// Session middleware (required for passport)
app.use(session({
  secret: process.env.SESSION_SECRET || 'your-session-secret',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000, // 24 hours
  },
}));

// Initialize Passport
app.use(passport.initialize());
app.use(passport.session());

// Logging middleware
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev')); // Detailed logging for development
} else {
  app.use(morgan('combined')); // Apache-style logging for production
}

// Static folder for uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// API Routes (v1)
const apiV1 = express.Router();

apiV1.use('/auth', require('./routes/authRoutes'));
apiV1.use('/tasks', require('./routes/taskRoutes'));
apiV1.use('/users', require('./routes/userRoutes'));
apiV1.use('/collaboration', require('./routes/collaborationRoutes'));
apiV1.use('/analytics', require('./routes/analyticsRoutes'));
apiV1.use('/export', require('./routes/exportRoutes'));

// Mount v1 routes
app.use('/api/v1', apiV1);

// Backward compatibility - redirect old routes to v1
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/tasks', require('./routes/taskRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/collaboration', require('./routes/collaborationRoutes'));
app.use('/api/analytics', require('./routes/analyticsRoutes'));
app.use('/api/export', require('./routes/exportRoutes'));

// API Info endpoint
app.get('/api', (req, res) => {
  res.json({
    name: 'Daily Task Manager API',
    version: '1.0.0',
    apiVersion: 'v1',
    status: 'active',
    endpoints: {
      current: '/api/v1',
      legacy: '/api (redirects to v1)',
      health: '/api/health',
      documentation: '/api/docs (coming soon)',
    },
    timestamp: new Date().toISOString(),
  });
});

// Enhanced health check endpoint
app.get('/api/health', async (req, res) => {
  const mongoose = require('mongoose');
  
  const healthCheck = {
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development',
    requestId: req.requestId,
    services: {
      api: 'healthy',
      database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
      socketio: 'active',
    },
    system: {
      memory: {
        used: `${Math.round(process.memoryUsage().heapUsed / 1024 / 1024)}MB`,
        total: `${Math.round(process.memoryUsage().heapTotal / 1024 / 1024)}MB`,
      },
      process: {
        pid: process.pid,
        nodeVersion: process.version,
      },
    },
  };

  // Check database connection
  if (mongoose.connection.readyState !== 1) {
    healthCheck.status = 'DEGRADED';
    healthCheck.services.database = 'disconnected';
    return res.status(503).json(healthCheck);
  }

  res.status(200).json(healthCheck);
});

// Socket.io connection handling
// ========================================
// Socket.io Connection Handling
// ========================================

// Track active users
const activeUsers = new Map();

io.on('connection', (socket) => {
  console.log('New client connected:', socket.id);

  // Join user's personal room
  socket.on('join', (userId) => {
    socket.join(userId);
    socket.userId = userId;
    
    // Add to active users
    activeUsers.set(socket.id, { userId, socketId: socket.id });
    
    // Broadcast updated active users count
    io.emit('activeUsers', Array.from(activeUsers.values()));
    
    console.log(`User ${userId} joined their room`);
  });

  // Join task room for real-time updates
  socket.on('joinTask', (taskId) => {
    socket.join(`task_${taskId}`);
    console.log(`User joined task room: task_${taskId}`);
  });

  // Leave task room
  socket.on('leaveTask', (taskId) => {
    socket.leave(`task_${taskId}`);
    console.log(`User left task room: task_${taskId}`);
  });

  // User started editing a task
  socket.on('userEditing', ({ taskId, userId, userName }) => {
    socket.to(`task_${taskId}`).emit('userEditing', {
      taskId,
      userId,
      userName,
    });
  });

  // User stopped editing a task
  socket.on('userStoppedEditing', ({ taskId }) => {
    socket.to(`task_${taskId}`).emit('userStoppedEditing', { taskId });
  });

  // Task was updated
  socket.on('taskUpdated', ({ task, updatedBy }) => {
    io.emit('taskUpdated', { task, updatedBy });
  });

  // Task was created
  socket.on('taskCreated', ({ task, createdBy }) => {
    io.emit('taskCreated', { task, createdBy });
  });

  // Task was deleted
  socket.on('taskDeleted', ({ taskTitle, deletedBy }) => {
    io.emit('taskDeleted', { taskTitle, deletedBy });
  });

  // Handle disconnect
  socket.on('disconnect', () => {
    // Remove from active users
    activeUsers.delete(socket.id);
    
    // Broadcast updated active users count
    io.emit('activeUsers', Array.from(activeUsers.values()));
    
    console.log('Client disconnected:', socket.id);
  });
});

// Error handling middleware
app.use(notFound);
app.use(errorHandler);

// Start server
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
  console.log(`Socket.io enabled for real-time updates`);
});

// Graceful shutdown handler
const gracefulShutdown = async (signal) => {
  console.log(`\n${signal} received. Starting graceful shutdown...`);
  
  // Stop accepting new connections
  server.close(async () => {
    console.log('HTTP server closed');
    
    // Close database connection
    const mongoose = require('mongoose');
    try {
      await mongoose.connection.close();
      console.log('MongoDB connection closed');
      process.exit(0);
    } catch (err) {
      console.error('Error closing MongoDB connection:', err);
      process.exit(1);
    }
  });
  
  // Force shutdown after 30 seconds
  setTimeout(() => {
    console.error('Forced shutdown after timeout');
    process.exit(1);
  }, 30000);
};

// Handle shutdown signals
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
  gracefulShutdown('uncaughtException');
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  gracefulShutdown('unhandledRejection');
});

module.exports = { app, server, io };

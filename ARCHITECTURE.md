# Application Architecture

This document describes the architectural patterns and design decisions implemented in the Daily Task Manager application.

## Table of Contents

1. [Overview](#overview)
2. [Backend Architecture](#backend-architecture)
3. [Frontend Architecture](#frontend-architecture)
4. [Data Flow](#data-flow)
5. [Security Architecture](#security-architecture)
6. [Database Design](#database-design)
7. [API Design](#api-design)

## Overview

The Daily Task Manager follows a **clean, layered architecture** pattern that promotes separation of concerns, testability, and maintainability. The application is divided into backend (Node.js/Express/MongoDB) and frontend (React) components that communicate via RESTful APIs.

### Key Principles

- **Separation of Concerns** - Each layer has a single, well-defined responsibility
- **Dependency Inversion** - Higher layers depend on abstractions, not implementations
- **DRY (Don't Repeat Yourself)** - Reusable code through services and repositories
- **SOLID Principles** - Especially Single Responsibility and Dependency Inversion
- **Security First** - Authentication, validation, and sanitization at every layer

---

## Backend Architecture

The backend follows a **5-layer architecture** pattern:

```
┌─────────────────────────────────────────────┐
│              HTTP Request                    │
└──────────────────┬──────────────────────────┘
                   │
         ┌─────────▼─────────┐
         │  1. ROUTES Layer  │  ← Route definitions & validation
         └─────────┬─────────┘
                   │
      ┌────────────▼────────────┐
      │  2. CONTROLLER Layer    │  ← HTTP request/response handling
      └────────────┬────────────┘
                   │
         ┌─────────▼─────────┐
         │  3. SERVICE Layer  │  ← Business logic & authorization
         └─────────┬─────────┘
                   │
      ┌────────────▼────────────┐
      │  4. REPOSITORY Layer    │  ← Database operations
      └────────────┬────────────┘
                   │
         ┌─────────▼─────────┐
         │  5. MODEL Layer    │  ← Mongoose schemas & validation
         └─────────┬─────────┘
                   │
         ┌─────────▼─────────┐
         │     MongoDB        │
         └───────────────────┘
```

### 1. Routes Layer

**Location:** `backend/routes/`

**Responsibilities:**
- Define API endpoints
- Apply middleware (authentication, validation)
- Route requests to appropriate controllers

**Files:**
- `authRoutes.js` - Authentication endpoints
- `taskRoutes.js` - Task management endpoints

**Example:**
```javascript
// taskRoutes.js
router.get(
  '/',
  protect,                    // Authentication middleware
  getTasks                    // Controller function
);

router.post(
  '/',
  protect,
  taskValidators.create,      // Validation middleware
  createTask                  // Controller function
);
```

### 2. Controller Layer

**Location:** `backend/controllers/`

**Responsibilities:**
- Handle HTTP requests and responses
- Extract data from request (body, params, query)
- Call service layer methods
- Format responses
- Handle HTTP status codes

**Files:**
- `authController.js` - Auth request handlers
- `taskController.js` - Task request handlers

**Pattern:**
```javascript
const getTasks = async (req, res, next) => {
  try {
    // Extract parameters
    const { status, priority } = req.query;
    
    // Delegate to service layer
    const result = await taskService.getTasks(req.user._id, {
      status,
      priority
    });
    
    // Send HTTP response
    res.status(200).json({
      success: true,
      data: result.tasks,
      pagination: result.pagination
    });
  } catch (error) {
    next(error);  // Pass to error middleware
  }
};
```

### 3. Service Layer

**Location:** `backend/services/`

**Responsibilities:**
- Implement business logic
- Perform authorization checks
- Coordinate between multiple repositories
- Validate business rules
- Throw meaningful errors

**Files:**
- `authService.js` - Authentication & user management logic
- `taskService.js` - Task management logic

**Pattern:**
```javascript
// taskService.js
const updateTask = async (taskId, userId, updateData) => {
  // Fetch task to check ownership
  const task = await taskRepository.findById(taskId);
  
  if (!task) {
    const error = new Error('Task not found');
    error.statusCode = 404;
    throw error;
  }
  
  // Authorization check (business rule)
  if (task.user.toString() !== userId.toString()) {
    const error = new Error('Not authorized to update this task');
    error.statusCode = 403;
    throw error;
  }
  
  // Delegate database operation
  return await taskRepository.updateById(taskId, updateData);
};
```

**Key Features:**
- Business rule validation
- Authorization logic
- Error handling with status codes
- No direct HTTP handling

### 4. Repository Layer

**Location:** `backend/repositories/`

**Responsibilities:**
- Abstract database operations
- Provide reusable query methods
- Handle database-specific logic
- Optimize queries (lean, indexing)
- No business logic

**Files:**
- `taskRepository.js` - Task database operations
- `userRepository.js` - User database operations

**Pattern:**
```javascript
// taskRepository.js
const findWithFilters = async (filters) => {
  const {
    userId,
    status,
    priority,
    search,
    sortBy = '-createdAt',
    page = 1,
    limit = 10
  } = filters;

  // Build query
  const query = { user: userId };
  
  if (status && status !== 'all') {
    query.status = status;
  }
  
  if (priority && priority !== 'all') {
    query.priority = priority;
  }
  
  if (search) {
    query.$or = [
      { title: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } }
    ];
  }

  // Execute query with pagination
  const tasks = await Task.find(query)
    .sort(sortBy)
    .skip((page - 1) * limit)
    .limit(limit)
    .lean();  // Performance optimization
  
  return tasks;
};
```

**Benefits:**
- Database agnostic interface
- Easy to test with mocks
- Reusable across services
- Centralized query optimization

### 5. Model Layer

**Location:** `backend/models/`

**Responsibilities:**
- Define database schemas
- Schema-level validation
- Virtual fields
- Middleware (hooks)
- Instance methods

**Files:**
- `User.js` - User schema with password hashing
- `Task.js` - Task schema with indexes

**Example:**
```javascript
// User.js
const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: 6,
    select: false  // Don't include in queries by default
  }
});

// Pre-save hook for password hashing
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

// Instance method
userSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};
```

---

## Frontend Architecture

The frontend follows a **component-based architecture** with React:

```
┌─────────────────────────────────────────────┐
│              Browser                         │
└──────────────────┬──────────────────────────┘
                   │
         ┌─────────▼─────────┐
         │   Router (App)    │  ← Route definitions
         └─────────┬─────────┘
                   │
      ┌────────────▼────────────┐
      │    Pages/Views          │  ← Dashboard, Login, etc.
      └────────────┬────────────┘
                   │
    ┌──────────────▼──────────────┐
    │   Context Providers         │  ← Global state management
    │  (Auth, Task, Theme, etc.)  │
    └──────────────┬──────────────┘
                   │
         ┌─────────▼─────────┐
         │   Components      │  ← Reusable UI components
         └─────────┬─────────┘
                   │
      ┌────────────▼────────────┐
      │   Services/API          │  ← HTTP requests
      └────────────┬────────────┘
                   │
         ┌─────────▼─────────┐
         │   Backend API     │
         └───────────────────┘
```

### Directory Structure

```
frontend/src/
├── components/          # Reusable UI components
│   ├── Header.jsx
│   ├── Sidebar.jsx
│   ├── TaskCard.jsx
│   ├── TaskForm.jsx
│   ├── StatsCard.jsx
│   ├── FilterBar.jsx
│   ├── TaskList.jsx
│   ├── CalendarView.jsx
│   ├── AnalyticsDashboard.jsx
│   └── Loader.jsx
│
├── pages/               # Route pages/views
│   ├── Dashboard.jsx
│   ├── Login.jsx
│   ├── Register.jsx
│   ├── Analytics.jsx
│   └── Calendar.jsx
│
├── context/             # React Context providers
│   ├── AuthContext.jsx
│   └── TaskContext.jsx
│
├── services/            # API integration
│   └── api.js
│
├── App.jsx              # Root component with routing
├── main.jsx             # Application entry point
└── index.css            # Global styles (Tailwind)
```

### State Management

**Context API** is used for global state management:

#### AuthContext
- User authentication state
- Login/logout functions
- Token management
- Auto-logout on 401 errors

#### TaskContext
- Tasks list
- Statistics
- CRUD operations
- Filters and sorting

### API Service Layer

**Location:** `frontend/src/services/api.js`

**Responsibilities:**
- Centralized axios configuration
- Request/response interceptors
- Token injection
- Auto-logout on auth errors
- Typed API methods

**Pattern:**
```javascript
// api.js
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - inject token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - handle 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// API methods
export const tasksAPI = {
  getTasks: (filters) => api.get('/tasks', { params: filters }),
  createTask: (data) => api.post('/tasks', data),
  updateTask: (id, data) => api.put(`/tasks/${id}`, data),
  deleteTask: (id) => api.delete(`/tasks/${id}`)
};
```

---

## Data Flow

### Task Creation Flow

```
User fills form
      │
      ▼
TaskForm calls createTask()
      │
      ▼
TaskContext.createTask()
      │
      ▼
api.tasksAPI.createTask(data)
      │
      ▼
Axios POST /api/tasks
      │
      ▼
Backend Route (/api/tasks)
      │
      ▼
Validation Middleware
      │
      ▼
TaskController.createTask()
      │
      ▼
TaskService.createTask(userId, data)
      │
      ▼
TaskRepository.create(taskData)
      │
      ▼
MongoDB (Task.create())
      │
      ▼
Response back through layers
      │
      ▼
Frontend updates state
      │
      ▼
Toast notification
      │
      ▼
UI updates
```

### Authentication Flow

```
User submits credentials
      │
      ▼
AuthContext.login(email, password)
      │
      ▼
api.authAPI.login({ email, password })
      │
      ▼
POST /api/auth/login
      │
      ▼
AuthController.loginUser()
      │
      ▼
AuthService.login({ email, password })
      │
      ▼
UserRepository.findByEmail(email)
      │
      ▼
Verify password
      │
      ▼
Generate JWT token
      │
      ▼
Return { user, token }
      │
      ▼
Frontend stores token in localStorage
      │
      ▼
Redirect to dashboard
```

---

## Security Architecture

### Authentication & Authorization

1. **Password Security**
   - bcrypt hashing with salt rounds (10)
   - Passwords never sent in responses (select: false)
   - Minimum 6 characters

2. **JWT Tokens**
   - Signed with secret key
   - 7-day expiration (configurable)
   - Verified on every protected request

3. **Middleware Chain**
   ```
   Request → Rate Limiter → CORS → Helmet → Auth → Validation → Controller
   ```

4. **Authorization Checks**
   - Service layer verifies resource ownership
   - Users can only access their own tasks
   - 403 Forbidden for unauthorized access

### Input Validation

1. **express-validator** - Server-side validation
2. **Mongoose schemas** - Data type validation
3. **express-mongo-sanitize** - NoSQL injection prevention

### Security Headers

**Helmet** middleware sets:
- X-Content-Type-Options
- X-Frame-Options
- X-XSS-Protection
- Strict-Transport-Security

### Rate Limiting

- 100 requests per 15 minutes per IP
- Prevents brute force attacks
- Configurable per route

---

## Database Design

### Collections

#### Users Collection
```javascript
{
  _id: ObjectId,
  name: String,
  email: String (unique, indexed),
  password: String (hashed),
  role: String (enum: 'user', 'admin'),
  team: String,
  emailNotifications: Boolean,
  browserNotifications: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

#### Tasks Collection
```javascript
{
  _id: ObjectId,
  user: ObjectId (ref: 'User', indexed),
  title: String,
  description: String,
  priority: String (enum: 'Low', 'Medium', 'High', indexed),
  status: String (enum: 'Pending', 'In Progress', 'Completed', indexed),
  dueDate: Date (indexed),
  tags: [String],
  order: Number,
  createdAt: Date,
  updatedAt: Date
}
```

### Indexes

**Optimized for common queries:**

```javascript
// Task.js
taskSchema.index({ user: 1, status: 1 });       // Filter by user & status
taskSchema.index({ user: 1, priority: 1 });     // Filter by user & priority
taskSchema.index({ user: 1, dueDate: 1 });      // Sort by due date
taskSchema.index({ user: 1, createdAt: -1 });   // Default sorting
taskSchema.index({ title: 'text', description: 'text' }); // Text search

// User.js
userSchema.index({ email: 1 }, { unique: true }); // Unique email lookup
```

---

## API Design

### RESTful Principles

- **Resource-based URLs** - `/api/tasks`, `/api/auth`
- **HTTP Methods** - GET, POST, PUT, DELETE
- **Status Codes** - 200, 201, 400, 401, 403, 404, 500
- **JSON Responses** - Consistent format

### Response Format

**Success Response:**
```json
{
  "success": true,
  "message": "Task created successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "title": "Complete project",
    "status": "Pending"
  }
}
```

**Error Response:**
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "title",
      "message": "Title is required"
    }
  ]
}
```

### Pagination

```json
{
  "success": true,
  "data": [...],
  "pagination": {
    "currentPage": 1,
    "totalPages": 5,
    "totalTasks": 48,
    "hasNextPage": true,
    "hasPrevPage": false
  }
}
```

---

## Performance Considerations

### Backend Optimizations

1. **Database Indexing** - Fast queries on common filters
2. **Lean Queries** - `.lean()` for read-only operations
3. **Parallel Queries** - `Promise.all()` for statistics
4. **Pagination** - Limit results, reduce payload
5. **Repository Pattern** - Reusable, optimized queries

### Frontend Optimizations

1. **Code Splitting** - Vite lazy loading
2. **Context Optimization** - Memoization where needed
3. **Debouncing** - Search input delays
4. **Lazy Loading** - Images and components
5. **Production Build** - Minification, tree-shaking

---

## Testing Strategy

### Backend Testing

```
Unit Tests          → Services & Repositories
Integration Tests   → API endpoints
E2E Tests          → Complete user flows
```

### Frontend Testing

```
Component Tests     → React Testing Library
Integration Tests   → User interactions
E2E Tests          → Cypress/Playwright
```

---

## Scalability Considerations

### Current State
- Monolithic application
- Single database
- Suitable for small to medium teams

### Future Scaling Options

1. **Horizontal Scaling**
   - Load balancer (Nginx)
   - Multiple Node.js instances
   - PM2 cluster mode

2. **Database Scaling**
   - MongoDB replica sets
   - Sharding for large datasets
   - Redis caching layer

3. **Microservices**
   - Separate auth service
   - Separate task service
   - Message queue (RabbitMQ, Kafka)

4. **CDN & Caching**
   - Static assets on CDN
   - API response caching
   - Browser caching headers

---

## Deployment Architecture

### Development
```
Frontend (Vite Dev Server :5173)
Backend (NodeJS :5000)
MongoDB (Local :27017)
```

### Production
```
Frontend → Vercel/Netlify (Static hosting)
Backend → Heroku/Railway/AWS (Node.js hosting)
MongoDB → MongoDB Atlas (Managed database)
```

---

## Conclusion

This architecture provides:

✅ **Maintainability** - Clear separation of concerns  
✅ **Testability** - Each layer can be tested independently  
✅ **Scalability** - Easy to add features or scale components  
✅ **Security** - Multiple layers of protection  
✅ **Performance** - Optimized queries and efficient data flow  
✅ **Developer Experience** - Clear patterns and conventions  

The layered approach ensures the application can grow from a simple task manager to a comprehensive project management platform while maintaining code quality and developer productivity.

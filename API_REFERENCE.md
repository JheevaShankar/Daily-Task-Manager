# 📡 API Reference Guide

Complete API documentation for the Daily Task Manager backend.

## Table of Contents

- [Overview](#overview)
- [Base URL](#base-url)
- [Authentication](#authentication)
- [Error Handling](#error-handling)
- [Rate Limiting](#rate-limiting)
- [Endpoints](#endpoints)
  - [Authentication](#authentication-endpoints)
  - [Tasks](#task-endpoints)
  - [Health](#health-check)
- [WebSocket Events](#websocket-events)
- [Examples](#examples)

---

## Overview

The Daily Task Manager API is a RESTful API built with:
- **Version:** v1
- **Format:** JSON
- **Authentication:** JWT (Bearer token)
- **WebSocket:** Socket.io for real-time updates
- **CORS:** Enabled for cross-origin requests

### Features
- ✅ JWT authentication
- ✅ Request ID tracking
- ✅ Gzip compression
- ✅ Standardized error codes
- ✅ API versioning (/api/v1/*)
- ✅ Bulk operations
- ✅ Real-time events

---

## Base URL

```
Development: http://localhost:5000
Production: https://your-api-domain.com
```

All endpoints are prefixed with `/api/v1` except health check.

---

## Authentication

### JWT Token Authentication

The API uses **JSON Web Tokens (JWT)** for authentication.

**Token Format:**
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Token Lifetime:** 7 days (default)

**How to get a token:**
1. Register a new account → Receive token
2. Login with credentials → Receive token
3. Store token securely (localStorage/sessionStorage)
4. Include token in Authorization header for protected routes

**Protected Routes:**
- `GET /api/v1/tasks*`
- `POST /api/v1/tasks*`
- `PUT /api/v1/tasks*`
- `DELETE /api/v1/tasks*`

---

## Error Handling

### Standardized Error Codes

All errors follow a consistent format:

```json
{
  "success": false,
  "error": {
    "code": "AUTH_1001",
    "message": "Invalid credentials",
    "requestId": "req_abc123xyz789",
    "timestamp": "2026-02-23T10:30:00.000Z"
  }
}
```

### Error Code Categories

| Prefix | Category | HTTP Status | Examples |
|--------|----------|-------------|----------|
| `AUTH_1xxx` | Authentication | 401 | Invalid token, expired session |
| `VAL_2xxx` | Validation | 400 | Missing fields, invalid format |
| `RES_3xxx` | Resource | 404, 409 | Not found, already exists |
| `DB_4xxx` | Database | 500 | Connection error, query failed |
| `EXT_5xxx` | External | 502, 503 | API failures, timeout |
| `PERF_6xxx` | Performance | 429 | Rate limit, timeout |
| `SRV_9xxx` | Server | 500 | Internal server error |

### Common Error Codes

| Code | Message | Solution |
|------|---------|----------|
| `AUTH_1001` | Invalid credentials | Check email/password |
| `AUTH_1002` | Token expired | Login again |
| `AUTH_1003` | No token provided | Include Authorization header |
| `AUTH_1004` | Malformed token | Check token format |
| `VAL_2001` | Validation error | Check required fields |
| `VAL_2002` | Invalid input format | Verify data types |
| `RES_3001` | Resource not found | Check ID exists |
| `RES_3002` | Resource already exists | Use different identifier |
| `DB_4001` | Database connection error | Retry or contact support |
| `SRV_9001` | Internal server error | Contact support |

---

## Rate Limiting

*Planned feature - not yet implemented*

**Limits (planned):**
- 100 requests per minute per IP
- 1000 requests per hour per user

**Headers:**
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1645632000
```

---

## Endpoints

### Authentication Endpoints

#### Register User

Create a new user account.

```http
POST /api/auth/register
```

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "SecurePass123!"
}
```

**Validation Rules:**
- `name`: Required, 1-50 characters
- `email`: Required, valid email format, unique
- `password`: Required, minimum 6 characters

**Success Response (201):**
```json
{
  "success": true,
  "message": "User registered successfully",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "_id": "60d5ec49f1b2c72b8c8e4f",
    "name": "John Doe",
    "email": "john@example.com",
    "createdAt": "2026-02-23T10:30:00.000Z"
  }
}
```

**Error Response (400):**
```json
{
  "success": false,
  "error": {
    "code": "RES_3002",
    "message": "Email already registered"
  }
}
```

---

#### Login User

Authenticate and receive JWT token.

```http
POST /api/auth/login
```

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "SecurePass123!"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "_id": "60d5ec49f1b2c72b8c8e4f",
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

**Error Response (401):**
```json
{
  "success": false,
  "error": {
    "code": "AUTH_1001",
    "message": "Invalid credentials"
  }
}
```

---

### Task Endpoints

#### Get All Tasks

Retrieve all tasks for the authenticated user.

```http
GET /api/v1/tasks
Authorization: Bearer {token}
```

**Query Parameters:**

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `status` | string | `all` | Filter by status: `Pending`, `In Progress`, `Completed`, `all` |
| `priority` | string | `all` | Filter by priority: `Urgent`, `High`, `Medium`, `Low`, `all` |
| `category` | string | - | Filter by category: `work`, `personal`, etc. |
| `search` | string | - | Search in title and description |
| `sortBy` | string | `createdAt` | Sort field: `dueDate`, `priority`, `status`, `createdAt` |
| `order` | string | `desc` | Sort order: `asc`, `desc` |
| `page` | number | 1 | Page number for pagination |
| `limit` | number | 50 | Results per page (max 100) |

**Example Request:**
```http
GET /api/v1/tasks?status=Pending&priority=High&sortBy=dueDate&order=asc
Authorization: Bearer eyJhbGci...
```

**Success Response (200):**
```json
{
  "success": true,
  "count": 15,
  "page": 1,
  "totalPages": 1,
  "tasks": [
    {
      "_id": "60d5ec49f1b2c72b8c8e50",
      "user": "60d5ec49f1b2c72b8c8e4f",
      "title": "Complete project proposal",
      "description": "Write and submit the Q4 project proposal",
      "priority": "High",
      "status": "Pending",
      "dueDate": "2026-03-01T00:00:00.000Z",
      "tags": ["work", "important"],
      "category": "work",
      "order": 1,
      "createdAt": "2026-02-23T10:30:00.000Z",
      "updatedAt": "2026-02-23T10:30:00.000Z"
    },
    // ... more tasks
  ]
}
```

**Error Response (401):**
```json
{
  "success": false,
  "error": {
    "code": "AUTH_1003",
    "message": "No authentication token provided"
  }
}
```

---

#### Get Single Task

Retrieve a specific task by ID.

```http
GET /api/v1/tasks/:id
Authorization: Bearer {token}
```

**Success Response (200):**
```json
{
  "success": true,
  "task": {
    "_id": "60d5ec49f1b2c72b8c8e50",
    "title": "Complete project proposal",
    // ... full task object
  }
}
```

**Error Response (404):**
```json
{
  "success": false,
  "error": {
    "code": "RES_3001",
    "message": "Task not found"
  }
}
```

---

#### Create Task

Create a new task.

```http
POST /api/v1/tasks
Authorization: Bearer {token}
Content-Type: application/json
```

**Request Body:**
```json
{
  "title": "Complete project proposal",
  "description": "Write and submit the Q4 project proposal",
  "priority": "High",
  "status": "Pending",
  "dueDate": "2026-03-01",
  "tags": ["work", "important"],
  "category": "work"
}
```

**Field Specifications:**

| Field | Type | Required | Validation |
|-------|------|----------|------------|
| `title` | string | ✅ Yes | 3-100 characters |
| `description` | string | ❌ No | Max 500 characters |
| `priority` | string | ❌ No | `Low`, `Medium`, `High`, `Urgent` (default: `Medium`) |
| `status` | string | ❌ No | `Pending`, `In Progress`, `Completed` (default: `Pending`) |
| `dueDate` | ISO string | ✅ Yes | Valid future date |
| `tags` | array | ❌ No | Array of strings |
| `category` | string | ❌ No | One of 9 categories |

**Success Response (201):**
```json
{
  "success": true,
  "message": "Task created successfully",
  "task": {
    "_id": "60d5ec49f1b2c72b8c8e50",
    "user": "60d5ec49f1b2c72b8c8e4f",
    "title": "Complete project proposal",
    "description": "Write and submit the Q4 project proposal",
    "priority": "High",
    "status": "Pending",
    "dueDate": "2026-03-01T00:00:00.000Z",
    "tags": ["work", "important"],
    "category": "work",
    "order": 1,
    "createdAt": "2026-02-23T10:30:00.000Z",
    "updatedAt": "2026-02-23T10:30:00.000Z"
  }
}
```

**Error Response (400):**
```json
{
  "success": false,
  "error": {
    "code": "VAL_2001",
    "message": "Validation error: Title is required"
  }
}
```

---

#### Update Task

Update an existing task (partial updates supported).

```http
PUT /api/v1/tasks/:id
Authorization: Bearer {token}
Content-Type: application/json
```

**Request Body (any combination):**
```json
{
  "status": "Completed",
  "priority": "Urgent",
  "description": "Updated description"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Task updated successfully",
  "task": {
    "_id": "60d5ec49f1b2c72b8c8e50",
    "status": "Completed",
    "priority": "Urgent",
    // ... full updated task
  }
}
```

**Error Response (404):**
```json
{
  "success": false,
  "error": {
    "code": "RES_3001",
    "message": "Task not found or unauthorized"
  }
}
```

---

#### Delete Task

Delete a task permanently.

```http
DELETE /api/v1/tasks/:id
Authorization: Bearer {token}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Task deleted successfully"
}
```

**Error Response (404):**
```json
{
  "success": false,
  "error": {
    "code": "RES_3001",
    "message": "Task not found or unauthorized"
  }
}
```

---

#### Bulk Create Tasks

Create multiple tasks in a single request.

```http
POST /api/v1/tasks/bulk
Authorization: Bearer {token}
Content-Type: application/json
```

**Request Body:**
```json
{
  "tasks": [
    {
      "title": "Task 1",
      "priority": "High",
      "dueDate": "2026-03-01"
    },
    {
      "title": "Task 2",
      "priority": "Medium",
      "dueDate": "2026-03-05"
    },
    {
      "title": "Task 3",
      "priority": "Low",
      "dueDate": "2026-03-10"
    }
  ]
}
```

**Limits:**
- Maximum 50 tasks per request
- Each task follows same validation as single create

**Success Response (201):**
```json
{
  "success": true,
  "message": "3 tasks created successfully",
  "count": 3,
  "tasks": [
    {
      "_id": "60d5ec49f1b2c72b8c8e50",
      "title": "Task 1",
      // ... full task object
    },
    // ... more tasks
  ]
}
```

**Partial Success Response (207):**
```json
{
  "success": true,
  "message": "2 of 3 tasks created",
  "count": 2,
  "tasks": [...],
  "errors": [
    {
      "index": 1,
      "error": "Validation failed for task: Title too long"
    }
  ]
}
```

---

#### Bulk Update Tasks

Update multiple tasks at once.

```http
PUT /api/v1/tasks/bulk
Authorization: Bearer {token}
Content-Type: application/json
```

**Request Body:**
```json
{
  "taskIds": ["60d5ec49f1b2c72b8c8e50", "60d5ec49f1b2c72b8c8e51"],
  "updates": {
    "status": "Completed",
    "priority": "High"
  }
}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "2 tasks updated successfully",
  "count": 2,
  "tasks": [...]
}
```

---

#### Bulk Delete Tasks

Delete multiple tasks at once.

```http
DELETE /api/v1/tasks/bulk
Authorization: Bearer {token}
Content-Type: application/json
```

**Request Body:**
```json
{
  "taskIds": ["60d5ec49f1b2c72b8c8e50", "60d5ec49f1b2c72b8c8e51", "60d5ec49f1b2c72b8c8e52"]
}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "3 tasks deleted successfully",
  "count": 3
}
```

---

#### Reorder Tasks

Update the display order of tasks (drag-and-drop).

```http
PUT /api/v1/tasks/reorder
Authorization: Bearer {token}
Content-Type: application/json
```

**Request Body:**
```json
{
  "taskOrders": [
    { "taskId": "60d5ec49f1b2c72b8c8e50", "order": 1 },
    { "taskId": "60d5ec49f1b2c72b8c8e51", "order": 2 },
    { "taskId": "60d5ec49f1b2c72b8c8e52", "order": 3 }
  ]
}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Tasks reordered successfully"
}
```

---

### Health Check

Check API server status (no authentication required).

```http
GET /api/health
```

**Success Response (200):**
```json
{
  "status": "healthy",
  "version": "1.0.0",
  "timestamp": "2026-02-23T10:30:00.000Z",
  "uptime": "2 hours 15 minutes 30 seconds",
  "memory": {
    "used": "145.2 MB",
    "total": "512 MB",
    "percentage": "28.4%"
  },
  "database": "connected",
  "environment": "development"
}
```

**Error Response (503):**
```json
{
  "status": "unhealthy",
  "database": "disconnected",
  "error": "Unable to connect to MongoDB"
}
```

---

## WebSocket Events

The API uses **Socket.io** for real-time updates.

### Connection

```javascript
import io from 'socket.io-client';

const socket = io('http://localhost:5000', {
  auth: {
    token: 'your-jwt-token'
  }
});

socket.on('connect', () => {
  console.log('Connected:', socket.id);
});
```

### Events

#### Client → Server

| Event | Payload | Description |
|-------|---------|-------------|
| `join` | `{ userId }` | Join user's room |
| `task:create` | `{ task }` | Create task event |
| `task:update` | `{ taskId, updates }` | Update task event |
| `task:delete` | `{ taskId }` | Delete task event |

#### Server → Client

| Event | Payload | Description |
|-------|---------|-------------|
| `task:created` | `{ task }` | New task created |
| `task:updated` | `{ task }` | Task was updated |
| `task:deleted` | `{ taskId }` | Task was deleted |
| `user:connected` | `{ userId, socketId }` | User came online |
| `user:disconnected` | `{ userId }` | User went offline |
| `notification` | `{ message, type }` | System notification |

### Example Usage

```javascript
// Listen for new tasks
socket.on('task:created', (data) => {
  console.log('New task:', data.task);
  // Update UI
});

// Listen for task updates
socket.on('task:updated', (data) => {
  console.log('Task updated:', data.task);
  // Update UI
});

// Listen for task deletions
socket.on('task:deleted', (data) => {
  console.log('Task deleted:', data.taskId);
  // Remove from UI
});

// Emit task creation
socket.emit('task:create', { task: newTask });
```

---

## Examples

### Complete Integration Example

```javascript
// 1. Register
const registerResponse = await fetch('http://localhost:5000/api/auth/register', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    name: 'John Doe',
    email: 'john@example.com',
    password: 'SecurePass123!'
  })
});

const { token } = await registerResponse.json();

// 2. Store token
localStorage.setItem('token', token);

// 3. Create task
const createResponse = await fetch('http://localhost:5000/api/v1/tasks', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  },
  body: JSON.stringify({
    title: 'Complete project',
    description: 'Finish the React project',
    priority: 'High',
    dueDate: '2026-03-01',
    category: 'work',
    tags: ['urgent', 'coding']
  })
});

const { task } = await createResponse.json();

// 4. Get all tasks
const tasksResponse = await fetch('http://localhost:5000/api/v1/tasks', {
  headers: {
    'Authorization': `Bearer ${token}`
  }
});

const { tasks } = await tasksResponse.json();

// 5. Update task
const updateResponse = await fetch(`http://localhost:5000/api/v1/tasks/${task._id}`, {
  method: 'PUT',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  },
  body: JSON.stringify({
    status: 'Completed'
  })
});

// 6. Delete task
const deleteResponse = await fetch(`http://localhost:5000/api/v1/tasks/${task._id}`, {
  method: 'DELETE',
  headers: {
    'Authorization': `Bearer ${token}`
  }
});
```

### Error Handling Example

```javascript
async function createTask(taskData) {
  try {
    const response = await fetch('http://localhost:5000/api/v1/tasks', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      },
      body: JSON.stringify(taskData)
    });

    const data = await response.json();

    if (!data.success) {
      // Handle error
      switch(data.error.code) {
        case 'AUTH_1002':
          // Token expired - redirect to login
          window.location.href = '/login';
          break;
        case 'VAL_2001':
          // Validation error - show message
          alert(data.error.message);
          break;
        default:
          // Generic error
          console.error('Error:', data.error);
      }
      return null;
    }

    return data.task;
  } catch (error) {
    console.error('Network error:', error);
    return null;
  }
}
```

---

## Request ID Tracking

Every request receives a unique ID for debugging.

**Response Headers:**
```
X-Request-ID: req_abc123xyz789
```

**Error Response:**
```json
{
  "success": false,
  "error": {
    "code": "DB_4001",
    "message": "Database error",
    "requestId": "req_abc123xyz789"
  }
}
```

Use the `requestId` when reporting issues to support.

---

## Response Compression

All responses are automatically compressed with gzip (~70% size reduction).

**Response Headers:**
```
Content-Encoding: gzip
```

No client configuration needed - browsers handle automatically.

---

## CORS Configuration

CORS is enabled for cross-origin requests.

**Allowed:**
- All origins in development
- Specific origins in production (configure in `.env`)

**Allowed Methods:**
- GET, POST, PUT, DELETE, PATCH, OPTIONS

**Allowed Headers:**
- Content-Type, Authorization

---

## Best Practices

### 1. Always Include Authorization Header
```javascript
headers: {
  'Authorization': `Bearer ${token}`
}
```

### 2. Handle Token Expiration
```javascript
if (error.code === 'AUTH_1002') {
  // Refresh token or redirect to login
}
```

### 3. Use Bulk Operations for Efficiency
```javascript
// Instead of 10 individual requests:
// ❌ for (task of tasks) await createTask(task);

// Do this:
// ✅ await bulkCreateTasks(tasks);
```

### 4. Implement Retry Logic
```javascript
async function fetchWithRetry(url, options, retries = 3) {
  try {
    return await fetch(url, options);
  } catch (error) {
    if (retries > 0) {
      await new Promise(r => setTimeout(r, 1000));
      return fetchWithRetry(url, options, retries - 1);
    }
    throw error;
  }
}
```

### 5. Use WebSocket for Real-Time Updates
```javascript
// Don't poll:
// ❌ setInterval(() => fetchTasks(), 5000);

// Use WebSocket:
// ✅ socket.on('task:updated', updateUI);
```

---

## Migration Guide

### v1 (Current)
- Base path: `/api/v1/*`
- All endpoints documented above

### vNext (Planned)
- OAuth 2.0 authentication
- GraphQL support
- Pagination cursors
- Webhooks

Stay updated by watching the GitHub repository!

---

<div align="center">

**API Documentation v1.0**

Need help? Open an issue on GitHub or contact support.

</div>

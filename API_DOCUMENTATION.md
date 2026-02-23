# API Documentation

Base URL: `http://localhost:5000/api`

All requests and responses use JSON format.

## Table of Contents

1. [Authentication](#authentication)
2. [Tasks](#tasks)
3. [Error Handling](#error-handling)
4. [Response Format](#response-format)

---

## Authentication

All authenticated endpoints require a JWT token in the Authorization header:

```
Authorization: Bearer <token>
```

### Register User

Create a new user account.

**Endpoint:** `POST /auth/register`

**Access:** Public

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "user"  // optional, defaults to "user"
}
```

**Validation Rules:**
- `name`: Required, min 2 characters
- `email`: Required, valid email format, unique
- `password`: Required, min 6 characters
- `role`: Optional, enum: ["user", "admin"]

**Success Response:** `201 Created`
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Error Response:** `400 Bad Request`
```json
{
  "success": false,
  "message": "User with this email already exists"
}
```

---

### Login User

Authenticate and get access token.

**Endpoint:** `POST /auth/login`

**Access:** Public

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Validation Rules:**
- `email`: Required, valid email format
- `password`: Required

**Success Response:** `200 OK`
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Error Response:** `401 Unauthorized`
```json
{
  "success": false,
  "message": "Invalid credentials"
}
```

---

### Get Current User

Get authenticated user's profile.

**Endpoint:** `GET /auth/me`

**Access:** Private (requires token)

**Headers:**
```
Authorization: Bearer <token>
```

**Success Response:** `200 OK`
```json
{
  "success": true,
  "message": "User profile retrieved successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user",
    "team": "Development",
    "emailNotifications": true,
    "browserNotifications": false,
    "createdAt": "2024-01-15T10:30:00.000Z"
  }
}
```

**Error Response:** `401 Unauthorized`
```json
{
  "success": false,
  "message": "Not authorized, token failed"
}
```

---

## Tasks

### Get All Tasks

Retrieve user's tasks with optional filtering, sorting, and pagination.

**Endpoint:** `GET /tasks`

**Access:** Private

**Query Parameters:**

| Parameter  | Type   | Default        | Description                                      |
|------------|--------|----------------|--------------------------------------------------|
| status     | string | all            | Filter by status: "Pending", "In Progress", "Completed", "all" |
| priority   | string | all            | Filter by priority: "Low", "Medium", "High", "all" |
| search     | string | -              | Search in title and description                  |
| sortBy     | string | -createdAt     | Sort field: "createdAt", "dueDate", "priority", "status" (prefix "-" for descending) |
| page       | number | 1              | Page number                                      |
| limit      | number | 10             | Items per page (max 100)                         |

**Example Request:**
```
GET /tasks?status=Pending&priority=High&search=project&sortBy=-dueDate&page=1&limit=20
```

**Success Response:** `200 OK`
```json
{
  "success": true,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "user": "507f191e810c19729de860ea",
      "title": "Complete Project Documentation",
      "description": "Write comprehensive docs for the API",
      "priority": "High",
      "status": "In Progress",
      "dueDate": "2024-02-15T23:59:59.000Z",
      "tags": ["documentation", "api"],
      "order": 1,
      "createdAt": "2024-01-10T08:00:00.000Z",
      "updatedAt": "2024-01-12T14:30:00.000Z"
    }
  ],
  "pagination": {
    "currentPage": 1,
    "totalPages": 3,
    "totalTasks": 25,
    "hasNextPage": true,
    "hasPrevPage": false
  }
}
```

---

### Get Task Statistics

Get dashboard statistics for user's tasks.

**Endpoint:** `GET /tasks/stats`

**Access:** Private

**Success Response:** `200 OK`
```json
{
  "success": true,
  "message": "Task statistics retrieved successfully",
  "data": {
    "totalTasks": 48,
    "completedTasks": 32,
    "pendingTasks": 12,
    "overdueTasks": 4
  }
}
```

---

### Create Task

Create a new task.

**Endpoint:** `POST /tasks`

**Access:** Private

**Request Body:**
```json
{
  "title": "Complete Project Documentation",
  "description": "Write comprehensive docs for the API",
  "priority": "High",
  "status": "Pending",
  "dueDate": "2024-02-15T23:59:59.000Z",
  "tags": ["documentation", "api"]
}
```

**Validation Rules:**
- `title`: Required, max 200 characters
- `description`: Optional, max 2000 characters
- `priority`: Required, enum: ["Low", "Medium", "High"]
- `status`: Required, enum: ["Pending", "In Progress", "Completed"]
- `dueDate`: Required, valid ISO date string, must be in future
- `tags`: Optional, array of strings

**Success Response:** `201 Created`
```json
{
  "success": true,
  "message": "Task created successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "user": "507f191e810c19729de860ea",
    "title": "Complete Project Documentation",
    "description": "Write comprehensive docs for the API",
    "priority": "High",
    "status": "Pending",
    "dueDate": "2024-02-15T23:59:59.000Z",
    "tags": ["documentation", "api"],
    "order": 0,
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T10:30:00.000Z"
  }
}
```

**Error Response:** `400 Bad Request`
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "title",
      "message": "Title is required"
    },
    {
      "field": "dueDate",
      "message": "Due date must be in the future"
    }
  ]
}
```

---

### Get Task by ID

Retrieve a specific task.

**Endpoint:** `GET /tasks/:id`

**Access:** Private

**URL Parameters:**
- `id`: Task ObjectId

**Success Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "user": "507f191e810c19729de860ea",
    "title": "Complete Project Documentation",
    "description": "Write comprehensive docs for the API",
    "priority": "High",
    "status": "In Progress",
    "dueDate": "2024-02-15T23:59:59.000Z",
    "tags": ["documentation", "api"],
    "order": 1,
    "createdAt": "2024-01-10T08:00:00.000Z",
    "updatedAt": "2024-01-12T14:30:00.000Z"
  }
}
```

**Error Response:** `404 Not Found`
```json
{
  "success": false,
  "message": "Task not found"
}
```

---

### Update Task

Update an existing task.

**Endpoint:** `PUT /tasks/:id`

**Access:** Private (user must own the task)

**URL Parameters:**
- `id`: Task ObjectId

**Request Body:**
```json
{
  "title": "Updated Task Title",
  "status": "Completed",
  "priority": "Medium"
}
```

**Note:** You can send partial updates. Only include fields you want to change.

**Success Response:** `200 OK`
```json
{
  "success": true,
  "message": "Task updated successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "user": "507f191e810c19729de860ea",
    "title": "Updated Task Title",
    "description": "Write comprehensive docs for the API",
    "priority": "Medium",
    "status": "Completed",
    "dueDate": "2024-02-15T23:59:59.000Z",
    "tags": ["documentation", "api"],
    "order": 1,
    "createdAt": "2024-01-10T08:00:00.000Z",
    "updatedAt": "2024-01-15T16:45:00.000Z"
  }
}
```

**Error Response:** `403 Forbidden`
```json
{
  "success": false,
  "message": "Not authorized to update this task"
}
```

---

### Delete Task

Delete a task.

**Endpoint:** `DELETE /tasks/:id`

**Access:** Private (user must own the task)

**URL Parameters:**
- `id`: Task ObjectId

**Success Response:** `200 OK`
```json
{
  "success": true,
  "message": "Task deleted successfully",
  "data": {
    "id": "507f1f77bcf86cd799439011"
  }
}
```

**Error Response:** `404 Not Found`
```json
{
  "success": false,
  "message": "Task not found"
}
```

---

### Reorder Tasks

Update the order of multiple tasks (for drag & drop).

**Endpoint:** `PUT /tasks/reorder`

**Access:** Private

**Request Body:**
```json
{
  "tasks": [
    { "id": "507f1f77bcf86cd799439011", "order": 0 },
    { "id": "507f1f77bcf86cd799439012", "order": 1 },
    { "id": "507f1f77bcf86cd799439013", "order": 2 }
  ]
}
```

**Success Response:** `200 OK`
```json
{
  "success": true,
  "message": "Tasks reordered successfully",
  "data": {
    "modified": 3
  }
}
```

**Error Response:** `400 Bad Request`
```json
{
  "success": false,
  "message": "Tasks must be an array"
}
```

---

## Error Handling

### HTTP Status Codes

| Code | Meaning             | Description                                  |
|------|---------------------|----------------------------------------------|
| 200  | OK                  | Request successful                           |
| 201  | Created             | Resource created successfully                |
| 400  | Bad Request         | Invalid input or validation error            |
| 401  | Unauthorized        | Missing or invalid authentication token      |
| 403  | Forbidden           | Authenticated but not authorized             |
| 404  | Not Found           | Resource not found                           |
| 429  | Too Many Requests   | Rate limit exceeded                          |
| 500  | Internal Server Error | Server error                               |

### Error Response Format

All errors follow this format:

```json
{
  "success": false,
  "message": "Error description",
  "errors": [  // optional, for validation errors
    {
      "field": "fieldName",
      "message": "Validation error message"
    }
  ],
  "stack": "Error stack trace"  // only in development mode
}
```

### Common Errors

**Invalid Token:**
```json
{
  "success": false,
  "message": "Not authorized, token failed"
}
```

**Missing Token:**
```json
{
  "success": false,
  "message": "Not authorized, no token"
}
```

**Validation Error:**
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "email",
      "value": "invalid-email",
      "message": "Must be a valid email"
    }
  ]
}
```

**Rate Limit Exceeded:**
```json
{
  "success": false,
  "message": "Too many requests, please try again later"
}
```

---

## Response Format

### Success Response

All successful responses follow this format:

```json
{
  "success": true,
  "message": "Operation description",  // optional
  "data": { /* response data */ },     // or array
  "pagination": { /* pagination info */ }  // optional, for paginated endpoints
}
```

### Pagination Format

For paginated endpoints:

```json
{
  "success": true,
  "data": [ /* array of items */ ],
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

## Rate Limiting

**Default Limits:**
- 100 requests per 15 minutes per IP address
- Applies to all endpoints

**Response when limit exceeded:**
```json
{
  "success": false,
  "message": "Too many requests, please try again later"
}
```

**Headers:**
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1642252800
```

---

## Testing with cURL

### Register User
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123"
  }'
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

### Get Tasks (with auth)
```bash
curl -X GET http://localhost:5000/api/tasks \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Create Task
```bash
curl -X POST http://localhost:5000/api/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "title": "New Task",
    "description": "Task description",
    "priority": "High",
    "status": "Pending",
    "dueDate": "2024-12-31T23:59:59.000Z",
    "tags": ["work", "urgent"]
  }'
```

---

## Postman Collection

Import this collection into Postman for easier testing:

**Collection Structure:**
```
Daily Task Manager API
├── Auth
│   ├── Register User
│   ├── Login User
│   └── Get Current User
└── Tasks
    ├── Get All Tasks
    ├── Get Task Stats
    ├── Create Task
    ├── Get Task by ID
    ├── Update Task
    ├── Delete Task
    └── Reorder Tasks
```

**Environment Variables:**
- `baseUrl`: `http://localhost:5000/api`
- `token`: (will be set after login)

---

## WebSocket Events (Future Enhancement)

*Not yet implemented. Planned for real-time updates.*

```javascript
// Connect
socket.on('connect', () => {
  socket.emit('authenticate', { token });
});

// Listen for task updates
socket.on('task:created', (task) => {
  // Handle new task
});

socket.on('task:updated', (task) => {
  // Handle task update
});

socket.on('task:deleted', (taskId) => {
  // Handle task deletion
});
```

---

For more information, see [ARCHITECTURE.md](./ARCHITECTURE.md) and [README.md](./README.md).

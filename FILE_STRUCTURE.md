# Daily Task Manager - Complete File Structure

```
Daily Task Manager/
│
├── backend/                              # Backend Node.js/Express application
│   ├── config/
│   │   └── db.js                        # MongoDB connection configuration
│   │
│   ├── controllers/
│   │   ├── authController.js            # Authentication logic (register, login, getMe)
│   │   └── taskController.js            # Task CRUD operations & stats
│   │
│   ├── middleware/
│   │   ├── authMiddleware.js            # JWT verification middleware
│   │   └── errorMiddleware.js           # Error handling middleware
│   │
│   ├── models/
│   │   ├── User.js                      # User schema (name, email, password)
│   │   └── Task.js                      # Task schema (title, desc, priority, status, etc.)
│   │
│   ├── routes/
│   │   ├── authRoutes.js                # Auth endpoints (/register, /login, /me)
│   │   └── taskRoutes.js                # Task endpoints (CRUD + stats)
│   │
│   ├── tests/
│   │   └── api.test.js                  # Jest/Supertest API tests
│   │
│   ├── .env.example                     # Environment variables template
│   ├── .gitignore                       # Git ignore rules
│   ├── package.json                     # Backend dependencies & scripts
│   └── server.js                        # Express server entry point
│
├── frontend/                             # Frontend React/Vite application
│   ├── public/                          # Static assets
│   │
│   ├── src/
│   │   ├── components/                  # Reusable React components
│   │   │   ├── FilterBar.jsx           # Search & filter controls
│   │   │   ├── Header.jsx              # Top navigation with user info
│   │   │   ├── Loader.jsx              # Loading spinner component
│   │   │   ├── Sidebar.jsx             # Side navigation menu
│   │   │   ├── StatsCard.jsx           # Statistics display card
│   │   │   ├── TaskCard.jsx            # Individual task card with actions
│   │   │   ├── TaskForm.jsx            # Create/edit task modal form
│   │   │   └── TaskList.jsx            # Draggable task grid
│   │   │
│   │   ├── context/                     # React Context for state management
│   │   │   ├── AuthContext.jsx         # Authentication state & methods
│   │   │   ├── TaskContext.jsx         # Task state & CRUD methods
│   │   │   └── ThemeContext.jsx        # Dark mode state
│   │   │
│   │   ├── pages/                       # Route pages
│   │   │   ├── Dashboard.jsx           # Main dashboard page
│   │   │   ├── Login.jsx               # Login page
│   │   │   └── Register.jsx            # Registration page
│   │   │
│   │   ├── services/
│   │   │   └── api.js                  # Axios instance & API methods
│   │   │
│   │   ├── App.jsx                      # Main app component with routing
│   │   ├── index.css                    # Global styles & Tailwind
│   │   └── main.jsx                     # React entry point
│   │
│   ├── .env.example                     # Environment variables template
│   ├── .gitignore                       # Git ignore rules
│   ├── index.html                       # HTML entry point
│   ├── package.json                     # Frontend dependencies & scripts
│   ├── postcss.config.js                # PostCSS configuration
│   ├── tailwind.config.js               # Tailwind CSS configuration
│   └── vite.config.js                   # Vite build configuration
│
├── .gitignore                            # Root git ignore
├── PROJECT_SUMMARY.md                    # Comprehensive project overview
├── QUICKSTART.md                         # Quick setup guide
└── README.md                             # Full documentation

```

## Component Hierarchy (Frontend)

```
App
├── Router
    ├── PublicRoute
    │   ├── Login
    │   └── Register
    │
    └── ProtectedRoute
        └── Dashboard
            ├── Header
            │   ├── DarkModeToggle
            │   └── UserProfile
            │
            ├── Sidebar
            │   └── CategoryMenu
            │
            ├── StatsCards (4x)
            │   ├── TotalTasks
            │   ├── CompletedTasks
            │   ├── PendingTasks
            │   └── OverdueTasks
            │
            ├── CreateTaskButton
            ├── FilterBar
            │   ├── SearchInput
            │   ├── PriorityFilter
            │   └── SortBySelect
            │
            └── TaskList
                └── TaskCard (multiple)
                    ├── TaskInfo
                    ├── Badges (Priority, Status)
                    ├── Tags
                    ├── DueDate
                    └── ActionMenu

TaskForm Modal (conditional)
├── FormFields
├── CreateButton
└── UpdateButton
```

## State Management Flow

```
ThemeProvider (Dark Mode)
└── AuthProvider (User, Token, Auth Methods)
    └── TaskProvider (Tasks, Stats, CRUD Methods)
        └── App Components
```

## API Flow

```
Frontend Component
    ↓
Context API Method
    ↓
services/api.js (Axios)
    ↓
Backend Route
    ↓
Middleware (JWT Auth)
    ↓
Controller (Business Logic)
    ↓
Model (MongoDB/Mongoose)
    ↓
Database
```

## Key Files Explained

### Backend

**server.js**
- Express app initialization
- Middleware setup (CORS, JSON parsing)
- Route mounting
- Error handling
- Server startup

**models/User.js**
- User schema definition
- Password hashing pre-save hook
- Password comparison method

**models/Task.js**
- Task schema with validation
- User reference (ownership)
- Indexes for performance

**controllers/authController.js**
- User registration
- User login with JWT generation
- Get current user profile

**controllers/taskController.js**
- Get tasks with filtering & pagination
- Get task statistics
- Create/update/delete tasks
- Reorder tasks (drag-and-drop)

**middleware/authMiddleware.js**
- JWT token verification
- User attachment to request

### Frontend

**App.jsx**
- Router configuration
- Route protection logic
- Public/Protected route wrappers

**main.jsx**
- React DOM rendering
- Provider nesting
- Toast notification setup

**context/AuthContext.jsx**
- User state management
- Login/register/logout methods
- Token persistence

**context/TaskContext.jsx**
- Task array state
- Statistics state
- CRUD operations
- Filter state

**pages/Dashboard.jsx**
- Main app layout
- Component orchestration
- Tab-based filtering

**components/TaskList.jsx**
- Drag-and-drop functionality
- Task rendering
- Empty state

**components/TaskForm.jsx**
- Modal dialog
- Form validation
- Create/edit mode handling

## Configuration Files

**backend/.env**
- PORT, MONGODB_URI, JWT_SECRET, etc.

**frontend/.env**
- VITE_API_URL

**tailwind.config.js**
- Theme customization
- Dark mode configuration
- Color palette

**vite.config.js**
- Dev server configuration
- Proxy setup for API
- Build optimization

## Total Files: 40+
## Total Directories: 15+

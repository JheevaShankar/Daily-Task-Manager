# Quick Start Guide

## ✅ Your Application is Running!

### Access Your Application

**Frontend (Main Application):**
```
http://localhost:8080
```

**Backend API:**
```
http://localhost:5000/api
```

---

## Current Status

✅ **Backend Server** - Running on port 5000  
✅ **Frontend Server** - Running on port 8080  
✅ **All Refactoring Complete**  
✅ **Documentation Created**

---

## What's Been Completed

### Backend Architecture ✅
- **Repository Layer** - Database abstraction
  - `backend/repositories/taskRepository.js`
  - `backend/repositories/userRepository.js`

- **Service Layer** - Business logic
  - `backend/services/taskService.js`
  - `backend/services/authService.js`

- **Controllers** - Refactored to thin wrappers
  - `backend/controllers/taskController.js`
  - `backend/controllers/authController.js`

### Frontend Features ✅
- API service layer with axios
- Toast notifications with react-hot-toast
- Complete UI components
- Context API state management
- Protected routes

### Documentation ✅
- **[ARCHITECTURE.md](./ARCHITECTURE.md)** - Complete architecture guide (500+ lines)
- **[SETUP.md](./SETUP.md)** - Detailed setup instructions (400+ lines)
- **[API_DOCUMENTATION.md](./API_DOCUMENTATION.md)** - Full API reference (500+ lines)
- **[README.md](./README.md)** - Project overview
- **[PROJECT_SUMMARY.md](./PROJECT_SUMMARY.md)** - Implementation summary

---

## First Time Setup

If you haven't registered yet:

1. Open http://localhost:8080 in your browser
2. Click "Register" 
3. Fill in:
   - Name: Your Name
   - Email: your@email.com
   - Password: (minimum 6 characters)
4. Click "Register" button
5. You'll be automatically logged in and redirected to the dashboard

---

## Using the Application

### Dashboard
- View task statistics (Total, Completed, Pending, Overdue)
- Create new tasks with the "Create Task" button
- Filter tasks by status, priority
- Search tasks by title/description
- Sort tasks by various criteria

### Creating a Task
1. Click "Create Task" button
2. Fill in:
   - **Title** (required) - e.g., "Complete project documentation"
   - **Description** (optional) - More details about the task
   - **Priority** - High, Medium, or Low
   - **Status** - Pending, In Progress, or Completed
   - **Due Date** (required) - When the task should be completed
   - **Tags** (optional) - Comma-separated tags (e.g., "work, urgent")
3. Click "Save"

### Managing Tasks
- **Edit** - Click the edit icon on any task card
- **Delete** - Click the delete icon on any task card
- **Change Status** - Click the status dropdown on the task card
- **View Details** - Click on the task card to expand

### Filtering & Search
- Use the filter bar to filter by status or priority
- Use the search box to find tasks by title or description
- Click the sort dropdown to change sort order

---

## Stopping the Servers

When you're done working:

### Stop Frontend Server
1. Go to the terminal running frontend (shows "VITE" output)
2. Press `Ctrl + C`

### Stop Backend Server
1. Go to the terminal running backend (shows "Server running" output)
2. Press `Ctrl + C`

Or kill all Node processes:
```powershell
Get-Process node | Stop-Process -Force
```

---

## Restarting the Application

If you closed the terminals and want to restart:

**Terminal 1 - Backend:**
```powershell
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```powershell
cd frontend
npm run dev
```

Then open http://localhost:8080

---

## Troubleshooting

### "This site can't be reached"
- **Check if servers are running** - Look for terminal windows with running processes
- **Check the correct URL** - Use http://localhost:8080 (not 5173)
- **Restart servers** - Stop and restart both frontend and backend

### "Network Error" or API Issues
- **Backend not running** - Check if port 5000 is active
- **Check .env files** - Ensure environment variables are set correctly
- **MongoDB not running** - Start MongoDB service

### "Port already in use"
- **Kill existing process:**
  ```powershell
  # Find process on port 5000
  netstat -ano | findstr :5000
  # Kill the process (replace PID)
  taskkill /PID <PID> /F
  ```

### Login Issues
- **Clear browser localStorage** - Open DevTools (F12) → Application → Local Storage → Clear
- **Register new account** - Try registering with a different email
- **Check backend logs** - Look for errors in backend terminal

---

## Key Features to Try

1. **Create Multiple Tasks** - Add 5-10 tasks with different priorities
2. **Use Filters** - Try filtering by "High Priority" or "Pending" status
3. **Search** - Search for tasks by keywords
4. **Edit Tasks** - Update task status from Pending → In Progress → Completed
5. **Dark Mode** - Toggle dark mode (if implemented in header)
6. **Task Statistics** - Watch stats cards update as you complete tasks
7. **Calendar View** - Navigate to calendar page (if available)
8. **Analytics** - Check analytics dashboard (if available)

---

## Environment Configuration

### Backend (.env)
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/daily-task-manager
JWT_SECRET=your-secret-key
JWT_EXPIRE=7d
CLIENT_URL=http://localhost:8080
```

### Frontend (.env)
```env
VITE_API_URL=http://localhost:5000/api
```

---

## Useful Commands

```powershell
# Check what's running on ports
netstat -ano | findstr ":5000"
netstat -ano | findstr ":8080"

# View MongoDB (if installed locally)
mongosh
use daily-task-manager
db.tasks.find()
db.users.find()

# Backend logs
cd backend
npm run dev

# Frontend build for production
cd frontend
npm run build
npm run preview
```

---

## Next Steps

Now that everything is running:

1. ✅ **Test the Application** - Create tasks, test filters, try all features
2. 📖 **Read Documentation** - Check out ARCHITECTURE.md for technical details
3. 🎨 **Customize** - Modify colors, add features, make it your own
4. 🧪 **Add Tests** - Implement unit and integration tests
5. 🚀 **Deploy** - Deploy to production (Vercel + Railway/Heroku)

---

## Support

- **Architecture Questions** → See [ARCHITECTURE.md](./ARCHITECTURE.md)
- **Setup Issues** → See [SETUP.md](./SETUP.md)
- **API Reference** → See [API_DOCUMENTATION.md](./API_DOCUMENTATION.md)
- **Project Overview** → See [README.md](./README.md)

---

**🎉 Everything is ready! Start building your tasks at http://localhost:8080**

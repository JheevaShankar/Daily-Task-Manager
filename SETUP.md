# Setup Guide - Daily Task Manager

This guide will walk you through setting up the Daily Task Manager application on your local machine.

## Prerequisites

Before you begin, ensure you have the following installed:

### Required Software

1. **Node.js** (v16 or higher)
   - Download from: https://nodejs.org/
   - Verify installation: `node --version`
   - Should output v16.x.x or higher

2. **npm** (comes with Node.js) or **yarn**
   - Verify npm: `npm --version`
   - Should output 8.x.x or higher

3. **MongoDB** (v5 or higher)
   - **Option A: Local Installation**
     - Download from: https://www.mongodb.com/try/download/community
     - Follow installation instructions for your OS
     - Verify: `mongod --version`
   
   - **Option B: MongoDB Atlas (Cloud)**
     - Create free account: https://www.mongodb.com/cloud/atlas/register
     - Create a cluster (free tier available)
     - Get connection string

4. **Git** (optional, for cloning)
   - Download from: https://git-scm.com/
   - Verify: `git --version`

### Recommended Tools

- **VS Code** - Code editor with great JavaScript support
- **Postman** or **Thunder Client** - API testing
- **MongoDB Compass** - MongoDB GUI client

---

## Installation Steps

### 1. Get the Project

**Option A: Clone from Git**
```bash
git clone <repository-url>
cd "Daily Task Manager"
```

**Option B: Download ZIP**
- Download and extract the project
- Navigate to the extracted folder

### 2. Backend Setup

#### Step 2.1: Navigate to Backend Directory
```bash
cd backend
```

#### Step 2.2: Install Dependencies
```bash
npm install
```

This will install all required packages:
- express
- mongoose
- jsonwebtoken
- bcryptjs
- express-validator
- morgan
- helmet
- cors
- express-rate-limit
- express-mongo-sanitize
- dotenv

**Expected output:**
```
added 150+ packages
```

#### Step 2.3: Configure Environment Variables

Create a `.env` file in the `backend` directory:

```bash
# Windows
copy .env.example .env

# Mac/Linux
cp .env.example .env
```

Edit the `.env` file with your configuration:

**For Local MongoDB:**
```env
NODE_ENV=development
PORT=5000

# Local MongoDB
MONGODB_URI=mongodb://localhost:27017/daily-task-manager

# JWT Configuration
JWT_SECRET=your-secret-key-change-this-to-something-secure
JWT_EXPIRE=7d

# CORS
CLIENT_URL=http://localhost:5173
```

**For MongoDB Atlas (Cloud):**
```env
NODE_ENV=development
PORT=5000

# MongoDB Atlas
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/daily-task-manager?retryWrites=true&w=majority

# JWT Configuration
JWT_SECRET=your-secret-key-change-this-to-something-secure
JWT_EXPIRE=7d

# CORS
CLIENT_URL=http://localhost:5173
```

**Important Notes:**
- Replace `your-secret-key-change-this-to-something-secure` with a random string (30+ characters)
- For MongoDB Atlas, replace `username`, `password`, and `cluster` with your actual values
- Never commit `.env` file to version control (it's in `.gitignore`)

#### Step 2.4: Start MongoDB (if using local)

**Windows:**
```bash
# Start MongoDB service
net start MongoDB

# OR if installed manually
C:\Program Files\MongoDB\Server\5.0\bin\mongod.exe
```

**Mac:**
```bash
brew services start mongodb-community
```

**Linux:**
```bash
sudo systemctl start mongod
```

Verify MongoDB is running:
```bash
mongosh  # or mongo
```

You should see a MongoDB shell prompt.

#### Step 2.5: Start Backend Server

```bash
# Development mode (with auto-reload)
npm run dev

# Production mode
npm start
```

**Expected output:**
```
Server running in development mode on port 5000
MongoDB Connected: localhost
```

**If you see errors:**
- MongoDB connection error → Check if MongoDB is running
- Port already in use → Change PORT in `.env` or kill process on port 5000
- Missing dependencies → Run `npm install` again

### 3. Frontend Setup

**Open a new terminal window** (keep backend running)

#### Step 3.1: Navigate to Frontend Directory
```bash
cd frontend
# If you're in backend directory:
cd ../frontend
```

#### Step 3.2: Install Dependencies
```bash
npm install
```

This will install:
- react
- react-dom
- react-router-dom
- axios
- tailwindcss
- framer-motion
- react-hot-toast
- date-fns
- And development dependencies

**Expected output:**
```
added 200+ packages
```

#### Step 3.3: Configure Environment Variables

Create a `.env` file in the `frontend` directory:

```bash
# Windows
copy .env.example .env

# Mac/Linux
cp .env.example .env
```

Edit the `.env` file:

```env
VITE_API_URL=http://localhost:5000/api
```

**Note:** The `VITE_` prefix is required for Vite environment variables.

#### Step 3.4: Start Frontend Development Server

```bash
npm run dev
```

**Expected output:**
```
  VITE v4.x.x  ready in 500 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
  ➜  press h to show help
```

#### Step 3.5: Open Application

Open your browser and navigate to:
```
http://localhost:5173
```

You should see the login page!

---

## Verify Installation

### 1. Test Backend API

Open a new terminal and test the API:

```bash
# Health check (if you have one)
curl http://localhost:5000

# Or use Postman/Thunder Client
```

### 2. Test Frontend

1. Click "Register" on the login page
2. Create a new account:
   - Name: Test User
   - Email: test@example.com
   - Password: password123

3. You should be redirected to the dashboard

4. Create a test task:
   - Click "Create Task"
   - Fill in the form
   - Click "Save"

5. Task should appear in the list

### 3. Test MongoDB

**Option A: MongoDB Compass**
1. Open MongoDB Compass
2. Connect to `mongodb://localhost:27017`
3. You should see `daily-task-manager` database
4. Collections: `users` and `tasks`

**Option B: Command Line**
```bash
mongosh
use daily-task-manager
db.users.find()
db.tasks.find()
```

---

## Troubleshooting

### Backend Issues

#### MongoDB Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:27017
```

**Solutions:**
1. Check if MongoDB is running:
   ```bash
   # Windows
   net start MongoDB
   
   # Mac
   brew services list
   
   # Linux
   sudo systemctl status mongod
   ```

2. Verify connection string in `.env`
3. For MongoDB Atlas, check:
   - Correct username/password
   - IP whitelist (add 0.0.0.0/0 for development)
   - Network access in Atlas dashboard

#### Port Already in Use
```
Error: listen EADDRINUSE: address already in use :::5000
```

**Solutions:**
1. Find and kill process on port 5000:
   ```bash
   # Windows
   netstat -ano | findstr :5000
   taskkill /PID <PID> /F
   
   # Mac/Linux
   lsof -ti:5000 | xargs kill
   ```

2. Or change PORT in backend `.env`:
   ```env
   PORT=5001
   ```
   Don't forget to update frontend `.env`:
   ```env
   VITE_API_URL=http://localhost:5001/api
   ```

#### JWT Secret Error
```
Error: JWT_SECRET is not defined
```

**Solution:**
- Ensure `.env` file exists in backend directory
- Verify `JWT_SECRET=...` is present
- Restart backend server after editing `.env`

### Frontend Issues

#### Cannot Connect to Backend
```
Error: Network Error
```

**Solutions:**
1. Verify backend is running on port 5000
2. Check `VITE_API_URL` in frontend `.env`
3. Ensure CORS is enabled in backend
4. Check browser console for detailed error

#### Blank Page
```
White screen, no errors in terminal
```

**Solutions:**
1. Check browser console (F12) for errors
2. Clear browser cache and localStorage
3. Verify all dependencies installed:
   ```bash
   cd frontend
   rm -rf node_modules package-lock.json
   npm install
   ```

#### Tailwind Styles Not Working

**Solutions:**
1. Verify `tailwind.config.js` exists
2. Check `index.css` has Tailwind directives:
   ```css
   @tailwind base;
   @tailwind components;
   @tailwind utilities;
   ```
3. Restart dev server

### General Issues

#### npm install Fails

**Solutions:**
1. Clear npm cache:
   ```bash
   npm cache clean --force
   ```

2. Delete `node_modules` and `package-lock.json`:
   ```bash
   rm -rf node_modules package-lock.json
   npm install
   ```

3. Try using yarn instead:
   ```bash
   npm install -g yarn
   yarn install
   ```

#### Different Versions

If you encounter version conflicts:

```bash
# Check Node.js version
node --version

# If too old, install Node Version Manager (nvm)
# Then install latest LTS
nvm install --lts
nvm use --lts
```

---

## Development Workflow

### Running Both Servers

**Option 1: Two Terminal Windows**
```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm run dev
```

**Option 2: Using concurrently (optional)**

Install in project root:
```bash
npm install -D concurrently
```

Add to root `package.json`:
```json
{
  "scripts": {
    "dev": "concurrently \"cd backend && npm run dev\" \"cd frontend && npm run dev\""
  }
}
```

Then run:
```bash
npm run dev
```

### Making Changes

1. Edit code in your editor
2. **Backend**: Server auto-restarts (nodemon)
3. **Frontend**: Browser auto-refreshes (Vite HMR)

### Database Management

**View Data:**
```bash
mongosh
use daily-task-manager
db.users.find().pretty()
db.tasks.find().pretty()
```

**Clear Data:**
```bash
db.users.deleteMany({})
db.tasks.deleteMany({})
```

**Backup Database:**
```bash
mongodump --db daily-task-manager --out ./backup
```

**Restore Database:**
```bash
mongorestore --db daily-task-manager ./backup/daily-task-manager
```

---

## Next Steps

After successful setup:

1. **Read the Documentation**
   - [README.md](./README.md) - Project overview
   - [ARCHITECTURE.md](./ARCHITECTURE.md) - Technical details

2. **Explore the Code**
   - Backend: Start with `backend/server.js`
   - Frontend: Start with `frontend/src/App.jsx`

3. **Test Features**
   - User registration and login
   - Create, edit, delete tasks
   - Filter and search
   - Dark mode toggle
   - Task statistics

4. **API Testing**
   - Import the Postman collection (if provided)
   - Or use Thunder Client in VS Code

5. **Development**
   - Create a new branch for features
   - Follow the existing code patterns
   - Test your changes thoroughly

---

## Production Deployment

When ready to deploy:

1. **Build Frontend**
   ```bash
   cd frontend
   npm run build
   ```

2. **Set Environment Variables**
   ```env
   NODE_ENV=production
   MONGODB_URI=<production-mongodb-url>
   JWT_SECRET=<strong-random-secret>
   ```

3. **Deploy Options**
   - **Frontend**: Vercel, Netlify, GitHub Pages
   - **Backend**: Heroku, Railway, Render, AWS
   - **Database**: MongoDB Atlas

See deployment guides for specific platforms.

---

## Getting Help

If you encounter issues:

1. Check this troubleshooting guide
2. Read error messages carefully
3. Check browser console (F12)
4. Review backend terminal logs
5. Search for error on Stack Overflow
6. Check MongoDB connection with MongoDB Compass

---

## Quick Reference

### Useful Commands

```bash
# Backend
cd backend
npm install              # Install dependencies
npm run dev              # Start dev server
npm start                # Start production server

# Frontend
cd frontend
npm install              # Install dependencies
npm run dev              # Start dev server
npm run build            # Build for production
npm run preview          # Preview production build

# MongoDB
mongosh                  # Open MongoDB shell
mongod                   # Start MongoDB server
mongodump                # Backup database
mongorestore             # Restore database

# Git (optional)
git clone <url>          # Clone repository
git pull                 # Update code
git status               # Check changes
```

### Default Ports

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:5000`
- MongoDB: `mongodb://localhost:27017`

### Default Credentials (after registration)

Create your own during registration!

---

**Setup Complete! Happy Coding! 🚀**

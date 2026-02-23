# Quick Start Guide

This guide will help you get the Daily Task Manager application running in minutes.

## Prerequisites Check

Before starting, ensure you have:

- [ ] Node.js (v16+) installed - Check with `node --version`
- [ ] npm installed - Check with `npm --version`
- [ ] MongoDB installed and running (or MongoDB Atlas account)

## Step-by-Step Setup

### 1. Install Dependencies

Open two terminal windows - one for backend, one for frontend.

**Terminal 1 - Backend:**
```bash
cd "Daily Task Manager/backend"
npm install
```

**Terminal 2 - Frontend:**
```bash
cd "Daily Task Manager/frontend"
npm install
```

### 2. Configure Environment Variables

**Backend (.env):**
```bash
cd backend
copy .env.example .env
```

Edit `.env` file with your settings:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/daily-task-manager
JWT_SECRET=your_very_secure_random_secret_key_here
JWT_EXPIRE=7d
NODE_ENV=development
```

**Frontend (.env):**
```bash
cd frontend
copy .env.example .env
```

The default settings should work:
```env
VITE_API_URL=http://localhost:5000/api
```

### 3. Start MongoDB

**Windows:**
```bash
net start MongoDB
```

**macOS:**
```bash
brew services start mongodb-community
```

**Linux:**
```bash
sudo systemctl start mongod
```

**Using MongoDB Atlas (Cloud):**
- Go to https://www.mongodb.com/cloud/atlas
- Create a free cluster
- Get your connection string
- Update `MONGODB_URI` in backend `.env`

### 4. Start the Application

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

Expected output:
```
Server running in development mode on port 5000
MongoDB Connected: localhost
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

Expected output:
```
VITE ready in XXX ms
➜  Local:   http://localhost:3000/
```

### 5. Access the Application

Open your browser and navigate to:
```
http://localhost:3000
```

### 6. Create Your First Account

1. Click "Register here"
2. Fill in your details:
   - Name: Your Name
   - Email: your@email.com
   - Password: minimum 6 characters
3. Click "Register"
4. You'll be automatically logged in and redirected to the dashboard

## Troubleshooting

### MongoDB Connection Error

**Error:** `MongoServerError: connect ECONNREFUSED`

**Solution:**
1. Check if MongoDB is running: `mongod --version`
2. Start MongoDB service (see Step 3 above)
3. Verify MongoDB URI in `.env`

### Port Already in Use

**Error:** `Port 5000 is already in use`

**Solution:**
1. Change `PORT` in backend `.env` to another number (e.g., 5001)
2. Update `VITE_API_URL` in frontend `.env` to match

### CORS Errors

**Error:** `Access to XMLHttpRequest has been blocked by CORS policy`

**Solution:**
1. Ensure backend is running
2. Check `VITE_API_URL` in frontend `.env`
3. Restart both servers

### Module Not Found

**Error:** `Cannot find module 'xyz'`

**Solution:**
```bash
# Delete node_modules and reinstall
rm -rf node_modules
npm install
```

## Testing the API

You can test the backend API using tools like Postman or curl:

### Register a User
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@test.com","password":"test123"}'
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"test123"}'
```

### Create a Task (replace YOUR_TOKEN)
```bash
curl -X POST http://localhost:5000/api/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "title":"My First Task",
    "description":"Testing the API",
    "priority":"High",
    "status":"Pending",
    "dueDate":"2024-12-31",
    "tags":["test"]
  }'
```

## Next Steps

Once everything is running:

1. ✅ Create your account
2. ✅ Add your first task
3. ✅ Try the drag-and-drop feature
4. ✅ Test the search and filters
5. ✅ Toggle dark mode
6. ✅ Explore different task statuses

## Running Tests

```bash
cd backend
npm test
```

## Production Deployment

See the main README.md for deployment instructions to:
- Vercel (Frontend)
- Render/Railway (Backend)
- MongoDB Atlas (Database)

## Need Help?

- Check the main README.md for detailed documentation
- Review the API endpoints section
- Check the troubleshooting section above

Enjoy managing your tasks! 🚀

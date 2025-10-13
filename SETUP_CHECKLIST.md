# ✅ PrepMate Setup Checklist

Use this checklist to ensure everything is set up correctly before running PrepMate.

## 📋 Pre-Installation Checklist

### System Requirements
- [ ] Node.js v16 or higher installed
  - Check: Open terminal and run `node --version`
  - Download: https://nodejs.org/
  
- [ ] npm installed (comes with Node.js)
  - Check: Run `npm --version`
  
- [ ] Git installed (optional, for cloning)
  - Check: Run `git --version`
  - Download: https://git-scm.com/

### Database Setup
- [ ] MongoDB installed locally OR MongoDB Atlas account created
  - **Option A - Local:** https://www.mongodb.com/try/download/community
  - **Option B - Cloud:** https://www.mongodb.com/atlas (Recommended)
  
- [ ] MongoDB is running (if using local installation)
  - Windows: `net start MongoDB`
  - Mac/Linux: `sudo systemctl start mongod`

### API Keys
- [ ] Google Gemini API Key obtained
  - Get it here: https://makersuite.google.com/app/apikey
  - Sign in with Google account
  - Click "Create API Key"
  - Copy the key

## 📦 Installation Checklist

### Backend Setup
- [ ] Navigate to server directory: `cd server`
- [ ] Install dependencies: `npm install`
- [ ] Create `.env` file: `copy .env.example .env` (Windows) or `cp .env.example .env` (Mac/Linux)
- [ ] Edit `.env` file with your values:
  - [ ] Set `MONGO_URI` (MongoDB connection string)
  - [ ] Set `GEMINI_API_KEY` (your Gemini API key)
  - [ ] Set `JWT_SECRET` (random string, min 32 characters)
  - [ ] Verify `PORT=5000`
  - [ ] Verify `CLIENT_URL=http://localhost:5173`

### Frontend Setup
- [ ] Navigate to client directory: `cd client`
- [ ] Install dependencies: `npm install`
- [ ] Verify Vite configuration exists: `vite.config.js`
- [ ] Verify TailwindCSS configuration exists: `tailwind.config.js`

## 🔧 Configuration Checklist

### Environment Variables (.env in server directory)
```env
✅ MONGO_URI=mongodb://localhost:27017/prepmate
✅ GEMINI_API_KEY=your_actual_api_key_here
✅ JWT_SECRET=your_secret_key_min_32_chars
✅ PORT=5000
✅ NODE_ENV=development
✅ CLIENT_URL=http://localhost:5173
✅ GRIDFS_BUCKET=prepmate_files
```

### MongoDB Connection String Examples
- [ ] **Local MongoDB:**
  ```
  MONGO_URI=mongodb://localhost:27017/prepmate
  ```

- [ ] **MongoDB Atlas:**
  ```
  MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/prepmate?retryWrites=true&w=majority
  ```
  - Replace `username` with your database username
  - Replace `password` with your database password
  - Replace `cluster` with your cluster name

### Port Configuration
- [ ] Backend port 5000 is available
  - Check: `netstat -ano | findstr :5000` (Windows)
  - If occupied, change `PORT` in `.env`
  
- [ ] Frontend port 5173 is available (Vite default)
  - Check: `netstat -ano | findstr :5173` (Windows)

## 🚀 Running the Application

### Method 1: Using the Startup Script (Windows)
- [ ] Double-click `start.bat` in the project root
- [ ] Wait for both servers to start
- [ ] Browser should open automatically

### Method 2: Manual Start
- [ ] **Terminal 1 - Backend:**
  ```bash
  cd server
  npm run dev
  ```
  - [ ] Wait for: "✅ MongoDB connected successfully"
  - [ ] Wait for: "🚀 PrepMate server running on port 5000"

- [ ] **Terminal 2 - Frontend:**
  ```bash
  cd client
  npm run dev
  ```
  - [ ] Wait for: "Local: http://localhost:5173/"
  - [ ] Open browser to http://localhost:5173

## ✅ Verification Checklist

### Backend Health Check
- [ ] Open: http://localhost:5000/api/health
- [ ] Should see: `{"status":"OK","message":"PrepMate server is running"}`

### Frontend Loading
- [ ] Open: http://localhost:5173
- [ ] Should see: PrepMate landing/login page
- [ ] No console errors in browser DevTools (F12)

### Database Connection
- [ ] Backend terminal shows: "✅ MongoDB connected successfully"
- [ ] Backend terminal shows: "📊 Database: prepmate"
- [ ] No connection errors in terminal

### API Integration
- [ ] Try registering a new user
- [ ] Try logging in
- [ ] Check if JWT token is stored (check browser DevTools → Application → Local Storage)

## 🧪 Feature Testing Checklist

### Authentication
- [ ] Register new user works
- [ ] Login works
- [ ] JWT token is generated
- [ ] Protected routes redirect to login when not authenticated

### Resume Upload
- [ ] Can upload PDF file
- [ ] Can upload DOCX file
- [ ] File is stored in GridFS
- [ ] Gemini AI analyzes the resume
- [ ] Analysis results are displayed

### Job Description
- [ ] Can upload JD file
- [ ] JD is analyzed
- [ ] Skill gaps are identified
- [ ] Roadmap is generated

### Resources
- [ ] Resource recommendations work
- [ ] Can save resources
- [ ] Can view saved resources
- [ ] Progress tracking works

### Chatbot
- [ ] Can send messages
- [ ] Gemini AI responds
- [ ] Chat history is maintained

### Progress Tracking
- [ ] Dashboard shows progress
- [ ] Can mark resources as complete
- [ ] Progress percentage updates

### Daily Challenges
- [ ] Daily challenge is generated
- [ ] Challenge expires after 24 hours
- [ ] New challenge is created automatically

## 🐛 Troubleshooting Checklist

### If Backend Won't Start
- [ ] Check MongoDB is running
- [ ] Verify `.env` file exists in server directory
- [ ] Verify all required environment variables are set
- [ ] Check for port conflicts
- [ ] Check for syntax errors in `.env`
- [ ] Try: `npm install` again
- [ ] Check Node.js version: `node --version` (should be v16+)

### If Frontend Won't Start
- [ ] Check if backend is running first
- [ ] Verify `node_modules` exists in client directory
- [ ] Try: Delete `node_modules` and `package-lock.json`, then `npm install`
- [ ] Check for port conflicts on 5173
- [ ] Clear browser cache
- [ ] Check browser console for errors

### If Database Connection Fails
- [ ] **Local MongoDB:**
  - [ ] MongoDB service is running
  - [ ] Port 27017 is not blocked
  - [ ] Connection string is correct
  
- [ ] **MongoDB Atlas:**
  - [ ] IP address is whitelisted (or use 0.0.0.0/0 for development)
  - [ ] Username and password are correct
  - [ ] Network access is configured
  - [ ] Connection string format is correct

### If Gemini API Fails
- [ ] API key is correct (no extra spaces)
- [ ] API key has not expired
- [ ] API quota is not exceeded
- [ ] Internet connection is working
- [ ] Check Gemini API status

## 📊 Success Indicators

You'll know everything is working when:

✅ **Backend Terminal Shows:**
```
✅ MongoDB connected successfully
📊 Database: prepmate
🔗 Connection: localhost:27017
🚀 PrepMate server running on port 5000
```

✅ **Frontend Terminal Shows:**
```
VITE v4.x.x ready in xxx ms
➜ Local: http://localhost:5173/
```

✅ **Browser Shows:**
- PrepMate UI loads without errors
- Can register and login
- Can navigate between pages
- No red errors in console

✅ **Functionality Works:**
- File uploads work
- AI analysis works
- Chat responds
- Progress saves
- Data persists after refresh

## 🎉 Final Steps

Once everything is checked:
- [ ] Create your account
- [ ] Upload your resume
- [ ] Upload a job description
- [ ] Explore all features
- [ ] Start your preparation journey!

---

## 📞 Still Having Issues?

If you've gone through this checklist and still have problems:

1. Check the [QUICKSTART.md](./QUICKSTART.md) guide
2. Read the full [README.md](./README.md)
3. Check the troubleshooting section
4. Create an issue on GitHub with:
   - Your operating system
   - Node.js version
   - Error messages (screenshots help!)
   - Steps to reproduce the issue

---

**Good luck with PrepMate! 🚀**

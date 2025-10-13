# 🚀 How to Run PrepMate - Simple Guide

## Quick Start (3 Steps)

### Step 1: Install Dependencies
```bash
# Install backend dependencies
cd server
npm install

# Install frontend dependencies (in a new terminal)
cd client
npm install
```

### Step 2: Set Up Environment Variables
Create a `.env` file in the `server` directory:

```env
MONGO_URI=mongodb://localhost:27017/prepmate
GEMINI_API_KEY=your_gemini_api_key_here
JWT_SECRET=your_secret_key_at_least_32_characters_long
PORT=5000
CLIENT_URL=http://localhost:5173
```

**Get your Gemini API Key:** https://makersuite.google.com/app/apikey

### Step 3: Run the Application

**Option A: Using Startup Script (Windows)**
```bash
# Just double-click start.bat in the project root
```

**Option B: Manual Start**
```bash
# Terminal 1 - Start Backend
cd server
npm run dev

# Terminal 2 - Start Frontend
cd client
npm run dev
```

**Open your browser:** http://localhost:5173

---

## 📋 What You Need Before Starting

1. **Node.js** (v16+) - [Download](https://nodejs.org/)
2. **MongoDB** - Choose one:
   - Local: [Download MongoDB](https://www.mongodb.com/try/download/community)
   - Cloud: [MongoDB Atlas](https://www.mongodb.com/atlas) (Free, Recommended)
3. **Gemini API Key** - [Get it here](https://makersuite.google.com/app/apikey)

---

## 🎯 Expected Output

### When Backend Starts Successfully:
```
✅ MongoDB connected successfully
📊 Database: prepmate
🔗 Connection: localhost:27017
🚀 PrepMate server running on port 5000
```

### When Frontend Starts Successfully:
```
VITE v4.x.x ready in xxx ms
➜ Local: http://localhost:5173/
```

---

## 🐛 Common Issues & Solutions

### Issue 1: "MongoDB connection error"
**Solution:**
- Make sure MongoDB is running
- For local MongoDB (Windows): `net start MongoDB`
- For MongoDB Atlas: Check your connection string and IP whitelist

### Issue 2: "Port 5000 already in use"
**Solution:**
- Change `PORT=6000` in your `.env` file
- Or stop the process using port 5000

### Issue 3: "Gemini API error"
**Solution:**
- Verify your API key is correct
- Check you have API quota remaining
- Make sure there are no spaces in your `.env` file

### Issue 4: "Module not found"
**Solution:**
```bash
# Delete node_modules and reinstall
cd server
rm -rf node_modules package-lock.json
npm install

# Same for client
cd client
rm -rf node_modules package-lock.json
npm install
```

---

## 📁 Project Structure

```
PrepMate/
├── client/              # Frontend (React + Vite)
│   ├── src/
│   │   ├── components/  # UI components
│   │   ├── pages/       # Page components
│   │   ├── services/    # API calls
│   │   └── contexts/    # React contexts
│   └── package.json
│
├── server/              # Backend (Node.js + Express)
│   ├── models/          # MongoDB models
│   ├── routes/          # API routes
│   ├── controllers/     # Business logic
│   ├── middleware/      # Auth, validation
│   ├── utils/           # Helper functions
│   ├── .env            # Environment variables (create this!)
│   └── server.js        # Entry point
│
├── start.bat           # Windows startup script
├── README.md           # Full documentation
├── QUICKSTART.md       # Quick start guide
└── SETUP_CHECKLIST.md  # Setup checklist
```

---

## 🎮 Using the Application

### 1. Register/Login
- Open http://localhost:5173
- Click "Sign Up" to create an account
- Or "Login" if you already have an account

### 2. Upload Resume
- Go to "Resume Analyzer"
- Upload your resume (PDF or DOCX)
- Wait for AI analysis
- View insights and suggestions

### 3. Upload Job Description
- Go to "Job Description Analyzer"
- Upload a job posting
- See skill gaps and get a learning roadmap

### 4. Get Resources
- Go to "Resource Recommendations"
- Get AI-curated learning materials
- Save resources for later
- Track your progress

### 5. Chat with AI
- Go to "AI Chatbot"
- Ask career questions
- Get technical explanations
- Receive interview tips

### 6. Track Progress
- Go to "Dashboard"
- View your learning progress
- See completion percentage
- Track daily streaks

---

## 🔑 Environment Variables Explained

| Variable | Description | Example |
|----------|-------------|---------|
| `MONGO_URI` | MongoDB connection string | `mongodb://localhost:27017/prepmate` |
| `GEMINI_API_KEY` | Google Gemini API key | `AIzaSy...` |
| `JWT_SECRET` | Secret key for JWT tokens | `my_super_secret_key_123...` |
| `PORT` | Backend server port | `5000` |
| `CLIENT_URL` | Frontend URL (for CORS) | `http://localhost:5173` |
| `GRIDFS_BUCKET` | GridFS bucket name | `prepmate_files` |

---

## 📊 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get user profile

### Resume
- `POST /api/resume/upload` - Upload resume
- `POST /api/resume/analyze` - Analyze resume
- `POST /api/resume/questions` - Generate interview questions

### Job Description
- `POST /api/jd/upload` - Upload JD
- `POST /api/jd/analyze` - Analyze JD
- `GET /api/jd/skill-gap` - Get skill gaps

### Resources
- `GET /api/resource/recommend` - Get recommendations
- `POST /api/resource/save` - Save resource
- `GET /api/resource/saved` - Get saved resources

### Chat
- `POST /api/chat/message` - Send message to AI
- `GET /api/chat/suggestions` - Get chat suggestions

### Progress
- `GET /api/tracker/progress` - Get progress
- `PUT /api/tracker/progress` - Update progress

---

## 🧪 Testing the Setup

### 1. Test Backend
Open: http://localhost:5000/api/health

Should see:
```json
{
  "status": "OK",
  "message": "PrepMate server is running"
}
```

### 2. Test Frontend
Open: http://localhost:5173

Should see the PrepMate login/register page

### 3. Test Database
Check backend terminal for:
```
✅ MongoDB connected successfully
```

### 4. Test Full Flow
1. Register a new user
2. Login with credentials
3. Upload a resume
4. Check if analysis works
5. Try the chatbot

---

## 💡 Pro Tips

1. **Use MongoDB Atlas** - Free tier is perfect for development
2. **Keep .env safe** - Never commit it to Git (already in .gitignore)
3. **Check logs** - Backend terminal shows all API calls and errors
4. **Use DevTools** - F12 in browser to see network requests
5. **Clear cache** - If things look weird, clear browser cache

---

## 📞 Need More Help?

- 📖 Read the full [README.md](./README.md)
- ✅ Check [SETUP_CHECKLIST.md](./SETUP_CHECKLIST.md)
- 🚀 See [QUICKSTART.md](./QUICKSTART.md)
- 🐛 Report issues on GitHub

---

## 🎉 You're All Set!

Once you see both servers running:
1. ✅ Backend: http://localhost:5000
2. ✅ Frontend: http://localhost:5173
3. ✅ Database: Connected

**Start using PrepMate and ace your interviews! 🚀**

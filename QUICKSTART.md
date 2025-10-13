# 🚀 PrepMate Quick Start Guide

This guide will help you get PrepMate up and running in minutes!

## ⚡ Prerequisites

Make sure you have these installed:
- ✅ **Node.js** (v16 or higher) - [Download here](https://nodejs.org/)
- ✅ **MongoDB** - [Download here](https://www.mongodb.com/try/download/community) OR use [MongoDB Atlas](https://www.mongodb.com/atlas) (free cloud option)
- ✅ **Google Gemini API Key** - [Get it here](https://makersuite.google.com/app/apikey)

## 📦 Step-by-Step Setup

### Step 1: Install Dependencies

Open two terminal windows in the project root directory.

**Terminal 1 - Backend:**
```bash
cd server
npm install
```

**Terminal 2 - Frontend:**
```bash
cd client
npm install
```

### Step 2: Set Up Environment Variables

Create a `.env` file in the `server` directory:

```bash
cd server
copy .env.example .env
```

Edit the `.env` file with your actual values:

```env
# Required: MongoDB Connection
MONGO_URI=mongodb://localhost:27017/prepmate
# OR for MongoDB Atlas:
# MONGO_URI=mongodb+srv://YOUR_USERNAME:YOUR_PASSWORD@cluster.mongodb.net/prepmate

# Required: Gemini API Key
GEMINI_API_KEY=YOUR_ACTUAL_GEMINI_API_KEY

# Required: JWT Secret (any random string, at least 32 characters)
JWT_SECRET=my_super_secret_jwt_key_12345678901234567890

# Optional: Server Configuration
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
GRIDFS_BUCKET=prepmate_files
```

### Step 3: Start MongoDB (if using local installation)

**Windows:**
```bash
net start MongoDB
```

**Mac/Linux:**
```bash
sudo systemctl start mongod
# OR
brew services start mongodb-community
```

**Using MongoDB Atlas?** Skip this step - your cloud database is already running!

### Step 4: Start the Backend Server

In Terminal 1 (server directory):
```bash
npm run dev
```

You should see:
```
✅ MongoDB connected successfully
📊 Database: prepmate
🚀 PrepMate server running on port 5000
```

### Step 5: Start the Frontend

In Terminal 2 (client directory):
```bash
npm run dev
```

You should see:
```
  VITE v4.x.x  ready in xxx ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

### Step 6: Open the Application

Open your browser and go to: **http://localhost:5173**

🎉 **Congratulations!** PrepMate is now running!

---

## 🔑 Getting Your API Keys

### Google Gemini API Key

1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Sign in with your Google account
3. Click "Create API Key"
4. Copy the key and paste it in your `.env` file

### MongoDB Atlas (Free Cloud Database)

1. Go to [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a free account
3. Create a new cluster (free tier)
4. Click "Connect" → "Connect your application"
5. Copy the connection string
6. Replace `<password>` with your database password
7. Paste it in your `.env` file as `MONGO_URI`

---

## 🧪 Test the Application

### 1. Register a New Account
- Go to http://localhost:5173
- Click "Sign Up"
- Fill in your details
- Click "Register"

### 2. Upload a Resume
- Go to "Resume Analyzer"
- Upload a PDF or DOCX resume
- Wait for AI analysis
- View insights and suggestions

### 3. Try the Chatbot
- Go to "AI Chatbot"
- Ask questions like:
  - "How do I prepare for a software engineering interview?"
  - "Explain binary search algorithm"
  - "What skills do I need for a full-stack developer role?"

### 4. Explore Features
- ✅ Job Description Analyzer
- ✅ Resource Recommendations
- ✅ Previous Year Questions
- ✅ Progress Tracker
- ✅ Daily Challenges

---

## 🐛 Troubleshooting

### Backend won't start?

**Problem:** `MongoDB connection error`
- ✅ Make sure MongoDB is running
- ✅ Check your `MONGO_URI` in `.env`
- ✅ For Atlas, check network access settings

**Problem:** `Port 5000 is already in use`
- ✅ Change `PORT=6000` in `.env`
- ✅ Update API URL in frontend if needed

**Problem:** `Gemini API error`
- ✅ Verify your API key is correct
- ✅ Check if you have API quota remaining
- ✅ Ensure there are no extra spaces in `.env`

### Frontend won't start?

**Problem:** `Module not found` errors
```bash
cd client
rm -rf node_modules package-lock.json
npm install
```

**Problem:** `Cannot connect to backend`
- ✅ Make sure backend is running on port 5000
- ✅ Check browser console for CORS errors
- ✅ Verify `CLIENT_URL` in server `.env`

### Database issues?

**Problem:** `Authentication failed`
- ✅ Check MongoDB username and password
- ✅ For Atlas, whitelist your IP address

**Problem:** `Database not found`
- ✅ MongoDB will create the database automatically
- ✅ Just make sure the connection string is correct

---

## 📱 Using the Application

### First-Time Setup Flow

1. **Register** → Create your account
2. **Upload Resume** → Get AI-powered analysis
3. **Upload Job Description** → See skill gaps
4. **Get Resources** → AI recommends learning materials
5. **Track Progress** → Mark resources as completed
6. **Daily Challenge** → Complete daily coding challenges
7. **Chat with AI** → Get personalized guidance

### Key Features to Try

#### Resume Analysis
- Upload your resume (PDF/DOCX)
- Get strengths, weaknesses, and suggestions
- Generate interview questions based on your resume

#### Job Description Analysis
- Upload a job posting
- See which skills you're missing
- Get a personalized learning roadmap (7/15/30 days)

#### Resource Recommendations
- Get AI-curated resources for missing skills
- Save resources for later
- Track completion progress

#### AI Chatbot
- Ask career questions
- Get technical explanations
- Receive interview preparation tips

#### Progress Tracking
- View your learning progress
- See completion percentage
- Track daily streaks

---

## 🎯 Next Steps

Once everything is running:

1. ✅ Complete your profile
2. ✅ Upload your resume
3. ✅ Upload a target job description
4. ✅ Start learning with recommended resources
5. ✅ Complete daily challenges
6. ✅ Track your progress

---

## 💡 Pro Tips

- **Backup your data**: Export your progress regularly
- **Use MongoDB Atlas**: Free tier is perfect for development
- **Keep API key safe**: Never commit `.env` to Git
- **Update regularly**: Pull latest changes from the repository
- **Report bugs**: Create issues on GitHub

---

## 📞 Need Help?

- 📖 Check the full [README.md](./README.md)
- 🐛 Report issues on GitHub
- 💬 Contact the development team
- 📚 Read the API documentation

---

**Happy Learning with PrepMate! 🚀**

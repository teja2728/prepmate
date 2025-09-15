# PrepMate - AI-Powered Placement Preparation Platform

PrepMate is a comprehensive full-stack MERN application designed to help students and professionals prepare for job placements with AI-powered features, resource recommendations, and progress tracking.

## 🚀 Features

### Core Features
- **AI-Powered Resume Analysis** - Upload and analyze resumes with Gemini AI
- **Job Description Analyzer** - Analyze JDs and get skill gap insights
- **Resource Recommendations** - AI-curated learning resources from multiple sources
- **Previous Year Questions** - Scrape and browse interview questions from top companies
- **Preparation Tracker** - Track progress with gamification and achievements
- **AI Chatbot** - Get career advice, technical explanations, and interview tips
- **Daily Challenges** - Automated daily challenges with notifications
- **Saved Resources** - Bookmark and organize learning materials

### Technical Features
- **JWT Authentication** - Secure user authentication and authorization
- **Web Scraping** - Real-time resource scraping from W3Schools, GeeksforGeeks, YouTube, etc.
- **Progress Analytics** - Detailed analytics with streaks, XP, and achievements
- **Responsive Design** - Mobile-first design with TailwindCSS
- **Real-time Notifications** - Push notifications for challenges and achievements

## 🛠️ Tech Stack

### Frontend
- **React.js** - Modern UI library
- **Vite** - Fast build tool and dev server
- **TailwindCSS** - Utility-first CSS framework
- **React Query** - Server state management
- **React Router** - Client-side routing
- **React Hook Form** - Form handling and validation
- **Lucide React** - Beautiful icons
- **React Hot Toast** - Toast notifications

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web application framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB object modeling
- **JWT** - JSON Web Tokens for authentication
- **bcryptjs** - Password hashing
- **Multer** - File upload handling
- **node-cron** - Scheduled tasks

### AI & Scraping
- **Google Gemini API** - AI-powered analysis and chat
- **Puppeteer** - Web scraping automation
- **Cheerio** - Server-side HTML parsing
- **Axios** - HTTP client for API requests

### Security & Performance
- **Helmet** - Security headers
- **Express Rate Limit** - Rate limiting
- **CORS** - Cross-origin resource sharing
- **Compression** - Response compression

## 📋 Prerequisites

Before running this application, make sure you have the following installed:

- **Node.js** (v16 or higher)
- **npm** or **yarn**
- **MongoDB** (local installation or MongoDB Atlas)
- **Google Gemini API Key**

## ⚙️ Installation & Setup

### 1. Clone the Repository
```bash
git clone <repository-url>
cd PrepMate
```

### 2. Environment Variables
Create a `.env` file in the root directory with the following variables:

```env
# Database
MONGO_URI=mongodb://localhost:27017/prepmate
# or for MongoDB Atlas:
# MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/prepmate

# Gemini AI
GEMINI_API_KEY=your_gemini_api_key_here

# JWT
JWT_SECRET=your_super_secret_jwt_key_here

# Server
PORT=5000
NODE_ENV=development

# Client URL (for CORS)
CLIENT_URL=http://localhost:5173
```

### 3. Backend Setup
```bash
# Navigate to server directory
cd server

# Install dependencies
npm install

# Start the server
npm run dev
```

The backend server will start on `http://localhost:5000`

### 4. Frontend Setup
```bash
# Navigate to client directory (in a new terminal)
cd client

# Install dependencies
npm install

# Start the development server
npm run dev
```

The frontend will start on `http://localhost:5173`

## 🔑 Getting API Keys

### Google Gemini API Key
1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Sign in with your Google account
3. Create a new API key
4. Copy the API key and add it to your `.env` file

### MongoDB Setup
#### Option 1: Local MongoDB
1. Install MongoDB locally
2. Start MongoDB service
3. Use connection string: `mongodb://localhost:27017/prepmate`

#### Option 2: MongoDB Atlas (Recommended)
1. Create account at [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a new cluster
3. Get connection string and add to `.env`

## 📁 Project Structure

```
PrepMate/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── contexts/       # React contexts (Auth)
│   │   ├── pages/          # Page components
│   │   ├── services/       # API services
│   │   └── main.jsx        # Entry point
│   ├── public/             # Static assets
│   └── package.json        # Frontend dependencies
├── server/                 # Node.js backend
│   ├── middleware/         # Express middleware
│   ├── models/             # MongoDB models
│   ├── routes/             # API routes
│   ├── utils/              # Utility functions
│   ├── server.js           # Entry point
│   └── package.json        # Backend dependencies
├── .env                    # Environment variables
└── README.md              # This file
```

## 🔗 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update user profile
- `GET /api/auth/verify` - Verify JWT token

### Resume Analysis
- `POST /api/resume/upload` - Upload resume
- `POST /api/resume/analyze` - Analyze resume
- `POST /api/resume/questions` - Generate interview questions
- `POST /api/resume/improve` - Improve sentences
- `DELETE /api/resume/delete` - Delete resume

### Job Description Analysis
- `POST /api/jd/upload` - Upload job description
- `POST /api/jd/analyze` - Analyze job description
- `GET /api/jd/skill-gap` - Get skill gap analysis
- `PUT /api/jd/roadmap` - Update learning roadmap

### Resources
- `GET /api/resource/recommend` - Get resource recommendations
- `POST /api/resource/save` - Save resource
- `GET /api/resource/saved` - Get saved resources
- `DELETE /api/resource/remove` - Remove saved resource
- `GET /api/resource/search` - Search resources
- `POST /api/resource/rate` - Rate resource

### Chat & AI
- `POST /api/chat/message` - Send chat message
- `GET /api/chat/suggestions` - Get chat suggestions
- `POST /api/chat/explain` - Explain concept
- `POST /api/chat/career-advice` - Get career advice

### Previous Year Questions
- `GET /api/scraper/questions/:company` - Get company questions
- `POST /api/scraper/scrape` - Scrape new questions
- `GET /api/scraper/search` - Search questions
- `GET /api/scraper/trending` - Get trending companies
- `POST /api/scraper/upvote` - Upvote question

### Progress Tracking
- `GET /api/tracker/progress` - Get user progress
- `PUT /api/tracker/progress` - Update progress
- `POST /api/tracker/start-plan` - Start preparation plan
- `POST /api/tracker/complete-task` - Complete task
- `GET /api/tracker/analytics` - Get analytics

### Notifications
- `GET /api/notification/` - Get notifications
- `PUT /api/notification/read/:id` - Mark as read
- `POST /api/notification/create` - Create notification
- `GET /api/notification/challenge` - Get daily challenge
- `POST /api/notification/challenge/submit` - Submit challenge

## 🎨 UI Components

### Layout Components
- **Layout** - Main application layout with sidebar and header
- **Sidebar** - Navigation sidebar with user info
- **Header** - Top header with search and notifications
- **ProtectedRoute** - Route protection wrapper

### Page Components
- **Dashboard** - Main dashboard with overview
- **ResumeAnalyzer** - Resume upload and analysis
- **JobDescriptionAnalyzer** - JD analysis and skill gaps
- **ResourceRecommendations** - Browse and save resources
- **SavedResources** - Manage bookmarked resources
- **ChatBot** - AI-powered chat interface
- **PreviousYearQuestions** - Browse interview questions
- **PreparationTracker** - Progress tracking and analytics
- **Notifications** - Notification management
- **Profile** - User profile management

## 🚀 Deployment

### Frontend Deployment (Vercel)
1. Build the frontend:
   ```bash
   cd client
   npm run build
   ```
2. Deploy to Vercel:
   ```bash
   npm install -g vercel
   vercel --prod
   ```

### Backend Deployment (Railway/Render)
1. Create account on Railway or Render
2. Connect your GitHub repository
3. Set environment variables
4. Deploy automatically

### Environment Variables for Production
```env
NODE_ENV=production
MONGO_URI=your_production_mongodb_uri
GEMINI_API_KEY=your_gemini_api_key
JWT_SECRET=your_production_jwt_secret
CLIENT_URL=https://your-frontend-domain.com
```

## 🧪 Testing

### Run Frontend Tests
```bash
cd client
npm test
```

### Run Backend Tests
```bash
cd server
npm test
```

### Manual Testing Checklist
- [ ] User registration and login
- [ ] Resume upload and analysis
- [ ] Job description analysis
- [ ] Resource recommendations
- [ ] Chat functionality
- [ ] Progress tracking
- [ ] Notifications
- [ ] Profile management

## 🔧 Development

### Adding New Features
1. Create feature branch: `git checkout -b feature/new-feature`
2. Add backend API endpoints in `/server/routes/`
3. Create frontend components in `/client/src/`
4. Update API service in `/client/src/services/api.js`
5. Test thoroughly
6. Submit pull request

### Code Style
- Use ESLint and Prettier for code formatting
- Follow React best practices
- Use meaningful variable and function names
- Add comments for complex logic

## 🐛 Troubleshooting

### Common Issues

#### Backend not starting
- Check if MongoDB is running
- Verify environment variables in `.env`
- Check if port 5000 is available

#### Frontend build errors
- Clear node_modules: `rm -rf node_modules && npm install`
- Check for missing dependencies
- Verify API endpoints are correct

#### Gemini API errors
- Verify API key is correct
- Check API quota and billing
- Ensure proper error handling

#### Database connection issues
- Check MongoDB connection string
- Verify network access (for Atlas)
- Check firewall settings

## 📝 Contributing

1. Fork the repository
2. Create feature branch
3. Make changes
4. Add tests
5. Submit pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 👥 Support

For support and questions:
- Create an issue on GitHub
- Contact the development team
- Check the documentation

## 🎯 Roadmap

### Upcoming Features
- [ ] Mobile app (React Native)
- [ ] Advanced analytics dashboard
- [ ] Company-specific preparation tracks
- [ ] Mock interview simulator
- [ ] Peer learning features
- [ ] Integration with job portals
- [ ] Advanced AI features

---

**PrepMate** - Your AI-powered companion for placement preparation! 🚀

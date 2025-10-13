require('dotenv').config();

// Suppress punycode deprecation warning
process.removeAllListeners('warning');
process.on('warning', (warning) => {
  if (warning.name === 'DeprecationWarning' && warning.message.includes('punycode')) {
    return; // Ignore punycode warnings
  }
  console.warn(warning.name, warning.message);
});

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');


// Import routes
const authRoutes = require('./routes/auth');
const resumeRoutes = require('./routes/resume');
const jdRoutes = require('./routes/jd');
const resourceRoutes = require('./routes/resource');
const chatRoutes = require('./routes/chat');
const scraperRoutes = require('./routes/scraper');
const trackerRoutes = require('./routes/tracker');
const notificationRoutes = require('./routes/notification');
const questionsRoutes = require('./routes/questions');

const app = express();

// Security middleware
app.use(helmet());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100
});
app.use(limiter);

// CORS configuration
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:3000',
  credentials: true
}));

// Body parsing middleware
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Validate required environment variables
const mongoUri = process.env.MONGO_URI;
const geminiApiKey = process.env.GEMINI_API_KEY;

if (!mongoUri) {
  console.error('❌ MONGO_URI is not defined in environment variables');
  process.exit(1);
}

if (!geminiApiKey) {
  console.error('❌ GEMINI_API_KEY is not defined in environment variables');
  console.error('💡 Add GEMINI_API_KEY to your .env file');
  process.exit(1);
}

mongoose.connect(mongoUri)
  .then(() => {
    console.log('✅ MongoDB connected successfully');
    console.log(`📊 Database: ${mongoose.connection.name}`);
    const maskedHost = mongoose.connection.host.includes('mongodb.net') 
      ? mongoose.connection.host.split('@')[1] || mongoose.connection.host
      : mongoose.connection.host;
    console.log(`🔗 Connection: ${maskedHost}`);
    console.log('🤖 Gemini AI: Configured with gemini-2.5-flash model');
  })
  .catch(err => {
    console.error('❌ MongoDB connection error:', err.message);
    console.error('💡 Make sure MongoDB is running or check your connection string');
    process.exit(1);
  });

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n🛑 Shutting down gracefully...');
  await mongoose.connection.close();
  console.log('✅ MongoDB connection closed');
  process.exit(0);
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/resume', resumeRoutes);
app.use('/api/jd', jdRoutes);
app.use('/api/resource', resourceRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/scraper', scraperRoutes);
app.use('/api/tracker', trackerRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/questions', questionsRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'PrepMate server is running' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  // Handle Gemini API errors gracefully
  if (err.message && err.message.includes('Gemini')) {
    console.error('🤖 Gemini API Error:', err.message);
    return res.status(503).json({ 
      success: false, 
      message: 'AI service temporarily unavailable',
      error: process.env.NODE_ENV === 'development' ? err.message : 'AI service error'
    });
  }
  
  // Handle MongoDB CastError
  if (err.name === 'CastError') {
    console.error('🔍 Invalid ID format:', err.message);
    return res.status(400).json({ 
      success: false, 
      message: 'Invalid ID format',
      error: process.env.NODE_ENV === 'development' ? err.message : 'Invalid request'
    });
  }
  
  // Generic error handler
  console.error('❌ Server Error:', err.stack);
  res.status(500).json({ 
    success: false, 
    message: 'Something went wrong!',
    error: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

const PORT = process.env.PORT || 6000; // changed to 6000 to avoid EADDRINUSE

app.listen(PORT, () => {
  console.log(`🚀 PrepMate server running on port ${PORT}`);
});

module.exports = app;

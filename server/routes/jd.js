const express = require('express');
const multer = require('multer');
const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');
const User = require('../models/User');
const auth = require('../middleware/auth');
const geminiService = require('../utils/gemini');
const router = express.Router();

// Configure multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf' || 
        file.mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
        file.mimetype === 'application/msword' ||
        file.mimetype === 'text/plain') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF, DOC/DOCX, and TXT files are allowed'));
    }
  }
});

// Upload and analyze job description
router.post('/upload', auth, upload.single('jobDescription'), async (req, res) => {
  try {
    let jdText = '';

    if (req.file) {
      // Parse file based on type
      if (req.file.mimetype === 'application/pdf') {
        const pdfData = await pdfParse(req.file.buffer);
        jdText = pdfData.text;
      } else if (req.file.mimetype.includes('word')) {
        const docData = await mammoth.extractRawText({ buffer: req.file.buffer });
        jdText = docData.value;
      } else if (req.file.mimetype === 'text/plain') {
        jdText = req.file.buffer.toString('utf-8');
      }
    } else if (req.body.jobDescription) {
      // Handle text input
      jdText = req.body.jobDescription;
    }

    if (!jdText.trim()) {
      return res.status(400).json({
        success: false,
        message: 'No job description content found'
      });
    }

    // Get user's current skills
    const user = await User.findById(req.user._id);
    const userSkills = user.profile.skills || [];

    // Analyze job description with Gemini AI
    const analysis = await geminiService.analyzeJobDescription(jdText, userSkills);

    res.json({
      success: true,
      message: 'Job description analyzed successfully',
      data: {
        analysis,
        userSkills,
        jdPreview: jdText.substring(0, 300) + '...'
      }
    });
  } catch (error) {
    console.error('JD analysis error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to analyze job description',
      error: error.message
    });
  }
});

// Analyze text job description
router.post('/analyze-text', auth, async (req, res) => {
  try {
    const { jobDescription, targetRole } = req.body;

    if (!jobDescription) {
      return res.status(400).json({
        success: false,
        message: 'Job description text is required'
      });
    }

    // Get user's current skills
    const user = await User.findById(req.user._id);
    const userSkills = user.profile.skills || [];

    // Update target role if provided
    if (targetRole) {
      user.profile.targetRole = targetRole;
      await user.save();
    }

    // Analyze job description with Gemini AI
    const analysis = await geminiService.analyzeJobDescription(jobDescription, userSkills);

    res.json({
      success: true,
      message: 'Job description analyzed successfully',
      data: {
        analysis,
        userSkills,
        targetRole: targetRole || user.profile.targetRole
      }
    });
  } catch (error) {
    console.error('JD text analysis error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to analyze job description',
      error: error.message
    });
  }
});

// Get skill gap analysis
router.get('/skill-gap/:userId?', auth, async (req, res) => {
  try {
    const userId = req.params.userId || req.user._id;
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // This would typically store the last JD analysis
    // For now, we'll return a sample analysis based on user's current skills
    const userSkills = user.profile.skills || [];
    const targetRole = user.profile.targetRole || 'Software Developer';

    // Generate a sample JD for analysis
    const sampleJD = `
      We are looking for a ${targetRole} with experience in:
      - JavaScript, React, Node.js
      - Database management (MongoDB, MySQL)
      - Cloud platforms (AWS, Azure)
      - DevOps tools (Docker, Kubernetes)
      - Testing frameworks (Jest, Cypress)
      - Version control (Git)
    `;

    const analysis = await geminiService.analyzeJobDescription(sampleJD, userSkills);

    res.json({
      success: true,
      data: {
        analysis,
        userSkills,
        targetRole,
        lastUpdated: new Date()
      }
    });
  } catch (error) {
    console.error('Skill gap analysis error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get skill gap analysis',
      error: error.message
    });
  }
});

// Update learning roadmap progress
router.post('/roadmap/progress', auth, async (req, res) => {
  try {
    const { skill, planType, completed } = req.body; // planType: '7day', '15day', '30day'

    if (!skill || !planType) {
      return res.status(400).json({
        success: false,
        message: 'Skill and plan type are required'
      });
    }

    const user = await User.findById(req.user._id);
    
    // Initialize progress tracking if not exists
    if (!user.progress.completedModules) {
      user.progress.completedModules = [];
    }

    const progressKey = `${skill}-${planType}`;
    
    if (completed) {
      // Add to completed modules if not already there
      if (!user.progress.completedModules.includes(progressKey)) {
        user.progress.completedModules.push(progressKey);
        user.progress.tasksCompleted = (user.progress.tasksCompleted || 0) + 1;
      }
    } else {
      // Remove from completed modules
      user.progress.completedModules = user.progress.completedModules.filter(
        module => module !== progressKey
      );
      user.progress.tasksCompleted = Math.max((user.progress.tasksCompleted || 0) - 1, 0);
    }

    user.progress.lastActivity = new Date();
    await user.save();

    res.json({
      success: true,
      message: 'Progress updated successfully',
      data: {
        completedModules: user.progress.completedModules,
        tasksCompleted: user.progress.tasksCompleted,
        totalTasks: user.progress.totalTasks
      }
    });
  } catch (error) {
    console.error('Roadmap progress error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update progress',
      error: error.message
    });
  }
});

module.exports = router;

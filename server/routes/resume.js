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
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf' || 
        file.mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
        file.mimetype === 'application/msword') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF and DOC/DOCX files are allowed'));
    }
  }
});

// Upload and analyze resume
router.post('/upload', auth, upload.single('resume'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    let resumeText = '';
    
    // Parse file based on type
    if (req.file.mimetype === 'application/pdf') {
      const pdfData = await pdfParse(req.file.buffer);
      resumeText = pdfData.text;
    } else if (req.file.mimetype.includes('word')) {
      const docData = await mammoth.extractRawText({ buffer: req.file.buffer });
      resumeText = docData.value;
    }

    if (!resumeText.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Could not extract text from the uploaded file'
      });
    }

    // Analyze resume with Gemini AI
    const analysis = await geminiService.analyzeResume(resumeText);

    // Update user's resume data
    const user = await User.findById(req.user._id);
    user.resume = {
      filename: req.file.originalname,
      uploadDate: new Date(),
      parsedContent: resumeText,
      analysis: {
        strengths: analysis.strengths || [],
        weaknesses: analysis.weaknesses || [],
        suggestions: analysis.suggestions || [],
        score: analysis.score || 75
      }
    };

    // Update user skills from analysis
    if (analysis.skills) {
      user.profile.skills = [...new Set([...(user.profile.skills || []), ...analysis.skills])];
    }

    await user.save();

    res.json({
      success: true,
      message: 'Resume uploaded and analyzed successfully',
      data: {
        filename: req.file.originalname,
        analysis: user.resume.analysis,
        extractedSkills: analysis.skills || [],
        resumeText: resumeText.substring(0, 500) + '...' // Preview
      }
    });
  } catch (error) {
    console.error('Resume upload error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to process resume',
      error: error.message
    });
  }
});

// Generate interview questions based on resume
router.post('/questions', auth, async (req, res) => {
  try {
    const { jobRole } = req.body;
    const user = await User.findById(req.user._id);

    if (!user.resume || !user.resume.parsedContent) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a resume first'
      });
    }

    const questions = await geminiService.generateInterviewQuestions(
      user.resume.parsedContent,
      jobRole || 'Software Developer'
    );

    res.json({
      success: true,
      message: 'Interview questions generated successfully',
      data: {
        questions,
        totalQuestions: questions.length,
        jobRole: jobRole || 'Software Developer'
      }
    });
  } catch (error) {
    console.error('Question generation error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate interview questions',
      error: error.message
    });
  }
});

// Get resume analysis
router.get('/analysis', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user.resume || !user.resume.analysis) {
      return res.status(404).json({
        success: false,
        message: 'No resume analysis found. Please upload a resume first.'
      });
    }

    res.json({
      success: true,
      data: {
        filename: user.resume.filename,
        uploadDate: user.resume.uploadDate,
        analysis: user.resume.analysis,
        skills: user.profile.skills || []
      }
    });
  } catch (error) {
    console.error('Get analysis error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get resume analysis',
      error: error.message
    });
  }
});

// Improve resume sentence
router.post('/improve', auth, async (req, res) => {
  try {
    const { sentence, context } = req.body;

    if (!sentence) {
      return res.status(400).json({
        success: false,
        message: 'Sentence is required'
      });
    }

    const improvement = await geminiService.improveSentence(sentence, context || 'resume');

    res.json({
      success: true,
      message: 'Sentence improved successfully',
      data: improvement
    });
  } catch (error) {
    console.error('Sentence improvement error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to improve sentence',
      error: error.message
    });
  }
});

// Delete resume
router.delete('/', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    user.resume = undefined;
    await user.save();

    res.json({
      success: true,
      message: 'Resume deleted successfully'
    });
  } catch (error) {
    console.error('Resume deletion error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete resume',
      error: error.message
    });
  }
});

module.exports = router;

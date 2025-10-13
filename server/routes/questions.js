const express = require('express');
const User = require('../models/User');
const auth = require('../middleware/auth');
const geminiService = require('../utils/gemini');
const router = express.Router();

// Generate previous year questions for a company
router.post('/generate', auth, async (req, res) => {
  try {
    const { companyName, jobRole, jobDescription } = req.body;

    if (!companyName) {
      return res.status(400).json({
        success: false,
        message: 'Company name is required'
      });
    }

    // Get user's current skills for better question generation
    const user = await User.findById(req.user._id);
    const userSkills = user.profile.skills || [];

    // Generate questions using Gemini AI
    const questions = await geminiService.generatePreviousYearQuestions(
      companyName,
      jobDescription,
      jobRole || 'Software Engineer'
    );

    // Update user's question history
    if (!user.questionsHistory) {
      user.questionsHistory = [];
    }

    user.questionsHistory.push({
      companyName,
      jobRole: jobRole || 'Software Engineer',
      jobDescription,
      questions,
      generatedAt: new Date(),
      totalQuestions: questions.length
    });

    await user.save();

    res.json({
      success: true,
      message: `Generated ${questions.length} interview questions for ${companyName}`,
      data: {
        questions,
        companyName,
        jobRole: jobRole || 'Software Engineer',
        totalQuestions: questions.length,
        generatedAt: new Date()
      }
    });
  } catch (error) {
    console.error('Question generation error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate previous year questions',
      error: error.message
    });
  }
});

// Get user's question history
router.get('/history/:userId?', auth, async (req, res) => {
  try {
    const userId = req.params.userId || req.user._id;
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      data: {
        questionsHistory: user.questionsHistory || [],
        totalGenerations: (user.questionsHistory || []).length
      }
    });
  } catch (error) {
    console.error('Get question history error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get question history',
      error: error.message
    });
  }
});

// Delete question history entry
router.delete('/history/:historyId', auth, async (req, res) => {
  try {
    const { historyId } = req.params;
    const user = await User.findById(req.user._id);

    user.questionsHistory = user.questionsHistory.filter(
      history => history._id.toString() !== historyId
    );

    await user.save();

    res.json({
      success: true,
      message: 'Question history entry deleted successfully'
    });
  } catch (error) {
    console.error('Delete question history error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete question history',
      error: error.message
    });
  }
});

module.exports = router;

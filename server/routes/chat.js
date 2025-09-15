const express = require('express');
const User = require('../models/User');
const auth = require('../middleware/auth');
const geminiService = require('../utils/gemini');
const router = express.Router();

// Chat with AI bot
router.post('/', auth, async (req, res) => {
  try {
    const { message, context } = req.body;

    if (!message) {
      return res.status(400).json({
        success: false,
        message: 'Message is required'
      });
    }

    // Get user context for personalized responses
    const user = await User.findById(req.user._id);
    const userContext = `
      User Profile:
      - Name: ${user.name}
      - Skills: ${user.profile.skills?.join(', ') || 'Not specified'}
      - Target Role: ${user.profile.targetRole || 'Not specified'}
      - Experience: ${user.profile.experience || 'Not specified'}
      - Resume Analysis: ${user.resume?.analysis ? 'Available' : 'Not uploaded'}
      
      Additional Context: ${context || ''}
    `;

    const response = await geminiService.chatResponse(message, userContext);

    res.json({
      success: true,
      data: {
        message: response,
        timestamp: new Date(),
        context: 'PrepMate AI Assistant'
      }
    });
  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get AI response',
      error: error.message
    });
  }
});

// Get chat suggestions based on user profile
router.get('/suggestions', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    
    const suggestions = [];

    // Resume-based suggestions
    if (user.resume?.analysis) {
      suggestions.push(
        "How can I improve my resume score?",
        "Generate interview questions for my profile",
        "What are my key strengths according to my resume?"
      );
    } else {
      suggestions.push("How do I write an effective resume?");
    }

    // Skill-based suggestions
    if (user.profile.skills?.length > 0) {
      suggestions.push(
        `How can I improve my ${user.profile.skills[0]} skills?`,
        "What projects should I build to showcase my skills?"
      );
    }

    // Role-based suggestions
    if (user.profile.targetRole) {
      suggestions.push(
        `What skills are most important for a ${user.profile.targetRole}?`,
        `Common interview questions for ${user.profile.targetRole} role`
      );
    }

    // General suggestions
    suggestions.push(
      "How do I prepare for behavioral interviews?",
      "Tips for coding interviews",
      "How to negotiate salary?",
      "Best practices for LinkedIn profile"
    );

    res.json({
      success: true,
      data: {
        suggestions: suggestions.slice(0, 8), // Limit to 8 suggestions
        categories: {
          resume: user.resume?.analysis ? true : false,
          skills: user.profile.skills?.length > 0,
          targetRole: !!user.profile.targetRole
        }
      }
    });
  } catch (error) {
    console.error('Chat suggestions error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get chat suggestions',
      error: error.message
    });
  }
});

// Get interview questions for specific topic
router.post('/interview-questions', auth, async (req, res) => {
  try {
    const { topic, difficulty, count } = req.body;

    if (!topic) {
      return res.status(400).json({
        success: false,
        message: 'Topic is required'
      });
    }

    const user = await User.findById(req.user._id);
    const resumeContext = user.resume?.parsedContent || '';

    const prompt = `
      Generate ${count || 5} ${difficulty || 'medium'} difficulty interview questions for ${topic}.
      
      ${resumeContext ? `Consider this resume context: ${resumeContext.substring(0, 500)}` : ''}
      
      Return as JSON array:
      [
        {
          "question": "question text",
          "type": "technical|behavioral|situational",
          "difficulty": "easy|medium|hard",
          "tips": ["tip1", "tip2"],
          "sampleAnswer": "brief sample answer outline"
        }
      ]
    `;

    const response = await geminiService.chatResponse(prompt);
    
    try {
      const questions = JSON.parse(response);
      res.json({
        success: true,
        data: {
          questions,
          topic,
          difficulty: difficulty || 'medium',
          count: questions.length
        }
      });
    } catch (parseError) {
      // Fallback if JSON parsing fails
      res.json({
        success: true,
        data: {
          questions: [{
            question: `Tell me about your experience with ${topic}`,
            type: "technical",
            difficulty: difficulty || 'medium',
            tips: ["Be specific with examples", "Mention challenges and solutions"],
            sampleAnswer: `Discuss your hands-on experience with ${topic}, including projects and challenges faced.`
          }],
          topic,
          difficulty: difficulty || 'medium',
          count: 1
        }
      });
    }
  } catch (error) {
    console.error('Interview questions error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate interview questions',
      error: error.message
    });
  }
});

// Explain technical concept
router.post('/explain', auth, async (req, res) => {
  try {
    const { concept, level } = req.body;

    if (!concept) {
      return res.status(400).json({
        success: false,
        message: 'Concept is required'
      });
    }

    const prompt = `
      Explain ${concept} in a ${level || 'beginner'} friendly way.
      Include:
      1. Simple definition
      2. Key points
      3. Real-world example
      4. Common use cases
      5. Related concepts to learn next
      
      Keep it concise but comprehensive.
    `;

    const explanation = await geminiService.chatResponse(prompt);

    res.json({
      success: true,
      data: {
        concept,
        level: level || 'beginner',
        explanation,
        timestamp: new Date()
      }
    });
  } catch (error) {
    console.error('Concept explanation error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to explain concept',
      error: error.message
    });
  }
});

// Get career advice
router.post('/career-advice', auth, async (req, res) => {
  try {
    const { question, careerStage } = req.body;

    const user = await User.findById(req.user._id);
    const userProfile = `
      Current Skills: ${user.profile.skills?.join(', ') || 'Not specified'}
      Target Role: ${user.profile.targetRole || 'Not specified'}
      Experience: ${user.profile.experience || 'Not specified'}
      Career Stage: ${careerStage || 'Not specified'}
    `;

    const prompt = `
      Provide career advice for this question: "${question}"
      
      User Profile: ${userProfile}
      
      Give practical, actionable advice including:
      1. Immediate steps to take
      2. Long-term strategy
      3. Resources to explore
      4. Common pitfalls to avoid
    `;

    const advice = await geminiService.chatResponse(prompt);

    res.json({
      success: true,
      data: {
        question,
        advice,
        careerStage: careerStage || 'Not specified',
        timestamp: new Date()
      }
    });
  } catch (error) {
    console.error('Career advice error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get career advice',
      error: error.message
    });
  }
});

module.exports = router;

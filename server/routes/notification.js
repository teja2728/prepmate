const express = require('express');
const cron = require('node-cron');
const User = require('../models/User');
const Challenge = require('../models/Challenge');
const auth = require('../middleware/auth');
const geminiService = require('../utils/gemini');
const router = express.Router();

// Get user notifications
router.get('/:userId?', auth, async (req, res) => {
  try {
    const userId = req.params.userId || req.user._id;
    const { unreadOnly, type, limit = 20 } = req.query;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    let notifications = user.notifications || [];

    // Apply filters
    if (unreadOnly === 'true') {
      notifications = notifications.filter(notification => !notification.read);
    }
    if (type) {
      notifications = notifications.filter(notification => notification.type === type);
    }

    // Sort by creation date (newest first) and limit
    notifications = notifications
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, parseInt(limit));

    res.json({
      success: true,
      data: {
        notifications,
        totalNotifications: notifications.length,
        unreadCount: user.notifications.filter(n => !n.read).length
      }
    });
  } catch (error) {
    console.error('Get notifications error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get notifications',
      error: error.message
    });
  }
});

// Mark notification as read
router.put('/:notificationId/read', auth, async (req, res) => {
  try {
    const { notificationId } = req.params;
    const user = await User.findById(req.user._id);

    const notification = user.notifications.id(notificationId);
    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found'
      });
    }

    notification.read = true;
    await user.save();

    res.json({
      success: true,
      message: 'Notification marked as read',
      data: {
        notificationId,
        unreadCount: user.notifications.filter(n => !n.read).length
      }
    });
  } catch (error) {
    console.error('Mark notification read error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to mark notification as read',
      error: error.message
    });
  }
});

// Mark all notifications as read
router.put('/mark-all-read', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    
    user.notifications.forEach(notification => {
      notification.read = true;
    });

    await user.save();

    res.json({
      success: true,
      message: 'All notifications marked as read',
      data: {
        totalMarked: user.notifications.length
      }
    });
  } catch (error) {
    console.error('Mark all read error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to mark all notifications as read',
      error: error.message
    });
  }
});

// Create a notification
router.post('/create', auth, async (req, res) => {
  try {
    const { title, message, type, userId } = req.body;

    if (!title || !message || !type) {
      return res.status(400).json({
        success: false,
        message: 'Title, message, and type are required'
      });
    }

    const targetUserId = userId || req.user._id;
    const user = await User.findById(targetUserId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const notification = {
      title,
      message,
      type,
      read: false,
      createdAt: new Date()
    };

    user.notifications.push(notification);
    await user.save();

    res.json({
      success: true,
      message: 'Notification created successfully',
      data: {
        notification: user.notifications[user.notifications.length - 1]
      }
    });
  } catch (error) {
    console.error('Create notification error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create notification',
      error: error.message
    });
  }
});

// Get daily challenge
router.get('/challenge/daily', auth, async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Check if challenge already exists for today
    let challenge = await Challenge.findOne({
      date: { $gte: today },
      isActive: true
    });

    if (!challenge) {
      // Generate new daily challenge
      const challengeTypes = ['technical', 'coding', 'aptitude', 'hr', 'behavioral'];
      const difficulties = ['easy', 'medium', 'hard'];
      
      const randomType = challengeTypes[Math.floor(Math.random() * challengeTypes.length)];
      const randomDifficulty = difficulties[Math.floor(Math.random() * difficulties.length)];

      const challengeData = await geminiService.generateDailyChallenge(randomType, randomDifficulty);

      challenge = new Challenge({
        ...challengeData,
        type: randomType, // Ensure type is set correctly
        date: today,
        isActive: true
      });

      await challenge.save();
    }

    // Check if user has already completed this challenge
    const user = await User.findById(req.user._id);
    const hasCompleted = challenge.completedBy.some(
      completion => completion.userId.toString() === req.user._id.toString()
    );

    res.json({
      success: true,
      data: {
        challenge: {
          ...challenge.toObject(),
          hasCompleted,
          completionCount: challenge.completedBy.length
        }
      }
    });
  } catch (error) {
    console.error('Get daily challenge error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get daily challenge',
      error: error.message
    });
  }
});

// Submit daily challenge answer
router.post('/challenge/:challengeId/submit', auth, async (req, res) => {
  try {
    const { challengeId } = req.params;
    const { answer, timeTaken } = req.body;

    const challenge = await Challenge.findById(challengeId);
    if (!challenge) {
      return res.status(404).json({
        success: false,
        message: 'Challenge not found'
      });
    }

    // Check if user already completed this challenge
    const existingCompletion = challenge.completedBy.find(
      completion => completion.userId.toString() === req.user._id.toString()
    );

    if (existingCompletion) {
      return res.status(400).json({
        success: false,
        message: 'Challenge already completed'
      });
    }

    // Calculate score
    const isCorrect = answer.toLowerCase().trim() === challenge.correctAnswer.toLowerCase().trim();
    const baseScore = challenge.points || 10;
    const timeBonus = Math.max(0, (challenge.timeLimit - (timeTaken || 0)) / challenge.timeLimit * 5);
    const finalScore = isCorrect ? Math.round(baseScore + timeBonus) : 0;

    // Add completion record
    challenge.completedBy.push({
      userId: req.user._id,
      completedAt: new Date(),
      score: finalScore,
      timeTaken: timeTaken || 0
    });

    await challenge.save();

    // Update user progress
    const user = await User.findById(req.user._id);
    if (isCorrect) {
      user.progress.tasksCompleted = (user.progress.tasksCompleted || 0) + 1;
      
      // Update streak
      const today = new Date();
      const lastActivity = user.progress.lastActivity ? new Date(user.progress.lastActivity) : null;
      
      if (!lastActivity || lastActivity.toDateString() !== today.toDateString()) {
        const daysSinceActivity = lastActivity 
          ? Math.floor((today - lastActivity) / (1000 * 60 * 60 * 24))
          : 0;

        if (daysSinceActivity <= 1) {
          user.progress.streak = (user.progress.streak || 0) + 1;
        } else {
          user.progress.streak = 1;
        }
      }

      user.progress.lastActivity = today;
    }

    // Add achievement notification if applicable
    if (isCorrect && finalScore >= baseScore) {
      user.notifications.push({
        title: 'Challenge Completed! 🎉',
        message: `Great job! You earned ${finalScore} points on today's ${challenge.type} challenge.`,
        type: 'achievement',
        read: false,
        createdAt: new Date()
      });
    }

    await user.save();

    res.json({
      success: true,
      message: isCorrect ? 'Correct answer! Well done!' : 'Incorrect answer. Better luck next time!',
      data: {
        isCorrect,
        score: finalScore,
        correctAnswer: challenge.correctAnswer,
        explanation: challenge.explanation,
        userAnswer: answer,
        timeTaken: timeTaken || 0,
        streak: user.progress.streak
      }
    });
  } catch (error) {
    console.error('Submit challenge error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to submit challenge answer',
      error: error.message
    });
  }
});

// Get challenge history
router.get('/challenge/history', auth, async (req, res) => {
  try {
    const { limit = 10, page = 1 } = req.query;
    
    const challenges = await Challenge.find({
      'completedBy.userId': req.user._id
    })
    .sort({ date: -1 })
    .limit(parseInt(limit))
    .skip((parseInt(page) - 1) * parseInt(limit));

    const challengeHistory = challenges.map(challenge => {
      const userCompletion = challenge.completedBy.find(
        completion => completion.userId.toString() === req.user._id.toString()
      );

      return {
        challengeId: challenge._id,
        title: challenge.title,
        type: challenge.type,
        difficulty: challenge.difficulty,
        date: challenge.date,
        score: userCompletion?.score || 0,
        timeTaken: userCompletion?.timeTaken || 0,
        completedAt: userCompletion?.completedAt
      };
    });

    res.json({
      success: true,
      data: {
        challenges: challengeHistory,
        totalChallenges: challengeHistory.length,
        currentPage: parseInt(page)
      }
    });
  } catch (error) {
    console.error('Get challenge history error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get challenge history',
      error: error.message
    });
  }
});

// Schedule daily challenge generation (runs at 6 AM every day)
cron.schedule('0 6 * * *', async () => {
  try {
    console.log('Generating daily challenge...');
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Check if challenge already exists for today
    const existingChallenge = await Challenge.findOne({
      date: { $gte: today },
      isActive: true
    });

    if (!existingChallenge) {
      const challengeTypes = ['technical', 'coding', 'aptitude', 'hr', 'behavioral'];
      const difficulties = ['easy', 'medium', 'hard'];
      
      const randomType = challengeTypes[Math.floor(Math.random() * challengeTypes.length)];
      const randomDifficulty = difficulties[Math.floor(Math.random() * difficulties.length)];

      const challengeData = await geminiService.generateDailyChallenge(randomType, randomDifficulty);

      const challenge = new Challenge({
        ...challengeData,
        date: today,
        isActive: true
      });

      await challenge.save();

      // Notify all users about new challenge
      const users = await User.find({});
      for (const user of users) {
        user.notifications.push({
          title: 'New Daily Challenge! 🎯',
          message: `Today's ${challengeData.type} challenge is ready. Test your skills and earn points!`,
          type: 'challenge',
          read: false,
          createdAt: new Date()
        });
        await user.save();
      }

      console.log('Daily challenge generated and users notified');
    }
  } catch (error) {
    console.error('Daily challenge generation error:', error);
  }
});

module.exports = router;

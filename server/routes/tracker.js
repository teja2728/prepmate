const express = require('express');
const mongoose = require('mongoose');
const User = require('../models/User');
const auth = require('../middleware/auth');
const router = express.Router();

// Get user progress
router.get('/:userId?', auth, async (req, res) => {
  try {
    const userId = req.params.userId || req.user._id;
    
    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid User ID format'
      });
    }
    
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const progress = user.progress || {};
    
    // Calculate progress percentage
    const progressPercentage = progress.totalTasks > 0 
      ? Math.round((progress.tasksCompleted / progress.totalTasks) * 100)
      : 0;

    // Calculate days since plan started
    const daysSinceStart = progress.planStartDate 
      ? Math.floor((new Date() - new Date(progress.planStartDate)) / (1000 * 60 * 60 * 24))
      : 0;

    // Calculate streak
    const lastActivity = progress.lastActivity ? new Date(progress.lastActivity) : null;
    const today = new Date();
    const daysSinceActivity = lastActivity 
      ? Math.floor((today - lastActivity) / (1000 * 60 * 60 * 24))
      : 0;

    // Update streak based on activity
    let currentStreak = progress.streak || 0;
    if (daysSinceActivity === 0) {
      // Activity today, streak continues
    } else if (daysSinceActivity === 1) {
      // No activity yesterday, but could still maintain streak if active today
    } else if (daysSinceActivity > 1) {
      // Streak broken
      currentStreak = 0;
    }

    res.json({
      success: true,
      data: {
        userId,
        progress: {
          ...progress,
          progressPercentage,
          daysSinceStart,
          currentStreak,
          daysSinceActivity
        },
        achievements: calculateAchievements(progress),
        recommendations: getProgressRecommendations(progress)
      }
    });
  } catch (error) {
    console.error('Get progress error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get progress',
      error: error.message
    });
  }
});

// Update progress
router.post('/update', auth, async (req, res) => {
  try {
    const { 
      completedModules, 
      currentPlan, 
      tasksCompleted, 
      totalTasks,
      planStartDate 
    } = req.body;

    const user = await User.findById(req.user._id);
    
    // Update progress fields
    if (completedModules !== undefined) {
      user.progress.completedModules = completedModules;
    }
    if (currentPlan) {
      user.progress.currentPlan = currentPlan;
    }
    if (tasksCompleted !== undefined) {
      user.progress.tasksCompleted = tasksCompleted;
    }
    if (totalTasks !== undefined) {
      user.progress.totalTasks = totalTasks;
    }
    if (planStartDate) {
      user.progress.planStartDate = new Date(planStartDate);
    }

    // Update streak and last activity
    const today = new Date();
    const lastActivity = user.progress.lastActivity ? new Date(user.progress.lastActivity) : null;
    
    if (!lastActivity || 
        lastActivity.toDateString() !== today.toDateString()) {
      // New day activity
      const daysSinceActivity = lastActivity 
        ? Math.floor((today - lastActivity) / (1000 * 60 * 60 * 24))
        : 0;

      if (daysSinceActivity <= 1) {
        user.progress.streak = (user.progress.streak || 0) + 1;
      } else {
        user.progress.streak = 1; // Reset streak
      }
    }

    user.progress.lastActivity = today;
    await user.save();

    res.json({
      success: true,
      message: 'Progress updated successfully',
      data: {
        progress: user.progress,
        achievements: calculateAchievements(user.progress)
      }
    });
  } catch (error) {
    console.error('Update progress error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update progress',
      error: error.message
    });
  }
});

// Start a new learning plan
router.post('/start-plan', auth, async (req, res) => {
  try {
    const { planType, skills, targetDate } = req.body;

    if (!planType || !['7-day', '15-day', '30-day'].includes(planType)) {
      return res.status(400).json({
        success: false,
        message: 'Valid plan type is required (7-day, 15-day, 30-day)'
      });
    }

    const user = await User.findById(req.user._id);
    
    // Calculate total tasks based on plan type and skills
    const tasksPerSkill = {
      '7-day': 3,
      '15-day': 5,
      '30-day': 8
    };

    const skillsArray = skills || user.profile.skills || ['JavaScript'];
    const totalTasks = skillsArray.length * tasksPerSkill[planType];

    // Reset progress for new plan
    user.progress = {
      completedModules: [],
      currentPlan: planType,
      planStartDate: new Date(),
      tasksCompleted: 0,
      totalTasks,
      streak: user.progress?.streak || 0,
      lastActivity: new Date()
    };

    await user.save();

    res.json({
      success: true,
      message: `${planType} plan started successfully`,
      data: {
        planType,
        skills: skillsArray,
        totalTasks,
        startDate: user.progress.planStartDate,
        targetDate: targetDate || calculateTargetDate(planType)
      }
    });
  } catch (error) {
    console.error('Start plan error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to start learning plan',
      error: error.message
    });
  }
});

// Mark task as completed
router.post('/complete-task', auth, async (req, res) => {
  try {
    const { taskId, taskType, skill } = req.body;

    if (!taskId) {
      return res.status(400).json({
        success: false,
        message: 'Task ID is required'
      });
    }

    const user = await User.findById(req.user._id);
    
    // Add to completed modules if not already there
    if (!user.progress.completedModules.includes(taskId)) {
      user.progress.completedModules.push(taskId);
      user.progress.tasksCompleted = (user.progress.tasksCompleted || 0) + 1;
      
      // Update streak and last activity
      const today = new Date();
      const lastActivity = user.progress.lastActivity ? new Date(user.progress.lastActivity) : null;
      
      if (!lastActivity || 
          lastActivity.toDateString() !== today.toDateString()) {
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
      await user.save();

      // Check for achievements
      const achievements = calculateAchievements(user.progress);
      const newAchievements = achievements.filter(achievement => 
        achievement.unlocked && !achievement.notified
      );

      res.json({
        success: true,
        message: 'Task completed successfully',
        data: {
          taskId,
          tasksCompleted: user.progress.tasksCompleted,
          totalTasks: user.progress.totalTasks,
          progressPercentage: Math.round((user.progress.tasksCompleted / user.progress.totalTasks) * 100),
          streak: user.progress.streak,
          newAchievements
        }
      });
    } else {
      res.json({
        success: true,
        message: 'Task already completed',
        data: {
          taskId,
          tasksCompleted: user.progress.tasksCompleted,
          totalTasks: user.progress.totalTasks
        }
      });
    }
  } catch (error) {
    console.error('Complete task error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to complete task',
      error: error.message
    });
  }
});

// Get learning analytics
router.get('/analytics/:userId?', auth, async (req, res) => {
  try {
    const userId = req.params.userId || req.user._id;
    
    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid User ID format'
      });
    }
    
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const progress = user.progress || {};
    const completedModules = progress.completedModules || [];
    
    // Analyze completion patterns
    const skillProgress = {};
    completedModules.forEach(module => {
      const skill = module.split('-')[0]; // Assuming format: skill-planType-taskNumber
      skillProgress[skill] = (skillProgress[skill] || 0) + 1;
    });

    // Calculate weekly progress
    const weeklyProgress = calculateWeeklyProgress(progress);
    
    // Get recommendations
    const recommendations = getProgressRecommendations(progress);

    res.json({
      success: true,
      data: {
        overview: {
          totalTasks: progress.totalTasks || 0,
          completedTasks: progress.tasksCompleted || 0,
          currentStreak: progress.streak || 0,
          planType: progress.currentPlan,
          planStartDate: progress.planStartDate
        },
        skillProgress,
        weeklyProgress,
        achievements: calculateAchievements(progress),
        recommendations,
        lastUpdated: new Date()
      }
    });
  } catch (error) {
    console.error('Get analytics error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get analytics',
      error: error.message
    });
  }
});

// Helper functions
function calculateAchievements(progress) {
  const achievements = [
    {
      id: 'first_task',
      title: 'Getting Started',
      description: 'Complete your first task',
      unlocked: (progress.tasksCompleted || 0) >= 1,
      icon: '🎯'
    },
    {
      id: 'streak_3',
      title: '3-Day Streak',
      description: 'Maintain a 3-day learning streak',
      unlocked: (progress.streak || 0) >= 3,
      icon: '🔥'
    },
    {
      id: 'streak_7',
      title: 'Week Warrior',
      description: 'Maintain a 7-day learning streak',
      unlocked: (progress.streak || 0) >= 7,
      icon: '⚡'
    },
    {
      id: 'half_complete',
      title: 'Halfway There',
      description: 'Complete 50% of your learning plan',
      unlocked: progress.totalTasks > 0 && (progress.tasksCompleted / progress.totalTasks) >= 0.5,
      icon: '🎖️'
    },
    {
      id: 'plan_complete',
      title: 'Plan Master',
      description: 'Complete your entire learning plan',
      unlocked: progress.totalTasks > 0 && progress.tasksCompleted >= progress.totalTasks,
      icon: '🏆'
    }
  ];

  return achievements;
}

function getProgressRecommendations(progress) {
  const recommendations = [];
  
  if (!progress.planStartDate) {
    recommendations.push({
      type: 'action',
      title: 'Start Your Learning Journey',
      message: 'Begin with a 7-day learning plan to build momentum',
      priority: 'high'
    });
  }

  if ((progress.streak || 0) === 0 && progress.tasksCompleted > 0) {
    recommendations.push({
      type: 'motivation',
      title: 'Get Back on Track',
      message: 'Start a new streak by completing a task today',
      priority: 'medium'
    });
  }

  if (progress.totalTasks > 0) {
    const progressPercentage = (progress.tasksCompleted / progress.totalTasks) * 100;
    if (progressPercentage < 25) {
      recommendations.push({
        type: 'encouragement',
        title: 'Keep Going!',
        message: 'You\'re just getting started. Every expert was once a beginner.',
        priority: 'low'
      });
    } else if (progressPercentage >= 75) {
      recommendations.push({
        type: 'celebration',
        title: 'Almost There!',
        message: 'You\'re doing great! Push through to complete your plan.',
        priority: 'medium'
      });
    }
  }

  return recommendations;
}

function calculateWeeklyProgress(progress) {
  // This would ideally track daily completions
  // For now, return a simple weekly breakdown
  const weeklyData = [];
  const today = new Date();
  
  for (let i = 6; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    
    weeklyData.push({
      date: date.toISOString().split('T')[0],
      tasksCompleted: i === 0 ? 1 : Math.floor(Math.random() * 3), // Mock data
      day: date.toLocaleDateString('en-US', { weekday: 'short' })
    });
  }
  
  return weeklyData;
}

function calculateTargetDate(planType) {
  const today = new Date();
  const days = {
    '7-day': 7,
    '15-day': 15,
    '30-day': 30
  };
  
  const targetDate = new Date(today);
  targetDate.setDate(targetDate.getDate() + days[planType]);
  return targetDate;
}

module.exports = router;

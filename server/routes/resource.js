const express = require('express');
const User = require('../models/User');
const Resource = require('../models/Resource');
const auth = require('../middleware/auth');
const scraperService = require('../utils/scraper');
const geminiService = require('../utils/gemini');
const router = express.Router();

// Get recommended resources based on missing skills
router.post('/recommend', auth, async (req, res) => {
  try {
    const { missingSkills, category, targetRole } = req.body;

    if (!missingSkills || !Array.isArray(missingSkills)) {
      return res.status(400).json({
        success: false,
        message: 'Missing skills array is required'
      });
    }

    // Use Gemini AI to generate resource recommendations
    const aiRecommendations = await geminiService.generateResourceRecommendations(
      missingSkills,
      targetRole || 'Software Developer'
    );

    // Save resources to database
    const savedResources = [];
    for (const skillName in aiRecommendations.resources) {
      const skillResources = aiRecommendations.resources[skillName];

      // Save courses
      if (skillResources.courses) {
        for (const course of skillResources.courses) {
          try {
            const resourceData = {
              title: course.name,
              url: course.url || '#',
              snippet: `Course on ${skillName} from ${course.platform}`,
              source: course.platform,
              tags: [skillName, 'course', 'tutorial'],
              recommendedFor: [req.user._id],
              estTimeMin: parseInt(course.duration) || 60,
              metadata: {
                level: course.level,
                platform: course.platform,
                type: 'course'
              }
            };

            const existingResource = await Resource.findOne({ url: resourceData.url });
            if (!existingResource) {
              const newResource = new Resource(resourceData);
              await newResource.save();
              savedResources.push(newResource);
            } else {
              savedResources.push(existingResource);
            }
          } catch (error) {
            console.error('Error saving course resource:', error);
          }
        }
      }

      // Save videos
      if (skillResources.videos) {
        for (const video of skillResources.videos) {
          try {
            const resourceData = {
              title: video.title,
              url: video.url || '#',
              snippet: `Video tutorial on ${skillName} by ${video.channel}`,
              source: 'YouTube',
              tags: [skillName, 'video', 'tutorial'],
              recommendedFor: [req.user._id],
              estTimeMin: 30,
              metadata: {
                channel: video.channel,
                type: 'video'
              }
            };

            const existingResource = await Resource.findOne({ url: resourceData.url });
            if (!existingResource) {
              const newResource = new Resource(resourceData);
              await newResource.save();
              savedResources.push(newResource);
            } else {
              savedResources.push(existingResource);
            }
          } catch (error) {
            console.error('Error saving video resource:', error);
          }
        }
      }
    }

    res.json({
      success: true,
      message: 'AI-powered resources recommended successfully',
      data: {
        resources: savedResources,
        totalResources: savedResources.length,
        skillsCovered: missingSkills,
        learningPath: aiRecommendations.learningPath,
        totalEstimatedTime: aiRecommendations.totalEstimatedTime,
        tips: aiRecommendations.tips
      }
    });
  } catch (error) {
    console.error('Resource recommendation error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to recommend resources',
      error: error.message
    });
  }
});

// Save/bookmark a resource
router.post('/save', auth, async (req, res) => {
  try {
    const { title, url, source, category, skills } = req.body;

    if (!title || !url) {
      return res.status(400).json({
        success: false,
        message: 'Title and URL are required'
      });
    }

    const user = await User.findById(req.user._id);
    
    // Check if resource is already saved
    const existingSaved = user.savedResources.find(resource => resource.url === url);
    if (existingSaved) {
      return res.status(400).json({
        success: false,
        message: 'Resource already saved'
      });
    }

    // Add to saved resources
    user.savedResources.push({
      title,
      url,
      source: source || 'other',
      category: category || 'tutorial',
      skills: skills || [],
      savedAt: new Date()
    });

    await user.save();

    res.json({
      success: true,
      message: 'Resource saved successfully',
      data: {
        savedResource: user.savedResources[user.savedResources.length - 1],
        totalSaved: user.savedResources.length
      }
    });
  } catch (error) {
    console.error('Save resource error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to save resource',
      error: error.message
    });
  }
});

// Get saved resources
router.get('/saved/:userId?', auth, async (req, res) => {
  try {
    const userId = req.params.userId || req.user._id;
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const { category, source, skill } = req.query;
    let savedResources = user.savedResources || [];

    // Apply filters
    if (category) {
      savedResources = savedResources.filter(resource => resource.category === category);
    }
    if (source) {
      savedResources = savedResources.filter(resource => resource.source === source);
    }
    if (skill) {
      savedResources = savedResources.filter(resource => 
        resource.skills && resource.skills.includes(skill)
      );
    }

    // Sort by saved date (newest first)
    savedResources.sort((a, b) => new Date(b.savedAt) - new Date(a.savedAt));

    res.json({
      success: true,
      data: {
        resources: savedResources,
        totalResources: savedResources.length,
        filters: { category, source, skill }
      }
    });
  } catch (error) {
    console.error('Get saved resources error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get saved resources',
      error: error.message
    });
  }
});

// Remove saved resource
router.delete('/saved/:resourceId', auth, async (req, res) => {
  try {
    const { resourceId } = req.params;
    const user = await User.findById(req.user._id);

    user.savedResources = user.savedResources.filter(
      resource => resource._id.toString() !== resourceId
    );

    await user.save();

    res.json({
      success: true,
      message: 'Resource removed from saved list',
      data: {
        totalSaved: user.savedResources.length
      }
    });
  } catch (error) {
    console.error('Remove saved resource error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to remove saved resource',
      error: error.message
    });
  }
});

// Search resources in database
router.get('/search', auth, async (req, res) => {
  try {
    const { query, category, source, skills, difficulty } = req.query;

    if (!query) {
      return res.status(400).json({
        success: false,
        message: 'Search query is required'
      });
    }

    const searchFilter = {
      $text: { $search: query },
      isActive: true
    };

    // Apply additional filters
    if (category) searchFilter.category = category;
    if (source) searchFilter.source = source;
    if (difficulty) searchFilter.difficulty = difficulty;
    if (skills) {
      const skillsArray = skills.split(',').map(skill => skill.trim());
      searchFilter.skills = { $in: skillsArray };
    }

    const resources = await Resource.find(searchFilter)
      .sort({ score: { $meta: 'textScore' }, createdAt: -1 })
      .limit(20);

    res.json({
      success: true,
      data: {
        resources,
        totalResults: resources.length,
        query,
        filters: { category, source, skills, difficulty }
      }
    });
  } catch (error) {
    console.error('Resource search error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to search resources',
      error: error.message
    });
  }
});

// Get resources by category
router.get('/category/:category', auth, async (req, res) => {
  try {
    const { category } = req.params;
    const { limit = 10, page = 1 } = req.query;

    const resources = await Resource.find({ 
      category, 
      isActive: true 
    })
    .sort({ createdAt: -1 })
    .limit(parseInt(limit))
    .skip((parseInt(page) - 1) * parseInt(limit));

    const totalResources = await Resource.countDocuments({ 
      category, 
      isActive: true 
    });

    res.json({
      success: true,
      data: {
        resources,
        totalResources,
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalResources / parseInt(limit)),
        category
      }
    });
  } catch (error) {
    console.error('Get resources by category error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get resources',
      error: error.message
    });
  }
});

// Rate a resource
router.post('/rate/:resourceId', auth, async (req, res) => {
  try {
    const { resourceId } = req.params;
    const { rating } = req.body;

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: 'Rating must be between 1 and 5'
      });
    }

    const resource = await Resource.findById(resourceId);
    if (!resource) {
      return res.status(404).json({
        success: false,
        message: 'Resource not found'
      });
    }

    // Simple rating update (in production, you'd want to track individual user ratings)
    resource.rating = rating;
    await resource.save();

    res.json({
      success: true,
      message: 'Resource rated successfully',
      data: {
        resourceId,
        newRating: resource.rating
      }
    });
  } catch (error) {
    console.error('Rate resource error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to rate resource',
      error: error.message
    });
  }
});

module.exports = router;

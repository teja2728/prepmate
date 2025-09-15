const express = require('express');
const Question = require('../models/Question');
const auth = require('../middleware/auth');
const scraperService = require('../utils/scraper');
const router = express.Router();

// Get previous year questions by company
router.get('/questions/:company', auth, async (req, res) => {
  try {
    const { company } = req.params;
    const { role, type, difficulty, limit = 20 } = req.query;

    // Build query filter
    const filter = { 
      company: new RegExp(company, 'i') // Case insensitive search
    };

    if (role) filter.role = new RegExp(role, 'i');
    if (type) filter.type = type;
    if (difficulty) filter.difficulty = difficulty;

    // First, try to get from database
    let questions = await Question.find(filter)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit));

    // If no questions found in DB, scrape new ones
    if (questions.length === 0) {
      try {
        const scrapedQuestions = await scraperService.scrapeGlassdoor(company);
        
        // Save scraped questions to database
        for (const questionData of scrapedQuestions) {
          const existingQuestion = await Question.findOne({
            question: questionData.question,
            company: questionData.company
          });

          if (!existingQuestion) {
            const newQuestion = new Question(questionData);
            await newQuestion.save();
            questions.push(newQuestion);
          }
        }
      } catch (scrapeError) {
        console.error('Scraping error:', scrapeError);
      }
    }

    res.json({
      success: true,
      data: {
        questions,
        totalQuestions: questions.length,
        company,
        filters: { role, type, difficulty }
      }
    });
  } catch (error) {
    console.error('Get questions error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get interview questions',
      error: error.message
    });
  }
});

// Scrape questions from multiple sources
router.post('/questions/scrape', auth, async (req, res) => {
  try {
    const { companies, sources, roles } = req.body;

    if (!companies || !Array.isArray(companies)) {
      return res.status(400).json({
        success: false,
        message: 'Companies array is required'
      });
    }

    const allQuestions = [];
    const sourcesToScrape = sources || ['glassdoor', 'medium', 'interviewbit'];

    for (const company of companies.slice(0, 3)) { // Limit to 3 companies
      for (const source of sourcesToScrape) {
        try {
          let questions = [];
          
          switch (source) {
            case 'glassdoor':
              questions = await scraperService.scrapeGlassdoor(company);
              break;
            case 'medium':
              questions = await scraperService.scrapeMedium(`${company} interview questions`);
              break;
            case 'interviewbit':
              questions = await scraperService.scrapeInterviewBit(company);
              break;
          }

          // Save to database
          for (const questionData of questions) {
            const existingQuestion = await Question.findOne({
              question: questionData.question,
              company: questionData.company || company
            });

            if (!existingQuestion) {
              const newQuestion = new Question({
                ...questionData,
                company: questionData.company || company
              });
              await newQuestion.save();
              allQuestions.push(newQuestion);
            }
          }
        } catch (error) {
          console.error(`Error scraping ${source} for ${company}:`, error);
        }
      }
    }

    res.json({
      success: true,
      message: 'Questions scraped successfully',
      data: {
        questions: allQuestions,
        totalScraped: allQuestions.length,
        companies,
        sources: sourcesToScrape
      }
    });
  } catch (error) {
    console.error('Scrape questions error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to scrape questions',
      error: error.message
    });
  }
});

// Search questions in database
router.get('/questions/search', auth, async (req, res) => {
  try {
    const { query, company, role, type, difficulty, limit = 20 } = req.query;

    if (!query) {
      return res.status(400).json({
        success: false,
        message: 'Search query is required'
      });
    }

    const searchFilter = {
      $text: { $search: query }
    };

    // Apply additional filters
    if (company) searchFilter.company = new RegExp(company, 'i');
    if (role) searchFilter.role = new RegExp(role, 'i');
    if (type) searchFilter.type = type;
    if (difficulty) searchFilter.difficulty = difficulty;

    const questions = await Question.find(searchFilter)
      .sort({ score: { $meta: 'textScore' }, createdAt: -1 })
      .limit(parseInt(limit));

    res.json({
      success: true,
      data: {
        questions,
        totalResults: questions.length,
        query,
        filters: { company, role, type, difficulty }
      }
    });
  } catch (error) {
    console.error('Search questions error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to search questions',
      error: error.message
    });
  }
});

// Get trending companies
router.get('/companies/trending', auth, async (req, res) => {
  try {
    const trendingCompanies = await Question.aggregate([
      {
        $group: {
          _id: '$company',
          questionCount: { $sum: 1 },
          latestQuestion: { $max: '$createdAt' }
        }
      },
      {
        $sort: { questionCount: -1, latestQuestion: -1 }
      },
      {
        $limit: 20
      }
    ]);

    res.json({
      success: true,
      data: {
        companies: trendingCompanies.map(company => ({
          name: company._id,
          questionCount: company.questionCount,
          latestUpdate: company.latestQuestion
        }))
      }
    });
  } catch (error) {
    console.error('Get trending companies error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get trending companies',
      error: error.message
    });
  }
});

// Get question statistics
router.get('/stats', auth, async (req, res) => {
  try {
    const stats = await Question.aggregate([
      {
        $group: {
          _id: null,
          totalQuestions: { $sum: 1 },
          byType: {
            $push: {
              type: '$type',
              difficulty: '$difficulty'
            }
          },
          companies: { $addToSet: '$company' },
          roles: { $addToSet: '$role' }
        }
      }
    ]);

    const typeStats = {};
    const difficultyStats = {};

    if (stats[0]) {
      stats[0].byType.forEach(item => {
        typeStats[item.type] = (typeStats[item.type] || 0) + 1;
        difficultyStats[item.difficulty] = (difficultyStats[item.difficulty] || 0) + 1;
      });
    }

    res.json({
      success: true,
      data: {
        totalQuestions: stats[0]?.totalQuestions || 0,
        totalCompanies: stats[0]?.companies?.length || 0,
        totalRoles: stats[0]?.roles?.length || 0,
        byType: typeStats,
        byDifficulty: difficultyStats,
        lastUpdated: new Date()
      }
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get statistics',
      error: error.message
    });
  }
});

// Upvote a question
router.post('/questions/:questionId/upvote', auth, async (req, res) => {
  try {
    const { questionId } = req.params;
    
    const question = await Question.findById(questionId);
    if (!question) {
      return res.status(404).json({
        success: false,
        message: 'Question not found'
      });
    }

    question.upvotes = (question.upvotes || 0) + 1;
    await question.save();

    res.json({
      success: true,
      message: 'Question upvoted successfully',
      data: {
        questionId,
        upvotes: question.upvotes
      }
    });
  } catch (error) {
    console.error('Upvote question error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to upvote question',
      error: error.message
    });
  }
});

module.exports = router;

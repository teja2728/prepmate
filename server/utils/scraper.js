const cheerio = require('cheerio');
const puppeteer = require('puppeteer');
const axios = require('axios');

class ScraperService {
  constructor() {
    this.browser = null;
  }

  async initBrowser() {
    if (!this.browser) {
      this.browser = await puppeteer.launch({
        headless: 'new',
        args: ['--no-sandbox', '--disable-setuid-sandbox']
      });
    }
    return this.browser;
  }

  async closeBrowser() {
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
    }
  }

  // Scrape W3Schools tutorials
  async scrapeW3Schools(skill) {
    try {
      const searchUrl = `https://www.w3schools.com/tags/tag_${skill.toLowerCase()}.asp`;
      const fallbackUrl = `https://www.w3schools.com/${skill.toLowerCase()}/`;
      
      let response;
      try {
        response = await axios.get(fallbackUrl, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
          },
          timeout: 10000
        });
      } catch (error) {
        // Fallback to main tutorials page
        response = await axios.get('https://www.w3schools.com/whatis/', {
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
          },
          timeout: 10000
        });
      }

      const $ = cheerio.load(response.data);
      const resources = [];

      // Extract tutorial links
      $('a[href*="tutorial"], a[href*="howto"], .w3-bar-item').each((i, element) => {
        const title = $(element).text().trim();
        const url = $(element).attr('href');
        
        if (title && url && title.toLowerCase().includes(skill.toLowerCase())) {
          resources.push({
            title: `W3Schools: ${title}`,
            url: url.startsWith('http') ? url : `https://www.w3schools.com${url}`,
            source: 'w3schools',
            category: 'tutorial',
            skills: [skill],
            description: `Learn ${skill} with W3Schools interactive tutorials`
          });
        }
      });

      // Add some default W3Schools resources if none found
      if (resources.length === 0) {
        const defaultResources = this.getDefaultW3SchoolsResources(skill);
        resources.push(...defaultResources);
      }

      return resources.slice(0, 5); // Limit to 5 resources
    } catch (error) {
      console.error('W3Schools scraping error:', error);
      return this.getDefaultW3SchoolsResources(skill);
    }
  }

  // Scrape GeeksforGeeks articles
  async scrapeGeeksforGeeks(skill) {
    try {
      const searchUrl = `https://www.geeksforgeeks.org/${skill.toLowerCase()}/`;
      
      let response;
      try {
        response = await axios.get(searchUrl, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
          },
          timeout: 10000
        });
      } catch (error) {
        // Fallback to search
        response = await axios.get(`https://www.geeksforgeeks.org/search/${skill}/`, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
          },
          timeout: 10000
        });
      }

      const $ = cheerio.load(response.data);
      const resources = [];

      // Extract article links
      $('a[href*="geeksforgeeks.org"]').each((i, element) => {
        const title = $(element).text().trim();
        const url = $(element).attr('href');
        
        if (title && url && title.length > 10 && !url.includes('media') && !url.includes('image')) {
          resources.push({
            title: `GFG: ${title}`,
            url: url.startsWith('http') ? url : `https://www.geeksforgeeks.org${url}`,
            source: 'geeksforgeeks',
            category: 'article',
            skills: [skill],
            description: `GeeksforGeeks article on ${skill}`
          });
        }
      });

      // Add default GFG resources if none found
      if (resources.length === 0) {
        const defaultResources = this.getDefaultGFGResources(skill);
        resources.push(...defaultResources);
      }

      return resources.slice(0, 5);
    } catch (error) {
      console.error('GeeksforGeeks scraping error:', error);
      return this.getDefaultGFGResources(skill);
    }
  }

  // Scrape YouTube tutorials
  async scrapeYouTube(skill) {
    try {
      // Note: YouTube API would be better, but for demo purposes, we'll return curated links
      const resources = [
        {
          title: `${skill} Tutorial - Complete Course`,
          url: `https://www.youtube.com/results?search_query=${encodeURIComponent(skill + ' tutorial complete course')}`,
          source: 'youtube',
          category: 'video',
          skills: [skill],
          description: `Comprehensive ${skill} video tutorials on YouTube`
        },
        {
          title: `${skill} for Beginners`,
          url: `https://www.youtube.com/results?search_query=${encodeURIComponent(skill + ' for beginners')}`,
          source: 'youtube',
          category: 'video',
          skills: [skill],
          description: `Beginner-friendly ${skill} tutorials`
        },
        {
          title: `${skill} Interview Questions`,
          url: `https://www.youtube.com/results?search_query=${encodeURIComponent(skill + ' interview questions')}`,
          source: 'youtube',
          category: 'interview',
          skills: [skill],
          description: `${skill} interview preparation videos`
        }
      ];

      return resources;
    } catch (error) {
      console.error('YouTube scraping error:', error);
      return [];
    }
  }

  // Scrape Glassdoor interview questions
  async scrapeGlassdoor(company) {
    try {
      // Note: Glassdoor has anti-scraping measures, so we'll return sample data
      // In production, you'd need proper API access or more sophisticated scraping
      
      const sampleQuestions = [
        {
          question: "Tell me about yourself and your experience with our tech stack.",
          company: company,
          role: "Software Developer",
          type: "behavioral",
          difficulty: "easy",
          category: "general",
          source: "glassdoor",
          experienceLevel: "fresher"
        },
        {
          question: "How would you optimize a slow database query?",
          company: company,
          role: "Software Developer",
          type: "technical",
          difficulty: "medium",
          category: "backend",
          source: "glassdoor",
          experienceLevel: "1-3years"
        },
        {
          question: "Describe a challenging project you worked on.",
          company: company,
          role: "Software Developer",
          type: "behavioral",
          difficulty: "medium",
          category: "general",
          source: "glassdoor",
          experienceLevel: "fresher"
        }
      ];

      return sampleQuestions;
    } catch (error) {
      console.error('Glassdoor scraping error:', error);
      return [];
    }
  }

  // Scrape Medium articles
  async scrapeMedium(topic) {
    try {
      const searchUrl = `https://medium.com/search?q=${encodeURIComponent(topic)}`;
      
      const browser = await this.initBrowser();
      const page = await browser.newPage();
      
      await page.goto(searchUrl, { waitUntil: 'networkidle2', timeout: 30000 });
      
      const articles = await page.evaluate(() => {
        const articleElements = document.querySelectorAll('article, .postArticle, [data-testid="post-preview"]');
        const results = [];
        
        articleElements.forEach((article, index) => {
          if (index >= 5) return; // Limit to 5 articles
          
          const titleElement = article.querySelector('h2, h3, .graf--title');
          const linkElement = article.querySelector('a[href*="/"]');
          
          if (titleElement && linkElement) {
            results.push({
              title: titleElement.textContent.trim(),
              url: linkElement.href,
              source: 'medium',
              category: 'article'
            });
          }
        });
        
        return results;
      });

      return articles.length > 0 ? articles : this.getDefaultMediumResources(topic);
    } catch (error) {
      console.error('Medium scraping error:', error);
      return this.getDefaultMediumResources(topic);
    }
  }

  // Scrape InterviewBit questions
  async scrapeInterviewBit(topic) {
    try {
      // InterviewBit has anti-scraping measures, returning sample data
      const sampleQuestions = [
        {
          question: "What is the difference between == and === in JavaScript?",
          type: "technical",
          difficulty: "easy",
          category: "frontend",
          source: "interviewbit",
          skills: ["JavaScript"],
          answer: "== performs type coercion while === checks for strict equality"
        },
        {
          question: "Explain the concept of closures in JavaScript.",
          type: "technical",
          difficulty: "medium",
          category: "frontend",
          source: "interviewbit",
          skills: ["JavaScript"],
          answer: "Closures allow inner functions to access outer function variables"
        },
        {
          question: "How do you handle asynchronous operations in JavaScript?",
          type: "technical",
          difficulty: "medium",
          category: "frontend",
          source: "interviewbit",
          skills: ["JavaScript", "Async Programming"],
          answer: "Using callbacks, promises, and async/await"
        }
      ];

      return sampleQuestions.filter(q => 
        q.skills.some(skill => skill.toLowerCase().includes(topic.toLowerCase()))
      );
    } catch (error) {
      console.error('InterviewBit scraping error:', error);
      return [];
    }
  }

  // Default resource generators
  getDefaultW3SchoolsResources(skill) {
    const skillMap = {
      'javascript': 'js',
      'html': 'html',
      'css': 'css',
      'python': 'python',
      'java': 'java',
      'react': 'react',
      'nodejs': 'nodejs'
    };

    const skillPath = skillMap[skill.toLowerCase()] || skill.toLowerCase();
    
    return [
      {
        title: `W3Schools ${skill} Tutorial`,
        url: `https://www.w3schools.com/${skillPath}/`,
        source: 'w3schools',
        category: 'tutorial',
        skills: [skill],
        description: `Complete ${skill} tutorial with examples`
      },
      {
        title: `W3Schools ${skill} Reference`,
        url: `https://www.w3schools.com/${skillPath}/ref_overview.asp`,
        source: 'w3schools',
        category: 'documentation',
        skills: [skill],
        description: `${skill} reference guide and documentation`
      }
    ];
  }

  getDefaultGFGResources(skill) {
    return [
      {
        title: `GeeksforGeeks ${skill} Articles`,
        url: `https://www.geeksforgeeks.org/${skill.toLowerCase()}/`,
        source: 'geeksforgeeks',
        category: 'article',
        skills: [skill],
        description: `Comprehensive ${skill} articles and tutorials`
      },
      {
        title: `${skill} Interview Questions - GFG`,
        url: `https://www.geeksforgeeks.org/${skill.toLowerCase()}-interview-questions/`,
        source: 'geeksforgeeks',
        category: 'interview',
        skills: [skill],
        description: `${skill} interview questions and answers`
      }
    ];
  }

  getDefaultMediumResources(topic) {
    return [
      {
        title: `Understanding ${topic} - Medium Article`,
        url: `https://medium.com/search?q=${encodeURIComponent(topic)}`,
        source: 'medium',
        category: 'article',
        skills: [topic],
        description: `In-depth ${topic} articles on Medium`
      }
    ];
  }
}

module.exports = new ScraperService();

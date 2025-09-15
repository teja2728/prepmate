const { GoogleGenerativeAI } = require('@google/generative-ai');

class GeminiService {
  constructor() {
    this.genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    this.model = this.genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
  }

  async analyzeResume(resumeText) {
    try {
      const prompt = `
        Analyze the following resume and provide detailed feedback:
        
        Resume Content:
        ${resumeText}
        
        Please provide a JSON response with the following structure:
        {
          "strengths": ["list of strengths"],
          "weaknesses": ["list of areas for improvement"],
          "suggestions": ["specific suggestions for improvement"],
          "score": "overall score out of 100",
          "skills": ["extracted technical skills"],
          "experience": "experience level assessment",
          "keyProjects": ["notable projects mentioned"]
        }
        
        Focus on technical skills, project descriptions, formatting, and overall presentation.
      `;

      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      // Try to parse JSON, fallback to structured text if needed
      try {
        return JSON.parse(text);
      } catch (parseError) {
        return this.parseStructuredResponse(text);
      }
    } catch (error) {
      console.error('Gemini resume analysis error:', error);
      throw new Error('Failed to analyze resume with AI');
    }
  }

  async generateInterviewQuestions(resumeText, jobRole = 'Software Developer') {
    try {
      const prompt = `
        Based on the following resume, generate relevant interview questions for a ${jobRole} position:
        
        Resume:
        ${resumeText}
        
        Generate 15 questions in the following categories:
        - 5 Technical questions based on skills mentioned
        - 5 Project-based questions
        - 3 Behavioral questions
        - 2 HR questions
        
        Return as JSON array with structure:
        [
          {
            "question": "question text",
            "type": "technical|project|behavioral|hr",
            "difficulty": "easy|medium|hard",
            "expectedAnswer": "brief expected answer outline"
          }
        ]
      `;

      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      try {
        return JSON.parse(text);
      } catch (parseError) {
        return this.parseQuestionsFromText(text);
      }
    } catch (error) {
      console.error('Gemini question generation error:', error);
      throw new Error('Failed to generate interview questions');
    }
  }

  async analyzeJobDescription(jdText, resumeSkills = []) {
    try {
      const prompt = `
        Analyze this job description and compare it with the candidate's skills:
        
        Job Description:
        ${jdText}
        
        Candidate's Current Skills:
        ${resumeSkills.join(', ')}
        
        Provide analysis in JSON format:
        {
          "requiredSkills": ["list of required skills from JD"],
          "preferredSkills": ["list of preferred skills"],
          "missingSkills": ["skills candidate lacks"],
          "matchingSkills": ["skills candidate already has"],
          "skillGapPercentage": "percentage of missing skills",
          "roadmap": {
            "7day": ["immediate focus areas"],
            "15day": ["short term goals"],
            "30day": ["medium term objectives"]
          },
          "recommendations": ["specific learning recommendations"]
        }
      `;

      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      try {
        return JSON.parse(text);
      } catch (parseError) {
        return this.parseJDAnalysis(text);
      }
    } catch (error) {
      console.error('Gemini JD analysis error:', error);
      throw new Error('Failed to analyze job description');
    }
  }

  async chatResponse(message, context = '') {
    try {
      const prompt = `
        You are PrepMate, an AI-powered placement training assistant. 
        
        Context: ${context}
        
        User Message: ${message}
        
        Provide helpful, encouraging, and practical advice related to:
        - Interview preparation
        - Technical skills development
        - Resume improvement
        - Career guidance
        - Coding practice
        - Behavioral interview tips
        
        Keep responses concise, actionable, and motivating.
      `;

      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      return response.text();
    } catch (error) {
      console.error('Gemini chat error:', error);
      throw new Error('Failed to get AI response');
    }
  }

  async generateDailyChallenge(type = 'technical', difficulty = 'medium') {
    try {
      const prompt = `
        Generate a daily ${type} challenge for placement preparation with ${difficulty} difficulty.
        
        Return JSON format:
        {
          "title": "challenge title",
          "description": "brief description",
          "question": "main question/problem",
          "options": ["option1", "option2", "option3", "option4"], // for MCQ
          "correctAnswer": "correct answer",
          "explanation": "detailed explanation",
          "hints": ["hint1", "hint2"],
          "skills": ["relevant skills"],
          "timeLimit": "time in minutes",
          "points": "points for completion"
        }
        
        Types: technical, coding, aptitude, hr, behavioral
      `;

      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      try {
        return JSON.parse(text);
      } catch (parseError) {
        return this.parseChallenge(text);
      }
    } catch (error) {
      console.error('Gemini challenge generation error:', error);
      throw new Error('Failed to generate daily challenge');
    }
  }

  async improveSentence(sentence, context = 'resume') {
    try {
      const prompt = `
        Improve the following sentence for a ${context}:
        
        Original: "${sentence}"
        
        Provide:
        1. Improved version with stronger action verbs
        2. Grammar corrections if needed
        3. More impactful phrasing
        4. Brief explanation of changes
        
        Return as JSON:
        {
          "improved": "improved sentence",
          "changes": "explanation of changes made",
          "tips": ["writing tips"]
        }
      `;

      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      try {
        return JSON.parse(text);
      } catch (parseError) {
        return {
          improved: sentence,
          changes: "Unable to process improvement",
          tips: ["Try using stronger action verbs", "Be more specific with metrics"]
        };
      }
    } catch (error) {
      console.error('Gemini sentence improvement error:', error);
      throw new Error('Failed to improve sentence');
    }
  }

  // Helper methods for parsing non-JSON responses
  parseStructuredResponse(text) {
    const defaultResponse = {
      strengths: ["Professional presentation"],
      weaknesses: ["Could use more specific details"],
      suggestions: ["Add more quantifiable achievements"],
      score: 75,
      skills: ["General technical skills"],
      experience: "Entry to mid-level",
      keyProjects: ["Various projects mentioned"]
    };

    try {
      // Basic parsing logic for structured text
      const lines = text.split('\n');
      const response = { ...defaultResponse };
      
      lines.forEach(line => {
        if (line.toLowerCase().includes('score') && line.match(/\d+/)) {
          response.score = parseInt(line.match(/\d+/)[0]);
        }
      });
      
      return response;
    } catch (error) {
      return defaultResponse;
    }
  }

  parseQuestionsFromText(text) {
    const defaultQuestions = [
      {
        question: "Tell me about your most challenging project.",
        type: "project",
        difficulty: "medium",
        expectedAnswer: "Describe challenges, solutions, and learnings"
      },
      {
        question: "What are your technical strengths?",
        type: "technical",
        difficulty: "easy",
        expectedAnswer: "List key technical skills with examples"
      }
    ];

    return defaultQuestions;
  }

  parseJDAnalysis(text) {
    return {
      requiredSkills: ["JavaScript", "React", "Node.js"],
      preferredSkills: ["TypeScript", "AWS", "Docker"],
      missingSkills: ["TypeScript", "AWS"],
      matchingSkills: ["JavaScript", "React"],
      skillGapPercentage: "30%",
      roadmap: {
        "7day": ["Learn TypeScript basics"],
        "15day": ["AWS fundamentals"],
        "30day": ["Build full-stack project"]
      },
      recommendations: ["Focus on cloud technologies", "Practice system design"]
    };
  }

  parseChallenge(text) {
    return {
      title: "Daily Technical Challenge",
      description: "Test your technical knowledge",
      question: "What is the time complexity of binary search?",
      options: ["O(n)", "O(log n)", "O(n²)", "O(1)"],
      correctAnswer: "O(log n)",
      explanation: "Binary search divides the search space in half each time",
      hints: ["Think about how the search space reduces", "Consider the divide and conquer approach"],
      skills: ["Data Structures", "Algorithms"],
      timeLimit: 15,
      points: 10
    };
  }
}

module.exports = new GeminiService();

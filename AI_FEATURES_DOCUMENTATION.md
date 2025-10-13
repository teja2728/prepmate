# PrepMate - AI Features Documentation

## 🤖 Gemini AI Integration

All AI features in PrepMate use the **Google Gemini API** with the `gemini-2.5-flash` model.

**Configuration:** `server/utils/gemini.js`
**API Key:** `process.env.GEMINI_API_KEY` (from `.env` file)

---

## ✅ Complete List of AI-Powered Features

### 1. 📄 Resume Analysis
**Method:** `analyzeResume(resumeText)`

**Purpose:** Analyzes uploaded resumes and provides detailed feedback

**Input:**
- Resume text (extracted from PDF/DOC/DOCX)

**Output:**
```json
{
  "strengths": ["list of strengths"],
  "weaknesses": ["areas for improvement"],
  "suggestions": ["specific improvement suggestions"],
  "score": 85,
  "skills": ["extracted technical skills"],
  "experience": "experience level assessment",
  "keyProjects": ["notable projects mentioned"]
}
```

**Used In:**
- Resume upload and analysis page
- Resume scoring system
- Skill extraction

---

### 2. 💼 Job Description Analysis
**Method:** `analyzeJobDescription(jdText, resumeSkills)`

**Purpose:** Analyzes job descriptions and compares with candidate skills

**Input:**
- Job description text
- Candidate's current skills array

**Output:**
```json
{
  "requiredSkills": ["skills from JD"],
  "preferredSkills": ["nice-to-have skills"],
  "missingSkills": ["skills candidate lacks"],
  "matchingSkills": ["skills candidate has"],
  "skillGapPercentage": "30%",
  "roadmap": {
    "7day": ["immediate focus areas"],
    "15day": ["short term goals"],
    "30day": ["medium term objectives"]
  },
  "recommendations": ["learning recommendations"]
}
```

**Used In:**
- Job description analyzer
- Skill gap analysis
- Learning roadmap generation
- Resource recommendations

---

### 3. ❓ Interview Questions Generation
**Method:** `generateInterviewQuestions(resumeText, jobRole)`

**Purpose:** Generates personalized interview questions based on resume

**Input:**
- Resume text
- Target job role (e.g., "Software Developer")

**Output:**
```json
[
  {
    "question": "question text",
    "type": "technical|project|behavioral|hr",
    "difficulty": "easy|medium|hard",
    "expectedAnswer": "brief expected answer outline"
  }
]
```

**Generates:**
- 5 Technical questions (based on skills)
- 5 Project-based questions
- 3 Behavioral questions
- 2 HR questions

**Used In:**
- Resume analyzer
- Interview preparation module

---

### 4. 🏢 Previous Year Questions (PYQ) Generator
**Method:** `generatePreviousYearQuestions(companyName, jobDescription, jobRole)`

**Purpose:** Generates company-specific interview questions

**Input:**
- Company name (e.g., "Google", "Amazon")
- Job description (optional)
- Job role (e.g., "Software Engineer")

**Output:**
```json
[
  {
    "question": "question text",
    "type": "technical|behavioral|hr|company",
    "category": "DSA|System Design|Culture Fit|etc.",
    "difficulty": "easy|medium|hard",
    "hints": ["hint1", "hint2"],
    "expectedApproach": "how to answer",
    "tags": ["relevant tags"]
  }
]
```

**Generates:**
- 8 Technical questions (DSA, System Design, Core CS)
- 5 Company-specific questions (culture, values, products)
- 4 Behavioral questions (STAR format)
- 3 HR questions (salary, notice period, relocation)

**Used In:**
- Previous Year Questions page
- Company-specific preparation

---

### 5. 📚 Resource Recommendations
**Method:** `generateResourceRecommendations(missingSkills, targetRole)`

**Purpose:** Recommends learning resources for missing skills

**Input:**
- Array of missing skills
- Target role (e.g., "Software Developer")

**Output:**
```json
{
  "learningPath": ["skill1", "skill2", "skill3"],
  "resources": {
    "skillName": {
      "courses": [
        {
          "name": "course name",
          "platform": "Udemy|Coursera|etc.",
          "url": "course url",
          "duration": "20 hours",
          "level": "beginner|intermediate|advanced"
        }
      ],
      "videos": [
        {
          "title": "video title",
          "channel": "YouTube channel",
          "url": "video url"
        }
      ],
      "documentation": [
        {
          "name": "doc name",
          "url": "doc url"
        }
      ],
      "practice": [
        {
          "name": "platform name",
          "url": "platform url",
          "description": "what to practice"
        }
      ],
      "estimatedTime": "2-3 weeks",
      "priority": "high|medium|low"
    }
  },
  "totalEstimatedTime": "6-9 weeks",
  "tips": ["learning tips"]
}
```

**Used In:**
- Resource recommendations page
- Skill gap analysis results
- Learning roadmap

---

### 6. 💬 AI Chatbot
**Method:** `chatResponse(message, context)`

**Purpose:** Interactive AI assistant for interview preparation

**Input:**
- User message
- Context (user profile, skills, etc.)

**Output:**
- Text response with advice and guidance

**Provides Help With:**
- Interview preparation tips
- Technical skills development
- Resume improvement
- Career guidance
- Coding practice advice
- Behavioral interview tips

**Used In:**
- Chat interface
- Real-time Q&A
- Personalized guidance

---

### 7. 🎯 Daily Challenges
**Method:** `generateDailyChallenge(type, difficulty)`

**Purpose:** Generates daily practice challenges

**Input:**
- Challenge type: `technical|coding|aptitude|hr|behavioral`
- Difficulty: `easy|medium|hard`

**Output:**
```json
{
  "title": "challenge title",
  "description": "brief description",
  "question": "main question/problem",
  "options": ["option1", "option2", "option3", "option4"],
  "correctAnswer": "correct answer",
  "explanation": "detailed explanation",
  "hints": ["hint1", "hint2"],
  "skills": ["relevant skills"],
  "timeLimit": 15,
  "points": 10
}
```

**Used In:**
- Daily challenges page
- Gamification system
- Progress tracking

---

### 8. ✍️ Sentence Improvement
**Method:** `improveSentence(sentence, context)`

**Purpose:** Improves resume/cover letter sentences

**Input:**
- Original sentence
- Context: `resume|cover-letter|email`

**Output:**
```json
{
  "improved": "improved sentence with better phrasing",
  "changes": "explanation of changes made",
  "tips": ["writing tips"]
}
```

**Improvements:**
- Stronger action verbs
- Grammar corrections
- More impactful phrasing
- Professional tone

**Used In:**
- Resume analyzer
- Writing assistant
- Content improvement tool

---

## 🔑 API Key Configuration

### Environment Variable
Add to `.env` file:
```env
GEMINI_API_KEY=your_actual_gemini_api_key_here
```

### Validation
The server validates the API key at startup:
```javascript
if (!process.env.GEMINI_API_KEY) {
  console.error('❌ GEMINI_API_KEY is not defined');
  process.exit(1);
}
```

### Model Configuration
```javascript
const model = genAI.getGenerativeModel({ 
  model: "gemini-2.5-flash",
  generationConfig: {
    temperature: 0.7,
    topK: 40,
    topP: 0.95,
    maxOutputTokens: 8192,
  }
});
```

---

## 📊 Feature Usage Summary

| Feature | Gemini Method | Used In Routes | Status |
|---------|---------------|----------------|--------|
| Resume Analysis | `analyzeResume()` | `/api/resume` | ✅ Active |
| JD Analysis | `analyzeJobDescription()` | `/api/jd` | ✅ Active |
| Interview Questions | `generateInterviewQuestions()` | `/api/resume` | ✅ Active |
| PYQ Generator | `generatePreviousYearQuestions()` | `/api/questions` | ✅ Active |
| Resource Recommendations | `generateResourceRecommendations()` | `/api/resource` | ✅ Active |
| Chatbot | `chatResponse()` | `/api/chat` | ✅ Active |
| Daily Challenges | `generateDailyChallenge()` | `/api/notifications` | ✅ Active |
| Sentence Improvement | `improveSentence()` | `/api/resume` | ✅ Active |

---

## 🛡️ Error Handling

All Gemini methods include:

1. **Try-Catch Blocks** - Catches API errors
2. **Fallback Parsers** - Provides default responses if JSON parsing fails
3. **Error Logging** - Logs errors with context
4. **User-Friendly Messages** - Returns helpful error messages

Example:
```javascript
try {
  const result = await this.model.generateContent(prompt);
  return JSON.parse(result.response.text());
} catch (error) {
  console.error('Gemini error:', error);
  throw new Error('Failed to generate response');
}
```

---

## 🚀 Testing AI Features

### 1. Test Resume Analysis
```bash
POST /api/resume/upload
Content-Type: multipart/form-data
Body: resume file (PDF/DOC/DOCX)
```

### 2. Test Chatbot
```bash
POST /api/chat
Body: {
  "message": "How do I prepare for technical interviews?",
  "context": "User profile context"
}
```

### 3. Test PYQ Generator
```bash
POST /api/questions/generate
Body: {
  "companyName": "Google",
  "jobRole": "Software Engineer",
  "jobDescription": "Full job description text"
}
```

### 4. Test Resource Recommendations
```bash
POST /api/resource/recommendations
Body: {
  "missingSkills": ["React", "TypeScript", "AWS"],
  "targetRole": "Full Stack Developer"
}
```

---

## 📝 Best Practices

### 1. Prompt Engineering
- Clear, specific prompts
- Structured output format (JSON)
- Include examples when needed
- Set appropriate context

### 2. Response Parsing
- Always try JSON parsing first
- Have fallback parsers ready
- Handle markdown code blocks
- Validate response structure

### 3. Error Handling
- Log all errors with context
- Provide user-friendly messages
- Have default responses ready
- Don't expose API errors to users

### 4. Performance
- Set appropriate token limits
- Use streaming for long responses
- Cache common responses
- Implement rate limiting

---

## 🔧 Troubleshooting

### Issue: API Key Not Working
**Solution:**
1. Check `.env` file has `GEMINI_API_KEY`
2. Verify API key is valid in Google AI Studio
3. Check API quota/limits
4. Restart server after adding key

### Issue: 404 Model Not Found
**Solution:**
- Ensure using `gemini-2.5-flash` model
- Update SDK: `npm install @google/generative-ai@latest`
- Check model availability in your region

### Issue: JSON Parsing Errors
**Solution:**
- Fallback parsers handle this automatically
- Check prompt includes "Return as JSON"
- Extract JSON from markdown code blocks

---

## 📚 Additional Resources

- [Google Gemini API Docs](https://ai.google.dev/docs)
- [Gemini Model Info](https://ai.google.dev/models/gemini)
- [Best Practices](https://ai.google.dev/docs/best_practices)

---

**Last Updated:** 2025-10-09
**Gemini Model:** gemini-2.5-flash
**SDK Version:** @google/generative-ai@0.24.1
**Status:** ✅ All Features Active

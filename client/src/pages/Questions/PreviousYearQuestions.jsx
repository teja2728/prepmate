import React, { useState } from 'react'
import { useQuery, useMutation } from 'react-query'
import { 
  Search, 
  Filter, 
  Building, 
  ThumbsUp, 
  ExternalLink, 
  TrendingUp,
  Users,
  Calendar,
  Tag,
  ChevronDown,
  ChevronUp
} from 'lucide-react'
import { scraperAPI } from '../../services/api'
import LoadingSpinner from '../../components/UI/LoadingSpinner'
import toast from 'react-hot-toast'

const PreviousYearQuestions = () => {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCompany, setSelectedCompany] = useState('')
  const [selectedRole, setSelectedRole] = useState('')
  const [selectedType, setSelectedType] = useState('')
  const [selectedDifficulty, setSelectedDifficulty] = useState('')
  const [expandedQuestions, setExpandedQuestions] = useState(new Set())

  // Fetch trending companies
  const { data: trendingData } = useQuery(
    'trendingCompanies',
    () => scraperAPI.getTrendingCompanies(),
    { refetchOnWindowFocus: false }
  )

  // Search questions
  const { data: questionsData, isLoading, refetch } = useQuery(
    ['searchQuestions', searchQuery, selectedCompany, selectedRole, selectedType, selectedDifficulty],
    () => scraperAPI.searchQuestions({
      query: searchQuery,
      company: selectedCompany,
      role: selectedRole,
      type: selectedType,
      difficulty: selectedDifficulty
    }),
    { 
      enabled: !!searchQuery || !!selectedCompany,
      retry: false 
    }
  )

  // Get company questions
  const getCompanyQuestionsMutation = useMutation(
    (company) => scraperAPI.getQuestions(company, {
      role: selectedRole,
      type: selectedType,
      difficulty: selectedDifficulty
    }),
    {
      onSuccess: (data) => {
        toast.success(`Found ${data.data.questions.length} questions!`)
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to fetch questions')
      }
    }
  )

  // Upvote question mutation
  const upvoteMutation = useMutation(scraperAPI.upvoteQuestion, {
    onSuccess: () => {
      toast.success('Question upvoted!')
      refetch()
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to upvote')
    }
  })

  const handleSearch = () => {
    if (searchQuery.trim() || selectedCompany) {
      refetch()
    }
  }

  const handleCompanyClick = (company) => {
    setSelectedCompany(company)
    getCompanyQuestionsMutation.mutate(company)
  }

  const toggleQuestionExpansion = (questionId) => {
    const newExpanded = new Set(expandedQuestions)
    if (newExpanded.has(questionId)) {
      newExpanded.delete(questionId)
    } else {
      newExpanded.add(questionId)
    }
    setExpandedQuestions(newExpanded)
  }

  const handleUpvote = (questionId) => {
    upvoteMutation.mutate(questionId)
  }

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'easy':
        return 'bg-success-100 text-success-800'
      case 'medium':
        return 'bg-warning-100 text-warning-800'
      case 'hard':
        return 'bg-danger-100 text-danger-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getTypeColor = (type) => {
    switch (type) {
      case 'technical':
        return 'bg-blue-100 text-blue-800'
      case 'behavioral':
        return 'bg-purple-100 text-purple-800'
      case 'hr':
        return 'bg-green-100 text-green-800'
      case 'coding':
        return 'bg-orange-100 text-orange-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const questions = questionsData?.data?.questions || getCompanyQuestionsMutation.data?.data?.questions || []
  const trendingCompanies = trendingData?.data?.companies || []

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Previous Year Questions</h1>
        <p className="text-gray-600 mt-1">
          Browse interview questions from top companies to prepare effectively
        </p>
      </div>

      {/* Search and Filters */}
      <div className="card">
        <div className="card-content space-y-4">
          {/* Search Bar */}
          <div className="flex space-x-4">
            <div className="flex-1 relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                className="input pl-10"
                placeholder="Search interview questions..."
              />
            </div>
            <button
              onClick={handleSearch}
              disabled={isLoading}
              className="btn-primary"
            >
              {isLoading ? (
                <LoadingSpinner size="sm" />
              ) : (
                <>
                  <Search className="w-4 h-4 mr-2" />
                  Search
                </>
              )}
            </button>
          </div>

          {/* Filters */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Company
              </label>
              <input
                type="text"
                value={selectedCompany}
                onChange={(e) => setSelectedCompany(e.target.value)}
                className="input"
                placeholder="e.g., Google, Microsoft"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Role
              </label>
              <input
                type="text"
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value)}
                className="input"
                placeholder="e.g., Software Engineer"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Type
              </label>
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="input"
              >
                <option value="">All Types</option>
                <option value="technical">Technical</option>
                <option value="behavioral">Behavioral</option>
                <option value="hr">HR</option>
                <option value="coding">Coding</option>
                <option value="aptitude">Aptitude</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Difficulty
              </label>
              <select
                value={selectedDifficulty}
                onChange={(e) => setSelectedDifficulty(e.target.value)}
                className="input"
              >
                <option value="">All Levels</option>
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>

            <div className="flex items-end">
              <button
                onClick={() => {
                  setSearchQuery('')
                  setSelectedCompany('')
                  setSelectedRole('')
                  setSelectedType('')
                  setSelectedDifficulty('')
                }}
                className="btn-outline w-full"
              >
                <Filter className="w-4 h-4 mr-2" />
                Clear
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Trending Companies */}
      {trendingCompanies.length > 0 && !searchQuery && !selectedCompany && (
        <div className="card">
          <div className="card-header">
            <h3 className="card-title flex items-center">
              <TrendingUp className="w-5 h-5 mr-2 text-primary-500" />
              Trending Companies
            </h3>
            <p className="card-description">
              Popular companies with recent interview questions
            </p>
          </div>
          <div className="card-content">
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {trendingCompanies.slice(0, 12).map((company, index) => (
                <button
                  key={index}
                  onClick={() => handleCompanyClick(company.name)}
                  className="p-4 border border-gray-200 rounded-lg hover:shadow-md hover:border-primary-300 transition-all text-left"
                >
                  <div className="flex items-center space-x-2 mb-2">
                    <Building className="w-4 h-4 text-gray-500" />
                    <span className="font-medium text-gray-900 truncate">
                      {company.name}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span>{company.questionCount} questions</span>
                    <span>{new Date(company.latestUpdate).toLocaleDateString()}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Questions Results */}
      {questions.length > 0 && (
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Interview Questions</h3>
            <p className="card-description">
              Found {questions.length} questions
              {selectedCompany && ` from ${selectedCompany}`}
            </p>
          </div>
          <div className="card-content">
            <div className="space-y-4">
              {questions.map((question, index) => (
                <div key={question._id || index} className="border border-gray-200 rounded-lg p-4 hover:shadow-sm transition-shadow">
                  {/* Question Header */}
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center space-x-2">
                      <span className={`badge ${getDifficultyColor(question.difficulty)}`}>
                        {question.difficulty}
                      </span>
                      <span className={`badge ${getTypeColor(question.type)}`}>
                        {question.type}
                      </span>
                      {question.experienceLevel && (
                        <span className="badge badge-outline">
                          {question.experienceLevel}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleUpvote(question._id)}
                        disabled={upvoteMutation.isLoading}
                        className="flex items-center space-x-1 text-gray-500 hover:text-primary-500 transition-colors"
                      >
                        <ThumbsUp className="w-4 h-4" />
                        <span className="text-sm">{question.upvotes || 0}</span>
                      </button>
                    </div>
                  </div>

                  {/* Company and Role */}
                  <div className="flex items-center space-x-4 mb-3 text-sm text-gray-600">
                    <div className="flex items-center space-x-1">
                      <Building className="w-4 h-4" />
                      <span>{question.company}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Users className="w-4 h-4" />
                      <span>{question.role}</span>
                    </div>
                    {question.scrapedAt && (
                      <div className="flex items-center space-x-1">
                        <Calendar className="w-4 h-4" />
                        <span>{new Date(question.scrapedAt).toLocaleDateString()}</span>
                      </div>
                    )}
                  </div>

                  {/* Question Text */}
                  <div className="mb-3">
                    <h4 className="font-medium text-gray-900 mb-2">
                      {question.question}
                    </h4>
                  </div>

                  {/* Skills */}
                  {question.skills && question.skills.length > 0 && (
                    <div className="flex flex-wrap gap-1 mb-3">
                      {question.skills.map((skill, skillIndex) => (
                        <span key={skillIndex} className="inline-flex items-center text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                          <Tag className="w-3 h-3 mr-1" />
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Expandable Content */}
                  {(question.answer || question.hints) && (
                    <div>
                      <button
                        onClick={() => toggleQuestionExpansion(question._id || index)}
                        className="flex items-center space-x-2 text-primary-600 hover:text-primary-700 text-sm font-medium"
                      >
                        {expandedQuestions.has(question._id || index) ? (
                          <>
                            <ChevronUp className="w-4 h-4" />
                            <span>Hide Details</span>
                          </>
                        ) : (
                          <>
                            <ChevronDown className="w-4 h-4" />
                            <span>Show Answer & Hints</span>
                          </>
                        )}
                      </button>

                      {expandedQuestions.has(question._id || index) && (
                        <div className="mt-3 pt-3 border-t border-gray-200 space-y-3">
                          {question.answer && (
                            <div>
                              <h5 className="font-medium text-gray-900 mb-2">Answer:</h5>
                              <p className="text-gray-700 text-sm bg-gray-50 p-3 rounded">
                                {question.answer}
                              </p>
                            </div>
                          )}
                          
                          {question.hints && question.hints.length > 0 && (
                            <div>
                              <h5 className="font-medium text-gray-900 mb-2">Hints:</h5>
                              <ul className="space-y-1">
                                {question.hints.map((hint, hintIndex) => (
                                  <li key={hintIndex} className="text-gray-700 text-sm flex items-start space-x-2">
                                    <span className="text-primary-500 mt-1">•</span>
                                    <span>{hint}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Source Link */}
                  {question.sourceUrl && (
                    <div className="mt-3 pt-3 border-t border-gray-200">
                      <a
                        href={question.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center text-sm text-primary-600 hover:text-primary-700"
                      >
                        <ExternalLink className="w-4 h-4 mr-1" />
                        View Original Source
                      </a>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Loading State */}
      {(isLoading || getCompanyQuestionsMutation.isLoading) && (
        <div className="flex items-center justify-center h-64">
          <LoadingSpinner size="lg" />
        </div>
      )}

      {/* Empty State */}
      {!isLoading && !getCompanyQuestionsMutation.isLoading && questions.length === 0 && (searchQuery || selectedCompany) && (
        <div className="card">
          <div className="card-content">
            <div className="text-center py-12">
              <Search className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Questions Found</h3>
              <p className="text-gray-600 mb-4">
                Try adjusting your search terms or browse trending companies above.
              </p>
              <button
                onClick={() => {
                  setSearchQuery('')
                  setSelectedCompany('')
                  setSelectedRole('')
                  setSelectedType('')
                  setSelectedDifficulty('')
                }}
                className="btn-outline"
              >
                Clear Search
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default PreviousYearQuestions

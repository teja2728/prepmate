import React, { useState, useCallback } from 'react'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import { useDropzone } from 'react-dropzone'
import { 
  Upload, 
  FileText, 
  Download, 
  Trash2, 
  CheckCircle, 
  AlertCircle, 
  Lightbulb,
  Star,
  TrendingUp,
  MessageSquare
} from 'lucide-react'
import { resumeAPI } from '../../services/api'
import LoadingSpinner from '../../components/UI/LoadingSpinner'
import toast from 'react-hot-toast'

const ResumeAnalyzer = () => {
  const [selectedFile, setSelectedFile] = useState(null)
  const [jobRole, setJobRole] = useState('Software Developer')
  const [improvementText, setImprovementText] = useState('')
  const queryClient = useQueryClient()

  // Fetch existing resume analysis
  const { data: resumeData, isLoading, error } = useQuery(
    'resumeAnalysis',
    () => resumeAPI.getAnalysis(),
    { retry: false }
  )

  // Upload mutation
  const uploadMutation = useMutation(resumeAPI.upload, {
    onSuccess: (data) => {
      toast.success('Resume uploaded and analyzed successfully!')
      queryClient.invalidateQueries('resumeAnalysis')
      setSelectedFile(null)
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Upload failed')
    }
  })

  // Generate questions mutation
  const questionsMutation = useMutation(resumeAPI.generateQuestions, {
    onSuccess: (data) => {
      toast.success(`Generated ${data.data.questions.length} interview questions!`)
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to generate questions')
    }
  })

  // Improve sentence mutation
  const improveMutation = useMutation(resumeAPI.improveSentence, {
    onSuccess: (data) => {
      toast.success('Sentence improved successfully!')
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to improve sentence')
    }
  })

  // Delete resume mutation
  const deleteMutation = useMutation(resumeAPI.delete, {
    onSuccess: () => {
      toast.success('Resume deleted successfully!')
      queryClient.invalidateQueries('resumeAnalysis')
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to delete resume')
    }
  })

  // Dropzone configuration
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: {
      'application/pdf': ['.pdf'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx']
    },
    maxFiles: 1,
    maxSize: 5 * 1024 * 1024, // 5MB
    onDrop: useCallback((acceptedFiles) => {
      const file = acceptedFiles[0]
      if (file) {
        // Validate file type
        const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
        if (!allowedTypes.includes(file.type)) {
          toast.error('Please upload a PDF or Word document')
          return
        }
        
        // Validate file size (5MB max)
        if (file.size > 5 * 1024 * 1024) {
          toast.error('File size must be less than 5MB')
          return
        }
        
        setSelectedFile(file)
      }
    }, []),
    onDropRejected: (rejectedFiles) => {
      const error = rejectedFiles[0]?.errors[0]
      if (error?.code === 'file-too-large') {
        toast.error('File size must be less than 5MB')
      } else if (error?.code === 'file-invalid-type') {
        toast.error('Only PDF and DOC/DOCX files are allowed')
      } else {
        toast.error('Invalid file')
      }
    }
  })

  const handleUpload = () => {
    if (!selectedFile) return
    
    const formData = new FormData()
    formData.append('resume', selectedFile)
    uploadMutation.mutate(formData)
  }

  const handleGenerateQuestions = () => {
    questionsMutation.mutate(jobRole)
  }

  const handleImproveSentence = () => {
    if (!improvementText.trim()) {
      toast.error('Please enter a sentence to improve')
      return
    }
    improveMutation.mutate({ sentence: improvementText, context: 'resume' })
  }

  const handleDeleteResume = () => {
    if (window.confirm('Are you sure you want to delete your resume? This action cannot be undone.')) {
      deleteMutation.mutate()
    }
  }

  const analysis = resumeData?.data?.analysis
  const hasResume = !!analysis

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Resume Analyzer</h1>
          <p className="text-gray-600 mt-1">
            Upload your resume for AI-powered analysis and improvement suggestions
          </p>
        </div>
        {hasResume && (
          <button
            onClick={handleDeleteResume}
            disabled={deleteMutation.isLoading}
            className="btn-outline text-danger-600 border-danger-300 hover:bg-danger-50"
          >
            <Trash2 className="w-4 h-4 mr-2" />
            Delete Resume
          </button>
        )}
      </div>

      {/* Upload Section - Always visible */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title flex items-center">
            <Upload className="w-5 h-5 mr-2 text-primary-500" />
            {hasResume ? 'Upload New Resume' : 'Upload Resume'}
          </h3>
          <p className="card-description">
            {hasResume ? 'Replace your current resume with a new one' : 'Upload your resume for AI-powered analysis'}
          </p>
        </div>
        <div className="card-content">
            <div
              {...getRootProps()}
              className={`
                border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors
                ${isDragActive 
                  ? 'border-primary-400 bg-primary-50' 
                  : selectedFile 
                    ? 'border-success-400 bg-success-50'
                    : 'border-gray-300 hover:border-primary-400 hover:bg-gray-50'
                }
              `}
            >
              <input {...getInputProps()} />
              <div className="space-y-4">
                {selectedFile ? (
                  <>
                    <CheckCircle className="w-12 h-12 text-success-500 mx-auto" />
                    <div>
                      <p className="text-lg font-medium text-success-700">
                        File Selected: {selectedFile.name}
                      </p>
                      <p className="text-sm text-success-600">
                        Size: {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                  </>
                ) : (
                  <>
                    <Upload className="w-12 h-12 text-gray-400 mx-auto" />
                    <div>
                      <p className="text-lg font-medium text-gray-900">
                        {isDragActive ? 'Drop your resume here' : 'Upload your resume'}
                      </p>
                      <p className="text-sm text-gray-500">
                        Drag & drop or click to select • PDF, DOC, DOCX • Max 5MB
                      </p>
                    </div>
                  </>
                )}
              </div>
            </div>
            
            {selectedFile && (
              <div className="mt-4 flex justify-center">
                <button
                  onClick={handleUpload}
                  disabled={uploadMutation.isLoading}
                  className="btn-primary btn-lg"
                >
                  {uploadMutation.isLoading ? (
                    <>
                      <LoadingSpinner size="sm" className="mr-2" />
                      Analyzing Resume...
                    </>
                  ) : (
                    <>
                      <FileText className="w-5 h-5 mr-2" />
                      Analyze Resume
                    </>
                  )}
                </button>
              </div>
            )}
        </div>
      </div>

      {/* Analysis Results */}
      {hasResume && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Overall Score */}
          <div className="card">
            <div className="card-header">
              <h3 className="card-title flex items-center">
                <Star className="w-5 h-5 mr-2 text-warning-500" />
                Overall Score
              </h3>
            </div>
            <div className="card-content">
              <div className="text-center">
                <div className="text-4xl font-bold text-primary-600 mb-2">
                  {analysis.score}/100
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3 mb-4">
                  <div 
                    className="bg-gradient-to-r from-primary-500 to-secondary-500 h-3 rounded-full transition-all duration-500"
                    style={{ width: `${analysis.score}%` }}
                  />
                </div>
                <p className="text-sm text-gray-600">
                  {analysis.score >= 80 ? 'Excellent resume!' : 
                   analysis.score >= 60 ? 'Good resume with room for improvement' : 
                   'Needs significant improvement'}
                </p>
              </div>
            </div>
          </div>

          {/* Strengths */}
          <div className="card">
            <div className="card-header">
              <h3 className="card-title flex items-center">
                <CheckCircle className="w-5 h-5 mr-2 text-success-500" />
                Strengths ({analysis.strengths?.length || 0})
              </h3>
            </div>
            <div className="card-content">
              <div className="space-y-2">
                {analysis.strengths?.length > 0 ? (
                  analysis.strengths.map((strength, index) => (
                    <div key={index} className="flex items-start space-x-2">
                      <CheckCircle className="w-4 h-4 text-success-500 mt-0.5 flex-shrink-0" />
                      <span className="text-sm text-gray-700">{strength}</span>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-gray-500">No strengths identified</p>
                )}
              </div>
            </div>
          </div>

          {/* Weaknesses */}
          <div className="card">
            <div className="card-header">
              <h3 className="card-title flex items-center">
                <AlertCircle className="w-5 h-5 mr-2 text-warning-500" />
                Areas to Improve ({analysis.weaknesses?.length || 0})
              </h3>
            </div>
            <div className="card-content">
              <div className="space-y-2">
                {analysis.weaknesses?.length > 0 ? (
                  analysis.weaknesses.map((weakness, index) => (
                    <div key={index} className="flex items-start space-x-2">
                      <AlertCircle className="w-4 h-4 text-warning-500 mt-0.5 flex-shrink-0" />
                      <span className="text-sm text-gray-700">{weakness}</span>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-gray-500">No weaknesses identified</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Suggestions */}
      {hasResume && analysis.suggestions?.length > 0 && (
        <div className="card">
          <div className="card-header">
            <h3 className="card-title flex items-center">
              <Lightbulb className="w-5 h-5 mr-2 text-primary-500" />
              Improvement Suggestions
            </h3>
            <p className="card-description">
              AI-powered recommendations to enhance your resume
            </p>
          </div>
          <div className="card-content">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {analysis.suggestions.map((suggestion, index) => (
                <div key={index} className="p-4 bg-primary-50 rounded-lg border border-primary-200">
                  <div className="flex items-start space-x-3">
                    <Lightbulb className="w-5 h-5 text-primary-500 mt-0.5 flex-shrink-0" />
                    <p className="text-sm text-primary-800">{suggestion}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      {hasResume && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Generate Interview Questions */}
          <div className="card">
            <div className="card-header">
              <h3 className="card-title flex items-center">
                <MessageSquare className="w-5 h-5 mr-2 text-secondary-500" />
                Interview Questions
              </h3>
              <p className="card-description">
                Generate personalized interview questions based on your resume
              </p>
            </div>
            <div className="card-content">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Target Job Role
                  </label>
                  <select
                    value={jobRole}
                    onChange={(e) => setJobRole(e.target.value)}
                    className="input"
                  >
                    <option value="Software Developer">Software Developer</option>
                    <option value="Frontend Developer">Frontend Developer</option>
                    <option value="Backend Developer">Backend Developer</option>
                    <option value="Full Stack Developer">Full Stack Developer</option>
                    <option value="Data Scientist">Data Scientist</option>
                    <option value="DevOps Engineer">DevOps Engineer</option>
                    <option value="Product Manager">Product Manager</option>
                  </select>
                </div>
                <button
                  onClick={handleGenerateQuestions}
                  disabled={questionsMutation.isLoading}
                  className="btn-secondary w-full"
                >
                  {questionsMutation.isLoading ? (
                    <>
                      <LoadingSpinner size="sm" className="mr-2" />
                      Generating Questions...
                    </>
                  ) : (
                    <>
                      <MessageSquare className="w-4 h-4 mr-2" />
                      Generate Questions
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Sentence Improvement */}
          <div className="card">
            <div className="card-header">
              <h3 className="card-title flex items-center">
                <TrendingUp className="w-5 h-5 mr-2 text-success-500" />
                Sentence Improvement
              </h3>
              <p className="card-description">
                Improve any sentence from your resume with AI suggestions
              </p>
            </div>
            <div className="card-content">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Enter a sentence to improve
                  </label>
                  <textarea
                    value={improvementText}
                    onChange={(e) => setImprovementText(e.target.value)}
                    className="textarea"
                    rows={3}
                    placeholder="Paste a sentence from your resume here..."
                  />
                </div>
                <button
                  onClick={handleImproveSentence}
                  disabled={improveMutation.isLoading || !improvementText.trim()}
                  className="btn-success w-full"
                >
                  {improveMutation.isLoading ? (
                    <>
                      <LoadingSpinner size="sm" className="mr-2" />
                      Improving...
                    </>
                  ) : (
                    <>
                      <TrendingUp className="w-4 h-4 mr-2" />
                      Improve Sentence
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Results Display */}
      {questionsMutation.data && (
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Generated Interview Questions</h3>
            <p className="card-description">
              {questionsMutation.data.data.questions.length} questions for {questionsMutation.data.data.jobRole}
            </p>
          </div>
          <div className="card-content">
            <div className="space-y-4">
              {questionsMutation.data.data.questions.map((question, index) => (
                <div key={index} className="p-4 border border-gray-200 rounded-lg">
                  <div className="flex items-start justify-between mb-2">
                    <span className={`badge badge-${question.difficulty === 'easy' ? 'success' : question.difficulty === 'medium' ? 'warning' : 'danger'}`}>
                      {question.difficulty}
                    </span>
                    <span className="badge badge-secondary">
                      {question.type}
                    </span>
                  </div>
                  <p className="font-medium text-gray-900 mb-2">{question.question}</p>
                  {question.expectedAnswer && (
                    <p className="text-sm text-gray-600">
                      <strong>Expected Answer:</strong> {question.expectedAnswer}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {improveMutation.data && (
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Sentence Improvement Result</h3>
          </div>
          <div className="card-content">
            <div className="space-y-4">
              <div className="p-4 bg-gray-50 rounded-lg">
                <h4 className="font-medium text-gray-900 mb-2">Original:</h4>
                <p className="text-gray-700">{improvementText}</p>
              </div>
              <div className="p-4 bg-success-50 rounded-lg border border-success-200">
                <h4 className="font-medium text-success-800 mb-2">Improved:</h4>
                <p className="text-success-700">{improveMutation.data.data.improved}</p>
              </div>
              {improveMutation.data.data.changes && (
                <div className="p-4 bg-primary-50 rounded-lg border border-primary-200">
                  <h4 className="font-medium text-primary-800 mb-2">Changes Made:</h4>
                  <p className="text-primary-700">{improveMutation.data.data.changes}</p>
                </div>
              )}
              {improveMutation.data.data.tips && (
                <div className="p-4 bg-warning-50 rounded-lg border border-warning-200">
                  <h4 className="font-medium text-warning-800 mb-2">Writing Tips:</h4>
                  <ul className="list-disc list-inside text-warning-700 space-y-1">
                    {improveMutation.data.data.tips.map((tip, index) => (
                      <li key={index}>{tip}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Loading State */}
      {isLoading && (
        <div className="flex items-center justify-center h-64">
          <LoadingSpinner size="lg" />
        </div>
      )}

      {/* Error State */}
      {error && !hasResume && (
        <div className="card">
          <div className="card-content">
            <div className="text-center py-8">
              <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Resume Found</h3>
              <p className="text-gray-600 mb-4">
                Upload your resume to get started with AI-powered analysis
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default ResumeAnalyzer

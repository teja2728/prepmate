import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import { useDropzone } from 'react-dropzone'
import { 
  Upload, 
  Briefcase, 
  Target, 
  TrendingUp, 
  CheckCircle, 
  AlertTriangle,
  Calendar,
  BookOpen,
  ArrowRight
} from 'lucide-react'
import { jobDescriptionAPI, resourceAPI } from '../../services/api'
import LoadingSpinner from '../../components/UI/LoadingSpinner'
import toast from 'react-hot-toast'

const JobDescriptionAnalyzer = () => {
  const [selectedFile, setSelectedFile] = useState(null)
  const [jdText, setJdText] = useState('')
  const [targetRole, setTargetRole] = useState('')
  const [activeTab, setActiveTab] = useState('upload')
  const queryClient = useQueryClient()

  // Fetch skill gap analysis
  const { data: skillGapData, isLoading } = useQuery(
    'skillGapAnalysis',
    () => jobDescriptionAPI.getSkillGap(),
    { retry: false }
  )

  // Analyze JD mutation
  const analyzeMutation = useMutation(
    (data) => {
      if (data.file) {
        const formData = new FormData()
        formData.append('jobDescription', data.file)
        return jobDescriptionAPI.upload(formData)
      } else {
        return jobDescriptionAPI.analyzeText(data.text, data.role)
      }
    },
    {
      onSuccess: (data) => {
        toast.success('Job description analyzed successfully!')
        queryClient.invalidateQueries('skillGapAnalysis')
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Analysis failed')
      }
    }
  )

  // Get resources mutation
  const getResourcesMutation = useMutation(resourceAPI.recommend, {
    onSuccess: (data) => {
      toast.success(`Found ${data.data.resources.length} recommended resources!`)
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to get resources')
    }
  })

  // Dropzone configuration
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: {
      'application/pdf': ['.pdf'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'text/plain': ['.txt']
    },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024, // 10MB
    onDrop: (acceptedFiles) => {
      if (acceptedFiles.length > 0) {
        setSelectedFile(acceptedFiles[0])
      }
    },
    onDropRejected: (rejectedFiles) => {
      const error = rejectedFiles[0]?.errors[0]
      if (error?.code === 'file-too-large') {
        toast.error('File size must be less than 10MB')
      } else if (error?.code === 'file-invalid-type') {
        toast.error('Only PDF, DOC/DOCX, and TXT files are allowed')
      } else {
        toast.error('Invalid file')
      }
    }
  })

  const handleFileAnalysis = () => {
    if (!selectedFile) return
    analyzeMutation.mutate({ file: selectedFile })
  }

  const handleTextAnalysis = () => {
    if (!jdText.trim()) {
      toast.error('Please enter job description text')
      return
    }
    analyzeMutation.mutate({ text: jdText, role: targetRole })
  }

  const handleGetResources = (missingSkills) => {
    getResourcesMutation.mutate({ missingSkills, category: 'tutorial' })
  }

  const analysis = analyzeMutation.data?.data?.analysis || skillGapData?.data?.analysis

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Job Description Analyzer</h1>
        <p className="text-gray-600 mt-1">
          Analyze job descriptions to identify skill gaps and get personalized learning roadmaps
        </p>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab('upload')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'upload'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Upload File
          </button>
          <button
            onClick={() => setActiveTab('text')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'text'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Paste Text
          </button>
        </nav>
      </div>

      {/* Upload Tab */}
      {activeTab === 'upload' && (
        <div className="card">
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
                        {isDragActive ? 'Drop job description here' : 'Upload job description'}
                      </p>
                      <p className="text-sm text-gray-500">
                        Drag & drop or click to select • PDF, DOC, DOCX, TXT • Max 10MB
                      </p>
                    </div>
                  </>
                )}
              </div>
            </div>
            
            {selectedFile && (
              <div className="mt-4 flex justify-center">
                <button
                  onClick={handleFileAnalysis}
                  disabled={analyzeMutation.isLoading}
                  className="btn-primary btn-lg"
                >
                  {analyzeMutation.isLoading ? (
                    <>
                      <LoadingSpinner size="sm" className="mr-2" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Briefcase className="w-5 h-5 mr-2" />
                      Analyze Job Description
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Text Tab */}
      {activeTab === 'text' && (
        <div className="card">
          <div className="card-content space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Target Role (Optional)
              </label>
              <input
                type="text"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                className="input"
                placeholder="e.g., Software Developer, Data Scientist"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Job Description Text
              </label>
              <textarea
                value={jdText}
                onChange={(e) => setJdText(e.target.value)}
                className="textarea"
                rows={8}
                placeholder="Paste the job description text here..."
              />
            </div>
            
            <div className="flex justify-center">
              <button
                onClick={handleTextAnalysis}
                disabled={analyzeMutation.isLoading || !jdText.trim()}
                className="btn-primary btn-lg"
              >
                {analyzeMutation.isLoading ? (
                  <>
                    <LoadingSpinner size="sm" className="mr-2" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Briefcase className="w-5 h-5 mr-2" />
                    Analyze Job Description
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Analysis Results */}
      {analysis && (
        <div className="space-y-6">
          {/* Skills Overview */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="card">
              <div className="card-content">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Required Skills</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {analysis.requiredSkills?.length || 0}
                    </p>
                  </div>
                  <Target className="w-8 h-8 text-primary-500" />
                </div>
              </div>
            </div>

            <div className="card">
              <div className="card-content">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Matching Skills</p>
                    <p className="text-2xl font-bold text-success-600">
                      {analysis.matchingSkills?.length || 0}
                    </p>
                  </div>
                  <CheckCircle className="w-8 h-8 text-success-500" />
                </div>
              </div>
            </div>

            <div className="card">
              <div className="card-content">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Missing Skills</p>
                    <p className="text-2xl font-bold text-warning-600">
                      {analysis.missingSkills?.length || 0}
                    </p>
                  </div>
                  <AlertTriangle className="w-8 h-8 text-warning-500" />
                </div>
              </div>
            </div>

            <div className="card">
              <div className="card-content">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Skill Match</p>
                    <p className="text-2xl font-bold text-primary-600">
                      {analysis.skillGapPercentage || '0%'}
                    </p>
                  </div>
                  <TrendingUp className="w-8 h-8 text-primary-500" />
                </div>
              </div>
            </div>
          </div>

          {/* Skills Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Matching Skills */}
            <div className="card">
              <div className="card-header">
                <h3 className="card-title flex items-center">
                  <CheckCircle className="w-5 h-5 mr-2 text-success-500" />
                  Skills You Have
                </h3>
                <p className="card-description">
                  Skills that match the job requirements
                </p>
              </div>
              <div className="card-content">
                <div className="space-y-2">
                  {analysis.matchingSkills?.length > 0 ? (
                    analysis.matchingSkills.map((skill, index) => (
                      <div key={index} className="flex items-center space-x-2">
                        <CheckCircle className="w-4 h-4 text-success-500" />
                        <span className="text-sm font-medium text-success-700">{skill}</span>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-gray-500">No matching skills found</p>
                  )}
                </div>
              </div>
            </div>

            {/* Missing Skills */}
            <div className="card">
              <div className="card-header">
                <h3 className="card-title flex items-center">
                  <AlertTriangle className="w-5 h-5 mr-2 text-warning-500" />
                  Skills to Learn
                </h3>
                <p className="card-description">
                  Skills you need to develop for this role
                </p>
              </div>
              <div className="card-content">
                <div className="space-y-2">
                  {analysis.missingSkills?.length > 0 ? (
                    <>
                      {analysis.missingSkills.map((skill, index) => (
                        <div key={index} className="flex items-center space-x-2">
                          <AlertTriangle className="w-4 h-4 text-warning-500" />
                          <span className="text-sm font-medium text-warning-700">{skill}</span>
                        </div>
                      ))}
                      <div className="pt-2">
                        <button
                          onClick={() => handleGetResources(analysis.missingSkills)}
                          disabled={getResourcesMutation.isLoading}
                          className="btn-warning btn-sm w-full"
                        >
                          {getResourcesMutation.isLoading ? (
                            <>
                              <LoadingSpinner size="sm" className="mr-2" />
                              Finding Resources...
                            </>
                          ) : (
                            <>
                              <BookOpen className="w-4 h-4 mr-2" />
                              Get Learning Resources
                            </>
                          )}
                        </button>
                      </div>
                    </>
                  ) : (
                    <p className="text-sm text-gray-500">No missing skills identified</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Learning Roadmap */}
          {analysis.roadmap && (
            <div className="card">
              <div className="card-header">
                <h3 className="card-title flex items-center">
                  <Calendar className="w-5 h-5 mr-2 text-primary-500" />
                  Learning Roadmap
                </h3>
                <p className="card-description">
                  Structured plan to bridge your skill gaps
                </p>
              </div>
              <div className="card-content">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* 7-day plan */}
                  <div className="p-4 border border-primary-200 rounded-lg bg-primary-50">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-semibold text-primary-800">Week 1 (7 days)</h4>
                      <span className="badge badge-primary">Immediate</span>
                    </div>
                    <div className="space-y-2">
                      {analysis.roadmap['7day']?.map((item, index) => (
                        <div key={index} className="flex items-start space-x-2">
                          <ArrowRight className="w-4 h-4 text-primary-600 mt-0.5 flex-shrink-0" />
                          <span className="text-sm text-primary-700">{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* 15-day plan */}
                  <div className="p-4 border border-secondary-200 rounded-lg bg-secondary-50">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-semibold text-secondary-800">Weeks 2-3 (15 days)</h4>
                      <span className="badge badge-secondary">Short-term</span>
                    </div>
                    <div className="space-y-2">
                      {analysis.roadmap['15day']?.map((item, index) => (
                        <div key={index} className="flex items-start space-x-2">
                          <ArrowRight className="w-4 h-4 text-secondary-600 mt-0.5 flex-shrink-0" />
                          <span className="text-sm text-secondary-700">{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* 30-day plan */}
                  <div className="p-4 border border-success-200 rounded-lg bg-success-50">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-semibold text-success-800">Month 1 (30 days)</h4>
                      <span className="badge badge-success">Long-term</span>
                    </div>
                    <div className="space-y-2">
                      {analysis.roadmap['30day']?.map((item, index) => (
                        <div key={index} className="flex items-start space-x-2">
                          <ArrowRight className="w-4 h-4 text-success-600 mt-0.5 flex-shrink-0" />
                          <span className="text-sm text-success-700">{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Recommendations */}
          {analysis.recommendations && analysis.recommendations.length > 0 && (
            <div className="card">
              <div className="card-header">
                <h3 className="card-title">Recommendations</h3>
                <p className="card-description">
                  Personalized advice to improve your candidacy
                </p>
              </div>
              <div className="card-content">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {analysis.recommendations.map((recommendation, index) => (
                    <div key={index} className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                      <p className="text-sm text-gray-700">{recommendation}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Recommended Resources */}
      {getResourcesMutation.data && (
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Recommended Learning Resources</h3>
            <p className="card-description">
              Curated resources to help you learn the missing skills
            </p>
          </div>
          <div className="card-content">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {getResourcesMutation.data.data.resources.map((resource, index) => (
                <div key={index} className="p-4 border border-gray-200 rounded-lg hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between mb-2">
                    <span className={`badge badge-${resource.source === 'w3schools' ? 'primary' : resource.source === 'geeksforgeeks' ? 'success' : 'secondary'}`}>
                      {resource.source}
                    </span>
                    <span className="badge badge-outline">
                      {resource.category}
                    </span>
                  </div>
                  <h4 className="font-medium text-gray-900 mb-2 line-clamp-2">
                    {resource.title}
                  </h4>
                  <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                    {resource.description}
                  </p>
                  <div className="flex items-center justify-between">
                    <div className="flex flex-wrap gap-1">
                      {resource.skills?.slice(0, 2).map((skill, skillIndex) => (
                        <span key={skillIndex} className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                          {skill}
                        </span>
                      ))}
                    </div>
                    <a
                      href={resource.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-outline btn-sm"
                    >
                      Learn
                    </a>
                  </div>
                </div>
              ))}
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
    </div>
  )
}

export default JobDescriptionAnalyzer

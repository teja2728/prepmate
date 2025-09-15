import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import { 
  Search, 
  Filter, 
  BookOpen, 
  ExternalLink, 
  Bookmark, 
  Star, 
  Play, 
  FileText,
  Globe,
  Youtube,
  Code
} from 'lucide-react'
import { resourceAPI } from '../../services/api'
import LoadingSpinner from '../../components/UI/LoadingSpinner'
import toast from 'react-hot-toast'

const ResourceRecommendations = () => {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [selectedSource, setSelectedSource] = useState('')
  const [selectedDifficulty, setSelectedDifficulty] = useState('')
  const [missingSkills, setMissingSkills] = useState('')
  const queryClient = useQueryClient()

  // Search resources
  const { data: searchResults, isLoading: searchLoading, refetch: searchResources } = useQuery(
    ['searchResources', searchQuery, selectedCategory, selectedSource, selectedDifficulty],
    () => resourceAPI.search({
      query: searchQuery,
      category: selectedCategory,
      source: selectedSource,
      difficulty: selectedDifficulty
    }),
    { 
      enabled: !!searchQuery,
      retry: false 
    }
  )

  // Get recommended resources
  const recommendMutation = useMutation(resourceAPI.recommend, {
    onSuccess: (data) => {
      toast.success(`Found ${data.data.resources.length} recommended resources!`)
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to get recommendations')
    }
  })

  // Save resource mutation
  const saveMutation = useMutation(resourceAPI.save, {
    onSuccess: () => {
      toast.success('Resource saved successfully!')
      queryClient.invalidateQueries('savedResources')
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to save resource')
    }
  })

  // Rate resource mutation
  const rateMutation = useMutation(
    ({ resourceId, rating }) => resourceAPI.rate(resourceId, rating),
    {
      onSuccess: () => {
        toast.success('Rating submitted!')
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to rate resource')
      }
    }
  )

  const handleSearch = () => {
    if (searchQuery.trim()) {
      searchResources()
    }
  }

  const handleGetRecommendations = () => {
    if (!missingSkills.trim()) {
      toast.error('Please enter skills to get recommendations')
      return
    }
    const skillsArray = missingSkills.split(',').map(skill => skill.trim()).filter(Boolean)
    recommendMutation.mutate({ missingSkills: skillsArray, category: selectedCategory })
  }

  const handleSaveResource = (resource) => {
    saveMutation.mutate({
      title: resource.title,
      url: resource.url,
      source: resource.source,
      category: resource.category,
      skills: resource.skills || []
    })
  }

  const handleRateResource = (resourceId, rating) => {
    rateMutation.mutate({ resourceId, rating })
  }

  const getSourceIcon = (source) => {
    switch (source) {
      case 'youtube':
        return <Youtube className="w-4 h-4" />
      case 'w3schools':
        return <Code className="w-4 h-4" />
      case 'geeksforgeeks':
        return <FileText className="w-4 h-4" />
      default:
        return <Globe className="w-4 h-4" />
    }
  }

  const getSourceColor = (source) => {
    switch (source) {
      case 'youtube':
        return 'bg-red-100 text-red-800'
      case 'w3schools':
        return 'bg-green-100 text-green-800'
      case 'geeksforgeeks':
        return 'bg-blue-100 text-blue-800'
      case 'medium':
        return 'bg-gray-100 text-gray-800'
      default:
        return 'bg-purple-100 text-purple-800'
    }
  }

  const resources = recommendMutation.data?.data?.resources || searchResults?.data?.resources || []

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Resource Recommendations</h1>
        <p className="text-gray-600 mt-1">
          Discover curated learning resources from top platforms to enhance your skills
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
                placeholder="Search for tutorials, articles, videos..."
              />
            </div>
            <button
              onClick={handleSearch}
              disabled={searchLoading || !searchQuery.trim()}
              className="btn-primary"
            >
              {searchLoading ? (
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
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Category
              </label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="input"
              >
                <option value="">All Categories</option>
                <option value="tutorial">Tutorial</option>
                <option value="article">Article</option>
                <option value="video">Video</option>
                <option value="practice">Practice</option>
                <option value="interview">Interview</option>
                <option value="documentation">Documentation</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Source
              </label>
              <select
                value={selectedSource}
                onChange={(e) => setSelectedSource(e.target.value)}
                className="input"
              >
                <option value="">All Sources</option>
                <option value="w3schools">W3Schools</option>
                <option value="geeksforgeeks">GeeksforGeeks</option>
                <option value="youtube">YouTube</option>
                <option value="medium">Medium</option>
                <option value="other">Other</option>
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
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>

            <div className="flex items-end">
              <button
                onClick={() => {
                  setSelectedCategory('')
                  setSelectedSource('')
                  setSelectedDifficulty('')
                  setSearchQuery('')
                }}
                className="btn-outline w-full"
              >
                <Filter className="w-4 h-4 mr-2" />
                Clear Filters
              </button>
            </div>
          </div>

          {/* Get Recommendations */}
          <div className="border-t pt-4">
            <div className="flex space-x-4">
              <div className="flex-1">
                <input
                  type="text"
                  value={missingSkills}
                  onChange={(e) => setMissingSkills(e.target.value)}
                  className="input"
                  placeholder="Enter skills you want to learn (comma-separated)"
                />
              </div>
              <button
                onClick={handleGetRecommendations}
                disabled={recommendMutation.isLoading || !missingSkills.trim()}
                className="btn-secondary"
              >
                {recommendMutation.isLoading ? (
                  <LoadingSpinner size="sm" />
                ) : (
                  <>
                    <BookOpen className="w-4 h-4 mr-2" />
                    Get Recommendations
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Results */}
      {resources.length > 0 && (
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              {recommendMutation.data ? 'Recommended Resources' : 'Search Results'}
            </h3>
            <p className="card-description">
              Found {resources.length} resources
            </p>
          </div>
          <div className="card-content">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {resources.map((resource, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                  {/* Header */}
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center space-x-2">
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getSourceColor(resource.source)}`}>
                        {getSourceIcon(resource.source)}
                        <span className="ml-1 capitalize">{resource.source}</span>
                      </span>
                    </div>
                    <button
                      onClick={() => handleSaveResource(resource)}
                      disabled={saveMutation.isLoading}
                      className="p-1 text-gray-400 hover:text-primary-500 transition-colors"
                      title="Save resource"
                    >
                      <Bookmark className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Content */}
                  <div className="space-y-3">
                    <h4 className="font-medium text-gray-900 line-clamp-2">
                      {resource.title}
                    </h4>
                    
                    {resource.description && (
                      <p className="text-sm text-gray-600 line-clamp-3">
                        {resource.description}
                      </p>
                    )}

                    {/* Category and Difficulty */}
                    <div className="flex items-center space-x-2">
                      <span className="badge badge-outline">
                        {resource.category}
                      </span>
                      {resource.difficulty && (
                        <span className={`badge ${
                          resource.difficulty === 'beginner' ? 'badge-success' :
                          resource.difficulty === 'intermediate' ? 'badge-warning' :
                          'badge-danger'
                        }`}>
                          {resource.difficulty}
                        </span>
                      )}
                    </div>

                    {/* Skills */}
                    {resource.skills && resource.skills.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {resource.skills.slice(0, 3).map((skill, skillIndex) => (
                          <span key={skillIndex} className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                            {skill}
                          </span>
                        ))}
                        {resource.skills.length > 3 && (
                          <span className="text-xs text-gray-500">
                            +{resource.skills.length - 3} more
                          </span>
                        )}
                      </div>
                    )}

                    {/* Rating */}
                    {resource.rating !== undefined && (
                      <div className="flex items-center space-x-2">
                        <div className="flex items-center">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              onClick={() => handleRateResource(resource._id, star)}
                              className={`w-4 h-4 ${
                                star <= (resource.rating || 0)
                                  ? 'text-yellow-400'
                                  : 'text-gray-300'
                              } hover:text-yellow-400 transition-colors`}
                            >
                              <Star className="w-4 h-4 fill-current" />
                            </button>
                          ))}
                        </div>
                        <span className="text-xs text-gray-500">
                          ({resource.rating || 0}/5)
                        </span>
                      </div>
                    )}

                    {/* Actions */}
                    <div className="flex items-center justify-between pt-2">
                      <a
                        href={resource.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-primary btn-sm flex items-center"
                      >
                        {resource.category === 'video' ? (
                          <Play className="w-4 h-4 mr-1" />
                        ) : (
                          <ExternalLink className="w-4 h-4 mr-1" />
                        )}
                        {resource.category === 'video' ? 'Watch' : 'Learn'}
                      </a>
                      
                      <div className="text-xs text-gray-500">
                        {resource.scrapedAt && (
                          <span>
                            Added {new Date(resource.scrapedAt).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Empty State */}
      {!searchLoading && !recommendMutation.isLoading && resources.length === 0 && (searchQuery || recommendMutation.data) && (
        <div className="card">
          <div className="card-content">
            <div className="text-center py-12">
              <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Resources Found</h3>
              <p className="text-gray-600 mb-4">
                Try adjusting your search terms or filters to find relevant resources.
              </p>
              <button
                onClick={() => {
                  setSearchQuery('')
                  setSelectedCategory('')
                  setSelectedSource('')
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

      {/* Popular Categories */}
      {!searchQuery && !recommendMutation.data && (
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Popular Categories</h3>
            <p className="card-description">
              Browse resources by popular learning topics
            </p>
          </div>
          <div className="card-content">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { name: 'JavaScript', icon: Code, color: 'bg-yellow-100 text-yellow-800' },
                { name: 'React', icon: Code, color: 'bg-blue-100 text-blue-800' },
                { name: 'Python', icon: Code, color: 'bg-green-100 text-green-800' },
                { name: 'Node.js', icon: Code, color: 'bg-green-100 text-green-800' },
                { name: 'Data Structures', icon: FileText, color: 'bg-purple-100 text-purple-800' },
                { name: 'Algorithms', icon: FileText, color: 'bg-red-100 text-red-800' },
                { name: 'System Design', icon: Globe, color: 'bg-gray-100 text-gray-800' },
                { name: 'Interview Prep', icon: BookOpen, color: 'bg-primary-100 text-primary-800' }
              ].map((category, index) => (
                <button
                  key={index}
                  onClick={() => {
                    setMissingSkills(category.name)
                    handleGetRecommendations()
                  }}
                  className="p-4 border border-gray-200 rounded-lg hover:shadow-md transition-all text-left"
                >
                  <div className="flex items-center space-x-3">
                    <div className={`p-2 rounded-lg ${category.color}`}>
                      <category.icon className="w-5 h-5" />
                    </div>
                    <span className="font-medium text-gray-900">{category.name}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default ResourceRecommendations

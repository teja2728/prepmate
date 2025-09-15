import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import { 
  Bookmark, 
  ExternalLink, 
  Trash2, 
  Filter, 
  Search,
  Calendar,
  Tag,
  Globe,
  Youtube,
  Code,
  FileText
} from 'lucide-react'
import { resourceAPI } from '../../services/api'
import LoadingSpinner from '../../components/UI/LoadingSpinner'
import toast from 'react-hot-toast'

const SavedResources = () => {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [selectedSource, setSelectedSource] = useState('')
  const queryClient = useQueryClient()

  // Fetch saved resources
  const { data: savedResourcesData, isLoading, error } = useQuery(
    ['savedResources', selectedCategory, selectedSource],
    () => resourceAPI.getSaved(null, { 
      category: selectedCategory, 
      source: selectedSource 
    }),
    { refetchOnWindowFocus: false }
  )

  // Remove resource mutation
  const removeMutation = useMutation(resourceAPI.removeSaved, {
    onSuccess: () => {
      toast.success('Resource removed from saved list')
      queryClient.invalidateQueries('savedResources')
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to remove resource')
    }
  })

  const handleRemoveResource = (resourceId) => {
    if (window.confirm('Are you sure you want to remove this resource from your saved list?')) {
      removeMutation.mutate(resourceId)
    }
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

  const savedResources = savedResourcesData?.data?.resources || []
  
  // Filter resources based on search query
  const filteredResources = savedResources.filter(resource =>
    resource.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    resource.skills?.some(skill => skill.toLowerCase().includes(searchQuery.toLowerCase()))
  )

  // Group resources by date
  const groupedResources = filteredResources.reduce((groups, resource) => {
    const date = new Date(resource.savedAt).toDateString()
    if (!groups[date]) {
      groups[date] = []
    }
    groups[date].push(resource)
    return groups
  }, {})

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Saved Resources</h1>
          <p className="text-gray-600 mt-1">
            Your bookmarked learning resources and materials
          </p>
        </div>
        <div className="flex items-center space-x-2 text-sm text-gray-500">
          <Bookmark className="w-4 h-4" />
          <span>{savedResources.length} saved resources</span>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="card">
        <div className="card-content space-y-4">
          {/* Search Bar */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input pl-10"
              placeholder="Search saved resources..."
            />
          </div>

          {/* Filters */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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

            <div className="flex items-end">
              <button
                onClick={() => {
                  setSelectedCategory('')
                  setSelectedSource('')
                  setSearchQuery('')
                }}
                className="btn-outline w-full"
              >
                <Filter className="w-4 h-4 mr-2" />
                Clear Filters
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Resources */}
      {filteredResources.length > 0 ? (
        <div className="space-y-6">
          {Object.entries(groupedResources).map(([date, resources]) => (
            <div key={date} className="space-y-4">
              {/* Date Header */}
              <div className="flex items-center space-x-2 text-sm text-gray-500">
                <Calendar className="w-4 h-4" />
                <span>{new Date(date).toLocaleDateString('en-US', { 
                  weekday: 'long', 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}</span>
              </div>

              {/* Resources Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {resources.map((resource, index) => (
                  <div key={resource._id || index} className="card hover-lift">
                    <div className="card-content">
                      {/* Header */}
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center space-x-2">
                          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getSourceColor(resource.source)}`}>
                            {getSourceIcon(resource.source)}
                            <span className="ml-1 capitalize">{resource.source}</span>
                          </span>
                        </div>
                        <button
                          onClick={() => handleRemoveResource(resource._id)}
                          disabled={removeMutation.isLoading}
                          className="p-1 text-gray-400 hover:text-danger-500 transition-colors"
                          title="Remove from saved"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Content */}
                      <div className="space-y-3">
                        <h4 className="font-medium text-gray-900 line-clamp-2">
                          {resource.title}
                        </h4>

                        {/* Category */}
                        <div className="flex items-center space-x-2">
                          <span className="badge badge-outline">
                            {resource.category}
                          </span>
                          <span className="text-xs text-gray-500">
                            Saved {new Date(resource.savedAt).toLocaleDateString()}
                          </span>
                        </div>

                        {/* Skills */}
                        {resource.skills && resource.skills.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {resource.skills.slice(0, 3).map((skill, skillIndex) => (
                              <span key={skillIndex} className="inline-flex items-center text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                                <Tag className="w-3 h-3 mr-1" />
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

                        {/* Actions */}
                        <div className="flex items-center justify-between pt-2">
                          <a
                            href={resource.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-primary btn-sm flex items-center"
                          >
                            <ExternalLink className="w-4 h-4 mr-1" />
                            Open
                          </a>
                          
                          <div className="text-xs text-gray-500">
                            {new Date(resource.savedAt).toLocaleTimeString('en-US', {
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* Empty State */
        <div className="card">
          <div className="card-content">
            <div className="text-center py-12">
              <Bookmark className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {savedResources.length === 0 ? 'No Saved Resources' : 'No Resources Found'}
              </h3>
              <p className="text-gray-600 mb-4">
                {savedResources.length === 0 
                  ? 'Start saving resources from the recommendations page to build your learning library.'
                  : 'Try adjusting your search terms or filters to find your saved resources.'
                }
              </p>
              {savedResources.length === 0 ? (
                <a href="/resources" className="btn-primary">
                  Browse Resources
                </a>
              ) : (
                <button
                  onClick={() => {
                    setSearchQuery('')
                    setSelectedCategory('')
                    setSelectedSource('')
                  }}
                  className="btn-outline"
                >
                  Clear Filters
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Statistics */}
      {savedResources.length > 0 && (
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Your Learning Statistics</h3>
          </div>
          <div className="card-content">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {/* Total Resources */}
              <div className="text-center p-4 bg-primary-50 rounded-lg">
                <div className="text-2xl font-bold text-primary-600">
                  {savedResources.length}
                </div>
                <div className="text-sm text-primary-700">Total Resources</div>
              </div>

              {/* Categories */}
              <div className="text-center p-4 bg-secondary-50 rounded-lg">
                <div className="text-2xl font-bold text-secondary-600">
                  {new Set(savedResources.map(r => r.category)).size}
                </div>
                <div className="text-sm text-secondary-700">Categories</div>
              </div>

              {/* Sources */}
              <div className="text-center p-4 bg-success-50 rounded-lg">
                <div className="text-2xl font-bold text-success-600">
                  {new Set(savedResources.map(r => r.source)).size}
                </div>
                <div className="text-sm text-success-700">Sources</div>
              </div>

              {/* Skills */}
              <div className="text-center p-4 bg-warning-50 rounded-lg">
                <div className="text-2xl font-bold text-warning-600">
                  {new Set(savedResources.flatMap(r => r.skills || [])).size}
                </div>
                <div className="text-sm text-warning-700">Skills Covered</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default SavedResources

import React, { useState } from 'react'
import { useQuery, useMutation } from 'react-query'
import { 
  Target, 
  Calendar, 
  CheckCircle, 
  Clock, 
  TrendingUp, 
  Award, 
  BookOpen, 
  Code, 
  Users, 
  Zap,
  Plus,
  Edit3,
  Play,
  Pause,
  RotateCcw
} from 'lucide-react'
import { trackerAPI } from '../../services/api'
import { useAuth } from '../../contexts/AuthContext'
import LoadingSpinner from '../../components/UI/LoadingSpinner'
import toast from 'react-hot-toast'

const PreparationTracker = () => {
  const [selectedPlan, setSelectedPlan] = useState('')
  const [showCreatePlan, setShowCreatePlan] = useState(false)
  const [newPlan, setNewPlan] = useState({
    name: '',
    targetRole: '',
    duration: 30,
    skills: []
  })
  const { user } = useAuth()

  // Fetch user progress
  const { data: progressData, isLoading, refetch } = useQuery(
    'userProgress',
    () => trackerAPI.getProgress(),
    { refetchOnWindowFocus: false }
  )

  // Fetch analytics
  const { data: analyticsData } = useQuery(
    'userAnalytics',
    () => trackerAPI.getAnalytics(),
    { refetchOnWindowFocus: false }
  )

  // Start plan mutation
  const startPlanMutation = useMutation(trackerAPI.startPlan, {
    onSuccess: (data) => {
      toast.success('Preparation plan started!')
      refetch()
      setShowCreatePlan(false)
      setNewPlan({ name: '', targetRole: '', duration: 30, skills: [] })
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to start plan')
    }
  })

  // Update progress mutation
  const updateProgressMutation = useMutation(trackerAPI.updateProgress, {
    onSuccess: () => {
      toast.success('Progress updated!')
      refetch()
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to update progress')
    }
  })

  // Complete task mutation
  const completeTaskMutation = useMutation(trackerAPI.completeTask, {
    onSuccess: (data) => {
      toast.success('Task completed!')
      if (data.data.achievement) {
        toast.success(`🎉 Achievement unlocked: ${data.data.achievement.name}!`)
      }
      refetch()
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to complete task')
    }
  })

  const handleStartPlan = () => {
    if (!newPlan.name || !newPlan.targetRole) {
      toast.error('Please fill in all required fields')
      return
    }
    startPlanMutation.mutate(newPlan)
  }

  const handleCompleteTask = (taskId, category) => {
    completeTaskMutation.mutate({ taskId, category })
  }

  const handleUpdateProgress = (category, increment = 1) => {
    updateProgressMutation.mutate({ category, increment })
  }

  const addSkill = (skill) => {
    if (skill && !newPlan.skills.includes(skill)) {
      setNewPlan(prev => ({
        ...prev,
        skills: [...prev.skills, skill]
      }))
    }
  }

  const removeSkill = (skillToRemove) => {
    setNewPlan(prev => ({
      ...prev,
      skills: prev.skills.filter(skill => skill !== skillToRemove)
    }))
  }

  const progress = progressData?.data || {}
  const analytics = analyticsData?.data || {}

  const getProgressPercentage = (current, target) => {
    return target > 0 ? Math.min((current / target) * 100, 100) : 0
  }

  const getStreakColor = (streak) => {
    if (streak >= 30) return 'text-purple-600'
    if (streak >= 14) return 'text-blue-600'
    if (streak >= 7) return 'text-green-600'
    return 'text-gray-600'
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Preparation Tracker</h1>
          <p className="text-gray-600 mt-1">
            Track your progress and stay motivated on your placement journey
          </p>
        </div>
        <button
          onClick={() => setShowCreatePlan(true)}
          className="btn-primary"
        >
          <Plus className="w-4 h-4 mr-2" />
          New Plan
        </button>
      </div>

      {/* Current Plan Overview */}
      {progress.currentPlan && (
        <div className="card">
          <div className="card-header">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="card-title flex items-center">
                  <Target className="w-5 h-5 mr-2 text-primary-500" />
                  {progress.currentPlan.name}
                </h3>
                <p className="card-description">
                  Target Role: {progress.currentPlan.targetRole} • 
                  Duration: {progress.currentPlan.duration} days
                </p>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-primary-600">
                  Day {progress.currentPlan.currentDay || 1}
                </div>
                <div className="text-sm text-gray-500">
                  of {progress.currentPlan.duration}
                </div>
              </div>
            </div>
          </div>
          <div className="card-content">
            <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
              <div 
                className="bg-gradient-to-r from-primary-500 to-secondary-500 h-2 rounded-full transition-all duration-300"
                style={{ 
                  width: `${getProgressPercentage(progress.currentPlan.currentDay, progress.currentPlan.duration)}%` 
                }}
              />
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-lg font-semibold text-gray-900">
                  {progress.currentPlan.completedTasks || 0}
                </div>
                <div className="text-sm text-gray-500">Tasks Completed</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-semibold text-gray-900">
                  {progress.currentPlan.skillsLearned || 0}
                </div>
                <div className="text-sm text-gray-500">Skills Learned</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-semibold text-gray-900">
                  {progress.currentPlan.resourcesCompleted || 0}
                </div>
                <div className="text-sm text-gray-500">Resources Done</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-semibold text-gray-900">
                  {progress.currentPlan.questionsAttempted || 0}
                </div>
                <div className="text-sm text-gray-500">Questions Solved</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="card">
          <div className="card-content">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Current Streak</p>
                <p className={`text-2xl font-bold ${getStreakColor(progress.streak || 0)}`}>
                  {progress.streak || 0} days
                </p>
              </div>
              <div className="w-12 h-12 bg-gradient-to-br from-orange-400 to-red-500 rounded-full flex items-center justify-center">
                <Zap className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-content">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total XP</p>
                <p className="text-2xl font-bold text-blue-600">
                  {progress.totalXP || 0}
                </p>
              </div>
              <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-content">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Level</p>
                <p className="text-2xl font-bold text-green-600">
                  {progress.level || 1}
                </p>
              </div>
              <div className="w-12 h-12 bg-gradient-to-br from-green-400 to-blue-500 rounded-full flex items-center justify-center">
                <Award className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-content">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Achievements</p>
                <p className="text-2xl font-bold text-purple-600">
                  {progress.achievements?.length || 0}
                </p>
              </div>
              <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-pink-500 rounded-full flex items-center justify-center">
                <Award className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Progress Categories */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Learning Progress</h3>
            <p className="card-description">Track your skill development</p>
          </div>
          <div className="card-content space-y-4">
            {[
              { key: 'technical', label: 'Technical Skills', icon: Code, target: 50 },
              { key: 'behavioral', label: 'Behavioral Skills', icon: Users, target: 20 },
              { key: 'aptitude', label: 'Aptitude', icon: BookOpen, target: 30 }
            ].map(({ key, label, icon: Icon, target }) => (
              <div key={key} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Icon className="w-4 h-4 text-gray-500" />
                    <span className="text-sm font-medium text-gray-700">{label}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-gray-500">
                      {progress[key] || 0} / {target}
                    </span>
                    <button
                      onClick={() => handleUpdateProgress(key)}
                      className="text-primary-600 hover:text-primary-700"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-gradient-to-r from-primary-500 to-secondary-500 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${getProgressPercentage(progress[key] || 0, target)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Recent Achievements</h3>
            <p className="card-description">Your latest accomplishments</p>
          </div>
          <div className="card-content">
            {progress.achievements && progress.achievements.length > 0 ? (
              <div className="space-y-3">
                {progress.achievements.slice(0, 5).map((achievement, index) => (
                  <div key={index} className="flex items-center space-x-3 p-3 bg-gradient-to-r from-primary-50 to-secondary-50 rounded-lg">
                    <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-full flex items-center justify-center">
                      <Award className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900">{achievement.name}</h4>
                      <p className="text-sm text-gray-600">{achievement.description}</p>
                      <p className="text-xs text-gray-500">
                        {new Date(achievement.unlockedAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Award className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No achievements yet</p>
                <p className="text-sm text-gray-500">Complete tasks to unlock achievements!</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Weekly Analytics */}
      {analytics.weeklyStats && (
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Weekly Analytics</h3>
            <p className="card-description">Your activity over the past week</p>
          </div>
          <div className="card-content">
            <div className="grid grid-cols-7 gap-2">
              {analytics.weeklyStats.map((day, index) => (
                <div key={index} className="text-center">
                  <div className="text-xs text-gray-500 mb-2">
                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][index]}
                  </div>
                  <div 
                    className={`w-full h-20 rounded ${
                      day.active ? 'bg-gradient-to-t from-primary-500 to-secondary-500' : 'bg-gray-200'
                    } flex items-end justify-center pb-2`}
                  >
                    <span className="text-xs text-white font-medium">
                      {day.tasksCompleted || 0}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Create Plan Modal */}
      {showCreatePlan && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Create New Plan</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Plan Name *
                </label>
                <input
                  type="text"
                  value={newPlan.name}
                  onChange={(e) => setNewPlan(prev => ({ ...prev, name: e.target.value }))}
                  className="input"
                  placeholder="e.g., Software Engineer Prep"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Target Role *
                </label>
                <input
                  type="text"
                  value={newPlan.targetRole}
                  onChange={(e) => setNewPlan(prev => ({ ...prev, targetRole: e.target.value }))}
                  className="input"
                  placeholder="e.g., Software Engineer"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Duration (days)
                </label>
                <input
                  type="number"
                  value={newPlan.duration}
                  onChange={(e) => setNewPlan(prev => ({ ...prev, duration: parseInt(e.target.value) }))}
                  className="input"
                  min="1"
                  max="365"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Skills to Focus On
                </label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {newPlan.skills.map((skill, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center bg-primary-100 text-primary-800 px-2 py-1 rounded text-sm"
                    >
                      {skill}
                      <button
                        onClick={() => removeSkill(skill)}
                        className="ml-1 text-primary-600 hover:text-primary-800"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
                <div className="flex space-x-2">
                  {['JavaScript', 'React', 'Node.js', 'Python', 'DSA', 'System Design'].map(skill => (
                    <button
                      key={skill}
                      onClick={() => addSkill(skill)}
                      className="text-xs bg-gray-100 hover:bg-gray-200 px-2 py-1 rounded"
                    >
                      + {skill}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex space-x-3 mt-6">
              <button
                onClick={() => setShowCreatePlan(false)}
                className="btn-outline flex-1"
              >
                Cancel
              </button>
              <button
                onClick={handleStartPlan}
                disabled={startPlanMutation.isLoading}
                className="btn-primary flex-1"
              >
                {startPlanMutation.isLoading ? (
                  <LoadingSpinner size="sm" />
                ) : (
                  'Start Plan'
                )}
              </button>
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

export default PreparationTracker

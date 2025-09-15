import React from 'react'
import { useQuery } from 'react-query'
import { 
  TrendingUp, 
  FileText, 
  Briefcase, 
  BookOpen, 
  MessageCircle, 
  Award, 
  Target, 
  Calendar,
  ChevronRight,
  Brain,
  Zap,
  Clock
} from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import { trackerAPI, notificationAPI, resumeAPI } from '../../services/api'
import LoadingSpinner from '../../components/UI/LoadingSpinner'

const Dashboard = () => {
  const { user } = useAuth()

  // Fetch user progress
  const { data: progressData, isLoading: progressLoading } = useQuery(
    'userProgress',
    () => trackerAPI.getProgress(),
    { refetchInterval: 60000 }
  )

  // Fetch daily challenge
  const { data: challengeData } = useQuery(
    'dailyChallenge',
    () => notificationAPI.getDailyChallenge(),
    { refetchInterval: 300000 }
  )

  // Fetch resume analysis
  const { data: resumeData } = useQuery(
    'resumeAnalysis',
    () => resumeAPI.getAnalysis(),
    { retry: false }
  )

  const progress = progressData?.data?.progress || {}
  const challenge = challengeData?.data?.challenge
  const resumeAnalysis = resumeData?.data?.analysis

  const quickActions = [
    {
      title: 'Upload Resume',
      description: 'Get AI-powered analysis',
      icon: FileText,
      href: '/resume',
      color: 'bg-blue-500',
      completed: !!resumeAnalysis
    },
    {
      title: 'Analyze Job Description',
      description: 'Find skill gaps',
      icon: Briefcase,
      href: '/job-description',
      color: 'bg-green-500'
    },
    {
      title: 'Get Resources',
      description: 'Personalized learning',
      icon: BookOpen,
      href: '/resources',
      color: 'bg-purple-500'
    },
    {
      title: 'Chat with AI',
      description: 'Ask questions',
      icon: MessageCircle,
      href: '/chat',
      color: 'bg-orange-500'
    }
  ]

  const stats = [
    {
      title: 'Tasks Completed',
      value: progress.tasksCompleted || 0,
      total: progress.totalTasks || 0,
      icon: Target,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50'
    },
    {
      title: 'Current Streak',
      value: progress.currentStreak || 0,
      suffix: 'days',
      icon: Award,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50'
    },
    {
      title: 'Progress',
      value: progress.progressPercentage || 0,
      suffix: '%',
      icon: TrendingUp,
      color: 'text-green-600',
      bgColor: 'bg-green-50'
    },
    {
      title: 'Plan Duration',
      value: progress.daysSinceStart || 0,
      suffix: 'days',
      icon: Calendar,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50'
    }
  ]

  if (progressLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-primary-500 to-secondary-500 rounded-xl p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold mb-2">
              Welcome back, {user?.name?.split(' ')[0] || 'User'}! 👋
            </h1>
            <p className="text-primary-100 mb-4">
              Ready to continue your placement preparation journey?
            </p>
            {progress.currentPlan && (
              <div className="flex items-center space-x-2 text-sm">
                <Target className="w-4 h-4" />
                <span>Current Plan: {progress.currentPlan}</span>
              </div>
            )}
          </div>
          <div className="hidden md:block">
            <Brain className="w-20 h-20 text-primary-200" />
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <div key={index} className="card hover-lift">
            <div className="card-content">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                  <div className="flex items-baseline space-x-1">
                    <p className="text-2xl font-bold text-gray-900">
                      {stat.value}
                      {stat.total && <span className="text-lg">/{stat.total}</span>}
                    </p>
                    {stat.suffix && (
                      <span className="text-sm text-gray-500">{stat.suffix}</span>
                    )}
                  </div>
                </div>
                <div className={`p-3 rounded-lg ${stat.bgColor}`}>
                  <stat.icon className={`w-6 h-6 ${stat.color}`} />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Actions */}
        <div className="lg:col-span-2">
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Quick Actions</h3>
              <p className="card-description">
                Get started with these essential features
              </p>
            </div>
            <div className="card-content">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {quickActions.map((action, index) => (
                  <a
                    key={index}
                    href={action.href}
                    className="group relative p-4 border border-gray-200 rounded-lg hover:border-primary-300 hover:shadow-md transition-all duration-200"
                  >
                    <div className="flex items-center space-x-3">
                      <div className={`p-2 rounded-lg ${action.color} text-white`}>
                        <action.icon className="w-5 h-5" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <h4 className="font-medium text-gray-900 group-hover:text-primary-600">
                            {action.title}
                          </h4>
                          {action.completed && (
                            <div className="w-2 h-2 bg-green-500 rounded-full" />
                          )}
                        </div>
                        <p className="text-sm text-gray-500">{action.description}</p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-primary-500" />
                    </div>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Daily Challenge & Recent Activity */}
        <div className="space-y-6">
          {/* Daily Challenge */}
          {challenge && (
            <div className="card">
              <div className="card-header">
                <div className="flex items-center space-x-2">
                  <Zap className="w-5 h-5 text-warning-500" />
                  <h3 className="card-title text-lg">Daily Challenge</h3>
                </div>
                <p className="card-description">
                  Test your skills and earn points
                </p>
              </div>
              <div className="card-content">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className={`badge badge-${challenge.difficulty === 'easy' ? 'success' : challenge.difficulty === 'medium' ? 'warning' : 'danger'}`}>
                      {challenge.difficulty}
                    </span>
                    <span className="text-sm text-gray-500 flex items-center">
                      <Clock className="w-4 h-4 mr-1" />
                      {challenge.timeLimit}min
                    </span>
                  </div>
                  <h4 className="font-medium text-gray-900">{challenge.title}</h4>
                  <p className="text-sm text-gray-600">{challenge.description}</p>
                  <div className="flex items-center justify-between pt-2">
                    <span className="text-sm font-medium text-primary-600">
                      {challenge.points} points
                    </span>
                    <a
                      href="/notifications"
                      className="btn-primary btn-sm"
                    >
                      {challenge.hasCompleted ? 'View Result' : 'Take Challenge'}
                    </a>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Resume Analysis Summary */}
          {resumeAnalysis && (
            <div className="card">
              <div className="card-header">
                <h3 className="card-title text-lg">Resume Analysis</h3>
              </div>
              <div className="card-content">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Overall Score</span>
                    <span className="text-lg font-bold text-primary-600">
                      {resumeAnalysis.score}/100
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-gradient-to-r from-primary-500 to-secondary-500 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${resumeAnalysis.score}%` }}
                    />
                  </div>
                  <div className="space-y-2">
                    <div className="text-sm">
                      <span className="text-green-600 font-medium">
                        {resumeAnalysis.strengths?.length || 0} Strengths
                      </span>
                      <span className="text-gray-400 mx-2">•</span>
                      <span className="text-orange-600 font-medium">
                        {resumeAnalysis.weaknesses?.length || 0} Areas to improve
                      </span>
                    </div>
                  </div>
                  <a
                    href="/resume"
                    className="btn-outline btn-sm w-full"
                  >
                    View Full Analysis
                  </a>
                </div>
              </div>
            </div>
          )}

          {/* Progress Overview */}
          <div className="card">
            <div className="card-header">
              <h3 className="card-title text-lg">This Week</h3>
            </div>
            <div className="card-content">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Learning Streak</span>
                  <div className="flex items-center space-x-1">
                    <Award className="w-4 h-4 text-warning-500" />
                    <span className="font-medium">{progress.currentStreak || 0} days</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Tasks Completed</span>
                  <span className="font-medium">
                    {progress.tasksCompleted || 0}/{progress.totalTasks || 0}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Plan Progress</span>
                  <span className="font-medium text-primary-600">
                    {progress.progressPercentage || 0}%
                  </span>
                </div>
                <a
                  href="/tracker"
                  className="btn-outline btn-sm w-full"
                >
                  View Detailed Progress
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Achievements */}
      {progress.achievements && progress.achievements.length > 0 && (
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Recent Achievements</h3>
            <p className="card-description">
              Celebrate your progress milestones
            </p>
          </div>
          <div className="card-content">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {progress.achievements.slice(0, 3).map((achievement, index) => (
                <div
                  key={index}
                  className={`p-4 rounded-lg border-2 ${
                    achievement.unlocked 
                      ? 'border-success-200 bg-success-50' 
                      : 'border-gray-200 bg-gray-50'
                  }`}
                >
                  <div className="text-center">
                    <div className="text-2xl mb-2">{achievement.icon}</div>
                    <h4 className="font-medium text-gray-900 mb-1">
                      {achievement.title}
                    </h4>
                    <p className="text-sm text-gray-600">
                      {achievement.description}
                    </p>
                    {achievement.unlocked && (
                      <span className="inline-block mt-2 text-xs font-medium text-success-600 bg-success-100 px-2 py-1 rounded-full">
                        Unlocked
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Dashboard

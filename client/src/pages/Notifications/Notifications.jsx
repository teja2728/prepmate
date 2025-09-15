import React, { useState } from 'react'
import { useQuery, useMutation } from 'react-query'
import { 
  Bell, 
  Check, 
  X, 
  Calendar, 
  Award, 
  MessageSquare, 
  TrendingUp, 
  Clock,
  Filter,
  MoreVertical,
  Trash2,
  CheckCircle
} from 'lucide-react'
import { notificationAPI } from '../../services/api'
import LoadingSpinner from '../../components/UI/LoadingSpinner'
import toast from 'react-hot-toast'

const Notifications = () => {
  const [filter, setFilter] = useState('all') // all, unread, read
  const [selectedType, setSelectedType] = useState('all') // all, challenge, achievement, reminder, system

  // Fetch notifications
  const { data: notificationsData, isLoading, refetch } = useQuery(
    'notifications',
    () => notificationAPI.getNotifications(),
    { refetchOnWindowFocus: false }
  )

  // Mark as read mutation
  const markAsReadMutation = useMutation(notificationAPI.markAsRead, {
    onSuccess: () => {
      refetch()
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to mark as read')
    }
  })

  // Mark all as read mutation
  const markAllAsReadMutation = useMutation(
    () => notificationAPI.markAllAsRead(),
    {
      onSuccess: () => {
        toast.success('All notifications marked as read')
        refetch()
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to mark all as read')
      }
    }
  )

  // Delete notification mutation
  const deleteNotificationMutation = useMutation(
    (id) => notificationAPI.deleteNotification(id),
    {
      onSuccess: () => {
        toast.success('Notification deleted')
        refetch()
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to delete notification')
      }
    }
  )

  const handleMarkAsRead = (notificationId) => {
    markAsReadMutation.mutate(notificationId)
  }

  const handleMarkAllAsRead = () => {
    markAllAsReadMutation.mutate()
  }

  const handleDeleteNotification = (notificationId) => {
    deleteNotificationMutation.mutate(notificationId)
  }

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'challenge':
        return <Calendar className="w-5 h-5 text-blue-500" />
      case 'achievement':
        return <Award className="w-5 h-5 text-yellow-500" />
      case 'reminder':
        return <Clock className="w-5 h-5 text-orange-500" />
      case 'system':
        return <Bell className="w-5 h-5 text-gray-500" />
      default:
        return <MessageSquare className="w-5 h-5 text-primary-500" />
    }
  }

  const getNotificationColor = (type) => {
    switch (type) {
      case 'challenge':
        return 'border-l-blue-500 bg-blue-50'
      case 'achievement':
        return 'border-l-yellow-500 bg-yellow-50'
      case 'reminder':
        return 'border-l-orange-500 bg-orange-50'
      case 'system':
        return 'border-l-gray-500 bg-gray-50'
      default:
        return 'border-l-primary-500 bg-primary-50'
    }
  }

  const notifications = notificationsData?.data?.notifications || []

  // Filter notifications
  const filteredNotifications = notifications.filter(notification => {
    const matchesReadStatus = filter === 'all' || 
      (filter === 'unread' && !notification.read) ||
      (filter === 'read' && notification.read)
    
    const matchesType = selectedType === 'all' || notification.type === selectedType

    return matchesReadStatus && matchesType
  })

  const unreadCount = notifications.filter(n => !n.read).length

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center">
            <Bell className="w-6 h-6 mr-3 text-primary-500" />
            Notifications
            {unreadCount > 0 && (
              <span className="ml-2 bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                {unreadCount}
              </span>
            )}
          </h1>
          <p className="text-gray-600 mt-1">
            Stay updated with your preparation progress and achievements
          </p>
        </div>
        {unreadCount > 0 && (
          <button
            onClick={handleMarkAllAsRead}
            disabled={markAllAsReadMutation.isLoading}
            className="btn-outline"
          >
            {markAllAsReadMutation.isLoading ? (
              <LoadingSpinner size="sm" />
            ) : (
              <>
                <CheckCircle className="w-4 h-4 mr-2" />
                Mark All Read
              </>
            )}
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="card">
        <div className="card-content">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center space-x-2">
              <Filter className="w-4 h-4 text-gray-500" />
              <span className="text-sm font-medium text-gray-700">Filter:</span>
            </div>
            
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-600">Status:</span>
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="text-sm border border-gray-300 rounded px-2 py-1"
              >
                <option value="all">All</option>
                <option value="unread">Unread</option>
                <option value="read">Read</option>
              </select>
            </div>

            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-600">Type:</span>
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="text-sm border border-gray-300 rounded px-2 py-1"
              >
                <option value="all">All Types</option>
                <option value="challenge">Daily Challenge</option>
                <option value="achievement">Achievement</option>
                <option value="reminder">Reminder</option>
                <option value="system">System</option>
              </select>
            </div>

            <div className="text-sm text-gray-500">
              {filteredNotifications.length} notification{filteredNotifications.length !== 1 ? 's' : ''}
            </div>
          </div>
        </div>
      </div>

      {/* Notifications List */}
      <div className="space-y-3">
        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <LoadingSpinner size="lg" />
          </div>
        ) : filteredNotifications.length > 0 ? (
          filteredNotifications.map((notification) => (
            <div
              key={notification._id}
              className={`card border-l-4 ${getNotificationColor(notification.type)} ${
                !notification.read ? 'shadow-md' : 'opacity-75'
              }`}
            >
              <div className="card-content">
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-3 flex-1">
                    <div className="flex-shrink-0 mt-1">
                      {getNotificationIcon(notification.type)}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2 mb-1">
                        <h3 className={`text-sm font-medium ${
                          !notification.read ? 'text-gray-900' : 'text-gray-700'
                        }`}>
                          {notification.title}
                        </h3>
                        {!notification.read && (
                          <div className="w-2 h-2 bg-primary-500 rounded-full"></div>
                        )}
                      </div>
                      
                      <p className={`text-sm ${
                        !notification.read ? 'text-gray-700' : 'text-gray-600'
                      } mb-2`}>
                        {notification.message}
                      </p>
                      
                      <div className="flex items-center space-x-4 text-xs text-gray-500">
                        <span className="flex items-center space-x-1">
                          <Clock className="w-3 h-3" />
                          <span>{new Date(notification.createdAt).toLocaleString()}</span>
                        </span>
                        
                        <span className="capitalize bg-gray-100 px-2 py-1 rounded">
                          {notification.type}
                        </span>
                        
                        {notification.priority && (
                          <span className={`px-2 py-1 rounded text-xs ${
                            notification.priority === 'high' 
                              ? 'bg-red-100 text-red-800'
                              : notification.priority === 'medium'
                              ? 'bg-yellow-100 text-yellow-800'
                              : 'bg-green-100 text-green-800'
                          }`}>
                            {notification.priority} priority
                          </span>
                        )}
                      </div>

                      {/* Action Data */}
                      {notification.actionData && (
                        <div className="mt-3 p-3 bg-white rounded border">
                          {notification.type === 'challenge' && notification.actionData.challenge && (
                            <div>
                              <h4 className="font-medium text-gray-900 mb-2">Daily Challenge</h4>
                              <p className="text-sm text-gray-700 mb-2">
                                {notification.actionData.challenge.question}
                              </p>
                              <div className="flex flex-wrap gap-2">
                                {notification.actionData.challenge.options?.map((option, index) => (
                                  <span key={index} className="text-xs bg-gray-100 px-2 py-1 rounded">
                                    {String.fromCharCode(65 + index)}. {option}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}
                          
                          {notification.type === 'achievement' && notification.actionData.achievement && (
                            <div className="flex items-center space-x-3">
                              <Award className="w-8 h-8 text-yellow-500" />
                              <div>
                                <h4 className="font-medium text-gray-900">
                                  {notification.actionData.achievement.name}
                                </h4>
                                <p className="text-sm text-gray-600">
                                  {notification.actionData.achievement.description}
                                </p>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center space-x-2 ml-4">
                    {!notification.read && (
                      <button
                        onClick={() => handleMarkAsRead(notification._id)}
                        disabled={markAsReadMutation.isLoading}
                        className="p-1 text-gray-400 hover:text-green-600 transition-colors"
                        title="Mark as read"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                    )}
                    
                    <button
                      onClick={() => handleDeleteNotification(notification._id)}
                      disabled={deleteNotificationMutation.isLoading}
                      className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                      title="Delete notification"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="card">
            <div className="card-content">
              <div className="text-center py-12">
                <Bell className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  {filter === 'unread' ? 'No Unread Notifications' : 'No Notifications'}
                </h3>
                <p className="text-gray-600">
                  {filter === 'unread' 
                    ? "You're all caught up! No unread notifications."
                    : "You don't have any notifications yet. Start using PrepMate to receive updates!"
                  }
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Quick Stats */}
      {notifications.length > 0 && (
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Notification Summary</h3>
          </div>
          <div className="card-content">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900">{notifications.length}</div>
                <div className="text-sm text-gray-500">Total</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-red-600">{unreadCount}</div>
                <div className="text-sm text-gray-500">Unread</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">
                  {notifications.filter(n => n.type === 'challenge').length}
                </div>
                <div className="text-sm text-gray-500">Challenges</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-yellow-600">
                  {notifications.filter(n => n.type === 'achievement').length}
                </div>
                <div className="text-sm text-gray-500">Achievements</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Notifications

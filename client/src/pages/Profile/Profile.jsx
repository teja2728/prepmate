import React, { useState } from 'react'
import { useQuery, useMutation } from 'react-query'
import { 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Briefcase, 
  GraduationCap, 
  Calendar, 
  Edit3, 
  Save, 
  X,
  Camera,
  Award,
  Target,
  TrendingUp,
  Clock
} from 'lucide-react'
import { authAPI } from '../../services/api'
import { useAuth } from '../../contexts/AuthContext'
import LoadingSpinner from '../../components/UI/LoadingSpinner'
import toast from 'react-hot-toast'

const Profile = () => {
  const { user, updateUser } = useAuth()
  const [isEditing, setIsEditing] = useState(false)
  const [editForm, setEditForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    location: user?.location || '',
    profile: {
      targetRole: user?.profile?.targetRole || '',
      experience: user?.profile?.experience || 'fresher',
      skills: user?.profile?.skills || [],
      education: user?.profile?.education || '',
      bio: user?.profile?.bio || ''
    }
  })
  const [newSkill, setNewSkill] = useState('')

  // Fetch user profile
  const { data: profileData, isLoading, refetch } = useQuery(
    'userProfile',
    () => authAPI.getProfile(),
    { 
      refetchOnWindowFocus: false,
      initialData: { data: { user } }
    }
  )

  // Update profile mutation
  const updateProfileMutation = useMutation(authAPI.updateProfile, {
    onSuccess: (data) => {
      toast.success('Profile updated successfully!')
      updateUser(data.data.user)
      setIsEditing(false)
      refetch()
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to update profile')
    }
  })

  const handleSave = () => {
    updateProfileMutation.mutate(editForm)
  }

  const handleCancel = () => {
    setEditForm({
      name: user?.name || '',
      email: user?.email || '',
      phone: user?.phone || '',
      location: user?.location || '',
      profile: {
        targetRole: user?.profile?.targetRole || '',
        experience: user?.profile?.experience || 'fresher',
        skills: user?.profile?.skills || [],
        education: user?.profile?.education || '',
        bio: user?.profile?.bio || ''
      }
    })
    setIsEditing(false)
  }

  const addSkill = () => {
    if (newSkill.trim() && !editForm.profile.skills.includes(newSkill.trim())) {
      setEditForm(prev => ({
        ...prev,
        profile: {
          ...prev.profile,
          skills: [...prev.profile.skills, newSkill.trim()]
        }
      }))
      setNewSkill('')
    }
  }

  const removeSkill = (skillToRemove) => {
    setEditForm(prev => ({
      ...prev,
      profile: {
        ...prev.profile,
        skills: prev.profile.skills.filter(skill => skill !== skillToRemove)
      }
    }))
  }

  const currentUser = profileData?.data?.user || user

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
          <h1 className="text-2xl font-bold text-gray-900">Profile</h1>
          <p className="text-gray-600 mt-1">
            Manage your personal information and preferences
          </p>
        </div>
        {!isEditing ? (
          <button
            onClick={() => setIsEditing(true)}
            className="btn-primary"
          >
            <Edit3 className="w-4 h-4 mr-2" />
            Edit Profile
          </button>
        ) : (
          <div className="flex space-x-2">
            <button
              onClick={handleCancel}
              className="btn-outline"
            >
              <X className="w-4 h-4 mr-2" />
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={updateProfileMutation.isLoading}
              className="btn-primary"
            >
              {updateProfileMutation.isLoading ? (
                <LoadingSpinner size="sm" />
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Save Changes
                </>
              )}
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Card */}
        <div className="lg:col-span-1">
          <div className="card">
            <div className="card-content text-center">
              {/* Profile Picture */}
              <div className="relative inline-block mb-4">
                <div className="w-24 h-24 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-full flex items-center justify-center text-white text-2xl font-bold">
                  {currentUser?.name?.charAt(0)?.toUpperCase() || 'U'}
                </div>
                {isEditing && (
                  <button className="absolute bottom-0 right-0 w-8 h-8 bg-white rounded-full shadow-lg flex items-center justify-center border-2 border-gray-200 hover:bg-gray-50">
                    <Camera className="w-4 h-4 text-gray-600" />
                  </button>
                )}
              </div>

              {/* Basic Info */}
              <div className="space-y-2">
                {isEditing ? (
                  <input
                    type="text"
                    value={editForm.name}
                    onChange={(e) => setEditForm(prev => ({ ...prev, name: e.target.value }))}
                    className="input text-center font-semibold"
                    placeholder="Full Name"
                  />
                ) : (
                  <h2 className="text-xl font-semibold text-gray-900">{currentUser?.name}</h2>
                )}

                {isEditing ? (
                  <input
                    type="email"
                    value={editForm.email}
                    onChange={(e) => setEditForm(prev => ({ ...prev, email: e.target.value }))}
                    className="input text-center"
                    placeholder="Email"
                  />
                ) : (
                  <p className="text-gray-600 flex items-center justify-center">
                    <Mail className="w-4 h-4 mr-2" />
                    {currentUser?.email}
                  </p>
                )}

                {isEditing ? (
                  <input
                    type="text"
                    value={editForm.profile.targetRole}
                    onChange={(e) => setEditForm(prev => ({ 
                      ...prev, 
                      profile: { ...prev.profile, targetRole: e.target.value }
                    }))}
                    className="input text-center"
                    placeholder="Target Role"
                  />
                ) : (
                  currentUser?.profile?.targetRole && (
                    <p className="text-primary-600 font-medium flex items-center justify-center">
                      <Target className="w-4 h-4 mr-2" />
                      {currentUser.profile.targetRole}
                    </p>
                  )
                )}
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 gap-4 mt-6 pt-6 border-t border-gray-200">
                <div className="text-center">
                  <div className="text-lg font-semibold text-gray-900">
                    {currentUser?.progress?.level || 1}
                  </div>
                  <div className="text-sm text-gray-500">Level</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-semibold text-gray-900">
                    {currentUser?.progress?.totalXP || 0}
                  </div>
                  <div className="text-sm text-gray-500">Total XP</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-semibold text-gray-900">
                    {currentUser?.progress?.streak || 0}
                  </div>
                  <div className="text-sm text-gray-500">Day Streak</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-semibold text-gray-900">
                    {currentUser?.progress?.achievements?.length || 0}
                  </div>
                  <div className="text-sm text-gray-500">Achievements</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Profile Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Personal Information */}
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Personal Information</h3>
            </div>
            <div className="card-content space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Phone Number
                  </label>
                  {isEditing ? (
                    <input
                      type="tel"
                      value={editForm.phone}
                      onChange={(e) => setEditForm(prev => ({ ...prev, phone: e.target.value }))}
                      className="input"
                      placeholder="Phone Number"
                    />
                  ) : (
                    <div className="flex items-center text-gray-900">
                      <Phone className="w-4 h-4 mr-2 text-gray-500" />
                      {currentUser?.phone || 'Not provided'}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Location
                  </label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editForm.location}
                      onChange={(e) => setEditForm(prev => ({ ...prev, location: e.target.value }))}
                      className="input"
                      placeholder="City, Country"
                    />
                  ) : (
                    <div className="flex items-center text-gray-900">
                      <MapPin className="w-4 h-4 mr-2 text-gray-500" />
                      {currentUser?.location || 'Not provided'}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Experience Level
                  </label>
                  {isEditing ? (
                    <select
                      value={editForm.profile.experience}
                      onChange={(e) => setEditForm(prev => ({ 
                        ...prev, 
                        profile: { ...prev.profile, experience: e.target.value }
                      }))}
                      className="input"
                    >
                      <option value="fresher">Fresher</option>
                      <option value="0-1">0-1 Years</option>
                      <option value="1-3">1-3 Years</option>
                      <option value="3-5">3-5 Years</option>
                      <option value="5+">5+ Years</option>
                    </select>
                  ) : (
                    <div className="flex items-center text-gray-900">
                      <Briefcase className="w-4 h-4 mr-2 text-gray-500" />
                      {currentUser?.profile?.experience || 'Not specified'}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Education
                  </label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editForm.profile.education}
                      onChange={(e) => setEditForm(prev => ({ 
                        ...prev, 
                        profile: { ...prev.profile, education: e.target.value }
                      }))}
                      className="input"
                      placeholder="e.g., B.Tech Computer Science"
                    />
                  ) : (
                    <div className="flex items-center text-gray-900">
                      <GraduationCap className="w-4 h-4 mr-2 text-gray-500" />
                      {currentUser?.profile?.education || 'Not provided'}
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Bio
                </label>
                {isEditing ? (
                  <textarea
                    value={editForm.profile.bio}
                    onChange={(e) => setEditForm(prev => ({ 
                      ...prev, 
                      profile: { ...prev.profile, bio: e.target.value }
                    }))}
                    className="input"
                    rows="3"
                    placeholder="Tell us about yourself..."
                  />
                ) : (
                  <p className="text-gray-900">
                    {currentUser?.profile?.bio || 'No bio provided'}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Skills */}
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Skills</h3>
            </div>
            <div className="card-content">
              {isEditing && (
                <div className="flex space-x-2 mb-4">
                  <input
                    type="text"
                    value={newSkill}
                    onChange={(e) => setNewSkill(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && addSkill()}
                    className="input flex-1"
                    placeholder="Add a skill..."
                  />
                  <button
                    onClick={addSkill}
                    className="btn-primary"
                  >
                    Add
                  </button>
                </div>
              )}

              <div className="flex flex-wrap gap-2">
                {(isEditing ? editForm.profile.skills : currentUser?.profile?.skills || []).map((skill, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center bg-primary-100 text-primary-800 px-3 py-1 rounded-full text-sm"
                  >
                    {skill}
                    {isEditing && (
                      <button
                        onClick={() => removeSkill(skill)}
                        className="ml-2 text-primary-600 hover:text-primary-800"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    )}
                  </span>
                ))}
                {(!currentUser?.profile?.skills || currentUser.profile.skills.length === 0) && !isEditing && (
                  <p className="text-gray-500">No skills added yet</p>
                )}
              </div>
            </div>
          </div>

          {/* Recent Achievements */}
          {currentUser?.progress?.achievements && currentUser.progress.achievements.length > 0 && (
            <div className="card">
              <div className="card-header">
                <h3 className="card-title">Recent Achievements</h3>
              </div>
              <div className="card-content">
                <div className="space-y-3">
                  {currentUser.progress.achievements.slice(0, 3).map((achievement, index) => (
                    <div key={index} className="flex items-center space-x-3 p-3 bg-gradient-to-r from-primary-50 to-secondary-50 rounded-lg">
                      <Award className="w-8 h-8 text-yellow-500" />
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900">{achievement.name}</h4>
                        <p className="text-sm text-gray-600">{achievement.description}</p>
                        <p className="text-xs text-gray-500 flex items-center mt-1">
                          <Calendar className="w-3 h-3 mr-1" />
                          {new Date(achievement.unlockedAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Account Information */}
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Account Information</h3>
            </div>
            <div className="card-content">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Member Since
                  </label>
                  <div className="flex items-center text-gray-900">
                    <Calendar className="w-4 h-4 mr-2 text-gray-500" />
                    {new Date(currentUser?.createdAt).toLocaleDateString()}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Last Active
                  </label>
                  <div className="flex items-center text-gray-900">
                    <Clock className="w-4 h-4 mr-2 text-gray-500" />
                    {new Date(currentUser?.lastLogin || currentUser?.updatedAt).toLocaleDateString()}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Profile

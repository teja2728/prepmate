import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './contexts/AuthContext'
import Layout from './components/Layout/Layout'
import ProtectedRoute from './components/Auth/ProtectedRoute'

// Auth Pages
import Login from './pages/Auth/Login'
import Register from './pages/Auth/Register'

// Main Pages
import Dashboard from './pages/Dashboard/Dashboard'
import ResumeAnalyzer from './pages/Resume/ResumeAnalyzer'
import JobDescriptionAnalyzer from './pages/JobDescription/JobDescriptionAnalyzer'
import ResourceRecommendations from './pages/Resources/ResourceRecommendations'
import SavedResources from './pages/Resources/SavedResources'
import ChatBot from './pages/Chat/ChatBot'
import PreviousYearQuestions from './pages/Questions/PreviousYearQuestions'
import PreparationTracker from './pages/Tracker/PreparationTracker'
import Notifications from './pages/Notifications/Notifications'
import Profile from './pages/Profile/Profile'

// Loading component
import LoadingSpinner from './components/UI/LoadingSpinner'

function App() {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-bg">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Routes>
        {/* Public Routes */}
        <Route 
          path="/login" 
          element={!user ? <Login /> : <Navigate to="/dashboard" replace />} 
        />
        <Route 
          path="/register" 
          element={!user ? <Register /> : <Navigate to="/dashboard" replace />} 
        />

        {/* Protected Routes */}
        <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="resume" element={<ResumeAnalyzer />} />
          <Route path="job-description" element={<JobDescriptionAnalyzer />} />
          <Route path="resources" element={<ResourceRecommendations />} />
          <Route path="saved-resources" element={<SavedResources />} />
          <Route path="chat" element={<ChatBot />} />
          <Route path="questions" element={<PreviousYearQuestions />} />
          <Route path="tracker" element={<PreparationTracker />} />
          <Route path="notifications" element={<Notifications />} />
          <Route path="profile" element={<Profile />} />
        </Route>

        {/* Catch all route */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </div>
  )
}

export default App

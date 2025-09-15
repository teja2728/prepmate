import React, { useState, useRef, useEffect } from 'react'
import { useQuery, useMutation } from 'react-query'
import { 
  Send, 
  Bot, 
  User, 
  Lightbulb, 
  MessageCircle, 
  BookOpen, 
  Briefcase,
  Copy,
  ThumbsUp,
  ThumbsDown
} from 'lucide-react'
import { chatAPI } from '../../services/api'
import { useAuth } from '../../contexts/AuthContext'
import LoadingSpinner from '../../components/UI/LoadingSpinner'
import toast from 'react-hot-toast'

const ChatBot = () => {
  const [messages, setMessages] = useState([
    {
      id: 1,
      type: 'bot',
      content: "Hello! I'm PrepMate AI, your placement preparation assistant. I can help you with interview questions, career advice, technical concepts, and more. How can I assist you today?",
      timestamp: new Date()
    }
  ])
  const [inputMessage, setInputMessage] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const messagesEndRef = useRef(null)
  const { user } = useAuth()

  // Fetch chat suggestions
  const { data: suggestionsData } = useQuery(
    'chatSuggestions',
    () => chatAPI.getSuggestions(),
    { refetchOnWindowFocus: false }
  )

  // Send message mutation
  const sendMessageMutation = useMutation(chatAPI.sendMessage, {
    onSuccess: (data) => {
      const botMessage = {
        id: Date.now() + 1,
        type: 'bot',
        content: data.data.message,
        timestamp: new Date()
      }
      setMessages(prev => [...prev, botMessage])
      setIsTyping(false)
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to send message')
      setIsTyping(false)
    }
  })

  // Explain concept mutation
  const explainMutation = useMutation(chatAPI.explainConcept, {
    onSuccess: (data) => {
      const botMessage = {
        id: Date.now() + 1,
        type: 'bot',
        content: data.data.explanation,
        timestamp: new Date(),
        concept: data.data.concept
      }
      setMessages(prev => [...prev, botMessage])
      setIsTyping(false)
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to explain concept')
      setIsTyping(false)
    }
  })

  // Career advice mutation
  const careerAdviceMutation = useMutation(chatAPI.getCareerAdvice, {
    onSuccess: (data) => {
      const botMessage = {
        id: Date.now() + 1,
        type: 'bot',
        content: data.data.advice,
        timestamp: new Date(),
        category: 'career-advice'
      }
      setMessages(prev => [...prev, botMessage])
      setIsTyping(false)
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to get career advice')
      setIsTyping(false)
    }
  })

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSendMessage = () => {
    if (!inputMessage.trim()) return

    const userMessage = {
      id: Date.now(),
      type: 'user',
      content: inputMessage,
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    setIsTyping(true)
    
    // Determine message type and send appropriate request
    const message = inputMessage.toLowerCase()
    
    if (message.includes('explain') || message.includes('what is') || message.includes('define')) {
      // Extract concept to explain
      const concept = inputMessage.replace(/explain|what is|define/gi, '').trim()
      explainMutation.mutate({ concept, level: 'beginner' })
    } else if (message.includes('career') || message.includes('job') || message.includes('advice')) {
      careerAdviceMutation.mutate({ 
        question: inputMessage, 
        careerStage: user?.profile?.experience || 'fresher' 
      })
    } else {
      // Regular chat message
      const context = `User is ${user?.name}, targeting ${user?.profile?.targetRole || 'software development'} role`
      sendMessageMutation.mutate({ message: inputMessage, context })
    }

    setInputMessage('')
  }

  const handleSuggestionClick = (suggestion) => {
    setInputMessage(suggestion)
  }

  const handleCopyMessage = (content) => {
    navigator.clipboard.writeText(content)
    toast.success('Message copied to clipboard')
  }

  const suggestions = suggestionsData?.data?.suggestions || []

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 p-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-full flex items-center justify-center">
            <Bot className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-gray-900">PrepMate AI Assistant</h1>
            <p className="text-sm text-gray-500">
              Your AI-powered placement preparation companion
            </p>
          </div>
        </div>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`flex space-x-3 max-w-3xl ${message.type === 'user' ? 'flex-row-reverse space-x-reverse' : ''}`}>
              {/* Avatar */}
              <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                message.type === 'user' 
                  ? 'bg-primary-500 text-white' 
                  : 'bg-gradient-to-br from-primary-500 to-secondary-500 text-white'
              }`}>
                {message.type === 'user' ? (
                  <User className="w-4 h-4" />
                ) : (
                  <Bot className="w-4 h-4" />
                )}
              </div>

              {/* Message Content */}
              <div className={`rounded-lg p-4 ${
                message.type === 'user'
                  ? 'bg-primary-500 text-white'
                  : 'bg-white border border-gray-200 shadow-sm'
              }`}>
                <div className="prose prose-sm max-w-none">
                  <div className="whitespace-pre-wrap">{message.content}</div>
                </div>
                
                {/* Message Actions */}
                <div className="flex items-center justify-between mt-3 pt-2 border-t border-gray-200">
                  <span className="text-xs text-gray-500">
                    {message.timestamp.toLocaleTimeString()}
                  </span>
                  {message.type === 'bot' && (
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleCopyMessage(message.content)}
                        className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
                        title="Copy message"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                      <button
                        className="p-1 text-gray-400 hover:text-green-600 transition-colors"
                        title="Helpful"
                      >
                        <ThumbsUp className="w-4 h-4" />
                      </button>
                      <button
                        className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                        title="Not helpful"
                      >
                        <ThumbsDown className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}

        {/* Typing Indicator */}
        {isTyping && (
          <div className="flex justify-start">
            <div className="flex space-x-3 max-w-3xl">
              <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-full flex items-center justify-center">
                <Bot className="w-4 h-4 text-white" />
              </div>
              <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
                <div className="flex items-center space-x-2">
                  <LoadingSpinner size="sm" />
                  <span className="text-gray-500">PrepMate is thinking...</span>
                </div>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggestions */}
      {suggestions.length > 0 && messages.length <= 1 && (
        <div className="p-4 bg-white border-t border-gray-200">
          <h3 className="text-sm font-medium text-gray-700 mb-3 flex items-center">
            <Lightbulb className="w-4 h-4 mr-2" />
            Suggested Questions
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {suggestions.slice(0, 4).map((suggestion, index) => (
              <button
                key={index}
                onClick={() => handleSuggestionClick(suggestion)}
                className="text-left p-3 text-sm bg-gray-50 hover:bg-gray-100 rounded-lg border border-gray-200 transition-colors"
              >
                {suggestion}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input Area */}
      <div className="p-4 bg-white border-t border-gray-200">
        <div className="flex space-x-4">
          <div className="flex-1 relative">
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder="Ask me anything about interviews, career advice, technical concepts..."
              className="input pr-12"
              disabled={isTyping}
            />
            <div className="absolute inset-y-0 right-0 flex items-center pr-3">
              <MessageCircle className="w-5 h-5 text-gray-400" />
            </div>
          </div>
          <button
            onClick={handleSendMessage}
            disabled={!inputMessage.trim() || isTyping}
            className="btn-primary"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>

        {/* Quick Actions */}
        <div className="flex items-center space-x-4 mt-3">
          <span className="text-xs text-gray-500">Quick actions:</span>
          <button
            onClick={() => setInputMessage('Explain React hooks')}
            className="text-xs text-primary-600 hover:text-primary-700 flex items-center space-x-1"
          >
            <BookOpen className="w-3 h-3" />
            <span>Explain Concept</span>
          </button>
          <button
            onClick={() => setInputMessage('How do I prepare for technical interviews?')}
            className="text-xs text-primary-600 hover:text-primary-700 flex items-center space-x-1"
          >
            <Briefcase className="w-3 h-3" />
            <span>Interview Tips</span>
          </button>
          <button
            onClick={() => setInputMessage('What skills should I learn for my target role?')}
            className="text-xs text-primary-600 hover:text-primary-700 flex items-center space-x-1"
          >
            <Lightbulb className="w-3 h-3" />
            <span>Career Advice</span>
          </button>
        </div>
      </div>
    </div>
  )
}

export default ChatBot

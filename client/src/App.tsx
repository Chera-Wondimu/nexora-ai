
import { useState, useRef, useEffect } from 'react'
import {
  MessageSquare, Plus, Search, Settings, Sparkles,
  Send, Paperclip, Mic, Menu, X, Bot, User,
  PanelLeftClose, Sun, Moon, Trash2, ArrowUpRight
} from 'lucide-react'
import './App.css'

type Message = {
  id: number
  role: 'user' | 'assistant'
  content: string
}

type Conversation = {
  id: number
  title: string
  messages: Message[]
}

type ChatApiResponse = {
  success: boolean
  message: string
  data?: {
    userMessage: string
    status: string
  }
}

const API_URL = 'http://localhost:5000/api'

const suggestions = [
  {
    icon: '💡',
    title: 'Explain something',
    description: 'Break down complex topics into simple ideas.',
    prompt: 'Explain artificial intelligence in simple terms.'
  },
  {
    icon: '💻',
    title: 'Write code',
    description: 'Get help with programming and debugging.',
    prompt: 'Help me understand how REST APIs work.'
  },
  {
    icon: '✍️',
    title: 'Write something',
    description: 'Create emails, articles, and creative content.',
    prompt: 'Help me write a professional email.'
  },
  {
    icon: '📚',
    title: 'Learn something',
    description: 'Explore new topics and build your knowledge.',
    prompt: 'Give me a roadmap to learn backend development.'
  }
]

function App() {
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [activeId, setActiveId] = useState<number | null>(null)
  const [input, setInput] = useState('')
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [darkMode, setDarkMode] = useState(true)
  const [loading, setLoading] = useState(false)

  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  const activeConversation = conversations.find(c => c.id === activeId)
  const messages = activeConversation?.messages ?? []

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const createChat = () => {
    setActiveId(null)
    setInput('')
    inputRef.current?.focus()
    setSidebarOpen(false)
  }

  const sendMessage = async (text = input) => {
    const content = text.trim()

    if (!content || loading) return

    const id = Date.now()
    const conversationId = activeId ?? id

    const userMessage: Message = {
      id,
      role: 'user',
      content
    }

    setConversations(previous => {
      const existing = previous.find(c => c.id === conversationId)

      if (existing) {
        return previous.map(c =>
          c.id === conversationId
            ? { ...c, messages: [...c.messages, userMessage] }
            : c
        )
      }

      return [{
        id: conversationId,
        title: content.length > 32
          ? content.slice(0, 32) + '...'
          : content,
        messages: [userMessage]
      }, ...previous]
    })

    setActiveId(conversationId)
    setInput('')
    setLoading(true)

    try {
      const response = await fetch(`${API_URL}/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          message: content
        })
      })

      const result: ChatApiResponse = await response.json()

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Something went wrong.')
      }

      const reply: Message = {
        id: Date.now(),
        role: 'assistant',
        content: `${result.message}\n\nYour message reached the Chat-bot backend successfully.\n\nAI-generated answers will be added in the next development phase.`
      }

      setConversations(previous =>
        previous.map(c =>
          c.id === conversationId
            ? { ...c, messages: [...c.messages, reply] }
            : c
        )
      )
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : 'Unable to connect to the server.'

      const reply: Message = {
        id: Date.now(),
        role: 'assistant',
        content: `Sorry, I couldn't reach the backend.\n\n${errorMessage}\n\nPlease make sure your server is running on port 5000.`
      }

      setConversations(previous =>
        previous.map(c =>
          c.id === conversationId
            ? { ...c, messages: [...c.messages, reply] }
            : c
        )
      )
    } finally {
      setLoading(false)
    }
  }

  const deleteChat = (id: number) => {
    setConversations(previous => previous.filter(c => c.id !== id))

    if (activeId === id) {
      setActiveId(null)
    }
  }

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLTextAreaElement>
  ) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  return (
    <div className={`app ${darkMode ? 'dark' : 'light'}`}>

      {sidebarOpen && (
        <div
          className="mobile-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`sidebar ${sidebarOpen ? 'sidebar-open' : 'sidebar-closed'}`}>
        <div className="sidebar-top">
          <div className="brand">
            <div className="brand-icon">
              <Sparkles size={21} />
            </div>
            <span>Chat<span className="brand-accent">-bot</span></span>
          </div>

          <button
            className="icon-button sidebar-close"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={19} />
          </button>
        </div>

        <button className="new-chat-button" onClick={createChat}>
          <Plus size={19} />
          <span>New chat</span>
          <span className="shortcut">⌘ K</span>
        </button>

        <div className="sidebar-search">
          <Search size={17} />
          <input placeholder="Search conversations..." />
        </div>

        <div className="history-heading">YOUR CONVERSATIONS</div>

        <div className="conversation-list">
          {conversations.length === 0 ? (
            <div className="empty-history">
              Your conversations will appear here.
            </div>
          ) : (
            conversations.map(chat => (
              <div
                key={chat.id}
                className={`history-item ${activeId === chat.id ? 'history-active' : ''}`}
              >
                <button onClick={() => setActiveId(chat.id)}>
                  <MessageSquare size={16} />
                  <span>{chat.title}</span>
                </button>

                <button
                  className="delete-chat"
                  title="Delete conversation"
                  onClick={() => deleteChat(chat.id)}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))
          )}
        </div>

        <div className="sidebar-bottom">
          <button
            className="sidebar-link"
            onClick={() => setDarkMode(!darkMode)}
          >
            {darkMode ? <Sun size={18} /> : <Moon size={18} />}
            <span>
              {darkMode ? 'Light appearance' : 'Dark appearance'}
            </span>
          </button>

          <button className="sidebar-link">
            <Settings size={18} />
            <span>Settings</span>
          </button>

          <div className="profile">
            <div className="avatar profile-avatar">U</div>
            <div className="profile-info">
              <strong>Guest User</strong>
              <span>Free plan</span>
            </div>
            <Settings size={17} className="profile-settings" />
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="icon-button"
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              {sidebarOpen
                ? <PanelLeftClose size={20} />
                : <Menu size={20} />}
            </button>

            <span className="topbar-title">AI Assistant</span>

            <span className="status-indicator">
              <span />
              API mode
            </span>
          </div>

          <button className="topbar-model">
            <Sparkles size={15} />
            Chat-bot AI
          </button>
        </header>

        <section className={`chat-area ${messages.length ? 'has-messages' : ''}`}>
          {messages.length === 0 ? (
            <div className="welcome-section">
              <div className="welcome-icon">
                <Sparkles size={28} />
              </div>

              <div className="welcome-label">YOUR AI COMPANION</div>

              <h1>
                How can I help you <span>today?</span>
              </h1>

              <p className="welcome-description">
                Ask me anything. Let's explore ideas, solve problems,
                and create something amazing together.
              </p>

              <div className="suggestion-grid">
                {suggestions.map(item => (
                  <button
                    className="suggestion-card"
                    key={item.title}
                    onClick={() => sendMessage(item.prompt)}
                  >
                    <span className="suggestion-icon">{item.icon}</span>
                    <strong>{item.title}</strong>
                    <span className="suggestion-description">
                      {item.description}
                    </span>
                    <ArrowUpRight size={16} className="suggestion-arrow" />
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="messages-container">
              {messages.map(message => (
                <div
                  className={`message-row ${message.role}`}
                  key={message.id}
                >
                  <div className={`avatar ${message.role}-avatar`}>
                    {message.role === 'assistant'
                      ? <Bot size={19} />
                      : <User size={19} />}
                  </div>

                  <div className="message-content">
                    <strong className="message-author">
                      {message.role === 'assistant' ? 'Chat-bot' : 'You'}
                    </strong>
                    <p>{message.content}</p>
                  </div>
                </div>
              ))}

              {loading && (
                <div className="message-row assistant">
                  <div className="avatar assistant-avatar">
                    <Bot size={19} />
                  </div>

                  <div className="message-content">
                    <strong className="message-author">Chat-bot</strong>
                    <div className="typing-indicator">
                      <span />
                      <span />
                      <span />
                    </div>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          )}
        </section>

        <footer className="composer-section">
          <div className="composer">
            <textarea
              ref={inputRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Message Chat-bot..."
              rows={1}
            />

            <div className="composer-toolbar">
              <div className="composer-tools">
                <button className="composer-icon" title="Attach file">
                  <Paperclip size={18} />
                </button>

                <button className="composer-icon" title="Voice input">
                  <Mic size={18} />
                </button>

                <span className="composer-hint">
                  Shift + Enter for a new line
                </span>
              </div>

              <button
                className="send-button"
                disabled={!input.trim() || loading}
                onClick={() => sendMessage()}
                title="Send message"
              >
                <Send size={17} />
              </button>
            </div>
          </div>

          <p className="disclaimer">
            Chat-bot can make mistakes. Verify important information.
          </p>
        </footer>
      </main>
    </div>
  )
}

export default App

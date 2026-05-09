import { useState, useCallback, useEffect } from 'react'
import { api } from '@/lib/api'
import { tokenStorage } from '@/lib/tokens'

export interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

const GUEST_SESSION_LIMIT = 5

const SUGGESTIONS = [
  'What tools are available?',
  'How do I summarize text?',
  'What\'s the difference between free and premium?',
  'How does the URL shortener work?',
]

export function useAssistant() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: 'Hi! I\'m the ToolForge assistant. Ask me anything about the platform — tools, features, pricing, or how to get started.',
      timestamp: new Date(),
    }
  ])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [guestCount, setGuestCount] = useState(0)
  const [assistantUsage, setAssistantUsage] = useState<number | null>(null)
  const [assistantLimit, setAssistantLimit] = useState<number | null>(null)
  const isLoggedIn = tokenStorage.isLoggedIn()

  // Load guest count from sessionStorage (resets on tab close)
  useEffect(() => {
    if (!isLoggedIn) {
      const count = parseInt(sessionStorage.getItem('tf_assistant_count') || '0', 10)
      setGuestCount(count)
    }
  }, [isLoggedIn])

  const guestExhausted = !isLoggedIn && guestCount >= GUEST_SESSION_LIMIT

  const send = useCallback(async (text: string) => {
    if (!text.trim() || loading) return

    // Guest session limit check
    if (!isLoggedIn && guestCount >= GUEST_SESSION_LIMIT) {
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: 'assistant',
        content: `You've used your ${GUEST_SESSION_LIMIT} free messages for this session. Create a free account for 20 messages per day — no credit card needed.`,
        timestamp: new Date(),
      }])
      return
    }

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: text.trim(),
      timestamp: new Date(),
    }

    setMessages(prev => [...prev, userMessage])
    setLoading(true)
    setError(null)

    const history = [...messages.filter(m => m.id !== 'welcome'), userMessage]
      .map(m => ({ role: m.role, content: m.content }))

    const { data, error: err } = await api.post<{
      reply: string
      assistant_usage?: number
      assistant_limit?: number
    }>(
      '/api/ai/assistant/',
      { messages: history },
      true
    )

    if (err || !data) {
      // Handle 429 limit reached
      if (err?.includes('limit reached') || err?.includes('429')) {
        setMessages(prev => [...prev, {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: 'You\'ve reached your daily assistant limit. Upgrade to Premium for unlimited access, or come back tomorrow.',
          timestamp: new Date(),
        }])
      } else {
        setError('Could not reach the assistant. Try again.')
        setMessages(prev => prev.filter(m => m.id !== userMessage.id))
      }
    } else {
      // Update usage tracking
      if (data.assistant_usage !== undefined) setAssistantUsage(data.assistant_usage)
      if (data.assistant_limit !== undefined) setAssistantLimit(data.assistant_limit)

      // Increment guest count
      if (!isLoggedIn) {
        const newCount = guestCount + 1
        setGuestCount(newCount)
        sessionStorage.setItem('tf_assistant_count', String(newCount))
      }

      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.reply,
        timestamp: new Date(),
      }])
    }

    setLoading(false)
  }, [messages, loading, guestCount, isLoggedIn])

  function clear() {
    setMessages([{
      id: 'welcome',
      role: 'assistant',
      content: 'Hi! I\'m the ToolForge assistant. Ask me anything about the platform.',
      timestamp: new Date(),
    }])
    setError(null)
  }

  const usageDisplay = !isLoggedIn
    ? { used: guestCount, limit: GUEST_SESSION_LIMIT, label: 'session' }
    : assistantUsage !== null && assistantLimit !== null && assistantLimit < 999999
    ? { used: assistantUsage, limit: assistantLimit, label: 'today' }
    : null

  return {
    messages, loading, error, send, clear,
    suggestions: SUGGESTIONS,
    guestExhausted,
    usageDisplay,
  }
}

'use client'

import { useState, useRef, useEffect } from 'react'
import { useAssistant, Message } from '@/hooks/useAssistant'
import Link from 'next/link'
import styles from './ChatWindow.module.css'

interface ChatWindowProps {
  compact?: boolean
}

export default function ChatWindow({ compact = false }: ChatWindowProps) {
  const { messages, loading, error, send, clear, suggestions, usageDisplay } = useAssistant()
  const [input, setInput] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const hasUserMessages = messages.some(m => m.role === 'user')
  const hasInput = input.trim().length > 0

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  async function handleSend(text?: string) {
    const msg = text || input.trim()
    if (!msg) return
    setInput('')
    await send(msg)
    inputRef.current?.focus()
  }

  function handleKey(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div
      className={styles.window}
      data-compact={compact ? 'true' : 'false'}
    >
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <div className={styles.botIcon}>🤖</div>
          <div>
            <p className={styles.headerName}>ToolForge Assistant</p>
            <div className={styles.statusRow}>
              <div className={styles.onlineDot} />
              <p className={styles.statusText}>Online</p>
              {usageDisplay && (
                <p className={styles.usageText}>
                  {usageDisplay.used}/{usageDisplay.limit} {usageDisplay.label}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className={styles.headerActions}>
          {hasUserMessages && (
            <button
              type="button"
              onClick={clear}
              title="Clear chat"
              className={styles.headerBtn}
            >
              Clear
            </button>
          )}
          {compact && (
            <Link href="/assistant" className={styles.headerBtn}>
              Open full →
            </Link>
          )}
        </div>
      </div>

      {/* Messages */}
      <div className={styles.messages}>
        {messages.map(msg => (
          <MessageBubble key={msg.id} message={msg} />
        ))}

        {!hasUserMessages && (
          <div className={styles.suggestions}>
            {suggestions.map(s => (
              <button
                key={s}
                type="button"
                onClick={() => handleSend(s)}
                className={styles.suggestionBtn}
              >
                {s}
              </button>
            ))}
          </div>
        )}

        {loading && (
          <div className={styles.loadingRow}>
            <div className={styles.loadingAvatar}>🤖</div>
            <div className={styles.loadingBubble}>
              {[0, 1, 2].map(i => (
                <div key={i} className={styles.dot} />
              ))}
            </div>
          </div>
        )}

        {error && <p className={styles.errorMsg}>{error}</p>}

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className={styles.inputArea}>
        <div className={styles.inputRow}>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKey}
            placeholder="Ask anything about ToolForge..."
            disabled={loading}
            aria-label="Chat message"
            className={styles.textInput}
          />
          <button
            type="button"
            onClick={() => handleSend()}
            disabled={loading || !hasInput}
            className={styles.sendBtn}
            data-has-input={hasInput ? 'true' : 'false'}
          >
            ↑
          </button>
        </div>
        <p className={styles.inputHint}>Only answers questions about ToolForge</p>
      </div>
    </div>
  )
}

function MessageBubble({ message }: { message: Message }) {
  const isUser = message.role === 'user'
  const userAttr = isUser ? 'true' : 'false'

  return (
    <div className={styles.bubbleRow} data-user={userAttr}>
      <div className={styles.bubbleAvatar} data-user={userAttr}>
        {isUser ? '👤' : '🤖'}
      </div>
      <div className={styles.bubble} data-user={userAttr}>
        {message.content}
      </div>
    </div>
  )
}
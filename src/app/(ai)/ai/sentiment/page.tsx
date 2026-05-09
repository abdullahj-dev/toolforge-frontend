'use client'

import { useState } from 'react'
import { useTool } from '@/hooks/useTool'
import ToolPageLayout from '@/components/layout/ToolPageLayout'
import ProtectedLayout from '@/components/layout/ProtectedLayout'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Textarea from '@/components/ui/Textarea'
import SavedItems from '@/components/tools/SavedItems'
import { useAuth } from '@/context/AuthContext'
import { api } from '@/lib/api'
import { SentimentResult } from '@/types'
import styles from '../Aitool.module.css'
import toolStyles from '@/app/(tools)/tools/Tool.module.css'

interface SentimentResponse { sentiment: SentimentResult }

const SENTIMENT_EMOJI: Record<string, string> = {
  positive: '😊',
  negative: '😟',
  neutral:  '😐',
}

export default function SentimentPage() {
  return <ProtectedLayout><SentimentContent /></ProtectedLayout>
}

function SentimentContent() {
  const { user } = useAuth()
  const isPremium = user?.tier === 'premium' || user?.tier === 'admin'

  const [text, setText]             = useState('')
  const [saving, setSaving]         = useState(false)
  const [saveLabel, setSaveLabel]   = useState('')
  const [refreshKey, setRefreshKey] = useState(0)

  const { result, error, loading, run } = useTool<SentimentResponse>('/api/ai/sentiment/')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    await run({ text })
  }

  async function saveResult() {
    if (!result?.sentiment) return
    setSaving(true)
    await api.post('/api/tools/stored/', {
      tool: 'sentiment',
      label: saveLabel.trim(),
      content: {
        input: text.slice(0, 200),
        label: result.sentiment.label,
        confidence: result.sentiment.confidence,
      },
    })
    setSaving(false)
    setSaveLabel('')
    setRefreshKey(k => k + 1)
  }

  const sentiment = result?.sentiment
  const labelKey = sentiment?.label?.toLowerCase() ?? 'neutral'

  return (
    <ToolPageLayout
      title="Sentiment Analyzer"
      description="Detect whether text is positive, negative or neutral with a confidence score."
      icon="💬" badge="AI" badgeVariant="accent"
      backHref="/ai" backLabel="All AI Tools"
    >
      <Card>
        <form onSubmit={handleSubmit} className={styles.form}>
          <Textarea
            label="Text to analyze"
            placeholder="Type or paste any text to analyze its sentiment..."
            value={text}
            onChange={e => setText(e.target.value)}
            rows={5}
          />
          {error && <div className={styles.errorAlert}>{error}</div>}
          <Button type="submit" loading={loading} disabled={!text.trim()}>
            {loading ? 'Analyzing...' : 'Analyze Sentiment'}
          </Button>
        </form>

        {sentiment && (
          <>
            <div className={styles.sentimentCard} data-sentiment={labelKey}>
              <div className={styles.sentimentEmoji}>{SENTIMENT_EMOJI[labelKey] ?? '😐'}</div>
              <p className={styles.sentimentLabel}>{sentiment.label}</p>
              <p className={styles.sentimentConfidence}>{sentiment.confidence}% confidence</p>
              <div className={styles.confidenceTrack}>
                <div
                  className={styles.confidenceFill}
                  ref={el => { el?.style.setProperty('--bar-width', `${sentiment.confidence}%`) }}
                />
              </div>
            </div>

            {isPremium && (
              <div className={toolStyles.saveRow}>
                <input
                  type="text"
                  placeholder="Label (optional)"
                  value={saveLabel}
                  onChange={e => setSaveLabel(e.target.value)}
                  aria-label="Save label"
                  className={toolStyles.saveInput}
                />
                <Button size="sm" variant="secondary" onClick={saveResult} loading={saving}>
                  Save
                </Button>
              </div>
            )}
          </>
        )}
      </Card>

      <p className={styles.modelNote}>
        Powered by <code className={styles.modelCode}>cardiffnlp/twitter-roberta-base-sentiment-latest</code>
      </p>

      <SavedItems
        key={refreshKey}
        tool="sentiment"
        renderPreview={c => {
          const label = (c as any).label as string
          const conf  = (c as any).confidence as number
          const emoji = SENTIMENT_EMOJI[label?.toLowerCase()] ?? '😐'
          return `${emoji} ${label} — ${conf}% confidence`
        }}
        getCopyText={c => {
          const label = (c as any).label as string
          const conf  = (c as any).confidence as number
          return `Sentiment: ${label} (${conf}% confidence)`
        }}
      />
    </ToolPageLayout>
  )
}
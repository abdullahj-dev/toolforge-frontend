'use client'

import { useState } from 'react'
import { useTool } from '@/hooks/useTool'
import ToolPageLayout from '@/components/layout/ToolPageLayout'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Textarea from '@/components/ui/Textarea'
import SavedItems from '@/components/tools/SavedItems'
import { useAuth } from '@/context/AuthContext'
import { api } from '@/lib/api'
import { WordCountResult } from '@/types'
import styles from '../Tool.module.css'

export default function WordCountPage() {
  const { user } = useAuth()
  const isPremium = user?.tier === 'premium' || user?.tier === 'admin'

  const [text, setText]             = useState('')
  const [saving, setSaving]         = useState(false)
  const [saveLabel, setSaveLabel]   = useState('')
  const [refreshKey, setRefreshKey] = useState(0)

  const { result, error, loading, run } = useTool<WordCountResult>('/api/tools/wordcount/')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    await run({ text }, false)
  }

  async function saveResult() {
    if (!result) return
    setSaving(true)
    await api.post('/api/tools/stored/', {
      tool: 'word_counter',
      label: saveLabel.trim(),
      content: { text: text.slice(0, 500), stats: result },
    })
    setSaving(false)
    setSaveLabel('')
    setRefreshKey(k => k + 1)
  }

  const stats = result ? [
    { label: 'Words',          value: result.words },
    { label: 'Characters',     value: result.characters },
    { label: 'Without spaces', value: result.characters_no_spaces },
    { label: 'Sentences',      value: result.sentences },
    { label: 'Paragraphs',     value: result.paragraphs },
    { label: 'Reading time',   value: `${Math.ceil(result.reading_time_seconds / 60)} min` },
  ] : []

  return (
    <ToolPageLayout
      title="Word Counter"
      description="Paste any text to count words, characters, sentences and estimate reading time."
      icon="📝"
      badge="Free"
      badgeVariant="success"
      backHref="/tools"
      backLabel="All Tools"
    >
      <Card>
        <form onSubmit={handleSubmit} className={styles.form}>
          <Textarea
            label="Your text"
            placeholder="Paste or type your text here..."
            value={text}
            onChange={e => setText(e.target.value)}
            rows={6}
          />
          {error && <p className={styles.error}>{error}</p>}
          <Button type="submit" loading={loading}>Analyze Text</Button>
        </form>

        {result && (
          <>
            {/* Stats grid — each stat in its own card, same as before */}
            <div className={styles.statsGrid}>
              {stats.map(({ label, value }) => (
                <div key={label} className={styles.statCell}>
                  <p className={styles.statValue}>{value}</p>
                  <p className={styles.statLabel}>{label}</p>
                </div>
              ))}
            </div>

            {isPremium && (
              <div className={styles.saveRow}>
                <input
                  type="text"
                  placeholder="Label (optional)"
                  value={saveLabel}
                  onChange={e => setSaveLabel(e.target.value)}
                  aria-label="Save label"
                  className={styles.saveInput}
                />
                <Button size="sm" variant="secondary" onClick={saveResult} loading={saving}>
                  Save stats
                </Button>
              </div>
            )}
          </>
        )}
      </Card>

      <SavedItems
        key={refreshKey}
        tool="word_counter"
        renderPreview={c => {
          const s = (c as any).stats
          return s ? `${s.words} words · ${s.characters} chars · ${Math.ceil(s.reading_time_seconds / 60)} min read` : ''
        }}
        getCopyText={c => {
          const s = (c as any).stats
          return s
            ? `Words: ${s.words}\nCharacters: ${s.characters}\nSentences: ${s.sentences}\nParagraphs: ${s.paragraphs}\nReading time: ${Math.ceil(s.reading_time_seconds / 60)} min`
            : ''
        }}
      />
    </ToolPageLayout>
  )
}
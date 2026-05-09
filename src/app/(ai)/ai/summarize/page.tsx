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
import styles from '../Aitool.module.css'
import toolStyles from '@/app/(tools)/tools/Tool.module.css'

interface SummarizeResult { summary: string }

export default function SummarizePage() {
  return <ProtectedLayout><SummarizeContent /></ProtectedLayout>
}

function SummarizeContent() {
  const { user } = useAuth()
  const isPremium = user?.tier === 'premium' || user?.tier === 'admin'

  const [text, setText]             = useState('')
  const [saving, setSaving]         = useState(false)
  const [saveLabel, setSaveLabel]   = useState('')
  const [refreshKey, setRefreshKey] = useState(0)

  const { result, error, loading, run } = useTool<SummarizeResult>('/api/ai/summarize/')

  const charCount = text.length
  const isShort = charCount > 0 && charCount < 100

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    await run({ text })
  }

  async function saveResult() {
    if (!result) return
    setSaving(true)
    await api.post('/api/tools/stored/', {
      tool: 'summarize',
      label: saveLabel.trim(),
      content: { input: text.slice(0, 300), summary: result.summary },
    })
    setSaving(false)
    setSaveLabel('')
    setRefreshKey(k => k + 1)
  }

  return (
    <ToolPageLayout
      title="Text Summarizer"
      description="Condense long articles and documents into clean, readable summaries."
      icon="📋" badge="AI" badgeVariant="accent"
      backHref="/ai" backLabel="All AI Tools"
    >
      <Card>
        <form onSubmit={handleSubmit} className={styles.form}>
          <div>
            <Textarea
              label="Text to summarize"
              placeholder="Paste a long article, document or paragraph here (min 100 characters)..."
              value={text}
              onChange={e => setText(e.target.value)}
              rows={8}
            />
            <div className={styles.textFooter}>
              <span className={styles.charNote} data-warn={isShort ? 'true' : 'false'}>
                {isShort ? `${100 - charCount} more characters needed` : `${charCount} characters`}
              </span>
              <span className={styles.charNote}>
                {text.split(/\s+/).filter(Boolean).length} words
              </span>
            </div>
          </div>
          {error && <div className={styles.errorAlert}>{error}</div>}
          <Button type="submit" loading={loading} disabled={isShort || !text}>
            {loading ? 'Summarizing...' : 'Summarize'}
          </Button>
        </form>

        {result && (
          <div className={styles.result}>
            <div className={styles.resultHeader}>
              <p className={styles.resultLabel}>Summary</p>
            </div>
            <div className={styles.resultBody}>{result.summary}</div>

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
          </div>
        )}
      </Card>

      <p className={styles.modelNote}>
        Powered by <code className={styles.modelCode}>facebook/bart-large-cnn</code> via HuggingFace · First run may take ~30s
      </p>

      <SavedItems
        key={refreshKey}
        tool="summarize"
        renderPreview={c => {
          const s = (c as any).summary as string
          return s?.length > 80 ? s.slice(0, 80) + '…' : s ?? ''
        }}
        getCopyText={c => (c as any).summary ?? ''}
      />
    </ToolPageLayout>
  )
}

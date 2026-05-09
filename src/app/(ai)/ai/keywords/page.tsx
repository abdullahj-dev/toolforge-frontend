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
import savedStyles from '@/components/tools/SavedItems.module.css'

interface KeywordsResult { keywords: string[] }

export default function KeywordsPage() {
  return <ProtectedLayout><KeywordsContent /></ProtectedLayout>
}

function KeywordsContent() {
  const { user } = useAuth()
  const isPremium = user?.tier === 'premium' || user?.tier === 'admin'

  const [text, setText]           = useState('')
  const [copied, setCopied]       = useState(false)
  const [saving, setSaving]       = useState(false)
  const [saveLabel, setSaveLabel] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)

  const { result, error, loading, run } = useTool<KeywordsResult>('/api/ai/keywords/')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    await run({ text })
  }

  function copyAll() {
    if (!result) return
    navigator.clipboard.writeText(result.keywords.join(', '))
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  async function saveResult() {
    if (!result) return
    setSaving(true)
    await api.post('/api/tools/stored/', {
      tool: 'keywords',
      label: saveLabel.trim(),
      content: { input: text.slice(0, 200), keywords: result.keywords },
    })
    setSaving(false)
    setSaveLabel('')
    setRefreshKey(k => k + 1)
  }

  return (
    <ToolPageLayout
      title="Keyword Extractor"
      description="Pull the most important keywords and key phrases from any text."
      icon="🔍" badge="AI" badgeVariant="accent"
      backHref="/ai" backLabel="All AI Tools"
    >
      <Card>
        <form onSubmit={handleSubmit} className={styles.form}>
          <Textarea
            label="Text to extract keywords from"
            placeholder="Paste an article, blog post or any text..."
            value={text}
            onChange={e => setText(e.target.value)}
            rows={6}
          />
          {error && <div className={styles.errorAlert}>{error}</div>}
          <Button type="submit" loading={loading} disabled={!text.trim()}>
            {loading ? 'Extracting...' : 'Extract Keywords'}
          </Button>
        </form>

        {result && (
          <div className={styles.result}>
            <div className={styles.resultHeader}>
              <p className={styles.keywordCount}>{result.keywords.length} Keywords Found</p>
              <Button variant="ghost" size="sm" onClick={copyAll}>
                {copied ? '✓ Copied All' : 'Copy All'}
              </Button>
            </div>

            {result.keywords.length === 0 ? (
              <p className={styles.keywordEmpty}>
                No keywords found. Try with longer or more specific text.
              </p>
            ) : (
              <div className={styles.keywordCloud}>
                {result.keywords.map(keyword => (
                  <button
                    key={keyword}
                    type="button"
                    onClick={() => navigator.clipboard.writeText(keyword)}
                    title="Click to copy"
                    className={styles.keywordChip}
                  >
                    {keyword}
                  </button>
                ))}
              </div>
            )}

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
        Powered by <code className={styles.modelCode}>yanekyuk/bert-uncased-keyword-extractor</code>
      </p>

      <SavedItems
        key={refreshKey}
        tool="keywords"
        renderPreview={c => {
          const kw = (c as any).keywords as string[]
          if (!kw?.length) return ''
          const preview = kw.slice(0, 5).join(', ')
          return kw.length > 5 ? `${preview} +${kw.length - 5} more` : preview
        }}
        getCopyText={c => ((c as any).keywords as string[])?.join(', ') ?? ''}
        renderExpanded={(c, copiedKey, onCopy) => {
          const kw = (c as any).keywords as string[]
          return (
            <div className={savedStyles.keywordExpandedCloud}>
              {kw?.map(keyword => (
                <button
                  key={keyword}
                  type="button"
                  className={savedStyles.keywordExpandedChip}
                  data-copied={copiedKey === keyword ? 'true' : 'false'}
                  onClick={() => onCopy(keyword, keyword)}
                >
                  {copiedKey === keyword ? '✓' : keyword}
                </button>
              ))}
            </div>
          )
        }}
      />
    </ToolPageLayout>
  )
}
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

interface GrammarResult { corrected: string }

export default function GrammarPage() {
  return <ProtectedLayout><GrammarContent /></ProtectedLayout>
}

function GrammarContent() {
  const { user } = useAuth()
  const isPremium = user?.tier === 'premium' || user?.tier === 'admin'

  const [text, setText]             = useState('')
  const [copied, setCopied]         = useState(false)
  const [saving, setSaving]         = useState(false)
  const [saveLabel, setSaveLabel]   = useState('')
  const [refreshKey, setRefreshKey] = useState(0)

  const { result, error, loading, run } = useTool<GrammarResult>('/api/ai/grammar/')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    await run({ text })
  }

  function copy() {
    if (!result) return
    navigator.clipboard.writeText(result.corrected)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  async function saveResult() {
    if (!result) return
    setSaving(true)
    await api.post('/api/tools/stored/', {
      tool: 'grammar',
      label: saveLabel.trim(),
      content: { original: text.slice(0, 300), corrected: result.corrected },
    })
    setSaving(false)
    setSaveLabel('')
    setRefreshKey(k => k + 1)
  }

  return (
    <ToolPageLayout
      title="Grammar Fixer"
      description="Automatically detect and correct grammar errors in any English text."
      icon="✏️" badge="AI" badgeVariant="accent"
      backHref="/ai" backLabel="All AI Tools"
    >
      <Card>
        <form onSubmit={handleSubmit} className={styles.form}>
          <Textarea
            label="Text with grammar errors"
            placeholder="Paste text with grammar mistakes here..."
            value={text}
            onChange={e => setText(e.target.value)}
            rows={6}
          />
          {error && <div className={styles.errorAlert}>{error}</div>}
          <Button type="submit" loading={loading} disabled={!text.trim()}>
            {loading ? 'Fixing...' : 'Fix Grammar'}
          </Button>
        </form>

        {result && (
          <div className={styles.result}>
            <div className={styles.resultHeader}>
              <p className={styles.resultLabel}>Corrected Text</p>
              <Button variant="ghost" size="sm" onClick={copy}>
                {copied ? '✓ Copied' : 'Copy'}
              </Button>
            </div>
            <div className={styles.diffGrid}>
              <div>
                <p className={styles.diffColLabel}>Original</p>
                <div className={styles.diffBox} data-variant="danger">{text}</div>
              </div>
              <div>
                <p className={styles.diffColLabel} data-success="true">Fixed</p>
                <div className={styles.diffBox} data-variant="success">{result.corrected}</div>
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
          </div>
        )}
      </Card>

      <p className={styles.modelNote}>
        Powered by <code className={styles.modelCode}>pszemraj/flan-t5-large-grammar-synthesis</code>
      </p>

      <SavedItems
        key={refreshKey}
        tool="grammar"
        renderPreview={c => {
          const s = (c as any).corrected as string
          return s?.length > 80 ? s.slice(0, 80) + '…' : s ?? ''
        }}
        getCopyText={c => (c as any).corrected ?? ''}
      />
    </ToolPageLayout>
  )
}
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

interface ParaphraseResult { paraphrased: string }

export default function ParaphrasePage() {
  return <ProtectedLayout><ParaphraseContent /></ProtectedLayout>
}

function ParaphraseContent() {
  const { user } = useAuth()
  const isPremium = user?.tier === 'premium' || user?.tier === 'admin'

  const [text, setText]             = useState('')
  const [copied, setCopied]         = useState(false)
  const [saving, setSaving]         = useState(false)
  const [saveLabel, setSaveLabel]   = useState('')
  const [refreshKey, setRefreshKey] = useState(0)

  const { result, error, loading, run } = useTool<ParaphraseResult>('/api/ai/paraphrase/')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    await run({ text })
  }

  function copy() {
    if (!result) return
    navigator.clipboard.writeText(result.paraphrased)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  async function saveResult() {
    if (!result) return
    setSaving(true)
    await api.post('/api/tools/stored/', {
      tool: 'paraphrase',
      label: saveLabel.trim(),
      content: { original: text.slice(0, 300), paraphrased: result.paraphrased },
    })
    setSaving(false)
    setSaveLabel('')
    setRefreshKey(k => k + 1)
  }

  return (
    <ToolPageLayout
      title="Paraphraser"
      description="Rewrite sentences and paragraphs while preserving the original meaning."
      icon="🔁" badge="AI" badgeVariant="accent"
      backHref="/ai" backLabel="All AI Tools"
    >
      <Card>
        <form onSubmit={handleSubmit} className={styles.form}>
          <Textarea
            label="Text to paraphrase"
            placeholder="Enter a sentence or paragraph to rewrite..."
            value={text}
            onChange={e => setText(e.target.value)}
            rows={6}
          />
          {error && <div className={styles.errorAlert}>{error}</div>}
          <Button type="submit" loading={loading} disabled={!text.trim()}>
            {loading ? 'Rewriting...' : 'Paraphrase'}
          </Button>
        </form>

        {result && (
          <div className={styles.result}>
            <div className={styles.resultHeader}>
              <p className={styles.resultLabel}>Paraphrased</p>
              <Button variant="ghost" size="sm" onClick={copy}>
                {copied ? '✓ Copied' : 'Copy'}
              </Button>
            </div>
            <div className={styles.diffGrid}>
              <div>
                <p className={styles.diffColLabel}>Original</p>
                <div className={styles.diffBox}>{text}</div>
              </div>
              <div>
                <p className={styles.diffColLabel} data-accent="true">Rewritten</p>
                <div className={styles.diffBox} data-variant="accent">{result.paraphrased}</div>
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
        Powered by <code className={styles.modelCode}>humarin/chatgpt_paraphraser_on_T5_base</code>
      </p>

      <SavedItems
        key={refreshKey}
        tool="paraphrase"
        renderPreview={c => {
          const p = (c as any).paraphrased as string
          return p?.length > 80 ? p.slice(0, 80) + '…' : p ?? ''
        }}
        getCopyText={c => (c as any).paraphrased ?? ''}
      />
    </ToolPageLayout>
  )
}
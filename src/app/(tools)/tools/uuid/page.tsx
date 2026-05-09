'use client'

import { useState } from 'react'
import { useTool } from '@/hooks/useTool'
import ToolPageLayout from '@/components/layout/ToolPageLayout'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import SavedItems, { StoredItem } from '@/components/tools/SavedItems'
import { useAuth } from '@/context/AuthContext'
import { api } from '@/lib/api'
import styles from '../Tool.module.css'
import savedStyles from '@/components/tools/SavedItems.module.css'

interface UUIDResult { uuids: string[] }

export default function UUIDPage() {
  const { user } = useAuth()
  const isPremium = user?.tier === 'premium' || user?.tier === 'admin'

  const [count, setCount]           = useState(5)
  const [copied, setCopied]         = useState<string | null>(null)
  const [saving, setSaving]         = useState(false)
  const [saveLabel, setSaveLabel]   = useState('')
  const [refreshKey, setRefreshKey] = useState(0)

  const { result, error, loading, run } = useTool<UUIDResult>('/api/tools/uuid/', 'GET')

  async function generate() {
    await run({}, false, `/api/tools/uuid/?count=${count}`)
  }

  function copy(uuid: string) {
    navigator.clipboard.writeText(uuid)
    setCopied(uuid)
    setTimeout(() => setCopied(null), 2000)
  }

  async function saveResult() {
    if (!result) return
    setSaving(true)
    await api.post('/api/tools/stored/', {
      tool: 'uuid',
      label: saveLabel.trim(),
      content: { uuids: result.uuids },
    })
    setSaving(false)
    setSaveLabel('')
    setRefreshKey(k => k + 1)
  }

  return (
    <ToolPageLayout
      title="UUID Generator"
      description="Generate universally unique identifiers for use in databases and APIs."
      icon="🆔"
      badge="Free"
      badgeVariant="success"
      backHref="/tools"
      backLabel="All Tools"
    >
      <Card>
        <div className={styles.inner}>
          <div className={styles.sliderGroup}>
            <label className={styles.sliderLabel}>Count: {count}</label>
            <input
              type="range" min={1} max={20} value={count}
              onChange={e => setCount(Number(e.target.value))}
              aria-label="Number of UUIDs to generate"
              className={styles.slider}
            />
          </div>

          <Button type="button" onClick={generate} loading={loading}>Generate UUIDs</Button>

          {error && <p className={styles.error}>{error}</p>}

          {result && (
            <>
              <div className={styles.uuidList}>
                {result.uuids.map(uuid => (
                  <div key={uuid} className={styles.uuidRow}>
                    <code className={styles.uuidCode}>{uuid}</code>
                    <Button variant="ghost" size="sm" onClick={() => copy(uuid)}>
                      {copied === uuid ? '✓' : 'Copy'}
                    </Button>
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
                    Save all
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </Card>

      <SavedItems
        key={refreshKey}
        tool="uuid"
        renderPreview={c => {
          const uuids = (c as any).uuids as string[]
          return uuids?.length
            ? `${uuids[0]}${uuids.length > 1 ? `  +${uuids.length - 1} more` : ''}`
            : ''
        }}
        getCopyText={c => ((c as any).uuids as string[])?.join('\n') ?? ''}
        renderExpanded={(c, copiedKey, onCopy) => {
          const uuids = (c as any).uuids as string[]
          return uuids?.map(uuid => (
            <div key={uuid} className={savedStyles.expandedRow}>
              <span className={savedStyles.expandedValue}>{uuid}</span>
              <button
                type="button"
                className={savedStyles.expandedCopyBtn}
                onClick={() => onCopy(uuid, uuid)}
              >
                {copiedKey === uuid ? '✓ Copied' : 'Copy'}
              </button>
            </div>
          ))
        }}
      />
    </ToolPageLayout>
  )
}
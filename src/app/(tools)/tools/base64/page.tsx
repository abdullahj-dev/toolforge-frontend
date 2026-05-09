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
import styles from '../Tool.module.css'

interface Base64Result { result: string; action: string }

export default function Base64Page() {
  const { user } = useAuth()
  const isPremium = user?.tier === 'premium' || user?.tier === 'admin'

  const [text, setText]             = useState('')
  const [copied, setCopied]         = useState(false)
  const [saving, setSaving]         = useState(false)
  const [saveLabel, setSaveLabel]   = useState('')
  const [refreshKey, setRefreshKey] = useState(0)

  const { result, error, loading, run, reset } = useTool<Base64Result>('/api/tools/base64/')

  async function handle(action: 'encode' | 'decode') {
    reset()
    await run({ text, action }, false)
  }

  function copy() {
    if (!result) return
    navigator.clipboard.writeText(result.result)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  async function saveResult() {
    if (!result) return
    setSaving(true)
    await api.post('/api/tools/stored/', {
      tool: 'base64',
      label: saveLabel.trim(),
      content: { input: text, output: result.result, action: result.action },
    })
    setSaving(false)
    setSaveLabel('')
    setRefreshKey(k => k + 1)
  }

  return (
    <ToolPageLayout
      title="Base64 Encoder / Decoder"
      description="Convert plain text to Base64 or decode Base64 back to readable text."
      icon="🔄"
      badge="Free"
      badgeVariant="success"
      backHref="/tools"
      backLabel="All Tools"
    >
      <Card>
        <div className={styles.inner}>
          <Textarea
            label="Input text"
            placeholder="Enter text to encode or Base64 to decode..."
            value={text}
            onChange={e => setText(e.target.value)}
          />

          <div className={styles.btnRow}>
            <Button type="button" onClick={() => handle('encode')} loading={loading} fullWidth>
              Encode
            </Button>
            <Button type="button" onClick={() => handle('decode')} variant="secondary" loading={loading} fullWidth>
              Decode
            </Button>
          </div>

          {error && <p className={styles.error}>{error}</p>}

          {result && (
            <div className={styles.resultBox}>
              <div className={styles.resultRowSpaced}>
                <p className={styles.resultLabel}>
                  {result.action === 'encode' ? 'Encoded' : 'Decoded'} result
                </p>
                <Button variant="ghost" size="sm" onClick={copy}>
                  {copied ? '✓ Copied' : 'Copy'}
                </Button>
              </div>
              <code className={styles.resultCodeSmall}>{result.result}</code>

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
                    Save
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
      </Card>

      <SavedItems
        key={refreshKey}
        tool="base64"
        renderPreview={c => {
          const a = (c as any).action as string
          const o = (c as any).output as string
          return `[${a}] ${o?.slice(0, 48)}${o?.length > 48 ? '…' : ''}`
        }}
        getCopyText={c => (c as any).output ?? ''}
      />
    </ToolPageLayout>
  )
}
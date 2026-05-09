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

interface PasswordResult {
  password: string
  length: number
}

const TOGGLES = [
  { key: 'use_upper',   label: 'Uppercase' },
  { key: 'use_digits',  label: 'Numbers'   },
  { key: 'use_symbols', label: 'Symbols'   },
] as const

export default function PasswordPage() {
  const { user } = useAuth()
  const isPremium = user?.tier === 'premium' || user?.tier === 'admin'

  const [options, setOptions] = useState({
    length: 16,
    use_upper: true,
    use_digits: true,
    use_symbols: true,
  })
  const [copied, setCopied]     = useState(false)
  const [saving, setSaving]     = useState(false)
  const [saveLabel, setSaveLabel] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)

  const { result, error, loading, run } = useTool<PasswordResult>('/api/tools/password/')

  async function generate() {
    await run(options, false)
    setCopied(false)
  }

  function copyToClipboard() {
    if (!result) return
    navigator.clipboard.writeText(result.password)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  async function saveResult() {
    if (!result) return
    setSaving(true)
    await api.post('/api/tools/stored/', {
      tool: 'password_generator',
      label: saveLabel.trim(),
      content: { password: result.password, length: result.length, options },
    })
    setSaving(false)
    setSaveLabel('')
    setRefreshKey(k => k + 1)   // triggers SavedItems to re-fetch
  }

  return (
    <ToolPageLayout
      title="Password Generator"
      description="Generate strong, secure passwords with full control over character types."
      icon="🔐"
      badge="Free"
      badgeVariant="success"
      backHref="/tools"
      backLabel="All Tools"
    >
      <Card>
        <div className={styles.innerLg}>
          <div className={styles.sliderGroup}>
            <label className={styles.sliderLabel}>Length: {options.length}</label>
            <input
              type="range"
              min={8}
              max={64}
              value={options.length}
              onChange={e => setOptions(prev => ({ ...prev, length: Number(e.target.value) }))}
              aria-label="Password length"
              className={styles.slider}
            />
          </div>

          <div className={styles.toggleRow}>
            {TOGGLES.map(({ key, label }) => (
              <button
                key={key}
                type="button"
                onClick={() => setOptions(prev => ({ ...prev, [key]: !prev[key] }))}
                className={styles.toggleBtn}
                data-active={options[key] ? 'true' : 'false'}
              >
                {label}
              </button>
            ))}
          </div>

          <Button type="button" onClick={generate} loading={loading}>
            Generate Password
          </Button>

          {error && <p className={styles.error}>{error}</p>}

          {result && (
            <div className={styles.resultBox}>
              <div className={styles.resultRow}>
                <code className={styles.resultCode}>{result.password}</code>
                <Button variant="secondary" size="sm" onClick={copyToClipboard}>
                  {copied ? '✓ Copied' : 'Copy'}
                </Button>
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
        tool="password_generator"
        renderPreview={c => {
          const p = (c as any).password ?? ''
          return p.length > 36 ? p.slice(0, 36) + '…' : p
        }}
        getCopyText={c => (c as any).password ?? ''}
        onLoad={item => {
          // future: restore password options from item.content.options
        }}
      />
    </ToolPageLayout>
  )
}
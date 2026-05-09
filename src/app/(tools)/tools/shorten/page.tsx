'use client'

import { useState } from 'react'
import { useTool } from '@/hooks/useTool'
import ToolPageLayout from '@/components/layout/ToolPageLayout'
import Card from '@/components/ui/Card'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import SavedItems from '@/components/tools/SavedItems'
import { useAuth } from '@/context/AuthContext'
import { api } from '@/lib/api'
import Link from 'next/link'
import styles from '../Tool.module.css'
import p from './ShortenPage.module.css'

interface ShortLinkResult {
  short_code:   string
  alias:        string | null
  short_url:    string
  original_url: string
  is_protected: boolean
  expires_at:   string | null
}

const EXPIRY_OPTIONS = [
  { value: '',   label: 'Never' },
  { value: '1',  label: '1 day' },
  { value: '7',  label: '7 days' },
  { value: '30', label: '30 days' },
]

const FRONTEND_URL = process.env.NEXT_PUBLIC_FRONTEND_URL || 'http://localhost:3000'

function daysUntil(iso: string | null): number | null {
  if (!iso) return null
  return Math.ceil((new Date(iso).getTime() - Date.now()) / 86400000)
}

export default function ShortenPage() {
  const { user } = useAuth()
  const isPremium = user?.tier === 'premium' || user?.tier === 'admin'
  const isLoggedIn = !!user

  const [url, setUrl]               = useState('')
  const [password, setPassword]     = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [alias, setAlias]           = useState('')
  const [aliasError, setAliasError] = useState('')
  const [expiresIn, setExpiresIn]   = useState('')
  const [label, setLabel]           = useState('')
  const [showOptions, setShowOptions] = useState(false)
  const [copied, setCopied]         = useState(false)
  const [saving, setSaving]         = useState(false)
  const [saveLabel, setSaveLabel]   = useState('')
  const [refreshKey, setRefreshKey] = useState(0)

  const { result, error, loading, run } = useTool<ShortLinkResult>('/api/tools/shorten/')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setAliasError('')
    setCopied(false)

    const payload: Record<string, unknown> = { url }
    if (password)       payload.password   = password
    if (expiresIn)      payload.expires_in = expiresIn
    if (label.trim())   payload.label      = label.trim()
    if (alias.trim())   payload.alias      = alias.trim()

    await run(payload, false)
  }

  // Show alias error inline without losing other state
  const displayError = error?.includes('alias') ? null : error
  if (error?.includes('alias') && !aliasError) setAliasError(error)

  function copyToClipboard(text: string) {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  async function saveResult() {
    if (!result) return
    setSaving(true)
    await api.post('/api/tools/stored/', {
      tool: 'short_link',
      label: saveLabel.trim() || result.short_url,
      content: {
        short_url:    result.short_url,
        short_code:   result.short_code,
        alias:        result.alias,
        original_url: result.original_url,
        is_protected: result.is_protected,
        expires_at:   result.expires_at,
      },
    })
    setSaving(false)
    setSaveLabel('')
    setRefreshKey(k => k + 1)
  }

  return (
    <ToolPageLayout
      title="URL Shortener"
      description="Shorten any URL. Add a password, expiry date or custom alias."
      icon="🔗"
      badge="Free"
      badgeVariant="success"
      backHref="/tools"
      backLabel="All Tools"
    >
      <Card>
        <form onSubmit={handleSubmit} className={styles.form}>
          <Input
            label="Long URL"
            type="url"
            placeholder="https://example.com/very/long/url"
            value={url}
            onChange={e => setUrl(e.target.value)}
            required
          />

          <button
            type="button"
            className={p.optionsToggle}
            onClick={() => setShowOptions(v => !v)}
          >
            <span>{showOptions ? '▴' : '▾'}</span>
            {showOptions ? 'Hide options' : 'Options — password, expiry, alias'}
          </button>

          {showOptions && (
            <div className={p.optionsPanel}>

              {/* Label */}
              <div className={p.optionGroup}>
                <label className={p.optionLabel}>
                  Label <span className={p.optional}>(optional)</span>
                </label>
                <input
                  type="text"
                  value={label}
                  onChange={e => setLabel(e.target.value)}
                  placeholder="e.g. My portfolio"
                  aria-label="Link label"
                  className={p.optionInput}
                  maxLength={100}
                />
              </div>

              {/* Custom alias — premium only */}
              <div className={p.optionGroup}>
                <label className={p.optionLabel}>
                  Custom alias{' '}
                  <span className={p.optional}>(Premium)</span>
                </label>
                {isPremium ? (
                  <>
                    <div className={p.aliasWrap}>
                      <input
                        type="text"
                        value={alias}
                        onChange={e => { setAlias(e.target.value); setAliasError('') }}
                        placeholder="my-link"
                        aria-label="Custom alias"
                        className={p.aliasInput}
                        data-error={aliasError ? 'true' : 'false'}
                        maxLength={40}
                      />
                    </div>
                    {aliasError && <p className={p.aliasError}>{aliasError}</p>}
                    {alias && !aliasError && (
                      <p className={p.aliasPremiumNote}>
                        Your link: <strong>{FRONTEND_URL}/r/{alias}</strong>
                      </p>
                    )}
                  </>
                ) : (
                  <p className={p.aliasPremiumNote}>
                    <Link href="/pricing" style={{ color: 'var(--accent)' }}>
                      Upgrade to Premium
                    </Link>{' '}
                    to use custom aliases like{' '}
                    <code style={{ fontSize: '11px' }}>/r/my-brand</code>.
                  </p>
                )}
              </div>

              {/* Password */}
              <div className={p.optionGroup}>
                <label className={p.optionLabel}>
                  Password protect <span className={p.optional}>(optional)</span>
                </label>
                <div className={p.passwordWrap}>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="Leave blank for no password"
                    aria-label="Link password"
                    className={p.optionInput}
                  />
                  <button
                    type="button"
                    className={p.eyeBtn}
                    onClick={() => setShowPassword(v => !v)}
                    aria-label={showPassword ? 'Hide' : 'Show'}
                  >
                    {showPassword ? '🙈' : '👁️'}
                  </button>
                </div>
                {password && (
                  <p className={p.optionHint}>
                    🔐 Visitors will need this password to access the link.
                  </p>
                )}
              </div>

              {/* Expiry */}
              <div className={p.optionGroup}>
                <label className={p.optionLabel}>Expires after</label>
                <div className={p.expiryRow}>
                  {EXPIRY_OPTIONS.map(({ value, label: l }) => (
                    <button
                      key={value}
                      type="button"
                      className={p.expiryBtn}
                      data-active={expiresIn === value ? 'true' : 'false'}
                      onClick={() => setExpiresIn(value)}
                    >
                      {l}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {displayError && <p className={styles.error}>{displayError}</p>}
          <Button type="submit" loading={loading}>Shorten URL</Button>
        </form>

        {result && (
          <div className={p.resultCard}>
            <div className={p.resultBadges}>
              {result.alias && (
                <span className={p.badge} data-variant="alias">✦ Custom alias</span>
              )}
              {result.is_protected && (
                <span className={p.badge} data-variant="lock">🔐 Password protected</span>
              )}
              {result.expires_at && (
                <span className={p.badge} data-variant="time">
                  ⏰ Expires in {daysUntil(result.expires_at)}d
                </span>
              )}
            </div>

            <div className={p.shortUrlRow}>
              <a
                href={result.short_url}
                target="_blank"
                rel="noopener noreferrer"
                className={p.shortUrl}
              >
                {result.short_url}
              </a>
              <Button variant="primary" size="sm" onClick={() => copyToClipboard(result.short_url)}>
                {copied ? '✓ Copied!' : 'Copy'}
              </Button>
            </div>

            {/* Only show original URL if link is NOT password protected */}
            {!result.is_protected && (
              <div className={p.originalRow}>
                <span className={p.originalLabel}>Original</span>
                <a
                  href={result.original_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={p.originalUrl}
                  title={result.original_url}
                >
                  {result.original_url}
                </a>
              </div>
            )}

            {result.is_protected && (
              <div className={p.originalRow}>
                <span className={p.originalLabel}>Original</span>
                <span className={p.originalUrl}>🔐 Hidden — password protected</span>
              </div>
            )}

            <div className={p.actionsRow}>
              {isPremium && (
                <div className={p.saveRow}>
                  <input
                    type="text"
                    placeholder="Save label (optional)"
                    value={saveLabel}
                    onChange={e => setSaveLabel(e.target.value)}
                    aria-label="Save label"
                    className={p.saveInput}
                  />
                  <Button size="sm" variant="secondary" onClick={saveResult} loading={saving}>
                    Save
                  </Button>
                </div>
              )}
            </div>
          </div>
        )}
      </Card>

      {/* View all links — always visible when logged in */}
      {isLoggedIn && (
        <div className={p.viewAllRow}>
          <Link href="/dashboard/links" className={p.viewAllLink}>
            View all my links →
          </Link>
        </div>
      )}

      {!isPremium && result && (
        <p className={p.premiumNudge}>
          {!isLoggedIn
            ? <><Link href="/register" className={p.nudgeLink}>Create a free account</Link> to track your links and click counts.</>
            : <><Link href="/pricing" className={p.nudgeLink}>Upgrade to Premium</Link> for custom aliases, saved links, and full link management.</>
          }
        </p>
      )}

      <SavedItems
        key={refreshKey}
        tool="short_link"
        renderPreview={c => {
          const item = c as any
          const lock = item.is_protected ? '🔐 ' : ''
          const alias = item.alias ? `✦ ` : ''
          return `${lock}${alias}${item.short_url ?? ''}`
        }}
        getCopyText={c => (c as any).short_url ?? ''}
        renderExpanded={(c, copiedKey, onCopy) => {
          const item = c as any
          const days = daysUntil(item.expires_at)
          return (
            <div className={p.expandedItem}>
              <div className={p.expandedRow}>
                <span className={p.expandedRowLabel}>Short</span>
                <a href={item.short_url} target="_blank" rel="noopener noreferrer" className={p.expandedLink}>
                  {item.short_url}
                </a>
                <button type="button" className={p.expandedCopyBtn} onClick={() => onCopy(item.short_url, 'short')}>
                  {copiedKey === 'short' ? '✓' : 'Copy'}
                </button>
              </div>
              {item.alias && (
                <div className={p.expandedRow}>
                  <span className={p.expandedRowLabel}>Alias</span>
                  <span className={p.expandedLink}>✦ {item.alias}</span>
                </div>
              )}
              <div className={p.expandedRow}>
                <span className={p.expandedRowLabel}>Original</span>
                {item.is_protected ? (
                  <span className={p.expandedOriginal}>🔐 Hidden — password protected</span>
                ) : (
                  <>
                    <a href={item.original_url} target="_blank" rel="noopener noreferrer" className={p.expandedOriginal} title={item.original_url}>
                      {item.original_url}
                    </a>
                    <button type="button" className={p.expandedCopyBtn} onClick={() => onCopy(item.original_url, 'original')}>
                      {copiedKey === 'original' ? '✓' : 'Copy'}
                    </button>
                  </>
                )}
              </div>
              {item.is_protected && <div className={p.expandedMeta}>🔐 Password protected</div>}
              {days !== null && <div className={p.expandedMeta}>⏰ Expires in {days}d</div>}
            </div>
          )
        }}
      />
    </ToolPageLayout>
  )
}
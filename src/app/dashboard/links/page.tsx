'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import ProtectedLayout from '@/components/layout/ProtectedLayout'
import PageWrapper from '@/components/layout/PageWrapper'
import Button from '@/components/ui/Button'
import { api } from '@/lib/api'
import styles from './LinksPage.module.css'

interface ShortLink {
  id:           number
  short_code:   string
  alias:        string | null
  short_url:    string
  original_url: string
  label:        string
  is_protected: boolean
  clicks:       number
  expires_at:   string | null
  created_at:   string
}

interface LinksResponse {
  links:        ShortLink[]
  total:        number
  page:         number
  total_pages:  number
  has_next:     boolean
  has_prev:     boolean
  total_clicks: number
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

function daysUntil(iso: string | null): number | null {
  if (!iso) return null
  return Math.ceil((new Date(iso).getTime() - Date.now()) / 86400000)
}

export default function LinksPage() {
  return <ProtectedLayout><LinksContent /></ProtectedLayout>
}

function LinksContent() {
  const [data, setData]           = useState<LinksResponse | null>(null)
  const [loading, setLoading]     = useState(true)
  const [page, setPage]           = useState(1)
  const [search, setSearch]       = useState('')
  const [debSearch, setDebSearch] = useState('')

  // Per-link edit state
  const [editingId, setEditingId]     = useState<number | null>(null)
  const [editUrl, setEditUrl]         = useState('')
  const [editLabel, setEditLabel]     = useState('')
  const [editAlias, setEditAlias]     = useState('')
  const [editAliasError, setEditAliasError] = useState('')

  // Password management
  const [pwLinkId, setPwLinkId]       = useState<number | null>(null)
  const [pwMode, setPwMode]           = useState<'set' | 'remove' | null>(null)
  const [newPassword, setNewPassword] = useState('')
  const [showNewPw, setShowNewPw]     = useState(false)
  const [pwError, setPwError]         = useState('')
  const [pwSaving, setPwSaving]       = useState(false)

  const [confirmId, setConfirmId]     = useState<number | null>(null)
  const [copiedId, setCopiedId]       = useState<number | null>(null)
  const [saving, setSaving]           = useState(false)

  useEffect(() => {
    const t = setTimeout(() => setDebSearch(search), 300)
    return () => clearTimeout(t)
  }, [search])

  const fetchLinks = useCallback(async (p = 1, q = debSearch) => {
    setLoading(true)
    const params = new URLSearchParams({ page: String(p) })
    if (q) params.set('q', q)
    const { data: res } = await api.get<LinksResponse>(`/api/tools/links/?${params}`)
    if (res) setData(res)
    setLoading(false)
  }, [debSearch])

  useEffect(() => { setPage(1); fetchLinks(1, debSearch) }, [debSearch, fetchLinks])
  useEffect(() => { fetchLinks(page) }, [page, fetchLinks])

  async function deleteLink(id: number) {
    await api.delete(`/api/tools/links/${id}/`)
    setConfirmId(null)
    fetchLinks(page)
  }

  function openEdit(link: ShortLink) {
    setEditingId(link.id)
    setEditUrl(link.is_protected ? '' : link.original_url)
    setEditLabel(link.label)
    setEditAlias(link.alias ?? '')
    setEditAliasError('')
  }

  async function saveEdit(id: number) {
    setSaving(true)
    const payload: Record<string, string> = {}
    if (editUrl.trim())   payload.original_url = editUrl.trim()
    if (editLabel !== undefined) payload.label = editLabel.trim()
    if (editAlias !== undefined) payload.alias = editAlias.trim()

    const { error } = await api.patch(`/api/tools/links/${id}/edit/`, payload)
    setSaving(false)

    if (error?.includes('alias')) { setEditAliasError(error); return }
    setEditingId(null)
    fetchLinks(page)
  }

  function openPasswordPanel(link: ShortLink, mode: 'set' | 'remove') {
    setPwLinkId(link.id)
    setPwMode(mode)
    setNewPassword('')
    setPwError('')
    setShowNewPw(false)
  }

  async function submitPassword(id: number) {
    if (pwMode === 'set' && !newPassword.trim()) {
      setPwError('Password cannot be empty.')
      return
    }
    setPwSaving(true)
    setPwError('')

    const payload = pwMode === 'set'
      ? { set_password: newPassword.trim() }
      : { remove_password: true }

    const { error } = await api.patch(`/api/tools/links/${id}/edit/`, payload)
    setPwSaving(false)

    if (error) { setPwError(error); return }
    setPwLinkId(null)
    setPwMode(null)
    fetchLinks(page)
  }

  function copyLink(link: ShortLink) {
    navigator.clipboard.writeText(link.short_url)
    setCopiedId(link.id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  const links = data?.links ?? []

  return (
    <PageWrapper maxWidth="860px">
      <div className={styles.header}>
        <div className={styles.titleBlock}>
          <h1 className={styles.title}>My Short Links</h1>
          <p className={styles.subtitle}>Manage and track all your shortened URLs</p>
        </div>
        <Link href="/tools/shorten">
          <Button size="sm">+ Shorten new URL</Button>
        </Link>
      </div>

      {data && (
        <div className={styles.statsRow}>
          <div className={styles.statCard}>
            <p className={styles.statLabel}>Total links</p>
            <p className={styles.statValue}>{data.total}</p>
          </div>
          <div className={styles.statCard}>
            <p className={styles.statLabel}>Total clicks</p>
            <p className={styles.statValue}>{data.total_clicks}</p>
          </div>
          <div className={styles.statCard}>
            <p className={styles.statLabel}>Protected</p>
            <p className={styles.statValue}>{links.filter(l => l.is_protected).length}</p>
          </div>
        </div>
      )}

      <div className={styles.searchWrap}>
        <span className={styles.searchIcon}>🔍</span>
        <input
          type="text"
          placeholder="Search by URL or label..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          aria-label="Search links"
          className={styles.searchInput}
        />
        {search && (
          <button type="button" className={styles.clearSearch}
            onClick={() => setSearch('')} aria-label="Clear search">✕</button>
        )}
      </div>

      {loading && <p className={styles.loadingText}>Loading...</p>}

      {!loading && links.length === 0 && (
        <div className={styles.empty}>
          <p className={styles.emptyIcon}>🔗</p>
          <p className={styles.emptyTitle}>{search ? 'No links match your search.' : 'No links yet.'}</p>
          <p className={styles.emptyBody}>{!search && 'Shorten a URL to see it here.'}</p>
        </div>
      )}

      {links.length > 0 && (
        <>
          <div className={styles.list}>
            {links.map(link => {
              const isEditing  = editingId === link.id
              const isConfirm  = confirmId === link.id
              const isPwPanel  = pwLinkId === link.id
              const days       = daysUntil(link.expires_at)

              return (
                <div
                  key={link.id}
                  className={styles.linkCard}
                  data-editing={isEditing ? 'true' : 'false'}
                >
                  <div className={styles.linkTop}>
                    <div className={styles.linkInfo}>
                      {/* Badges row */}
                      <div className={styles.badgeRow}>
                        {link.alias && (
                          <span className={styles.metaBadge} data-variant="alias">✦ {link.alias}</span>
                        )}
                        {link.is_protected && (
                          <span className={styles.metaBadge} data-variant="lock">🔐 Protected</span>
                        )}
                        {days !== null && days <= 3 && (
                          <span className={styles.metaBadge} data-variant="expiry">⏰ {days}d left</span>
                        )}
                      </div>

                      <a href={link.short_url} target="_blank" rel="noopener noreferrer"
                        className={styles.shortUrl}>
                        {link.short_url}
                      </a>

                      {link.label && (
                        <p className={styles.linkLabel}>{link.label}</p>
                      )}

                      <p className={styles.originalUrl}>
                        {link.is_protected ? '🔐 Original URL hidden' : link.original_url}
                      </p>

                      <div className={styles.linkMeta}>
                        <span className={styles.clickBadge}>
                          👆 {link.clicks} click{link.clicks !== 1 ? 's' : ''}
                        </span>
                        <span>{formatDate(link.created_at)}</span>
                      </div>
                    </div>

                    <div className={styles.linkActions}>
                      {!isEditing && (
                        <>
                          <button type="button" className={styles.iconBtn}
                            onClick={() => copyLink(link)} title="Copy short URL">
                            {copiedId === link.id ? '✓' : '⎘'}
                          </button>
                          <button type="button" className={styles.iconBtn}
                            onClick={() => openEdit(link)} title="Edit">✎</button>
                          <button type="button" className={styles.iconBtn}
                            onClick={() => openPasswordPanel(link, link.is_protected ? 'remove' : 'set')}
                            title={link.is_protected ? 'Manage password' : 'Add password'}>
                            {link.is_protected ? '🔐' : '🔓'}
                          </button>
                          <button type="button" className={styles.iconBtn}
                            data-danger="true"
                            onClick={() => setConfirmId(link.id)} title="Delete">✕</button>
                        </>
                      )}
                      {isEditing && (
                        <>
                          <button type="button" className={styles.iconBtn}
                            onClick={() => saveEdit(link.id)} title="Save">
                            {saving ? '…' : '✓'}
                          </button>
                          <button type="button" className={styles.iconBtn}
                            onClick={() => setEditingId(null)} title="Cancel">✕</button>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Edit panel */}
                  {isEditing && (
                    <div className={styles.editPanel}>
                      <div className={styles.editRow}>
                        <label className={styles.editLabel}>Destination URL</label>
                        <input type="url" value={editUrl}
                          onChange={e => setEditUrl(e.target.value)}
                          onKeyDown={e => { if (e.key === 'Enter') saveEdit(link.id); if (e.key === 'Escape') setEditingId(null) }}
                          placeholder={link.is_protected ? 'Enter new destination URL' : 'https://example.com'}
                          autoFocus className={styles.editInput} aria-label="Edit URL" />
                      </div>
                      <div className={styles.editRow}>
                        <label className={styles.editLabel}>Label</label>
                        <input type="text" value={editLabel}
                          onChange={e => setEditLabel(e.target.value)}
                          placeholder="Optional label"
                          className={styles.editInput} aria-label="Edit label" />
                      </div>
                      <div className={styles.editRow}>
                        <label className={styles.editLabel}>Alias <span className={styles.editHint}>(Premium)</span></label>
                        <input type="text" value={editAlias}
                          onChange={e => { setEditAlias(e.target.value); setEditAliasError('') }}
                          placeholder="my-link (leave blank to remove)"
                          className={styles.editInput}
                          data-error={editAliasError ? 'true' : 'false'}
                          aria-label="Edit alias" />
                        {editAliasError && <p className={styles.editError}>{editAliasError}</p>}
                      </div>
                    </div>
                  )}

                  {/* Password panel */}
                  {isPwPanel && (
                    <div className={styles.pwPanel}>
                      {pwMode === 'remove' ? (
                        <>
                          <p className={styles.pwPanelTitle}>Manage password protection</p>
                          <div className={styles.pwPanelRow}>
                            <Button size="sm" variant="secondary"
                              onClick={() => openPasswordPanel(link, 'set')}>
                              Change password
                            </Button>
                            <Button size="sm" variant="danger"
                              onClick={() => submitPassword(link.id)} loading={pwSaving}>
                              Remove password
                            </Button>
                            <Button size="sm" variant="ghost"
                              onClick={() => setPwLinkId(null)}>Cancel</Button>
                          </div>
                        </>
                      ) : (
                        <>
                          <p className={styles.pwPanelTitle}>
                            {link.is_protected ? 'Change password' : 'Add password protection'}
                          </p>
                          <div className={styles.pwInputWrap}>
                            <input
                              type={showNewPw ? 'text' : 'password'}
                              value={newPassword}
                              onChange={e => { setNewPassword(e.target.value); setPwError('') }}
                              placeholder="New password"
                              autoFocus
                              className={styles.editInput}
                              aria-label="New link password"
                            />
                            <button type="button" className={styles.eyeBtn}
                              onClick={() => setShowNewPw(v => !v)}
                              aria-label="Toggle visibility">
                              {showNewPw ? '🙈' : '👁️'}
                            </button>
                          </div>
                          {pwError && <p className={styles.editError}>{pwError}</p>}
                          <div className={styles.pwPanelRow}>
                            <Button size="sm" onClick={() => submitPassword(link.id)} loading={pwSaving}>
                              {link.is_protected ? 'Update password' : 'Set password'}
                            </Button>
                            <Button size="sm" variant="ghost"
                              onClick={() => setPwLinkId(null)}>Cancel</Button>
                          </div>
                        </>
                      )}
                    </div>
                  )}

                  {/* Delete confirm */}
                  {isConfirm && (
                    <div className={styles.confirmBar}>
                      <span className={styles.confirmText}>Delete this link?</span>
                      <div className={styles.confirmBtns}>
                        <Button size="sm" variant="danger" onClick={() => deleteLink(link.id)}>Delete</Button>
                        <Button size="sm" variant="ghost" onClick={() => setConfirmId(null)}>Cancel</Button>
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          {data && data.total_pages > 1 && (
            <div className={styles.pagination}>
              <Button variant="secondary" size="sm"
                onClick={() => setPage(p => p - 1)} disabled={!data.has_prev || loading}>← Prev</Button>
              <span className={styles.pageInfo}>{data.page} / {data.total_pages}</span>
              <Button variant="secondary" size="sm"
                onClick={() => setPage(p => p + 1)} disabled={!data.has_next || loading}>Next →</Button>
            </div>
          )}
        </>
      )}
    </PageWrapper>
  )
}
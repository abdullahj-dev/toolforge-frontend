'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { useAuth } from '@/context/AuthContext'
import { api } from '@/lib/api'
import Button from '@/components/ui/Button'
import ProtectedLayout from '@/components/layout/ProtectedLayout'
import PageWrapper from '@/components/layout/PageWrapper'
import styles from './PasswordManager.module.css'

interface PasswordEntry {
  id:           number
  title:        string
  username:     string
  password:     string | null
  url:          string
  notes:        string
  category:     string
  is_favourite: boolean
  created_at:   string
  updated_at:   string
}

interface EntriesResponse {
  entries:     PasswordEntry[]
  total:       number
  page:        number
  total_pages: number
  has_next:    boolean
  has_prev:    boolean
}

interface EntryForm {
  title:        string
  username:     string
  password:     string
  url:          string
  notes:        string
  category:     string
  is_favourite: boolean
}

const EMPTY_FORM: EntryForm = {
  title: '', username: '', password: '',
  url: '', notes: '', category: 'other', is_favourite: false,
}

const CATEGORIES = [
  { value: 'all',       label: 'All',      icon: '🗂️' },
  { value: 'favourites',label: '⭐ Starred', icon: '' },
  { value: 'social',    label: 'Social',   icon: '💬' },
  { value: 'email',     label: 'Email',    icon: '📧' },
  { value: 'banking',   label: 'Banking',  icon: '🏦' },
  { value: 'work',      label: 'Work',     icon: '💼' },
  { value: 'shopping',  label: 'Shopping', icon: '🛒' },
  { value: 'gaming',    label: 'Gaming',   icon: '🎮' },
  { value: 'developer', label: 'Dev',      icon: '🧑‍💻' },
  { value: 'other',     label: 'Other',    icon: '📁' },
]

const CATEGORY_ICONS: Record<string, string> = {
  social: '💬', email: '📧', banking: '🏦', work: '💼',
  shopping: '🛒', gaming: '🎮', developer: '🧑‍💻', other: '📁',
}

function generatePassword(length = 16): string {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()'
  return Array.from(crypto.getRandomValues(new Uint32Array(length)))
    .map(n => chars[n % chars.length])
    .join('')
}

export default function PasswordManagerPage() {
  return <ProtectedLayout><PasswordManagerContent /></ProtectedLayout>
}

function PasswordManagerContent() {
  const { user } = useAuth()
  const isPremium = user?.tier === 'premium' || user?.tier === 'admin'

  const [data, setData]               = useState<EntriesResponse | null>(null)
  const [loading, setLoading]         = useState(true)
  const [page, setPage]               = useState(1)
  const [search, setSearch]           = useState('')
  const [debSearch, setDebSearch]     = useState('')
  const [category, setCategory]       = useState('all')
  const [selected, setSelected]       = useState<Set<number>>(new Set())

  // Per-entry reveal state
  const [revealedId, setRevealedId]   = useState<number | null>(null)
  const [revealedPw, setRevealedPw]   = useState<string | null>(null)
  const [revealing, setRevealing]     = useState(false)
  const [copiedId, setCopiedId]       = useState<number | null>(null)
  const [confirmId, setConfirmId]     = useState<number | null>(null)

  // Modal state
  const [modal, setModal]             = useState<'add' | 'edit' | null>(null)
  const [editingEntry, setEditingEntry] = useState<PasswordEntry | null>(null)
  const [form, setForm]               = useState<EntryForm>(EMPTY_FORM)
  const [showFormPw, setShowFormPw]   = useState(false)
  const [formError, setFormError]     = useState<string | null>(null)
  const [submitting, setSubmitting]   = useState(false)

  // Debounce search
  useEffect(() => {
    const t = setTimeout(() => setDebSearch(search), 300)
    return () => clearTimeout(t)
  }, [search])

  const fetchEntries = useCallback(async (p = 1, q = debSearch, cat = category) => {
    if (!isPremium) return
    setLoading(true)
    const params = new URLSearchParams({ page: String(p) })
    if (q) params.set('q', q)
    if (cat && cat !== 'all') params.set('category', cat)
    const { data: res } = await api.get<EntriesResponse>(`/api/tools/vault/?${params}`)
    if (res) setData(res)
    setLoading(false)
  }, [isPremium, debSearch, category])

  useEffect(() => { setPage(1); fetchEntries(1, debSearch, category) }, [debSearch, category])
  useEffect(() => { fetchEntries(page) }, [page])

  if (!isPremium) {
    return (
      <PageWrapper maxWidth="600px">
        <div className={styles.premiumGate}>
          <div className={styles.premiumIcon}>🔐</div>
          <h1 className={styles.premiumTitle}>Password Manager</h1>
          <p className={styles.premiumDesc}>
            Securely store and manage all your passwords in one encrypted vault.
            Passwords are encrypted before storage — never stored in plaintext.
          </p>
          <Link href="/pricing">
            <Button>Upgrade to Premium</Button>
          </Link>
        </div>
      </PageWrapper>
    )
  }

  // ── Actions ──────────────────────────────────────────────────────────────

  async function revealPassword(entry: PasswordEntry) {
    if (revealedId === entry.id) {
      setRevealedId(null)
      setRevealedPw(null)
      return
    }
    setRevealing(true)
    const { data: res } = await api.get<{ password: string }>(`/api/tools/vault/${entry.id}/reveal/`)
    setRevealedId(entry.id)
    setRevealedPw(res?.password ?? null)
    setRevealing(false)
  }

  async function copyPassword(entry: PasswordEntry) {
    const { data: res } = await api.get<{ password: string }>(`/api/tools/vault/${entry.id}/reveal/`)
    if (res?.password) {
      navigator.clipboard.writeText(res.password)
      setCopiedId(entry.id)
      setTimeout(() => setCopiedId(null), 2000)
    }
  }

  async function toggleFavourite(entry: PasswordEntry) {
    await api.post(`/api/tools/vault/${entry.id}/favourite/`, {})
    fetchEntries(page)
  }

  async function deleteEntry(id: number) {
    await api.delete(`/api/tools/vault/${id}/`)
    setConfirmId(null)
    setSelected(prev => { const s = new Set(prev); s.delete(id); return s })
    if (revealedId === id) { setRevealedId(null); setRevealedPw(null) }
    fetchEntries(page)
  }

  async function bulkDelete() {
    if (!selected.size) return
    await api.post('/api/tools/vault/bulk-delete/', { ids: Array.from(selected) })
    setSelected(new Set())
    fetchEntries(page)
  }

  function openAdd() {
    setForm(EMPTY_FORM)
    setFormError(null)
    setShowFormPw(false)
    setModal('add')
  }

  function openEdit(entry: PasswordEntry) {
    setForm({
      title:        entry.title,
      username:     entry.username,
      password:     '',   // never pre-fill from server
      url:          entry.url,
      notes:        entry.notes,
      category:     entry.category,
      is_favourite: entry.is_favourite,
    })
    setEditingEntry(entry)
    setFormError(null)
    setShowFormPw(false)
    setModal('edit')
  }

  async function submitForm(e: React.FormEvent) {
    e.preventDefault()
    setFormError(null)
    if (!form.title.trim()) { setFormError('Title is required.'); return }
    if (modal === 'add' && !form.password.trim()) { setFormError('Password is required.'); return }

    setSubmitting(true)

    const payload: Record<string, unknown> = {
      title:        form.title.trim(),
      username:     form.username.trim(),
      url:          form.url.trim(),
      notes:        form.notes.trim(),
      category:     form.category,
      is_favourite: form.is_favourite,
    }
    if (form.password.trim()) payload.password = form.password.trim()

    let res
    if (modal === 'add') {
      res = await api.post('/api/tools/vault/', payload)
    } else if (editingEntry) {
      res = await api.patch(`/api/tools/vault/${editingEntry.id}/`, payload)
    }

    setSubmitting(false)

    if (res?.error) { setFormError(res.error); return }

    setModal(null)
    fetchEntries(page)
  }

  function toggleSelect(id: number) {
    setSelected(prev => {
      const s = new Set(prev)
      s.has(id) ? s.delete(id) : s.add(id)
      return s
    })
  }

  const entries = data?.entries ?? []
  const totalFavs = entries.filter(e => e.is_favourite).length

  return (
    <PageWrapper maxWidth="860px">
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.titleRow}>
          <h1 className={styles.title}>Password Vault</h1>
          <p className={styles.subtitle}>All entries encrypted — never stored in plaintext</p>
        </div>
        <Button onClick={openAdd}>+ Add password</Button>
      </div>

      {/* Stats */}
      {data && (
        <div className={styles.statsRow}>
          <div className={styles.statCard}>
            <p className={styles.statLabel}>Total</p>
            <p className={styles.statValue}>{data.total}</p>
          </div>
          <div className={styles.statCard}>
            <p className={styles.statLabel}>Starred</p>
            <p className={styles.statValue}>{totalFavs}</p>
          </div>
          <div className={styles.statCard}>
            <p className={styles.statLabel}>This page</p>
            <p className={styles.statValue}>{entries.length}</p>
          </div>
        </div>
      )}

      {/* Toolbar */}
      <div className={styles.toolbar}>
        <div className={styles.searchWrap}>
          <span className={styles.searchIcon}>🔍</span>
          <input
            type="text"
            placeholder="Search by title, username or URL..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            aria-label="Search entries"
            className={styles.searchInput}
          />
        </div>
      </div>

      {/* Category filter */}
      <div className={styles.filterRow}>
        {CATEGORIES.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            className={styles.filterBtn}
            data-active={category === value ? 'true' : 'false'}
            onClick={() => { setCategory(value); setPage(1) }}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Bulk bar */}
      {selected.size > 0 && (
        <div className={styles.bulkBar}>
          <span className={styles.bulkCount}>{selected.size} selected</span>
          <Button size="sm" variant="danger" onClick={bulkDelete}>Delete selected</Button>
          <Button size="sm" variant="ghost" onClick={() => setSelected(new Set())}>Cancel</Button>
        </div>
      )}

      {loading && (
        <div className={styles.empty}>
          <p style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>Loading...</p>
        </div>
      )}

      {!loading && entries.length === 0 && (
        <div className={styles.empty}>
          <p className={styles.emptyIcon}>🔐</p>
          <p className={styles.emptyTitle}>
            {search ? 'No entries match your search.' : 'Your vault is empty.'}
          </p>
          <p className={styles.emptyBody}>
            {!search && 'Add your first password to get started.'}
          </p>
          {!search && <Button onClick={openAdd}>Add password</Button>}
        </div>
      )}

      {/* Entry list */}
      {entries.length > 0 && (
        <>
          <div className={styles.list}>
            {entries.map(entry => {
              const isRevealed = revealedId === entry.id
              const isConfirm  = confirmId === entry.id

              return (
                <div
                  key={entry.id}
                  className={styles.entry}
                  data-selected={selected.has(entry.id) ? 'true' : 'false'}
                >
                  <div className={styles.entryMain}>
                    {/* Checkbox */}
                    <input
                      type="checkbox"
                      className={styles.checkbox}
                      checked={selected.has(entry.id)}
                      onChange={() => toggleSelect(entry.id)}
                      aria-label={`Select ${entry.title}`}
                    />

                    {/* Icon */}
                    <div className={styles.entryIcon}>
                      {CATEGORY_ICONS[entry.category] ?? '📁'}
                    </div>

                    {/* Info */}
                    <div className={styles.entryBody}>
                      <p className={styles.entryTitle}>
                        {entry.title}
                        {entry.is_favourite && <span className={styles.favStar}>★</span>}
                      </p>
                      {entry.username && (
                        <p className={styles.entryUsername}>{entry.username}</p>
                      )}
                      {entry.url && (
                        <a
                          href={entry.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={styles.entryUrl}
                        >
                          {entry.url.replace(/^https?:\/\//, '')}
                        </a>
                      )}
                    </div>

                    {/* Actions */}
                    <div className={styles.entryActions}>
                      <button
                        type="button"
                        className={styles.iconBtn}
                        onClick={() => copyPassword(entry)}
                        title="Copy password"
                      >
                        {copiedId === entry.id ? '✓' : '⎘'}
                      </button>
                      <button
                        type="button"
                        className={styles.iconBtn}
                        data-active={isRevealed ? 'true' : 'false'}
                        onClick={() => revealPassword(entry)}
                        title={isRevealed ? 'Hide password' : 'Reveal password'}
                        disabled={revealing && revealedId !== entry.id}
                      >
                        {isRevealed ? '🙈' : '👁️'}
                      </button>
                      <button
                        type="button"
                        className={styles.iconBtn}
                        onClick={() => toggleFavourite(entry)}
                        title={entry.is_favourite ? 'Unstar' : 'Star'}
                      >
                        {entry.is_favourite ? '★' : '☆'}
                      </button>
                      <button
                        type="button"
                        className={styles.iconBtn}
                        onClick={() => openEdit(entry)}
                        title="Edit"
                      >
                        ✎
                      </button>
                      <button
                        type="button"
                        className={styles.iconBtn}
                        data-danger="true"
                        onClick={() => setConfirmId(entry.id)}
                        title="Delete"
                      >
                        ✕
                      </button>
                    </div>
                  </div>

                  {/* Password reveal */}
                  {isRevealed && (
                    <div className={styles.passwordRow}>
                      <span className={styles.passwordPlain}>
                        {revealedPw ?? '…'}
                      </span>
                      <button
                        type="button"
                        className={styles.copyBtn}
                        onClick={() => {
                          if (revealedPw) navigator.clipboard.writeText(revealedPw)
                          setCopiedId(entry.id)
                          setTimeout(() => setCopiedId(null), 2000)
                        }}
                      >
                        {copiedId === entry.id ? '✓ Copied' : 'Copy'}
                      </button>
                    </div>
                  )}

                  {/* Delete confirm */}
                  {isConfirm && (
                    <div className={styles.confirmBar}>
                      <span className={styles.confirmText}>Delete "{entry.title}"?</span>
                      <div className={styles.confirmBtns}>
                        <Button size="sm" variant="danger" onClick={() => deleteEntry(entry.id)}>Delete</Button>
                        <Button size="sm" variant="ghost" onClick={() => setConfirmId(null)}>Cancel</Button>
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          {/* Pagination */}
          {data && data.total_pages > 1 && (
            <div className={styles.pagination}>
              <Button variant="secondary" size="sm"
                onClick={() => setPage(p => p - 1)} disabled={!data.has_prev || loading}>
                ← Prev
              </Button>
              <span className={styles.pageInfo}>{data.page} / {data.total_pages}</span>
              <Button variant="secondary" size="sm"
                onClick={() => setPage(p => p + 1)} disabled={!data.has_next || loading}>
                Next →
              </Button>
            </div>
          )}
        </>
      )}

      {/* Add / Edit modal */}
      {modal && (
        <div className={styles.backdrop} onClick={e => { if (e.target === e.currentTarget) setModal(null) }}>
          <div className={styles.modal}>
            <h2 className={styles.modalTitle}>
              {modal === 'add' ? '🔐 Add password' : '✎ Edit entry'}
            </h2>

            <form onSubmit={submitForm} className={styles.modalForm}>
              {formError && <div className={styles.modalError}>{formError}</div>}

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>Title *</label>
                <input type="text" value={form.title}
                  onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                  placeholder="e.g. GitHub" autoFocus
                  className={styles.fieldInput} aria-label="Entry title" />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>Username / Email</label>
                <input type="text" value={form.username}
                  onChange={e => setForm(f => ({ ...f, username: e.target.value }))}
                  placeholder="user@example.com"
                  className={styles.fieldInput} aria-label="Username" />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>
                  Password {modal === 'edit' && <span style={{ fontWeight: 400 }}>(leave blank to keep current)</span>}
                </label>
                <div className={styles.passwordFieldWrap}>
                  <input
                    type={showFormPw ? 'text' : 'password'}
                    value={form.password}
                    onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                    placeholder={modal === 'edit' ? '••••••••' : 'Enter password'}
                    className={styles.passwordFieldInput}
                    aria-label="Password"
                  />
                  <button type="button" className={styles.eyeBtn}
                    onClick={() => setShowFormPw(v => !v)} aria-label="Toggle password visibility">
                    {showFormPw ? '🙈' : '👁️'}
                  </button>
                </div>
                <button type="button" className={styles.generateBtn}
                  onClick={() => setForm(f => ({ ...f, password: generatePassword() }))}>
                  Generate strong password
                </button>
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>URL</label>
                <input type="url" value={form.url}
                  onChange={e => setForm(f => ({ ...f, url: e.target.value }))}
                  placeholder="https://github.com"
                  className={styles.fieldInput} aria-label="URL" />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>Category</label>
                <select value={form.category}
                  onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                  className={styles.categorySelect} aria-label="Category">
                  {CATEGORIES.filter(c => c.value !== 'all' && c.value !== 'favourites').map(({ value, label }) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>Notes</label>
                <textarea value={form.notes}
                  onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
                  placeholder="Optional notes..."
                  className={styles.fieldTextarea} aria-label="Notes"
                  maxLength={1000} />
              </div>

              <label className={styles.checkRow}>
                <input type="checkbox" className={styles.checkbox}
                  checked={form.is_favourite}
                  onChange={e => setForm(f => ({ ...f, is_favourite: e.target.checked }))}
                  aria-label="Mark as favourite" />
                Mark as starred
              </label>

              <div className={styles.modalActions}>
                <Button type="button" variant="ghost" onClick={() => setModal(null)}>Cancel</Button>
                <Button type="submit" loading={submitting}>
                  {modal === 'add' ? 'Save password' : 'Save changes'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </PageWrapper>
  )
}
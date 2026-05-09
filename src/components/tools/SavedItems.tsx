'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { useAuth } from '@/context/AuthContext'
import { api } from '@/lib/api'
import Button from '@/components/ui/Button'
import styles from './SavedItems.module.css'

export interface StoredItem {
  id: number
  tool: string
  label: string
  content: Record<string, unknown>
  is_expired: boolean
  expires_at: string | null
  created_at: string
  updated_at: string
}

interface StoredResponse {
  items: StoredItem[]
  total: number
  page: number
  total_pages: number
  has_next: boolean
  has_prev: boolean
}

export interface SavedItemsProps {
  tool: string
  /** Short text summary shown in the collapsed row */
  renderPreview: (content: StoredItem['content']) => string
  /** What goes to clipboard on top-level Copy */
  getCopyText: (content: StoredItem['content']) => string
  /** If the tool produces multiple values, render them expanded */
  renderExpanded?: (content: StoredItem['content'], copiedKey: string | null, onCopy: (val: string, key: string) => void) => React.ReactNode
  /** Called when user hits Load */
  onLoad?: (item: StoredItem) => void
}

function daysUntil(iso: string | null): number | null {
  if (!iso) return null
  return Math.ceil((new Date(iso).getTime() - Date.now()) / 86400000)
}

export default function SavedItems({
  tool, renderPreview, getCopyText, renderExpanded, onLoad,
}: SavedItemsProps) {
  const { user } = useAuth()
  const isPremium = user?.tier === 'premium' || user?.tier === 'admin'

  const [data, setData]                 = useState<StoredResponse | null>(null)
  const [loading, setLoading]           = useState(false)
  const [page, setPage]                 = useState(1)
  const [search, setSearch]             = useState('')
  const [debSearch, setDebSearch]       = useState('')
  const [selected, setSelected]         = useState<Set<number>>(new Set())
  const [editingId, setEditingId]       = useState<number | null>(null)
  const [editLabel, setEditLabel]       = useState('')
  const [confirmId, setConfirmId]       = useState<number | null>(null)
  const [expandedId, setExpandedId]     = useState<number | null>(null)
  const [copiedKey, setCopiedKey]       = useState<string | null>(null)
  const [copiedTop, setCopiedTop]       = useState<number | null>(null)

  useEffect(() => {
    const t = setTimeout(() => setDebSearch(search), 300)
    return () => clearTimeout(t)
  }, [search])

  const fetchItems = useCallback(async (p = 1, q = debSearch) => {
    if (!isPremium) return
    setLoading(true)
    const params = new URLSearchParams({ tool, page: String(p) })
    if (q) params.set('q', q)
    // auth=true — always send token, stored items are premium-gated on the backend
    const { data: res } = await api.get<StoredResponse>(
      `/api/tools/stored/?${params}`,
      true
    )
    if (res) setData(res)
    setLoading(false)
  }, [tool, isPremium, debSearch])

  // Re-run when search changes
  useEffect(() => { setPage(1); fetchItems(1, debSearch) }, [debSearch, fetchItems])

  // Re-run when page changes
  useEffect(() => { fetchItems(page) }, [page, fetchItems])

  // Re-run when auth loads — isPremium may be false on first render
  useEffect(() => { if (isPremium) fetchItems(page) }, [isPremium])

  if (!isPremium) {
    return (
      <div className={styles.premiumGate}>
        <span className={styles.premiumGateIcon}>⭐</span>
        <div className={styles.premiumGateBody}>
          <p className={styles.premiumGateTitle}>Save results with Premium</p>
          <p className={styles.premiumGateDesc}>
            Store and retrieve your tool outputs. Results saved for 30 days.
          </p>
        </div>
        <Link href="/pricing">
          <Button size="sm">Upgrade</Button>
        </Link>
      </div>
    )
  }

  // ── Actions ──────────────────────────────────────────────────────────────

  async function deleteItem(id: number) {
    await api.delete(`/api/tools/stored/${id}/`)
    setConfirmId(null)
    setSelected(prev => { const s = new Set(prev); s.delete(id); return s })
    fetchItems(page)
  }

  async function bulkDelete() {
    if (!selected.size) return
    await api.post('/api/tools/stored/bulk-delete/', { ids: Array.from(selected) })
    setSelected(new Set())
    fetchItems(page)
  }

  async function saveEdit(id: number) {
    await api.patch(`/api/tools/stored/${id}/`, { label: editLabel })
    setEditingId(null)
    fetchItems(page)
  }

  function copyTop(item: StoredItem) {
    navigator.clipboard.writeText(getCopyText(item.content))
    setCopiedTop(item.id)
    setTimeout(() => setCopiedTop(null), 2000)
  }

  function copyExpanded(val: string, key: string) {
    navigator.clipboard.writeText(val)
    setCopiedKey(key)
    setTimeout(() => setCopiedKey(null), 2000)
  }

  function toggleSelect(id: number) {
    setSelected(prev => {
      const s = new Set(prev)
      s.has(id) ? s.delete(id) : s.add(id)
      return s
    })
  }

  function toggleAll() {
    if (!data) return
    setSelected(
      selected.size === data.items.length
        ? new Set()
        : new Set(data.items.map(i => i.id))
    )
  }

  const items = data?.items ?? []

  return (
    <div className={styles.wrapper}>
      <div className={styles.header}>
        <div className={styles.titleRow}>
          <p className={styles.title}>Saved results</p>
          {data && <span className={styles.count}>{data.total}</span>}
        </div>
      </div>

      {/* Search */}
      <div className={styles.controls}>
        <div className={styles.searchWrap}>
          <span className={styles.searchIcon}>🔍</span>
          <input
            type="text"
            placeholder="Search saved items..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            aria-label="Search saved items"
            className={styles.searchInput}
          />
          {search && (
            <button type="button" className={styles.clearSearch}
              onClick={() => setSearch('')} aria-label="Clear search">
              ✕
            </button>
          )}
        </div>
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
          <p className={styles.emptyText}>Loading...</p>
        </div>
      )}

      {!loading && items.length === 0 && (
        <div className={styles.empty}>
          <p className={styles.emptyIcon}>📂</p>
          <p className={styles.emptyText}>
            {search ? 'No results match your search.' : 'Nothing saved yet.'}
          </p>
        </div>
      )}

      {items.length > 0 && (
        <>
          <div className={styles.selectAllRow}>
            <input type="checkbox" className={styles.checkbox}
              checked={selected.size === items.length}
              onChange={toggleAll} aria-label="Select all" />
            <span>Select all</span>
          </div>

          <div className={styles.list}>
            {items.map(item => {
              const days = daysUntil(item.expires_at)
              const isEditing  = editingId === item.id
              const isConfirm  = confirmId === item.id
              const isExpanded = expandedId === item.id
              const hasExpanded = !!renderExpanded

              return (
                <div
                  key={item.id}
                  className={styles.item}
                  data-selected={selected.has(item.id) ? 'true' : 'false'}
                  data-editing={isEditing ? 'true' : 'false'}
                >
                  {/* Main row */}
                  <div className={styles.itemTop}>
                    {!isEditing && (
                      <input type="checkbox" className={styles.checkbox}
                        checked={selected.has(item.id)}
                        onChange={() => toggleSelect(item.id)}
                        aria-label={`Select ${item.label || 'item'}`} />
                    )}

                    <div
                      className={`${styles.itemBody}${hasExpanded ? ` ${styles.itemBodyClickable}` : ''}`}
                      onClick={() => hasExpanded && setExpandedId(isExpanded ? null : item.id)}
                    >
                      <p className={styles.itemLabel}
                        data-placeholder={!item.label ? 'true' : 'false'}>
                        {item.label || 'Untitled'}
                        {hasExpanded && (
                          <span className={styles.chevron}>
                            {isExpanded ? '▴' : '▾'}
                          </span>
                        )}
                      </p>
                      <p className={styles.itemPreview}>{renderPreview(item.content)}</p>
                      <div className={styles.itemMeta}>
                        <span>{new Date(item.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                        {days !== null && days <= 7 && (
                          <span className={styles.expirySoon}>Expires in {days}d</span>
                        )}
                      </div>
                    </div>

                    {/* Actions — normal mode */}
                    {!isEditing && (
                      <div className={styles.itemActions}>
                        {onLoad && (
                          <button type="button" className={styles.iconBtn}
                            onClick={() => onLoad(item)} title="Load result">↩</button>
                        )}
                        <button type="button" className={styles.iconBtn}
                          onClick={() => copyTop(item)} title="Copy">
                          {copiedTop === item.id ? '✓' : '⎘'}
                        </button>
                        <button type="button" className={styles.iconBtn}
                          onClick={() => { setEditingId(item.id); setEditLabel(item.label) }}
                          title="Rename">✎</button>
                        <button type="button" className={styles.iconBtn}
                          data-danger="true"
                          onClick={() => setConfirmId(item.id)}
                          title="Delete">✕</button>
                      </div>
                    )}

                    {/* Actions — edit mode: only save + cancel */}
                    {isEditing && (
                      <div className={styles.itemActions}>
                        <button type="button" className={styles.iconBtn}
                          onClick={() => saveEdit(item.id)} title="Save">✓</button>
                        <button type="button" className={styles.iconBtn}
                          onClick={() => setEditingId(null)} title="Cancel">✕</button>
                      </div>
                    )}
                  </div>

                  {/* Inline edit input */}
                  {isEditing && (
                    <div className={styles.editArea}>
                      <input
                        type="text"
                        value={editLabel}
                        onChange={e => setEditLabel(e.target.value)}
                        onKeyDown={e => {
                          if (e.key === 'Enter') saveEdit(item.id)
                          if (e.key === 'Escape') setEditingId(null)
                        }}
                        autoFocus
                        placeholder="Enter a label..."
                        aria-label="Edit label"
                        className={styles.editInput}
                      />
                    </div>
                  )}

                  {/* Delete confirmation bar */}
                  {isConfirm && (
                    <div className={styles.confirmBar}>
                      <span className={styles.confirmText}>Delete this item?</span>
                      <div className={styles.confirmBtns}>
                        <Button size="sm" variant="danger" onClick={() => deleteItem(item.id)}>
                          Delete
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => setConfirmId(null)}>
                          Cancel
                        </Button>
                      </div>
                    </div>
                  )}

                  {/* Expanded multi-value content */}
                  {isExpanded && renderExpanded && (
                    <div className={styles.expandedContent}>
                      {renderExpanded(item.content, copiedKey, copyExpanded)}
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          {data && data.total_pages > 1 && (
            <div className={styles.pagination}>
              <Button variant="secondary" size="sm"
                onClick={() => setPage(p => p - 1)}
                disabled={!data.has_prev || loading}>← Prev</Button>
              <span className={styles.pageInfo}>{data.page} / {data.total_pages}</span>
              <Button variant="secondary" size="sm"
                onClick={() => setPage(p => p + 1)}
                disabled={!data.has_next || loading}>Next →</Button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
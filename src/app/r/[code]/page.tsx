'use client'

import { useEffect, useState, use } from 'react'
import { useRouter } from 'next/navigation'
import Button from '@/components/ui/Button'
import styles from './ShortLinkRedirect.module.css'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

interface LinkInfo {
  short_code:   string
  is_protected: boolean
  label:        string
  expires_at:   string | null
}

interface Props {
  params: Promise<{ code: string }>
}

function daysUntil(iso: string | null): number | null {
  if (!iso) return null
  return Math.ceil((new Date(iso).getTime() - Date.now()) / 86400000)
}

export default function ShortLinkRedirect({ params }: Props) {
  const { code } = use(params)
  const router = useRouter()

  const [info, setInfo]               = useState<LinkInfo | null>(null)
  const [status, setStatus]           = useState<'loading' | 'password' | 'redirecting' | 'expired' | 'notfound'>('loading')
  const [password, setPassword]       = useState('')
  const [error, setError]             = useState<string | null>(null)
  const [verifying, setVerifying]     = useState(false)

  useEffect(() => {
    async function init() {
      try {
        // Step 1 — fetch metadata only, never the destination URL
        const res = await fetch(`${API_URL}/api/tools/r/${code}/info/`, { cache: 'no-store' })

        if (res.status === 404) { setStatus('notfound'); return }
        if (res.status === 410) { setStatus('expired');  return }

        const data: LinkInfo = await res.json()
        setInfo(data)

        if (data.is_protected) {
          // Step 2a — show password form, destination stays hidden
          setStatus('password')
          return
        }

        // Step 2b — not protected, call verify to increment clicks and get URL
        const vRes = await fetch(`${API_URL}/api/tools/r/${code}/verify/`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({}),
        })
        const vData = await vRes.json()
        if (vData.url) {
          setStatus('redirecting')
          window.location.href = vData.url
        } else {
          setStatus('notfound')
        }
      } catch {
        setStatus('notfound')
      }
    }
    init()
  }, [code])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!password.trim()) return
    setVerifying(true)
    setError(null)

    try {
      const res = await fetch(`${API_URL}/api/tools/r/${code}/verify/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      })
      const data = await res.json()

      if (res.ok && data.url) {
        setStatus('redirecting')
        window.location.href = data.url
        return
      }
      setError(data.error || 'Incorrect password.')
    } catch {
      setError('Something went wrong. Try again.')
    }
    setVerifying(false)
  }

  if (status === 'loading' || status === 'redirecting') {
    return (
      <div className={styles.page}>
        <div className={styles.card}>
          <div className={styles.spinner}>⟳</div>
          <p className={styles.redirecting}>
            {status === 'redirecting' ? 'Redirecting...' : 'Loading...'}
          </p>
        </div>
      </div>
    )
  }

  if (status === 'expired') {
    return (
      <div className={styles.page}>
        <div className={styles.card}>
          <div className={styles.icon}>⏰</div>
          <h1 className={styles.title}>Link expired</h1>
          <p className={styles.subtitle}>This short link is no longer active.</p>
          <Button onClick={() => router.push('/tools/shorten')} variant="secondary">
            Create a new link
          </Button>
        </div>
      </div>
    )
  }

  if (status === 'notfound') {
    return (
      <div className={styles.page}>
        <div className={styles.card}>
          <div className={styles.icon}>🔗</div>
          <h1 className={styles.title}>Link not found</h1>
          <p className={styles.subtitle}>This short link doesn't exist or has been deleted.</p>
          <Button onClick={() => router.push('/tools/shorten')} variant="secondary">
            Create a short link
          </Button>
        </div>
      </div>
    )
  }

  if (status === 'password' && info) {
    const days = daysUntil(info.expires_at)
    return (
      <div className={styles.page}>
        <div className={styles.card}>
          <div className={styles.icon}>🔐</div>
          <h1 className={styles.title}>Password required</h1>
          <p className={styles.subtitle}>
            {info.label
              ? <>This link "<strong>{info.label}</strong>" is password protected.</>
              : 'This short link is password protected.'
            }
          </p>

          <form onSubmit={handleSubmit} className={styles.form}>
            <input
              type="password"
              value={password}
              onChange={e => { setPassword(e.target.value); setError(null) }}
              placeholder="Enter password"
              autoFocus
              aria-label="Link password"
              className={styles.input}
              data-error={error ? 'true' : 'false'}
            />
            {error && <p className={styles.error}>{error}</p>}
            <Button type="submit" fullWidth loading={verifying}>
              {verifying ? 'Checking...' : 'Continue'}
            </Button>
          </form>

          {days !== null && (
            <p className={`${styles.expiry}${days <= 3 ? ` ${styles.expirySoon}` : ''}`}>
              {days <= 0 ? 'Expires today' : `Expires in ${days} day${days !== 1 ? 's' : ''}`}
            </p>
          )}
        </div>
      </div>
    )
  }

  return null
}
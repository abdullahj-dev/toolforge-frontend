'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/context/AuthContext'
import { api } from '@/lib/api'
import PageWrapper from '@/components/layout/PageWrapper'
import Button from '@/components/ui/Button'
import styles from './UpgradePage.module.css'

// ── types ─────────────────────────────────────────────────────────────────

interface Plan {
  plan_id: number
  name: string
  price: string
  currency: string
  description: string
  features: string[]
}

type SessionStatus = 'created' | 'pending' | 'paid' | 'failed' | 'expired'

// ── feature table ─────────────────────────────────────────────────────────

const FREE_VS_PREMIUM = [
  { label: 'Daily AI requests',   free: '25',      premium: 'Unlimited' },
  { label: 'AI Models',           free: 'Basic',   premium: 'GPT-4o · Claude · Gemini' },
  { label: 'Processing priority', free: 'Standard', premium: 'Priority queue' },
  { label: 'Batch files',         free: '1 at a time', premium: '50 at once' },
  { label: 'New tools',           free: 'Delayed', premium: 'Day one access' },
  { label: 'Support',             free: 'Community', premium: '2-hour response' },
]

const PERKS = [
  { icon: '∞',  label: 'Unlimited requests',    sub: 'No cap. No throttling.' },
  { icon: '⚡', label: 'Priority queue',         sub: 'Always first in line.' },
  { icon: '🧠', label: 'All models',            sub: 'GPT-4o, Claude, Gemini.' },
  { icon: '📁', label: 'Batch processing',      sub: '50 files simultaneously.' },
  { icon: '🛠️', label: 'Every tool',           sub: 'Includes future releases.' },
  { icon: '💬', label: 'Priority support',      sub: '2-hour response guarantee.' },
]

// ── checkout state machine ─────────────────────────────────────────────────

type CheckoutStep =
  | { type: 'idle' }
  | { type: 'loading_plan' }
  | { type: 'ready'; plan: Plan }
  | { type: 'initiating' }
  | { type: 'redirecting'; url: string }
  | { type: 'polling'; sessionId: number }
  | { type: 'success' }
  | { type: 'failed'; reason?: string }
  | { type: 'error'; message: string }

// ── component ─────────────────────────────────────────────────────────────

export default function UpgradePage() {
  const { user, isLoading, refreshUser } = useAuth()
  const router = useRouter()
  const params = useSearchParams()

  const [step, setStep] = useState<CheckoutStep>({ type: 'loading_plan' })
  const [plan, setPlan]  = useState<Plan | null>(null)
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null)

  // ── route guard ──────────────────────────────────────────────────────

  useEffect(() => {
    if (!isLoading && !user) router.push('/login?next=/upgrade')
  }, [user, isLoading, router])

  // ── handle return from Safepay ────────────────────────────────────────

  useEffect(() => {
    const sessionId = params.get('session')
    const status    = params.get('status')
    const error     = params.get('error')

    if (error) {
      setStep({ type: 'error', message: 'Session not found. Please try again.' })
      return
    }

    if (status === 'cancelled') {
      // Will show the main page — plan fetches below
      return
    }

    if (sessionId && status === 'pending') {
      setStep({ type: 'polling', sessionId: parseInt(sessionId) })
    }
  }, [params])

  // ── fetch plan ────────────────────────────────────────────────────────

  useEffect(() => {
    api.get('/api/billing/config/')
      .then(res => {
        setPlan(res.data)
        // Only transition to ready if not already polling (returning from Safepay)
        setStep(prev => prev.type === 'polling' ? prev : { type: 'ready', plan: res.data })
      })
      .catch(() => setStep({ type: 'error', message: 'Could not load pricing. Please refresh.' }))
  }, [])

  // ── polling ───────────────────────────────────────────────────────────

  useEffect(() => {
    if (step.type !== 'polling') {
      clearInterval(pollRef.current!)
      return
    }

    const { sessionId } = step

    const poll = async () => {
      try {
        const res = await api.get(`/api/billing/session/${sessionId}/`)
        const data: { status: SessionStatus } = res.data

        if (data.status === 'paid') {
          clearInterval(pollRef.current!)
          await refreshUser?.()
          setStep({ type: 'success' })
        } else if (data.status === 'failed' || data.status === 'expired') {
          clearInterval(pollRef.current!)
          setStep({ type: 'failed', reason: data.status === 'expired' ? 'Session expired.' : undefined })
        }
      } catch {
        // Silent — will retry
      }
    }

    poll()
    pollRef.current = setInterval(poll, 5_000) // Every 5 seconds
    return () => clearInterval(pollRef.current!)
  }, [step.type === 'polling' ? step.sessionId : null, refreshUser])

  // ── checkout initiation ───────────────────────────────────────────────

  const handleCheckout = useCallback(async () => {
    setStep({ type: 'initiating' })
    try {
      const res = await api.post('/api/billing/checkout/')
      const { checkout_url, session_id } = res.data

      // Show brief "redirecting" state then open Safepay
      setStep({ type: 'redirecting', url: checkout_url })
      setTimeout(() => {
        window.location.href = checkout_url
        // After redirect, if user comes back via history, poll
        setStep({ type: 'polling', sessionId: session_id })
      }, 800)
    } catch (err: any) {
      setStep({ type: 'error', message: err.response?.data?.error ?? 'Checkout unavailable. Try again.' })
    }
  }, [])

  // ── guard: already premium ────────────────────────────────────────────

  if (!isLoading && user?.tier === 'premium') {
    return (
      <PageWrapper>
        <div className={styles.centeredState}>
          <div className={styles.alreadyIcon}>⭐</div>
          <h2 className={styles.stateTitle}>You're already Premium</h2>
          <p className={styles.stateSub}>All limits lifted. All tools unlocked.</p>
          <Link href="/dashboard"><Button size="lg">Open Dashboard →</Button></Link>
        </div>
      </PageWrapper>
    )
  }

  if (isLoading || !user) return null

  // ── render states ─────────────────────────────────────────────────────

  return (
    <PageWrapper>
      <div className={styles.page}>

        {/* ── Success ── */}
        {step.type === 'success' && (
          <div className={styles.centeredState}>
            <div className={styles.successBurst}>
              <div className={styles.successRing} />
              <div className={styles.successRing} style={{ animationDelay: '0.3s' }} />
              <span className={styles.successEmoji}>⚡</span>
            </div>
            <h1 className={styles.stateTitle}>You're Premium</h1>
            <p className={styles.stateSub}>
              Everything is unlocked. Your account updated automatically.
              Check your email for the confirmation.
            </p>
            <Link href="/dashboard">
              <Button size="lg" style={{ marginTop: '8px' }}>Go to Dashboard →</Button>
            </Link>
          </div>
        )}

        {/* ── Polling / waiting ── */}
        {step.type === 'polling' && (
          <div className={styles.centeredState}>
            <div className={styles.orbContainer}>
              <div className={styles.orb} />
              <div className={styles.orbRing} />
              <div className={styles.orbRing} style={{ animationDelay: '0.5s', opacity: 0.5 }} />
            </div>
            <h2 className={styles.stateTitle}>Verifying payment</h2>
            <p className={styles.stateSub}>
              Your payment is being confirmed automatically. This page updates live — no refresh needed.
            </p>
            <div className={styles.etaBadge}>
              <span className={styles.etaDot} />
              Typically completes in under 60 seconds
            </div>
          </div>
        )}

        {/* ── Redirecting ── */}
        {step.type === 'redirecting' && (
          <div className={styles.centeredState}>
            <div className={styles.spinnerRing} />
            <h2 className={styles.stateTitle}>Opening secure payment</h2>
            <p className={styles.stateSub}>Redirecting to Safepay…</p>
          </div>
        )}

        {/* ── Failed ── */}
        {step.type === 'failed' && (
          <div className={styles.centeredState}>
            <div className={styles.failIcon}>✕</div>
            <h2 className={styles.stateTitle} style={{ color: '#f87171' }}>Payment not completed</h2>
            <p className={styles.stateSub}>
              {step.reason ?? 'Something went wrong during payment. If money was deducted, email us with your receipt.'}
            </p>
            <button
              className={styles.retryBtn}
              onClick={() => plan ? setStep({ type: 'ready', plan }) : setStep({ type: 'loading_plan' })}
            >
              Try again
            </button>
          </div>
        )}

        {/* ── Error ── */}
        {step.type === 'error' && (
          <div className={styles.centeredState}>
            <p className={styles.errorMsg}>{step.message}</p>
            <button className={styles.retryBtn} onClick={() => setStep({ type: 'loading_plan' })}>
              Reload
            </button>
          </div>
        )}

        {/* ── Main upgrade page ── */}
        {(step.type === 'ready' || step.type === 'loading_plan' || step.type === 'initiating') && (
          <>
            {/* Hero */}
            <div className={styles.hero}>
              <div className={styles.heroBadge}>
                {plan ? `PKR ${plan.price} · One-time` : '…'}
              </div>
              <h1 className={styles.heroTitle}>
                One payment.<br />Everything, forever.
              </h1>
              <p className={styles.heroSub}>
                No subscription. No renewal. Pay once and use ToolForge at full
                capacity for as long as it exists.
              </p>
            </div>

            {/* Comparison table */}
            <div className={styles.tableWrap}>
              <div className={styles.compTable}>
                <div className={styles.tableHead}>
                  <div />
                  <div className={styles.tableColFree}>Free</div>
                  <div className={styles.tableColPremium}>Premium</div>
                </div>
                {FREE_VS_PREMIUM.map(row => (
                  <div key={row.label} className={styles.tableRow}>
                    <div className={styles.tableFeature}>{row.label}</div>
                    <div className={styles.tableFreeVal}>{row.free}</div>
                    <div className={styles.tablePremiumVal}>{row.premium}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Perks grid */}
            <div className={styles.perksGrid}>
              {PERKS.map(p => (
                <div key={p.label} className={styles.perkCard}>
                  <span className={styles.perkIcon}>{p.icon}</span>
                  <div>
                    <p className={styles.perkLabel}>{p.label}</p>
                    <p className={styles.perkSub}>{p.sub}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* CTA */}
            <div className={styles.ctaBlock}>
              <div className={styles.ctaCard}>
                <div className={styles.ctaLeft}>
                  <p className={styles.ctaTitle}>
                    {plan ? `PKR ${plan.price}` : '…'}
                    <span className={styles.ctaBadge}>lifetime</span>
                  </p>
                  <p className={styles.ctaSub}>
                    Secure checkout via Safepay. Supports EasyPaisa, JazzCash & cards.
                    Your account upgrades automatically within seconds of payment.
                  </p>
                  <div className={styles.ctaMethodIcons}>
                    {['EasyPaisa', 'JazzCash', 'Visa / MC'].map(m => (
                      <span key={m} className={styles.methodPill}>{m}</span>
                    ))}
                  </div>
                </div>
                <div className={styles.ctaRight}>
                  <button
                    className={styles.payBtn}
                    onClick={handleCheckout}
                    disabled={step.type === 'initiating' || !plan}
                  >
                    {step.type === 'initiating' ? (
                      <span className={styles.btnSpinner} />
                    ) : (
                      <>Pay {plan ? `PKR ${plan.price}` : '…'} →</>
                    )}
                  </button>
                  <p className={styles.ctaNote}>
                    🔒 Processed by Safepay · No card data touches our servers
                  </p>
                </div>
              </div>
            </div>

            {/* Trust signals */}
            <div className={styles.trustRow}>
              {[
                { icon: '🔐', label: 'End-to-end encrypted' },
                { icon: '⚡', label: 'Instant activation' },
                { icon: '📧', label: 'Email confirmation' },
                { icon: '🛡️', label: 'Secure by Safepay' },
              ].map(t => (
                <div key={t.label} className={styles.trustItem}>
                  <span>{t.icon}</span>
                  <span>{t.label}</span>
                </div>
              ))}
            </div>
          </>
        )}

      </div>
    </PageWrapper>
  )
}
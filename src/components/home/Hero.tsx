'use client'

import Link from 'next/link'
import { useAuth } from '@/context/AuthContext'
import Button from '@/components/ui/Button'
import Badge from '@/components/ui/Badge'
import styles from './Hero.module.css'

const STATS = [
  { value: '12+',  label: 'Tools available' },
  { value: '6',    label: 'AI models' },
  { value: '50',   label: 'Free uses/day' },
  { value: '100%', label: 'Free to start' },
]

export default function Hero() {
  const { user } = useAuth()
  const isGuest      = !user
  const isRegistered = user?.tier === 'registered'
  const isPremium    = user?.tier === 'premium' || user?.tier === 'admin'

  const body = (
    <>
      Summarize articles, translate text, fix grammar, shorten URLs, generate passwords and more.
      {isGuest      && ' Start free. No account required for basic tools.'}
      {isRegistered && ' Upgrade to Premium for unlimited daily usage.'}
      {isPremium    && ' You have full access to everything.'}
    </>
  )

  return (
    <section className={styles.section}>
      <div className={styles.ambientTop} />
      <div className={styles.ambientBottom} />

      <div className={styles.content}>
        <div className={styles.badgeRow}>
          {isGuest      && <Badge variant="accent">Free forever — no credit card needed</Badge>}
          {isRegistered && <Badge variant="accent">Welcome back, {user.username} — {user.usage_remaining} uses remaining today</Badge>}
          {isPremium    && <Badge variant="success">Premium — Unlimited access active</Badge>}
        </div>

        <h1 className={styles.title}>
          Every tool you need,<br />
          <span className={styles.titleAccent}>powered by AI</span>
        </h1>

        <p className={styles.body}>{body}</p>

        <div className={styles.btnRow}>
          {isGuest && (
            <>
              <Link href="/register"><Button size="lg">Get Started Free</Button></Link>
              <Link href="/tools"><Button size="lg" variant="secondary">Browse Tools</Button></Link>
            </>
          )}
          {isRegistered && (
            <>
              <Link href="/dashboard"><Button size="lg">Go to Dashboard</Button></Link>
              <Link href="/pricing"><Button size="lg" variant="secondary">Upgrade to Premium</Button></Link>
            </>
          )}
          {isPremium && (
            <Link href="/dashboard"><Button size="lg">Go to Dashboard</Button></Link>
          )}
        </div>

        <div className={styles.stats}>
          {STATS.map(({ value, label }) => (
            <div key={label} className={styles.stat}>
              <p className={styles.statValue}>{value}</p>
              <p className={styles.statLabel}>{label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
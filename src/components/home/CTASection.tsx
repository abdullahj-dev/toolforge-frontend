'use client'

import Link from 'next/link'
import { useAuth } from '@/context/AuthContext'
import Button from '@/components/ui/Button'
import styles from './CTASection.module.css'

export default function CTASection() {
  const { user } = useAuth()
  const isPremium = user?.tier === 'premium' || user?.tier === 'admin'

  const title = isPremium
    ? 'You have full access.'
    : user
    ? 'Ready to unlock everything?'
    : 'Start building with ToolForge today.'

  const body = isPremium
    ? 'All tools, unlimited usage, priority speed. Everything is ready for you.'
    : user
    ? 'Upgrade to Premium for unlimited AI usage, priority processing, and early access to new tools.'
    : 'Free forever. No credit card. 50 AI uses per day from the moment you sign up.'

  return (
    <section className={styles.section}>
      <div className={styles.inner}>
        <h2 className={styles.title}>{title}</h2>
        <p className={styles.body}>{body}</p>

        <div className={styles.btnRow}>
          {!user && (
            <>
              <Link href="/register"><Button size="lg">Create Free Account</Button></Link>
              <Link href="/login"><Button size="lg" variant="ghost">Login</Button></Link>
            </>
          )}
          {user && !isPremium && (
            <>
              <Link href="/pricing"><Button size="lg">Upgrade to Premium</Button></Link>
              <Link href="/dashboard"><Button size="lg" variant="secondary">Dashboard</Button></Link>
            </>
          )}
          {isPremium && (
            <Link href="/dashboard"><Button size="lg">Go to Dashboard</Button></Link>
          )}
        </div>
      </div>
    </section>
  )
}
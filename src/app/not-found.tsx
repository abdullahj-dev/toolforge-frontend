'use client'

import Link from 'next/link'
import { useAuth } from '@/context/AuthContext'
import Button from '@/components/ui/Button'
import styles from './NotFound.module.css'

const SHORTCUTS = [
  { href: '/tools/password', label: '🔐 Password' },
  { href: '/tools/shorten',  label: '🔗 Shorten URL' },
  { href: '/ai/summarize',   label: '📋 Summarize' },
  { href: '/tools/uuid',     label: '🆔 UUID' },
]

export default function NotFound() {
  const { user } = useAuth()

  return (
    <div className={styles.page}>
      <div className={styles.number}>404</div>

      <h1 className={styles.title}>Nothing here</h1>
      <p className={styles.body}>
        The page you're looking for doesn't exist or has been moved.
      </p>

      <div className={styles.btnRow}>
        <Link href="/"><Button>Go Home</Button></Link>
        <Link href="/tools"><Button variant="secondary">Browse Tools</Button></Link>
        {user && (
          <Link href="/dashboard"><Button variant="ghost">Dashboard</Button></Link>
        )}
      </div>

      <div className={styles.shortcuts}>
        {SHORTCUTS.map(({ href, label }) => (
          <Link key={href} href={href} className={styles.shortcutLink}>
            {label}
          </Link>
        ))}
      </div>
    </div>
  )
}
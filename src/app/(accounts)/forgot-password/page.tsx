// app/forgot-password/page.tsx
'use client'

import { useState } from 'react'
import Link from 'next/link'
import { api } from '@/lib/api'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Card from '@/components/ui/Card'
import PageWrapper from '@/components/layout/PageWrapper'
import styles from '../register/RegisterPage.module.css'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const { data, error: err } = await api.post<{message: string}>(
      '/api/accounts/password-reset/request/',
      { email },
      false
    )

    if (err) {
      setError(err)
    } else if (data) {
      setMessage(data.message)
    }
    setLoading(false)
  }

  return (
    <PageWrapper maxWidth="420px">
      <div className={styles.header}>
        <h1 className={styles.title}>Reset Password</h1>
        <p className={styles.subtitle}>We'll send you a link to reset it.</p>
      </div>

      <Card>
        {message ? (
          <div style={{ textAlign: 'center', padding: '20px 0' }}>
            <p style={{ color: 'var(--text-secondary)', lineHeight: '1.5', marginBottom: '20px' }}>{message}</p>
            <Link href="/login">
              <Button fullWidth>Return to Login</Button>
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className={styles.form}>
            <Input label="Email Address" name="email" type="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} required autoFocus />
            {error && <div className={styles.alert}>{error}</div>}
            <Button type="submit" fullWidth loading={loading}>Send Reset Link</Button>
          </form>
        )}
      </Card>
      
      {!message && (
        <p className={styles.footer}>
          Remember your password? <Link href="/login" className={styles.footerLink}>Login</Link>
        </p>
      )}
    </PageWrapper>
  )
}
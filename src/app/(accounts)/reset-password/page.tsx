// app/reset-password/page.tsx
'use client'

import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { api } from '@/lib/api'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Card from '@/components/ui/Card'
import PageWrapper from '@/components/layout/PageWrapper'
import styles from '../register/RegisterPage.module.css'

export default function ResetPasswordPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const uid = searchParams.get('uid')
  const token = searchParams.get('token')

  const [form, setForm] = useState({ password: '', confirmPassword: '' })
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false)

  if (!uid || !token) {
    return (
      <PageWrapper maxWidth="420px">
        <Card>
          <div className={styles.alert} style={{ textAlign: 'center' }}>
            Invalid or missing password reset token. Please request a new link.
          </div>
        </Card>
      </PageWrapper>
    )
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (form.password.length < 8) {
      setError('Password must be at least 8 characters.')
      return
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setLoading(true)
    setError(null)

    const { error: err } = await api.post<{message: string}>(
      '/api/accounts/password-reset/confirm/',
      { uid, token, new_password: form.password },
      false
    )

    if (err) {
      setError(err)
      setLoading(false)
    } else {
      setSuccess(true)
      setLoading(false)
    }
  }

  return (
    <PageWrapper maxWidth="420px">
      <div className={styles.header}>
        <h1 className={styles.title}>Set New Password</h1>
      </div>

      <Card>
        {success ? (
          <div style={{ textAlign: 'center', padding: '20px 0' }}>
            <p style={{ marginBottom: '20px', color: 'var(--success, green)' }}>Password reset successfully!</p>
            <Button onClick={() => router.push('/login')} fullWidth>Go to Login</Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className={styles.form}>
            <Input label="New Password" name="password" type="password" placeholder="min 8 characters" value={form.password} onChange={e => setForm({...form, password: e.target.value})} required autoFocus />
            <Input label="Confirm New Password" name="confirmPassword" type="password" placeholder="••••••••" value={form.confirmPassword} onChange={e => setForm({...form, confirmPassword: e.target.value})} required />
            {error && <div className={styles.alert}>{error}</div>}
            <Button type="submit" fullWidth loading={loading}>Reset Password</Button>
          </form>
        )}
      </Card>
    </PageWrapper>
  )
}
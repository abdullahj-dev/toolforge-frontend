// app/register/page.tsx
'use client'

import { useState } from 'react'
import Link from 'next/link'
import { api, parseDjangoErrors } from '@/lib/api'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Card from '@/components/ui/Card'
import PageWrapper from '@/components/layout/PageWrapper'
import Badge from '@/components/ui/Badge'
import styles from './RegisterPage.module.css'

const TIERS = [
  { tier: 'Registered', desc: '50 uses/day', variant: 'accent' as const },
  { tier: 'Premium',    desc: 'Unlimited',   variant: 'success' as const },
]

export default function RegisterPage() {
  const [form, setForm] = useState({
    username: '', email: '', password: '', confirmPassword: '',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)
  
  // NEW: Track success state to show the email check message
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
    setErrors(prev => ({ ...prev, [e.target.name]: '' }))
  }

  function validate(): boolean {
    const newErrors: Record<string, string> = {}
    if (!form.username) newErrors.username = 'Username required'
    if (!form.email) newErrors.email = 'Email required'
    if (!form.password || form.password.length < 8)
      newErrors.password = 'Password must be at least 8 characters'
    if (form.password !== form.confirmPassword)
      newErrors.confirmPassword = 'Passwords do not match'
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!validate()) return

    setLoading(true)
    // Notice: We don't type this as <AuthResponse> anymore because it doesn't return tokens yet.
    const { data, error, errorData } = await api.post<{message: string}>(
      '/api/accounts/register/',
      { username: form.username, email: form.email, password: form.password },
      false
    )

    if (error) {
      const fieldErrors = parseDjangoErrors(errorData)
      if (Object.keys(fieldErrors).length > 0) {
        setErrors(fieldErrors)
      } else {
        setErrors({ general: error })
      }
      setLoading(false)
      return
    }

    if (data && data.message) {
      setSuccessMessage(data.message)
      setLoading(false)
    }
  }

  return (
    <PageWrapper maxWidth="440px">
      <div className={styles.header}>
        <h1 className={styles.title}>Create your account</h1>
        <p className={styles.subtitle}>Free to start — no credit card required</p>
      </div>

      <div className={styles.tierRow}>
        {TIERS.map(({ tier, desc, variant }) => (
          <div key={tier} className={styles.tierItem}>
            <Badge variant={variant}>{tier}</Badge>
            <span>{desc}</span>
          </div>
        ))}
      </div>

      <Card>
        {successMessage ? (
          <div style={{ textAlign: 'center', padding: '20px 0' }}>
            <h2 style={{ fontSize: '20px', marginBottom: '10px' }}>Almost there! 📧</h2>
            <p style={{ color: 'var(--text-secondary)', lineHeight: '1.5' }}>{successMessage}</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className={styles.form}>
            <Input label="Username" name="username" type="text" placeholder="cooluser123" value={form.username} onChange={handleChange} error={errors.username} autoFocus />
            <Input label="Email" name="email" type="email" placeholder="you@example.com" value={form.email} onChange={handleChange} error={errors.email} />
            <Input label="Password" name="password" type="password" placeholder="min 8 characters" value={form.password} onChange={handleChange} error={errors.password} />
            <Input label="Confirm Password" name="confirmPassword" type="password" placeholder="••••••••" value={form.confirmPassword} onChange={handleChange} error={errors.confirmPassword} />
            {errors.general && <div className={styles.alert}>{errors.general}</div>}
            <Button type="submit" fullWidth loading={loading}>Create Account</Button>
          </form>
        )}
      </Card>

      {!successMessage && (
        <p className={styles.footer}>
          Already have an account? <Link href="/login" className={styles.footerLink}>Login</Link>
        </p>
      )}
    </PageWrapper>
  )
}
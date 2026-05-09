// app/login/page.tsx
'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'
import { api } from '@/lib/api'
import { AuthResponse } from '@/types'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Card from '@/components/ui/Card'
import PageWrapper from '@/components/layout/PageWrapper'
import styles from '../register/RegisterPage.module.css' // Reusing register styles

export default function LoginPage() {
  const { login } = useAuth()
  const router = useRouter()
  const [form, setForm] = useState({ username: '', password: '' })
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const { data, error: err } = await api.post<AuthResponse>('/api/accounts/login/', form, false)

    if (err) {
      setError(err)
      setLoading(false)
      return
    }

    if (data) {
      login(data)
      router.push('/dashboard')
    }
  }

  return (
    <PageWrapper maxWidth="420px">
      <div className={styles.header}>
        <h1 className={styles.title}>Welcome back</h1>
        <p className={styles.subtitle}>Login to your ToolForge account</p>
      </div>

      <Card>
        <form onSubmit={handleSubmit} className={styles.form}>
          <Input label="Username" name="username" type="text" placeholder="your username" value={form.username} onChange={handleChange} required autoFocus />
          
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
              <label style={{ fontSize: '14px', fontWeight: '500' }}>Password</label>
              {/* NEW: Forgot password link */}
              <Link href="/forgot-password" style={{ fontSize: '13px', color: 'var(--accent)', textDecoration: 'none' }}>
                Forgot Password?
              </Link>
            </div>
            <Input name="password" type="password" placeholder="••••••••" value={form.password} onChange={handleChange} required />
          </div>

          {error && <div className={styles.alert}>{error}</div>}

          <Button type="submit" fullWidth loading={loading}>Login</Button>
        </form>
      </Card>
      
      <p className={styles.footer}>
        Don't have an account? <Link href="/register" className={styles.footerLink}>Register</Link>
      </p>
    </PageWrapper>
  )
}
// app/verify-email/page.tsx
'use client'

import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'
import { api } from '@/lib/api'
import { AuthResponse } from '@/types'
import PageWrapper from '@/components/layout/PageWrapper'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import styles from '../register/RegisterPage.module.css'

export default function VerifyEmailPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { login } = useAuth()
  
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading')
  const [message, setMessage] = useState('Verifying your email...')

  useEffect(() => {
    const uid = searchParams.get('uid')
    const token = searchParams.get('token')

    if (!uid || !token) {
      setStatus('error')
      setMessage('Invalid verification link. Missing parameters.')
      return
    }

    async function verify() {
      const { data, error } = await api.post<AuthResponse>(
        '/api/accounts/verify-email/',
        { uid, token },
        false
      )

      if (error) {
        setStatus('error')
        setMessage(error)
      } else if (data) {
        setStatus('success')
        setMessage('Email verified successfully!')
        // Log them in immediately
        login(data)
        // Redirect after a short delay so they see the success message
        setTimeout(() => {
          router.push('/dashboard')
        }, 2000)
      }
    }

    verify()
  }, [searchParams, login, router])

  return (
    <PageWrapper maxWidth="420px">
      <Card>
        <div style={{ textAlign: 'center', padding: '20px 0' }}>
          <h2 style={{ marginBottom: '16px' }}>
            {status === 'loading' && '⏳ Verifying...'}
            {status === 'success' && '✅ Verified!'}
            {status === 'error' && '❌ Verification Failed'}
          </h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>{message}</p>
          
          {status === 'error' && (
            <Button onClick={() => router.push('/login')} fullWidth>
              Return to Login
            </Button>
          )}
          {status === 'success' && (
            <p style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>Redirecting to dashboard...</p>
          )}
        </div>
      </Card>
    </PageWrapper>
  )
}
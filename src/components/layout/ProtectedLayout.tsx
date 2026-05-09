'use client'

import { ReactNode } from 'react'
import { useProtectedRoute } from '@/hooks/useProtectedRoute'
import { UserTier } from '@/types'
import styles from './ProtectedLayout.module.css'

interface ProtectedLayoutProps {
  children: ReactNode
  requiredTier?: UserTier
}

export default function ProtectedLayout({
  children,
  requiredTier,
}: ProtectedLayoutProps) {
  const { user, loading } = useProtectedRoute(requiredTier)

  if (loading) {
    return <div className={styles.loading}>Loading...</div>
  }

  if (!user) return null

  return <>{children}</>
}
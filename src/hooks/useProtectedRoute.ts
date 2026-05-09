'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'
import { UserTier } from '@/types'

export function useProtectedRoute(requiredTier?: UserTier) {
  const { user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (loading) return

    if (!user) {
      router.push('/login')
      return
    }

    const tierOrder: UserTier[] = ['guest', 'registered', 'premium', 'admin']

    if (requiredTier) {
      const userTierIndex = tierOrder.indexOf(user.tier)
      const requiredTierIndex = tierOrder.indexOf(requiredTier)
      if (userTierIndex < requiredTierIndex) {
        router.push('/upgrade')
      }
    }
  }, [user, loading, requiredTier, router])

  return { user, loading }
}
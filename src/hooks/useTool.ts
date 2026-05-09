'use client'

import { useState, useCallback } from 'react'
import { useAuth } from '@/context/AuthContext'
import { api } from '@/lib/api'

interface UseToolReturn<T> {
  result: T | null
  error: string | null
  loading: boolean
  run: (body: Record<string, unknown>, requireAuth?: boolean, overrideUrl?: string) => Promise<void>
  reset: () => void
}

export function useTool<T>(
  url: string,
  method: 'POST' | 'GET' = 'POST'
): UseToolReturn<T> {
  const { refreshUser, user } = useAuth()
  const [result, setResult] = useState<T | null>(null)
  const [error, setError]   = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const run = useCallback(async (
    body: Record<string, unknown>,
    requireAuth = true,
    overrideUrl?: string
  ) => {
    setLoading(true)
    setError(null)

    const endpoint = overrideUrl ?? url

    // For utility tools, requireAuth=false means the endpoint is AllowAny,
    // but we still want to send the token if logged in so the backend can log usage.
    // Use !!user as the effective auth flag — sends token when available, skips when not.
    const effectiveAuth = requireAuth || !!user

    const { data, error: err } = method === 'GET'
      ? await api.get<T>(endpoint, effectiveAuth)
      : await api.post<T>(endpoint, body, effectiveAuth)

    setLoading(false)

    if (err) {
      setError(err)
      return
    }

    setResult(data ?? null)

    // Refresh user after AI tool calls so usage bar updates immediately.
    // Utility tools don't affect daily_usage so no refresh needed.
    if (requireAuth && user) {
      await refreshUser()
    }
  }, [url, method, user, refreshUser])

  const reset = useCallback(() => {
    setResult(null)
    setError(null)
  }, [])

  return { result, error, loading, run, reset }
}
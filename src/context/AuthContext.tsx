'use client'

import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { User, AuthResponse } from '@/types'
import { tokenStorage } from '@/lib/tokens'
import { api } from '@/lib/api'

interface AuthContextType {
  user: User | null
  loading: boolean
  login: (data: AuthResponse) => void
  logout: () => void
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  async function fetchUser() {
    if (!tokenStorage.isLoggedIn()) {
      setLoading(false)
      return
    }
    const { data } = await api.get<User>('/api/accounts/profile/')
    if (data) setUser(data)
    setLoading(false)
  }

  useEffect(() => {
    fetchUser()
  }, [])

  function login(data: AuthResponse) {
    tokenStorage.setTokens(data.access, data.refresh)
    setUser(data.user)
  }

  function logout() {
    tokenStorage.clearTokens()
    setUser(null)
  }

  async function refreshUser() {
    await fetchUser()
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
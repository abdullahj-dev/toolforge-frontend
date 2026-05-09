export type UserTier = 'guest' | 'registered' | 'premium' | 'admin'

export interface User {
  id: number
  username: string
  email: string
  tier: UserTier
  daily_usage: number
  daily_limit: number
  usage_remaining: number
  display_name: string
  bio: string
  avatar_url: string | null
  date_joined: string
  streak_days: number          // ← was missing
  last_active_date: string | null  // ← was missing
}

export interface AuthTokens {
  access: string
  refresh: string
}

export interface AuthResponse {
  user: User
  access: string
  refresh: string
}

export interface ApiError {
  error: string
  tier?: UserTier
  limit?: number
  upgrade_required?: boolean
}

export interface ShortLink {
  short_code: string
  short_url: string
  original_url: string
}

export interface WordCountResult {
  characters: number
  characters_no_spaces: number
  words: number
  sentences: number
  paragraphs: number
  reading_time_seconds: number
}

export interface SentimentResult {
  label: string
  confidence: number
}

export type Theme = 'light' | 'dark' | 'midnight' | 'forest' | 'rose'

export interface ToolResult {
  data: unknown
  error: string | null
  loading: boolean
}

export function canAccessMusic(tier?: UserTier): boolean {
  return tier === 'premium' || tier === 'admin'
}
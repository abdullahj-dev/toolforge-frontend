import { Theme } from '@/types'

export const themes: Record<Theme, {
  label: string
  colors: Record<string, string>
}> = {
  light: {
    label: 'Light',
    colors: {
      '--bg-primary': '#ffffff',
      '--bg-secondary': '#f8f9fa',
      '--bg-card': '#ffffff',
      '--text-primary': '#111827',
      '--text-secondary': '#6b7280',
      '--accent': '#6366f1',
      '--accent-hover': '#4f46e5',
      '--border': '#e5e7eb',
      '--success': '#10b981',
      '--danger': '#ef4444',
    }
  },
  dark: {
    label: 'Dark',
    colors: {
      '--bg-primary': '#0f172a',
      '--bg-secondary': '#1e293b',
      '--bg-card': '#1e293b',
      '--text-primary': '#f1f5f9',
      '--text-secondary': '#94a3b8',
      '--accent': '#818cf8',
      '--accent-hover': '#6366f1',
      '--border': '#334155',
      '--success': '#34d399',
      '--danger': '#f87171',
    }
  },
  midnight: {
    label: 'Midnight',
    colors: {
      '--bg-primary': '#000000',
      '--bg-secondary': '#0d0d0d',
      '--bg-card': '#111111',
      '--text-primary': '#e2e8f0',
      '--text-secondary': '#64748b',
      '--accent': '#a78bfa',
      '--accent-hover': '#7c3aed',
      '--border': '#1f1f1f',
      '--success': '#4ade80',
      '--danger': '#fb7185',
    }
  },
  forest: {
    label: 'Forest',
    colors: {
      '--bg-primary': '#0d1f17',
      '--bg-secondary': '#132a1e',
      '--bg-card': '#132a1e',
      '--text-primary': '#d1fae5',
      '--text-secondary': '#6ee7b7',
      '--accent': '#34d399',
      '--accent-hover': '#10b981',
      '--border': '#1f3d2e',
      '--success': '#4ade80',
      '--danger': '#f87171',
    }
  },
  rose: {
    label: 'Rose',
    colors: {
      '--bg-primary': '#1a0a0f',
      '--bg-secondary': '#2d1018',
      '--bg-card': '#2d1018',
      '--text-primary': '#fce7f3',
      '--text-secondary': '#f9a8d4',
      '--accent': '#f472b6',
      '--accent-hover': '#ec4899',
      '--border': '#4a1829',
      '--success': '#34d399',
      '--danger': '#fb7185',
    }
  }
}

export function applyTheme(theme: Theme): void {
  const root = document.documentElement
  Object.entries(themes[theme].colors).forEach(([key, value]) => {
    root.style.setProperty(key, value)
  })
  localStorage.setItem('tf_theme', theme)
}

export function getSavedTheme(): Theme {
  if (typeof window === 'undefined') return 'dark'
  return (localStorage.getItem('tf_theme') as Theme) || 'dark'
}
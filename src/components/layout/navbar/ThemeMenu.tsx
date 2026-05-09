'use client'

import { useRef, useEffect, useState } from 'react'
import { useTheme } from '@/context/ThemeContext'
import { themes } from '@/lib/themes'
import { Theme } from '@/types'
import styles from './ThemeMenu.module.css'

export default function ThemeMenu() {
  const { theme, setTheme } = useTheme()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handle(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handle)
    return () => document.removeEventListener('mousedown', handle)
  }, [])

  return (
    <div ref={ref} className={styles.wrapper}>
      <button
        type="button"
        onClick={() => setOpen(p => !p)}
        title="Change theme"
        aria-label="Change theme"
        className={styles.trigger}
        data-open={open ? 'true' : 'false'}
      >
        <span className={styles.triggerIcon}>🎨</span>
      </button>

      {open && (
        <div className={styles.dropdown}>
          <p className={styles.dropdownLabel}>Theme</p>

          {(Object.keys(themes) as Theme[]).map((t) => {
            const accentColor = themes[t].colors['--accent']
            const isActive = theme === t

            return (
              <button
                key={t}
                type="button"
                onClick={() => { setTheme(t); setOpen(false) }}
                className={styles.themeBtn}
                data-active={isActive ? 'true' : 'false'}
              >
                <span
                  className={styles.swatch}
                  ref={(el) => {
                    if (!el) return
                    el.style.setProperty('--swatch-color', accentColor)
                    el.style.boxShadow = isActive
                      ? `0 0 0 2px var(--bg-card), 0 0 0 3px ${accentColor}`
                      : 'none'
                  }}
                />
                <span className={styles.themeBtnLabel}>{themes[t].label}</span>
                {isActive && <span className={styles.checkmark}>✓</span>}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
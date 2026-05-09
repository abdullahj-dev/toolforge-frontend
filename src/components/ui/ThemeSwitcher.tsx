'use client'

import { useTheme } from '@/context/ThemeContext'
import { themes } from '@/lib/themes'
import { Theme } from '@/types'
import styles from './ThemeSwitcher.module.css'

export default function ThemeSwitcher() {
  const { theme, setTheme } = useTheme()

  return (
    <div className={styles.wrapper}>
      {(Object.keys(themes) as Theme[]).map((t) => (
        <button
          key={t}
          type="button"
          onClick={() => setTheme(t)}
          title={themes[t].label}
          className={styles.swatch}
          data-active={theme === t ? 'true' : 'false'}
          ref={(el) => { el?.style.setProperty('--swatch-color', themes[t].colors['--accent']) }}
        />
      ))}
    </div>
  )
}
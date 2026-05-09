'use client'

import { useEffect, useRef } from 'react'
import { useAuth } from '@/context/AuthContext'
import styles from './UsageBar.module.css'

export default function UsageBar() {
  const { user } = useAuth()
  const fillRef = useRef<HTMLDivElement>(null)

  const percent = user ? Math.min((user.daily_usage / user.daily_limit) * 100, 100) : 0
  const nearLimit = percent >= 80

  useEffect(() => {
    fillRef.current?.style.setProperty('--bar-width', `${percent}%`)
  }, [percent])

  if (!user) return null

  return (
    <div className={styles.wrapper}>
      <div className={styles.labels}>
        <span>Daily usage</span>
        <span
          className={styles.value}
          data-near-limit={nearLimit ? 'true' : 'false'}
        >
          {user.daily_usage} / {user.daily_limit === 999999 ? '∞' : user.daily_limit}
        </span>
      </div>
      <div className={styles.track}>
        <div
          ref={fillRef}
          className={styles.fill}
          data-near-limit={nearLimit ? 'true' : 'false'}
        />
      </div>
    </div>
  )
}
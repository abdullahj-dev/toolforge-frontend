'use client'

import AssistantButton from '@/components/assistant/AssistantButton'
import MusicDock from '@/components/music/MusicDock'
import { useAuth } from '@/context/AuthContext'
import { canAccessMusic } from '@/types'
import styles from './FloatingStack.module.css'

export default function FloatingStack() {
  const { user } = useAuth()

  return (
    <div className={styles.stack}>
      {canAccessMusic(user?.tier) && <MusicDock />}
      <AssistantButton />
    </div>
  )
}
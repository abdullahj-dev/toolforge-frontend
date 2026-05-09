'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'
import { useMusic, getSongGradient } from '@/context/MusicContext'
import { canAccessMusic } from '@/types'
import styles from './music.module.css'

export default function MusicPage() {
  const { user } = useAuth()
  const router = useRouter()
  const [tab, setTab] = useState<'queue' | 'library'>('queue')
  const { song, songs, playing, play, pause, setSong, favorites, toggleFavorite } = useMusic()

  // all hooks above — gate after
  if (!user || !canAccessMusic(user.tier)) {
    return (
      <div className={styles.gate}>
        <div className={styles.gateIcon}>♫</div>
        <h2 className={styles.gateTitle}>Music is a Premium feature</h2>
        <p className={styles.gateSub}>Upgrade to keep the background noise going while you work.</p>
        <button className={styles.gateBtn} onClick={() => router.push('/upgrade')}>
          View plans
        </button>
      </div>
    )
  }

  const favSongs = songs.filter(s => favorites.includes(s.id))
  const list = tab === 'library' ? favSongs : songs

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.heading}>Music</h1>
        <div className={styles.tabs}>
          <button
            className={`${styles.tab} ${tab === 'queue' ? styles.tabActive : ''}`}
            onClick={() => setTab('queue')}
          >Queue</button>
          <button
            className={`${styles.tab} ${tab === 'library' ? styles.tabActive : ''}`}
            onClick={() => setTab('library')}
          >
            Library
            {favSongs.length > 0 && <span className={styles.badge}>{favSongs.length}</span>}
          </button>
        </div>
      </div>

      {tab === 'library' && favSongs.length === 0 ? (
        <div className={styles.empty}>
          <p>No saved songs yet. Hit ♥ on any track while it&apos;s playing.</p>
        </div>
      ) : (
        <div className={styles.list}>
          {list.map(s => {
            const active = song?.id === s.id
            const isFav = favorites.includes(s.id)
            return (
              <div
                key={s.id}
                className={`${styles.item} ${active ? styles.active : ''}`}
                onClick={() => { setSong(s); if (!playing) play() }}
              >
                <div className={styles.itemArt} style={{ background: getSongGradient(s.title) }}>
                  <div className={styles.itemHole} />
                </div>
                <span className={styles.itemTitle}>{s.title}</span>
                <button
                  className={`${styles.itemHeart} ${isFav ? styles.itemHeartActive : ''}`}
                  onClick={e => { e.stopPropagation(); toggleFavorite(s.id) }}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24"
                    fill={isFav ? 'currentColor' : 'none'}
                    stroke="currentColor" strokeWidth="2">
                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                  </svg>
                </button>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
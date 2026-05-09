'use client'

import { useState, useRef } from 'react'
import { useMusic, getSongGradient } from '@/context/MusicContext'
import { useRouter } from 'next/navigation'
import styles from './MusicDock.module.css'

function formatTime(sec: number) {
  if (!sec || isNaN(sec)) return '0:00'
  const m = Math.floor(sec / 60)
  const s = Math.floor(sec % 60)
  return `${m}:${s.toString().padStart(2, '0')}`
}

export default function MusicDock() {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const barRef = useRef<HTMLDivElement>(null)

  const {
    song, playing, play, pause, next,
    progress, currentTime, duration,
    volume, setVolume, muted, toggleMute, seek,
    favorites, toggleFavorite,
  } = useMusic()

  const isFav     = song ? favorites.includes(song.id) : false
  const gradient  = song ? getSongGradient(song.title) : 'linear-gradient(135deg, #667eea, #764ba2)'
  const volPct    = muted ? 0 : volume * 100

  function handleSeek(e: React.MouseEvent<HTMLDivElement>) {
    const rect = barRef.current?.getBoundingClientRect()
    if (!rect) return
    seek(Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100)))
  }

  return (
    <div className={styles.wrapper}>
      {open && (
        <div className={styles.card}>

          <div className={styles.top}>
            {/* gradient via CSS variable on wrapper */}
            <div
              className={`${styles.art} ${playing ? styles.spinning : ''}`}
              style={{ '--art-gradient': gradient } as React.CSSProperties}
            >
              <div className={styles.artHole} />
            </div>

            <div className={styles.meta}>
              <span className={styles.title}>{song?.title || 'No song'}</span>
              {playing && (
                <span className={styles.eq}>
                  <span /><span /><span /><span />
                </span>
              )}
            </div>

            <button
              className={`${styles.heart} ${isFav ? styles.heartActive : ''}`}
              onClick={e => { e.stopPropagation(); song && toggleFavorite(song.id) }}
              aria-label="Save to library"
            >
              <svg width="13" height="13" viewBox="0 0 24 24"
                fill={isFav ? 'currentColor' : 'none'}
                stroke="currentColor" strokeWidth="2">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
              </svg>
            </button>
          </div>

          <div className={styles.progressRow}>
            <span className={styles.time}>{formatTime(currentTime)}</span>
            {/* progress width via CSS variable */}
            <div
              className={styles.bar}
              ref={barRef}
              onClick={handleSeek}
              style={{ '--progress': `${progress}%` } as React.CSSProperties}
            >
              <div className={styles.barFill}>
                <div className={styles.barThumb} />
              </div>
            </div>
            <span className={styles.time}>{formatTime(duration)}</span>
          </div>

          <div className={styles.controls}>
            <button className={styles.ctrl} onClick={next} aria-label="Previous">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                <path d="M6 6h2v12H6zm3.5 6 8.5 6V6z"/>
              </svg>
            </button>
            <button className={styles.playBtn} onClick={playing ? pause : play}>
              {playing
                ? <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M6 19h4V5H6zm8-14v14h4V5z"/></svg>
                : <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
              }
            </button>
            <button className={styles.ctrl} onClick={next} aria-label="Next">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                <path d="M6 18l8.5-6L6 6v12zM16 6h2v12h-2z"/>
              </svg>
            </button>

            <div className={styles.vol}>
              <button className={styles.ctrl} onClick={toggleMute} aria-label="Toggle mute">
                {muted || volume === 0
                  ? <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M16.5 12A4.5 4.5 0 0 0 14 7.97v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51A8.796 8.796 0 0 0 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3 3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25A6.978 6.978 0 0 1 14 18.98v2.06A8.99 8.99 0 0 0 17.73 19L19 20.27 20.27 19 5.27 4 4.27 3zM12 4 9.91 6.09 12 8.18V4z"/></svg>
                  : <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 7.97v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/></svg>
                }
              </button>
              {/* volume width via CSS variable */}
              <div
                className={styles.volTrack}
                style={{ '--vol-pct': `${volPct}%` } as React.CSSProperties}
              >
                <div className={styles.volFill} />
                <input
                  type="range" min="0" max="1" step="0.01"
                  value={muted ? 0 : volume}
                  onChange={e => setVolume(Number(e.target.value))}
                  className={styles.volSlider}
                />
              </div>
            </div>
          </div>

          <button className={styles.expand} onClick={() => router.push('/music')}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
              <path d="M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z"/>
            </svg>
            Library
          </button>
        </div>
      )}

      <button
        className={`${styles.toggle} ${playing ? styles.toggleActive : ''}`}
        onClick={() => setOpen(o => !o)}
        aria-label="Toggle music player"
      >
        {playing ? (
          <span className={styles.eqBtn}>
            <span /><span /><span />
          </span>
        ) : (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 3v10.55A4 4 0 1 0 14 17V7h4V3h-6z"/>
          </svg>
        )}
      </button>
    </div>
  )
}
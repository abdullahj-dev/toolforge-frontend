'use client'

import { useEffect, useRef } from 'react'
import { useMusic, getSongGradient } from '@/context/MusicContext'
import styles from './MusicFullPlayer.module.css'

function formatTime(sec: number) {
  if (!sec || isNaN(sec)) return '0:00'
  const m = Math.floor(sec / 60)
  const s = Math.floor(sec % 60)
  return `${m}:${s.toString().padStart(2, '0')}`
}

export default function MusicFullPlayer({ onClose }: { onClose: () => void }) {
  const { song, playing, play, pause, next, progress, currentTime, duration, volume, setVolume, muted, toggleMute, seek } = useMusic()
  const barRef = useRef<HTMLDivElement>(null)

  function handleSeek(e: React.MouseEvent<HTMLDivElement>) {
    const rect = barRef.current?.getBoundingClientRect()
    if (!rect) return
    const pct = ((e.clientX - rect.left) / rect.width) * 100
    seek(Math.max(0, Math.min(100, pct)))
  }

  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', esc)
    return () => document.removeEventListener('keydown', esc)
  }, [onClose])

  const gradient = song ? getSongGradient(song.title) : 'linear-gradient(135deg, #667eea, #764ba2)'

  return (
    <div className={styles.overlay} onClick={e => e.target === e.currentTarget && onClose()}>
      <div className={styles.bg} style={{ background: gradient }} />

      <div className={styles.panel}>
        <button className={styles.close} onClick={onClose} aria-label="Close">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
            <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
          </svg>
        </button>

        <div className={`${styles.disc} ${playing ? styles.discSpinning : ''}`} style={{ background: gradient }}>
          <div className={styles.discInner} />
        </div>

        <div className={styles.meta}>
          <h2 className={styles.title}>{song?.title || 'Nothing playing'}</h2>
          <p className={styles.sub}>Local library</p>
        </div>

        <div className={styles.progressArea}>
          <div className={styles.bar} ref={barRef} onClick={handleSeek}>
            <div className={styles.barFill} style={{ width: `${progress}%` }}>
              <div className={styles.barThumb} />
            </div>
          </div>
          <div className={styles.times}>
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>

        <div className={styles.controls}>
          <button className={styles.ctrl} onClick={next} aria-label="Previous">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
              <path d="M6 6h2v12H6zm3.5 6 8.5 6V6z"/>
            </svg>
          </button>

          <button className={styles.playBtn} onClick={playing ? pause : play}>
            {playing ? (
              <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor">
                <path d="M6 19h4V5H6zm8-14v14h4V5z"/>
              </svg>
            ) : (
              <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor">
                <path d="M8 5v14l11-7z"/>
              </svg>
            )}
          </button>

          <button className={styles.ctrl} onClick={next} aria-label="Next">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
              <path d="M6 18l8.5-6L6 6v12zM16 6h2v12h-2z"/>
            </svg>
          </button>
        </div>

        <div className={styles.volume}>
          <button className={styles.volIcon} onClick={toggleMute}>
            {muted || volume === 0 ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d="M16.5 12A4.5 4.5 0 0 0 14 7.97v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51A8.796 8.796 0 0 0 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3 3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25A6.978 6.978 0 0 1 14 18.98v2.06A8.99 8.99 0 0 0 17.73 19L19 20.27 20.27 19 5.27 4 4.27 3zM12 4 9.91 6.09 12 8.18V4z"/>
              </svg>
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 7.97v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/>
              </svg>
            )}
          </button>
          <div className={styles.volTrack}>
            <div className={styles.volFill} style={{ width: `${muted ? 0 : volume * 100}%` }} />
            <input
              type="range" min="0" max="1" step="0.01"
              value={muted ? 0 : volume}
              onChange={e => setVolume(Number(e.target.value))}
              className={styles.volSlider}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
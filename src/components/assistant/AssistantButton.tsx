'use client'

import { useState, useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'
import ChatWindow from './ChatWindow'
import styles from './AssistantButton.module.css'

export default function AssistantButton() {
  const [open, setOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const pathname = usePathname()
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => { setMounted(true) }, [])
  useEffect(() => { setOpen(false) }, [pathname])

  useEffect(() => {
    function handle(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    if (open) document.addEventListener('mousedown', handle)
    return () => document.removeEventListener('mousedown', handle)
  }, [open])

  if (!mounted || pathname === '/assistant') return null

  return (
    <div ref={ref} className={styles.container}>
      {open && (
        <div className={styles.chatPane}>
          <ChatWindow compact />
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen(p => !p)}
        title={open ? 'Close assistant' : 'Open assistant'}
        aria-label={open ? 'Close assistant' : 'Open assistant'}
        className={styles.toggleBtn}
        data-open={open ? 'true' : 'false'}
      >
        {open ? '✕' : '🤖'}
      </button>
    </div>
  )
}
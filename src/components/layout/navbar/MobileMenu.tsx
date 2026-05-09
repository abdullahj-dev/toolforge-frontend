'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/context/AuthContext'
import NavLinks from './NavLinks'
import Badge from '@/components/ui/Badge'
import styles from './MobileMenu.module.css'

const TIER_BADGE: Record<string, 'default' | 'accent' | 'success' | 'warning'> = {
  guest:      'default',
  registered: 'accent',
  premium:    'success',
  admin:      'warning',
}

interface MobileMenuProps {
  onClose: () => void
}

export default function MobileMenu({ onClose }: MobileMenuProps) {
  const { user } = useAuth()
  const pathname = usePathname()
  const prevPathname = useRef(pathname)
  const [copied, setCopied] = useState<string | null>(null) // Added for Support

  useEffect(() => {
    if (prevPathname.current !== pathname) onClose()
    prevPathname.current = pathname
  }, [pathname, onClose])

  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [])

  const usagePercent = user
    ? Math.min((user.daily_usage / user.daily_limit) * 100, 100)
    : 0

  // Support clipboard function
  const copyToClipboard = (text: string, type: string) => {
    navigator.clipboard.writeText(text)
    setCopied(type)
    setTimeout(() => setCopied(null), 2000)
  }

  return (
    <>
      <div className={styles.backdrop} onClick={onClose} />

      <div className={styles.drawer}>
        <div className={styles.navSection}>
          <NavLinks user={user} onClick={onClose} mobile />
        </div>

        <div className={styles.userSection}>
          {user ? (
            <div className={styles.userStack}>

              <div className={styles.userInfoCard}>
                <div className={styles.userAvatar}>
                  {user.username[0].toUpperCase()}
                </div>
                <div className={styles.userInfo}>
                  <p className={styles.userName}>{user.username}</p>
                  <p className={styles.userEmail}>{user.email}</p>
                </div>
                <Badge variant={TIER_BADGE[user.tier]}>{user.tier}</Badge>
              </div>

              <div className={styles.usageCard}>
                <div className={styles.usageLabels}>
                  <span className={styles.usageLabel}>Daily usage</span>
                  <span className={styles.usageLabel}>
                    {user.daily_usage} / {user.daily_limit >= 999999 ? '∞' : user.daily_limit}
                  </span>
                </div>
                <div className={styles.usageTrack}>
                  <div
                    className={styles.usageFill}
                    ref={(el) => { el?.style.setProperty('--bar-width', `${usagePercent}%`) }}
                  />
                </div>
              </div>

              {/* --- SUPPORT SECTION (MOBILE) --- */}
              <div className="mt-4 p-3 rounded-xl bg-gray-900 border border-gray-800">
                <div className="text-[10px] font-bold tracking-widest text-gray-400 uppercase mb-3">☕ Support ToolForge</div>
                <div className="space-y-2">
                  {/* EasyPaisa */}
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-[9px] font-bold text-green-400 uppercase">EasyPaisa</div>
                      <div className="font-mono text-xs text-gray-300">03XX-XXXXXXX</div>
                    </div>
                    <button 
                      onClick={() => copyToClipboard('03XX-XXXXXXX', 'ep')}
                      className={`text-[10px] px-3 py-1.5 rounded font-semibold transition-all active:scale-95 ${
                        copied === 'ep' ? 'bg-green-500 text-white' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                      }`}
                    >
                      {copied === 'ep' ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                  {/* JazzCash */}
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-[9px] font-bold text-red-400 uppercase">JazzCash</div>
                      <div className="font-mono text-xs text-gray-300">03XX-XXXXXXX</div>
                    </div>
                    <button 
                      onClick={() => copyToClipboard('03XX-XXXXXXX', 'jc')}
                      className={`text-[10px] px-3 py-1.5 rounded font-semibold transition-all active:scale-95 ${
                        copied === 'jc' ? 'bg-red-500 text-white' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                      }`}
                    >
                      {copied === 'jc' ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                </div>
              </div>

              {user.tier === 'registered' && (
                <Link href="/pricing" onClick={onClose} className={styles.upgradeLink}>
                  ⭐ Upgrade to Premium
                </Link>
              )}
            </div>
          ) : (
            <div className={styles.guestStack}>
              <Link href="/login" onClick={onClose} className={styles.loginLink}>
                Login
              </Link>
              <Link href="/register" onClick={onClose} className={styles.registerLink}>
                Get Started Free
              </Link>
            </div>
          )}
        </div>
      </div>
    </>
  )
}
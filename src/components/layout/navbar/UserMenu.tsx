'use client'

import { useRef, useEffect, useState, useCallback } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/context/AuthContext'
import { api } from '@/lib/api'
import { tokenStorage } from '@/lib/tokens'
import Badge from '@/components/ui/Badge'
import styles from './UserMenu.module.css'

/* ─── constants ──────────────────────────────────────────────── */

const TIER_STYLES: Record<string, {
  badge: 'default' | 'accent' | 'success' | 'warning'
  glow: string
  label: string
}> = {
  guest:      { badge: 'default', glow: 'transparent',            label: 'Guest'      },
  registered: { badge: 'accent',  glow: 'rgba(129,140,248,0.15)', label: 'Registered' },
  premium:    { badge: 'success', glow: 'rgba(52,211,153,0.2)',   label: 'Premium'    },
  admin:      { badge: 'warning', glow: 'rgba(251,191,36,0.2)',   label: 'Admin'      },
}

const NAV_ITEMS = [
  { href: '/dashboard', icon: '⚡', label: 'Dashboard' },
  { href: '/tools',     icon: '🛠️', label: 'Tools'     },
  { href: '/ai',        icon: '🤖', label: 'AI Tools'  },
  { href: '/settings',  icon: '⚙️', label: 'Settings'  },
]

const PAYMENT_METHODS = [
  {
    id: 'ep',
    label: 'EasyPaisa',
    number: '03XX-XXXXXXX',
    brandColor: '#10b981', // Emerald green
  },
  {
    id: 'jc',
    label: 'JazzCash',
    number: '03XX-XXXXXXX',
    brandColor: '#ef4444', // Red
  },
]

/* ─── component ──────────────────────────────────────────────── */

export default function UserMenu() {
  const { user, logout } = useAuth()
  const router   = useRouter()
  const pathname = usePathname()

  const [open,        setOpen]        = useState(false)
  const [showSupport, setShowSupport] = useState(false)
  const [copied,      setCopied]      = useState<string | null>(null)
  const [isMobile,    setIsMobile]    = useState(false)

  const wrapperRef    = useRef<HTMLDivElement>(null)
  const barRef        = useRef<HTMLDivElement>(null)
  const supportTimeout= useRef<ReturnType<typeof setTimeout> | null>(null)
  const prevPathname  = useRef(pathname)

  useEffect(() => {
    if (prevPathname.current !== pathname) {
      setOpen(false)
      setShowSupport(false)
    }
    prevPathname.current = pathname
  }, [pathname])

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768)
    check()
    window.addEventListener('resize', check)
    return () => window.removeEventListener('resize', check)
  }, [])

  useEffect(() => {
    document.body.style.overflow = isMobile && open ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [isMobile, open])

  useEffect(() => {
    const handle = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false)
        setShowSupport(false)
      }
    }
    document.addEventListener('mousedown', handle)
    return () => document.removeEventListener('mousedown', handle)
  }, [])

  const copyToClipboard = useCallback((text: string, id: string) => {
    navigator.clipboard.writeText(text)
    setCopied(id)
    setTimeout(() => setCopied(null), 2000)
  }, [])

  const onSupportEnter = () => {
    if (isMobile) return
    if (supportTimeout.current) clearTimeout(supportTimeout.current)
    setShowSupport(true)
  }
  const onSupportLeave = () => {
    if (isMobile) return
    supportTimeout.current = setTimeout(() => setShowSupport(false), 150)
  }

  async function handleLogout() {
    const refresh = tokenStorage.getRefresh()
    if (refresh) await api.post('/api/accounts/logout/', { refresh })
    logout()
    setOpen(false)
    router.push('/')
  }

  if (!user) {
    return (
      <div className={styles.authLinks}>
        <Link href="/login"    className={styles.loginLink}>Login</Link>
        <Link href="/register" className={styles.registerLink}>Get Started</Link>
      </div>
    )
  }

  const tierStyle    = TIER_STYLES[user.tier] ?? TIER_STYLES.registered
  const usagePercent = Math.min((user.daily_usage / user.daily_limit) * 100, 100)
  const nearLimit    = usagePercent >= 80
  const limitDisplay = user.daily_limit >= 999999 ? '∞' : user.daily_limit

  return (
    <>
      {isMobile && open && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
          onClick={() => { setOpen(false); setShowSupport(false) }}
        />
      )}

      <div ref={wrapperRef} className={styles.wrapper} style={{ zIndex: open ? 50 : undefined }}>

        {/* ── Trigger ─────────────────────────────────────────── */}
        {isMobile ? (
          <button
            type="button"
            onClick={() => setOpen(p => !p)}
            className={styles.hamburger}
            data-open={open ? 'true' : 'false'}
            aria-label={open ? 'Close menu' : 'Open menu'}
          >
            {open ? '✕' : '☰'}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setOpen(p => !p)}
            className={styles.trigger}
            data-open={open ? 'true' : 'false'}
            ref={(el) => {
              if (!el) return
              el.style.boxShadow = open ? `0 0 0 2px ${tierStyle.glow}` : 'none'
            }}
          >
            <div
              className={styles.avatar}
              ref={(el) => { el?.style.setProperty('background-color', tierStyle.glow) }}
            >
              {user.username[0].toUpperCase()}
            </div>
            <span className={styles.username}>{user.username}</span>
            <span className={styles.chevron}>▾</span>
          </button>
        )}

        {/* ── Dropdown / Drawer ────────────────────────────────── */}
        {open && (
          <div 
            className={isMobile ? styles.mobileDrawer : styles.dropdown}
            style={{ overflow: 'visible' }} // IMPORTANT: Allows left flyout to escape bounds
          >

            <div className={styles.infoCard}>
              <div className={styles.infoRow}>
                <div>
                  <p className={styles.infoName}>{user.username}</p>
                  <p className={styles.infoEmail}>{user.email}</p>
                </div>
                <Badge variant={tierStyle.badge}>{tierStyle.label}</Badge>
              </div>
              <div className={styles.usageLabels}>
                <span className={styles.usageLabel}>Daily usage</span>
                <span className={styles.usageLabel} data-near-limit={nearLimit ? 'true' : 'false'}>
                  {user.daily_usage} / {limitDisplay}
                </span>
              </div>
              <div className={styles.usageTrack}>
                <div
                  ref={(el) => {
                    barRef.current = el
                    el?.style.setProperty('--bar-width', `${usagePercent}%`)
                  }}
                  className={styles.usageFill}
                  data-near-limit={nearLimit ? 'true' : 'false'}
                />
              </div>
            </div>

            {NAV_ITEMS.map(({ href, icon, label }) => (
              <Link key={href} href={href} onClick={() => setOpen(false)} className={styles.menuLink}>
                <span className={styles.menuLinkIcon}>{icon}</span>
                {label}
              </Link>
            ))}

            {user.tier === 'registered' && (
              <Link href="/pricing" onClick={() => setOpen(false)} className={styles.upgradeLink}>
                <span className={styles.upgradeLinkIcon}>⭐</span>
                Upgrade to Premium
                <span className={styles.upgradeLinkArrow}>→</span>
              </Link>
            )}

            <div className={styles.divider} />

            {/* ── Menu inside Menu (Support Nested Block) ────────────────── */}
            <div
              className={styles.supportWrapper}
              onMouseEnter={onSupportEnter}
              onMouseLeave={onSupportLeave}
            >
              <button
                type="button"
                onClick={() => setShowSupport(p => !p)}
                className={styles.supportTrigger}
                data-active={showSupport ? 'true' : 'false'}
              >
                <div className={styles.supportTriggerContent}>
                  <div className={styles.supportIcon}>
                    {/* Sleek Heart SVG */}
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                    </svg>
                  </div>
                  <div className={styles.supportTextGroup}>
                    <span className={styles.supportTitle}>Support ToolForge</span>
                    <span className={styles.supportSub}>Contribute to development</span>
                  </div>
                </div>
                
                <span 
                  className={styles.supportChevron}
                  data-active={(showSupport && !isMobile) ? 'true' : 'false'}
                >
                  {isMobile ? (showSupport ? '▲' : '▼') : '◀'}
                </span>
              </button>

              {/* DESKTOP FLYOUT */}
              {showSupport && !isMobile && (
                <div className={styles.supportFlyout}>
                  <div className={styles.flyoutHeader}>
                    <h4 className={styles.flyoutTitle}>Project Support</h4>
                    <p className={styles.flyoutDesc}>
                      Your contribution helps maintain the AI APIs and keeps the servers running smoothly.
                    </p>
                  </div>

                  <div className={styles.paymentContainer}>
                    {PAYMENT_METHODS.map(({ id, label, number, brandColor }) => (
                      <div key={id} className={styles.paymentCard}>
                        <span className={styles.paymentLabel} style={{ color: brandColor }}>
                          {label}
                        </span>
                        <div className={styles.paymentRow}>
                          <span className={styles.paymentNumber}>{number}</span>
                          <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); copyToClipboard(number, id) }}
                            className={styles.copyBtn}
                            data-copied={copied === id ? 'true' : 'false'}
                          >
                            {copied === id ? 'Copied' : 'Copy'}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* MOBILE ACCORDION */}
              {showSupport && isMobile && (
                <div className={styles.supportMobile}>
                  <div className={styles.paymentContainer}>
                    <p className={styles.flyoutDesc} style={{ marginBottom: '4px' }}>
                      Contributions help maintain server operations and APIs.
                    </p>
                    {PAYMENT_METHODS.map(({ id, label, number, brandColor }) => (
                      <div key={id} className={styles.paymentCard}>
                        <span className={styles.paymentLabel} style={{ color: brandColor }}>
                          {label}
                        </span>
                        <div className={styles.paymentRow}>
                          <span className={styles.paymentNumber}>{number}</span>
                          <button
                            type="button"
                            onClick={() => copyToClipboard(number, id)}
                            className={styles.copyBtn}
                            data-copied={copied === id ? 'true' : 'false'}
                          >
                            {copied === id ? 'Copied' : 'Copy'}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
            {/* ── end nested menu ─────────────────────────────── */}

            <div className={styles.divider} />

            <button type="button" onClick={handleLogout} className={styles.logoutBtn}>
              <span className={styles.logoutIcon}>🚪</span> Sign out
            </button>
          </div>
        )}
      </div>
    </>
  )
}
'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useAuth } from '@/context/AuthContext'
import NavLinks from './navbar/NavLinks'
import ThemeMenu from './navbar/ThemeMenu'
import UserMenu from './navbar/UserMenu'
import styles from './Navbar.module.css'

export default function Navbar() {
  const { user } = useAuth()
  const [mounted, setMounted] = useState(false)

  useEffect(() => { setMounted(true) }, [])

  return (
    <nav className={styles.nav}>
      <Link href="/" className={styles.logo}>ToolForge</Link>

      {/* Desktop nav links — hidden on mobile via CSS; UserMenu's drawer covers mobile nav */}
      <div className={styles.desktopLinks}>
        <NavLinks user={user} />
      </div>

      <div className={styles.rightGroup}>
        <ThemeMenu />
        {/* UserMenu is now universal — renders as hamburger on mobile, avatar pill on desktop */}
        {mounted && <UserMenu />}
      </div>
    </nav>
  )
}
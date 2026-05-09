'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { User } from '@/types'
import styles from './NavLinks.module.css'

interface NavLinksProps {
  user: User | null
  onClick?: () => void
  mobile?: boolean
}

const PRICING_BADGE: Record<'mobile' | 'desktop', string> = {
  mobile: 'Upgrade',
  desktop: '↑',
}

export default function NavLinks({ user, onClick, mobile = false }: NavLinksProps) {
  const pathname = usePathname()

  const links = [
    { href: '/tools',     label: 'Tools',     show: true },
    { href: '/ai',        label: 'AI Tools',  show: true },
    { href: '/pricing',   label: 'Pricing',   show: user?.tier === 'registered' },
    { href: '/dashboard', label: 'Dashboard', show: !!user },
  ].filter(l => l.show)

  return (
    <>
      {links.map(({ href, label }) => {
        const active = pathname === href
        const isPricing = label === 'Pricing'

        return (
          <Link
            key={href}
            href={href}
            onClick={onClick}
            className={styles.link}
            data-active={active ? 'true' : 'false'}
            data-pricing={isPricing ? 'true' : 'false'}
            data-mobile={mobile ? 'true' : 'false'}
          >
            {label}
            {isPricing && (
              <span className={styles.pricingBadge}>
                {PRICING_BADGE[mobile ? 'mobile' : 'desktop']}
              </span>
            )}
          </Link>
        )
      })}
    </>
  )
}
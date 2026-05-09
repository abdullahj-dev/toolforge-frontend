'use client'

import Link from 'next/link'
import { useAuth } from '@/context/AuthContext'
import Card from '@/components/ui/Card'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import styles from './PricingTeaser.module.css'

const PLANS = [
  {
    name: 'Free',
    price: '$0',
    period: 'forever',
    badge: null,
    badgeVariant: 'default' as const,
    features: [
      '50 AI tool uses per day',
      'All 6 utility tools — unlimited',
      'No credit card required',
      'Standard processing speed',
    ],
    cta: 'Get Started Free',
    href: '/register',
    highlight: false,
  },
  {
    name: 'Premium',
    price: '$9',
    period: 'per month',
    badge: 'Most Popular',
    badgeVariant: 'accent' as const,
    features: [
      'Unlimited AI tool uses',
      'All utility tools — unlimited',
      'Priority processing speed',
      'Early access to new tools',
    ],
    cta: 'Upgrade to Premium',
    href: '/pricing',
    highlight: true,
  },
]

export default function PricingTeaser() {
  const { user } = useAuth()
  const isPremium = user?.tier === 'premium' || user?.tier === 'admin'

  if (isPremium) return null

  return (
    <section className={styles.section}>
      <div className={styles.inner}>
        <div className={styles.header}>
          <h2 className={styles.title}>Simple, honest pricing</h2>
          <p className={styles.subtitle}>Start free. Upgrade only when you need more.</p>
        </div>

        <div className={styles.grid}>
          {PLANS.map(({ name, price, period, badge, badgeVariant, features, cta, href, highlight }) => (
            <Card
              key={name}
              padding="28px"
              className={styles.card}
              data-highlight={highlight ? 'true' : 'false'}
            >
              {badge && (
                <div className={styles.badgeAnchor}>
                  <Badge variant={badgeVariant}>{badge}</Badge>
                </div>
              )}

              <p className={styles.planName}>{name}</p>

              <div className={styles.priceRow}>
                <span className={styles.price}>{price}</span>
                <span className={styles.period}>{period}</span>
              </div>

              <div className={styles.featureList}>
                {features.map(f => (
                  <div key={f} className={styles.featureItem}>
                    <span className={styles.checkmark}>✓</span>
                    <span className={styles.featureText}>{f}</span>
                  </div>
                ))}
              </div>

              <Link href={user && name === 'Free' ? '/dashboard' : href}>
                <Button fullWidth variant={highlight ? 'primary' : 'secondary'}>
                  {user && name === 'Free' ? 'Go to Dashboard' : cta}
                </Button>
              </Link>
            </Card>
          ))}
        </div>

        <p className={styles.footnote}>
          All plans include access to every tool. Upgrade or cancel anytime.
        </p>
      </div>
    </section>
  )
}
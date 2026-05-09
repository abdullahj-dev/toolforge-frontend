'use client'

import { useAuth } from '@/context/AuthContext'
import PageWrapper from '@/components/layout/PageWrapper'
import Card from '@/components/ui/Card'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import Link from 'next/link'
import styles from './PricingPage.module.css'

const FEATURES = {
  free: [
    { text: '50 AI tool uses per day',            included: true  },
    { text: 'All 6 utility tools unlimited',       included: true  },
    { text: 'URL shortener with click tracking',   included: true  },
    { text: 'Password, UUID, color generators',    included: true  },
    { text: 'No credit card required',             included: true  },
    { text: 'Unlimited AI uses',                   included: false },
    { text: 'Priority processing speed',           included: false },
    { text: 'Early access to new tools',           included: false },
  ],
  premium: [
    { text: 'Unlimited AI tool uses',              included: true  },
    { text: 'All 6 utility tools unlimited',       included: true  },
    { text: 'URL shortener with click tracking',   included: true  },
    { text: 'Password, UUID, color generators',    included: true  },
    { text: 'No credit card required',             included: false },
    { text: 'Priority processing speed',           included: true  },
    { text: 'Early access to new tools',           included: true  },
    { text: 'Premium support',                     included: true  },
  ],
}

const COMPARISON = [
  { feature: 'AI tool uses',     free: '50/day',    premium: 'Unlimited'   },
  { feature: 'Utility tools',    free: 'Unlimited', premium: 'Unlimited'   },
  { feature: 'URL shortener',    free: '✓',         premium: '✓'           },
  { feature: 'Processing speed', free: 'Standard',  premium: 'Priority'    },
  { feature: 'New tool access',  free: 'Standard',  premium: 'Early access'},
  { feature: 'Support',          free: 'Community', premium: 'Premium'     },
]

const FAQ = [
  { q: 'Can I cancel anytime?',              a: 'Yes. Cancel from your dashboard at any time. You keep premium access until the end of your billing period.' },
  { q: 'What happens when I hit the free limit?', a: 'AI tools stop working for the day. Utility tools always remain unlimited. Limit resets at midnight UTC.' },
  { q: 'Is my payment secure?',              a: 'Payments are processed by Stripe. We never store your card details.' },
  { q: 'Can I switch back to free?',         a: 'Yes. Cancel your subscription and you automatically return to the free tier.' },
]

function FeatureList({ features }: { features: typeof FEATURES.free }) {
  return (
    <div className={styles.featureList}>
      {features.map(({ text, included }) => (
        <div key={text} className={styles.featureItem}>
          <span
            className={styles.featureIcon}
            data-included={included ? 'true' : 'false'}
          >
            {included ? '✓' : '✕'}
          </span>
          <span
            className={styles.featureText}
            data-included={included ? 'true' : 'false'}
          >
            {text}
          </span>
        </div>
      ))}
    </div>
  )
}

export default function PricingPage() {
  const { user } = useAuth()
  const isPremium  = user?.tier === 'premium' || user?.tier === 'admin'
  const isRegistered = user?.tier === 'registered'

  return (
    <PageWrapper maxWidth="900px">

      <div className={styles.header}>
        <h1 className={styles.title}>Simple, honest pricing</h1>
        <p className={styles.subtitle}>Start free. Upgrade when you need more. No hidden fees.</p>
      </div>

      {isPremium && (
        <div className={styles.premiumBanner}>
          <span className={styles.bannerIcon}>✓</span>
          <div>
            <p className={styles.bannerTitle}>You're on Premium</p>
            <p className={styles.bannerBody}>Unlimited access to all tools is active on your account.</p>
          </div>
        </div>
      )}

      <div className={styles.plansGrid}>

        {/* Free */}
        <Card padding="28px">
          <div className={styles.planMeta}>
            <p className={styles.planName}>Free</p>
            <div className={styles.priceRow}>
              <span className={styles.price}>$0</span>
              <span className={styles.period}>forever</span>
            </div>
            <p className={styles.planTagline}>Everything you need to get started.</p>
          </div>

          <FeatureList features={FEATURES.free} />

          {!user ? (
            <Link href="/register">
              <Button fullWidth variant="secondary">Get Started Free</Button>
            </Link>
          ) : (
            <Link href="/dashboard">
              <Button fullWidth variant="secondary">
                {isRegistered ? 'Current Plan' : 'Go to Dashboard'}
              </Button>
            </Link>
          )}
        </Card>

        {/* Premium */}
        <Card padding="28px" className={styles.premiumCard}>
          <div className={styles.badgeAnchor}>
            <Badge variant="accent">Most Popular</Badge>
          </div>

          <div className={styles.planMeta}>
            <p className={styles.planName} data-highlight="true">Premium</p>
            <div className={styles.priceRow}>
              <span className={styles.price}>$9</span>
              <span className={styles.period}>/month</span>
            </div>
            <p className={styles.planTagline}>Unlimited access. No daily limits.</p>
          </div>

          <FeatureList features={FEATURES.premium} />

          {isPremium ? (
            <Button fullWidth variant="secondary" disabled>Current Plan</Button>
          ) : (
            <Link href={user ? '/upgrade' : '/register'}>
              <Button fullWidth>
                {user ? 'Upgrade Now' : 'Get Started'}
              </Button>
            </Link>
          )}
        </Card>
      </div>

      {/* Comparison table */}
      <div className={styles.comparisonSection}>
        <h2 className={styles.sectionTitle}>Full comparison</h2>
        <Card padding="0px" className={styles.tableCard}>
          {COMPARISON.map(({ feature, free, premium }) => (
            <div key={feature} className={styles.tableRow}>
              <div className={styles.tableCell}>{feature}</div>
              <div className={`${styles.tableCell}`} data-center="true">{free}</div>
              <div className={styles.tableCell} data-center="true" data-accent="true">{premium}</div>
            </div>
          ))}
        </Card>
        <div className={styles.tableHeader}>
          <div />
          <div className={styles.tableHeaderCell}>FREE</div>
          <div className={styles.tableHeaderCell} data-accent="true">PREMIUM</div>
        </div>
      </div>

      {/* FAQ */}
      <div className={styles.faqSection}>
        <h2 className={styles.sectionTitle}>Common questions</h2>
        <div className={styles.faqList}>
          {FAQ.map(({ q, a }) => (
            <Card key={q} padding="20px">
              <p className={styles.faqQ}>{q}</p>
              <p className={styles.faqA}>{a}</p>
            </Card>
          ))}
        </div>
      </div>

      {/* Bottom CTA */}
      {!isPremium && (
        <div className={styles.bottomCta}>
          <p className={styles.ctaTitle}>Ready to go unlimited?</p>
          <p className={styles.ctaBody}>Upgrade takes 30 seconds. Cancel anytime.</p>
          <Link href={user ? '/upgrade' : '/register'}>
            <Button size="lg">
              {user ? 'Upgrade to Premium — $9/mo' : 'Get Started Free'}
            </Button>
          </Link>
        </div>
      )}
    </PageWrapper>
  )
}
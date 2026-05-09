'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import ProtectedLayout from '@/components/layout/ProtectedLayout'
import PageWrapper from '@/components/layout/PageWrapper'
import Card from '@/components/ui/Card'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import Link from 'next/link'
import { api } from '@/lib/api'
import styles from './DashboardPage.module.css'

interface RecentLog {
  tool:    string
  used_at: string
  success: boolean
}

const TIER_BADGE: Record<string, 'default' | 'accent' | 'success' | 'warning'> = {
  guest:      'default',
  registered: 'accent',
  premium:    'success',
  admin:      'warning',
}

const TOOL_ICONS: Record<string, string> = {
  summarize:          '📋',
  translate:          '🌍',
  sentiment:          '💬',
  grammar:            '✏️',
  keywords:           '🔍',
  paraphrase:         '🔁',
  short_link:         '🔗',
  password_generator: '🔑',
  word_counter:       '📝',
  base64:             '🔄',
  uuid:               '🆔',
  color_palette:      '🎨',
}

const TOOL_HREFS: Record<string, string> = {
  summarize:          '/ai/summarize',
  translate:          '/ai/translate',
  sentiment:          '/ai/sentiment',
  grammar:            '/ai/grammar',
  keywords:           '/ai/keywords',
  paraphrase:         '/ai/paraphrase',
  short_link:         '/tools/shorten',
  password_generator: '/tools/password',
  word_counter:       '/tools/wordcount',
  base64:             '/tools/base64',
  uuid:               '/tools/uuid',
  color_palette:      '/tools/palette',
}

const UTILITY_TOOLS = [
  { href: '/tools/shorten',   label: 'URL Shortener',  icon: '🔗', desc: 'Shorten any link instantly'  },
  { href: '/tools/password',  label: 'Password Gen',   icon: '🔑', desc: 'Secure password generator'   },
  { href: '/tools/wordcount', label: 'Word Counter',   icon: '📝', desc: 'Count words and characters'  },
  { href: '/tools/base64',    label: 'Base64',         icon: '🔄', desc: 'Encode and decode text'      },
  { href: '/tools/uuid',      label: 'UUID Generator', icon: '🆔', desc: 'Generate unique identifiers' },
  { href: '/tools/palette',   label: 'Color Palette',  icon: '🎨', desc: 'Generate color palettes'     },
]

const AI_TOOLS = [
  { href: '/ai/summarize',  label: 'Summarizer', icon: '📋', desc: 'Condense long text'        },
  { href: '/ai/translate',  label: 'Translator', icon: '🌍', desc: 'Translate to 5 languages'  },
  { href: '/ai/sentiment',  label: 'Sentiment',  icon: '💬', desc: 'Analyze text tone'         },
  { href: '/ai/grammar',    label: 'Grammar Fix',icon: '✏️', desc: 'Fix grammar errors'        },
  { href: '/ai/keywords',   label: 'Keywords',   icon: '🔍', desc: 'Extract key terms'         },
  { href: '/ai/paraphrase', label: 'Paraphraser',icon: '🔁', desc: 'Rewrite text differently'  },
]

const QUICK_LINKS = [
  { href: '/dashboard/links',     label: '🔗 My Short Links' },
  { href: '/tools/vault',         label: '🔐 Password Vault' },
  { href: '/settings',            label: '⚙️ Settings'       },
  { href: '/help',                label: '❓ Help Center'     },
]

function timeAgo(iso: string): string {
  const diff  = Date.now() - new Date(iso).getTime()
  const mins  = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days  = Math.floor(diff / 86400000)
  if (mins  < 1)  return 'Just now'
  if (mins  < 60) return `${mins}m ago`
  if (hours < 24) return `${hours}h ago`
  if (days  < 7)  return `${days}d ago`
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export default function DashboardPage() {
  return (
    <ProtectedLayout>
      <DashboardContent />
    </ProtectedLayout>
  )
}

function DashboardContent() {
  const { user } = useAuth()
  const [recent, setRecent] = useState<RecentLog[]>([])

  useEffect(() => {
    api.get<{ history: RecentLog[] }>('/api/accounts/settings/usage/?page=1')
      .then(({ data }) => {
        if (data?.history) setRecent(data.history.slice(0, 5))
      })
  }, [])

  if (!user) return null

  const usagePercent = Math.min((user.daily_usage / user.daily_limit) * 100, 100)
  const isNearLimit  = usagePercent >= 80
  const isAtLimit    = user.daily_usage >= user.daily_limit
  const limitDisplay = user.daily_limit >= 999999 ? '∞' : user.daily_limit
  const isPremium    = user.tier === 'premium' || user.tier === 'admin'
  const initials     = (user.display_name || user.username).slice(0, 2).toUpperCase()
  const barState     = isAtLimit ? 'at' : isNearLimit ? 'near' : 'normal'
  const streak       = (user as any).streak_days ?? 0

  return (
    <PageWrapper>

      {/* Header */}
      <div className={styles.header}>
        <div className={styles.userRow}>
          <div className={styles.avatar}>
            {user.avatar_url
              ? <img src={user.avatar_url} alt="avatar" className={styles.avatarImg} />
              : initials}
          </div>
          <div>
            <div className={styles.nameRow}>
              <h1 className={styles.displayName}>{user.display_name || user.username}</h1>
              <Badge variant={TIER_BADGE[user.tier]}>{user.tier}</Badge>
              {streak > 0 && (
                <span className={styles.streakPill}>🔥 {streak}d streak</span>
              )}
            </div>
            <p className={styles.userMeta}>
              @{user.username} · {new Date(user.date_joined).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </p>
          </div>
        </div>

        <div className={styles.headerActions}>
          <Link href="/settings"><Button variant="secondary" size="sm">⚙️ Settings</Button></Link>
          {!isPremium && (
            <Link href="/pricing"><Button size="sm">⭐ Upgrade</Button></Link>
          )}
        </div>
      </div>

      {/* Limit warning */}
      {isAtLimit && (
        <div className={styles.limitBanner}>
          <div>
            <p className={styles.limitTitle}>Daily AI limit reached</p>
            <p className={styles.limitBody}>Resets at midnight UTC. Upgrade for unlimited access.</p>
          </div>
          <Link href="/pricing"><Button size="sm" variant="danger">Upgrade Now</Button></Link>
        </div>
      )}

      {/* Stats */}
      <div className={styles.statsGrid}>
        <Card padding="20px">
          <p className={styles.statLabel}>AI Usage Today</p>
          <p className={styles.statValue} data-state={barState}>
            {user.daily_usage}
            <span className={styles.statSuffix}>/{limitDisplay}</span>
          </p>
          <div className={styles.usageTrack}>
            <div
              className={styles.usageFill}
              data-state={barState}
              ref={el => { el?.style.setProperty('--bar-width', `${usagePercent}%`) }}
            />
          </div>
          {isNearLimit && !isAtLimit && (
            <p className={styles.nearLimitNote}>
              {user.usage_remaining} use{user.usage_remaining !== 1 ? 's' : ''} remaining
            </p>
          )}
        </Card>

        <Card padding="20px">
          <p className={styles.statLabel}>Remaining</p>
          <p className={styles.remainingValue}
            data-at-limit={isAtLimit && !isPremium ? 'true' : 'false'}>
            {isPremium ? '∞' : isAtLimit ? '0' : user.usage_remaining}
          </p>
          <p className={styles.resetNote}>Resets midnight UTC</p>
        </Card>

        <Card padding="20px">
          <p className={styles.statLabel}>Current Plan</p>
          <p className={styles.planName}>{user.tier}</p>
          {!isPremium
            ? <Link href="/pricing" className={styles.upgradeLink}>Upgrade to Premium →</Link>
            : <p className={styles.premiumNote}>✓ Full access active</p>
          }
        </Card>

        <Card padding="20px">
          <p className={styles.statLabel}>Quick Links</p>
          <div className={styles.quickLinks}>
            {QUICK_LINKS.map(({ href, label }) => (
              <Link key={href} href={href} className={styles.quickLink}>{label}</Link>
            ))}
          </div>
        </Card>
      </div>

      {/* Recent activity */}
      {recent.length > 0 && (
        <div className={styles.toolSection}>
          <div className={styles.toolSectionHeader}>
            <div>
              <h2 className={styles.toolSectionTitle}>Recent Activity</h2>
              <p className={styles.toolSectionSub}>Your last {recent.length} tool uses</p>
            </div>
            <Link href="/settings?tab=usage" className={styles.viewAll}>View all →</Link>
          </div>
          <Card padding="0">
            {recent.map((log, i) => (
              <Link
                key={i}
                href={TOOL_HREFS[log.tool] ?? '/tools'}
                className={styles.activityRow}
                data-last={i === recent.length - 1 ? 'true' : 'false'}
              >
                <span className={styles.activityIcon}>
                  {TOOL_ICONS[log.tool] ?? '🔧'}
                </span>
                <div className={styles.activityBody}>
                  <p className={styles.activityTool}>
                    {log.tool.replace(/_/g, ' ')}
                  </p>
                  <p className={styles.activityTime}>{timeAgo(log.used_at)}</p>
                </div>
                <span
                  className={styles.activityStatus}
                  data-success={log.success ? 'true' : 'false'}
                >
                  {log.success ? '✓' : '✕'}
                </span>
              </Link>
            ))}
          </Card>
        </div>
      )}

      {/* Utility Tools */}
      <div className={styles.toolSection}>
        <div className={styles.toolSectionHeader}>
          <div>
            <h2 className={styles.toolSectionTitle}>Utility Tools</h2>
            <p className={styles.toolSectionSub}>Unlimited — no account required</p>
          </div>
          <Link href="/tools" className={styles.viewAll}>View all →</Link>
        </div>
        <div className={styles.toolGrid}>
          {UTILITY_TOOLS.map(({ href, label, icon, desc }) => (
            <Link key={href} href={href} className={styles.toolLink}>
              <Card padding="16px" className={styles.toolCard}>
                <div className={styles.toolIcon}>{icon}</div>
                <p className={styles.toolLabel}>{label}</p>
                <p className={styles.toolDesc}>{desc}</p>
              </Card>
            </Link>
          ))}
        </div>
      </div>

      {/* AI Tools */}
      <div className={styles.toolSection}>
        <div className={styles.toolSectionHeader}>
          <div>
            <h2 className={styles.toolSectionTitle}>AI Tools</h2>
            <p className={styles.toolSectionSub}>
              {isPremium
                ? 'Unlimited access'
                : `${user.usage_remaining >= 999999 ? '∞' : user.usage_remaining} uses remaining today`}
            </p>
          </div>
          <Link href="/ai" className={styles.viewAll}>View all →</Link>
        </div>
        <div className={styles.toolGrid}>
          {AI_TOOLS.map(({ href, label, icon, desc }) => {
            const disabled = isAtLimit && !isPremium
            return (
              <Link key={href} href={href} className={styles.toolLink}
                data-disabled={disabled ? 'true' : 'false'}>
                <Card padding="16px" className={styles.toolCard}
                  data-disabled={disabled ? 'true' : 'false'}>
                  <div className={styles.aiBadge}><Badge variant="accent">AI</Badge></div>
                  <div className={styles.toolIcon}>{icon}</div>
                  <p className={styles.toolLabel} data-has-badge="true">{label}</p>
                  <p className={styles.toolDesc}>{desc}</p>
                </Card>
              </Link>
            )
          })}
        </div>
      </div>

      {/* Upgrade banner */}
      {!isPremium && (
        <Card className={styles.upgradeBanner}>
          <div className={styles.upgradeBannerInner}>
            <div>
              <p className={styles.upgradeBannerTitle}>Unlock unlimited AI access</p>
              <p className={styles.upgradeBannerBody}>
                Premium gives you unlimited uses, priority processing and early access to new tools.
              </p>
            </div>
            <Link href="/pricing"><Button variant="primary">View Pricing</Button></Link>
          </div>
        </Card>
      )}
    </PageWrapper>
  )
}
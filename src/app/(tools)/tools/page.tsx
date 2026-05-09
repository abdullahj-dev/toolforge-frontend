import PageWrapper from '@/components/layout/PageWrapper'
import Card from '@/components/ui/Card'
import Link from 'next/link'
import styles from './ToolsPage.module.css'

const TOOLS = [
  {
    href:    '/tools/shorten',
    label:   'URL Shortener',
    icon:    '🔗',
    desc:    'Shorten any long URL. Add passwords, expiry dates and custom aliases.',
    badge:   'Free',
    variant: 'free',
  },
  {
    href:    '/tools/password',
    label:   'Password Generator',
    icon:    '🔑',
    desc:    'Generate strong, secure passwords with custom length and character options.',
    badge:   'Free',
    variant: 'free',
  },
  {
    href:    '/tools/wordcount',
    label:   'Word Counter',
    icon:    '📝',
    desc:    'Count words, characters, sentences, paragraphs and estimated reading time.',
    badge:   'Free',
    variant: 'free',
  },
  {
    href:    '/tools/base64',
    label:   'Base64 Encoder',
    icon:    '🔄',
    desc:    'Encode plain text to Base64 or decode Base64 back to readable text.',
    badge:   'Free',
    variant: 'free',
  },
  {
    href:    '/tools/uuid',
    label:   'UUID Generator',
    icon:    '🆔',
    desc:    'Generate up to 20 universally unique identifiers at once.',
    badge:   'Free',
    variant: 'free',
  },
  {
    href:    '/tools/palette',
    label:   'Color Palette',
    icon:    '🎨',
    desc:    'Generate random color palettes with HEX and RGB values.',
    badge:   'Free',
    variant: 'free',
  },
  {
    href:    '/tools/password-manager',
    label:   'Password Manager',
    icon:    '🔐',
    desc:    'Store and manage all your passwords in an encrypted vault. Accessible only to you.',
    badge:   'Premium',
    variant: 'premium',
  },
]

export default function ToolsPage() {
  return (
    <PageWrapper>
      <div className={styles.header}>
        <h1 className={styles.title}>Utility Tools</h1>
        <p className={styles.subtitle}>Fast, free tools. No account required for most.</p>
      </div>

      <div className={styles.grid}>
        {TOOLS.map(({ href, label, icon, desc, badge, variant }) => (
          <Link key={href} href={href} className={styles.cardLink}>
            <Card className={styles.toolCard}>
              <div className={styles.cardTop}>
                <span className={styles.toolIcon}>{icon}</span>
                <span className={styles.badge} data-variant={variant}>{badge}</span>
              </div>
              <p className={styles.toolLabel}>{label}</p>
              <p className={styles.toolDesc}>{desc}</p>
            </Card>
          </Link>
        ))}
      </div>
    </PageWrapper>
  )
}
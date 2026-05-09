import Link from 'next/link'
import Card from '@/components/ui/Card'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import styles from './ToolsPreview.module.css'

const TOOLS = [
  { icon: '📋', label: 'Summarizer',    desc: 'Condense long articles into clean summaries',    href: '/ai/summarize',      ai: true  },
  { icon: '🌍', label: 'Translator',    desc: 'Translate to French, German, Spanish and more',  href: '/ai/translate',      ai: true  },
  { icon: '💬', label: 'Sentiment',     desc: 'Detect the tone and emotion in any text',        href: '/ai/sentiment',      ai: true  },
  { icon: '✏️', label: 'Grammar Fix',   desc: 'Fix grammar errors automatically',               href: '/ai/grammar',        ai: true  },
  { icon: '🔗', label: 'URL Shortener', desc: 'Turn long URLs into clean short links',          href: '/tools/shorten',     ai: false },
  { icon: '🔐', label: 'Password Gen',  desc: 'Generate strong, secure passwords',              href: '/tools/password',    ai: false },
  { icon: '📝', label: 'Word Counter',  desc: 'Count words, sentences and reading time',        href: '/tools/wordcount',   ai: false },
  { icon: '🎨', label: 'Color Palette', desc: 'Generate beautiful color combinations',          href: '/tools/palette',     ai: false },
]

export default function ToolsPreview() {
  return (
    <section className={styles.section}>
      <div className={styles.inner}>

        <div className={styles.header}>
          <h2 className={styles.title}>Everything in one place</h2>
          <p className={styles.subtitle}>
            AI tools and utility tools — purpose-built, fast, and easy to use.
          </p>
        </div>

        <div className={styles.grid}>
          {TOOLS.map(({ icon, label, desc, href, ai }) => (
            <Link key={href} href={href} className={styles.cardLink}>
              <Card padding="20px" className={styles.toolCard}>
                {ai && (
                  <div className={styles.aiBadge}>
                    <Badge variant="accent">AI</Badge>
                  </div>
                )}
                <span className={styles.toolIcon}>{icon}</span>
                <p className={styles.toolLabel} data-ai={ai ? 'true' : 'false'}>
                  {label}
                </p>
                <p className={styles.toolDesc}>{desc}</p>
              </Card>
            </Link>
          ))}
        </div>

        <div className={styles.cta}>
          <Link href="/tools"><Button variant="secondary">All Utility Tools</Button></Link>
          <Link href="/ai"><Button variant="primary">All AI Tools</Button></Link>
        </div>
      </div>
    </section>
  )
}
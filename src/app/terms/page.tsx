import PageWrapper from '@/components/layout/PageWrapper'
import Card from '@/components/ui/Card'
import Link from 'next/link'
import styles from './TermsPage.module.css'

const LAST_UPDATED = 'March 15, 2026'

const SECTIONS = [
  {
    id: 'acceptance',
    title: 'Acceptance of terms',
    content: [
      'By accessing or using ToolForge ("the platform"), you agree to these Terms of Service. If you do not agree, do not use the platform.',
      'We may update these terms as the platform evolves. Continued use after changes constitutes acceptance. Material changes will be announced on the platform.',
    ],
  },
  {
    id: 'accounts',
    title: 'Accounts',
    items: [
      { label: 'Eligibility', desc: 'You must be at least 13 years old to create an account.' },
      { label: 'Accuracy', desc: 'You agree to provide accurate information when registering. False information may result in account termination.' },
      { label: 'Security', desc: 'You are responsible for keeping your password secure. Notify us immediately if you suspect unauthorized access.' },
      { label: 'One account', desc: 'Creating multiple accounts to circumvent usage limits is prohibited and will result in all accounts being suspended.' },
    ],
  },
  {
    id: 'usage',
    title: 'Acceptable use',
    content: [
      'You agree to use ToolForge only for lawful purposes and in ways that do not harm others or the platform.',
    ],
    items: [
      { label: 'Prohibited', desc: 'Using the platform to generate harmful, illegal, harassing, or deceptive content.' },
      { label: 'Prohibited', desc: 'Attempting to circumvent rate limits, authentication, or access controls.' },
      { label: 'Prohibited', desc: 'Automated scraping or bulk requests beyond normal use.' },
      { label: 'Prohibited', desc: 'Reselling access to ToolForge tools without written permission.' },
      { label: 'Prohibited', desc: 'Using AI tools to generate content that violates third-party rights or applicable law.' },
    ],
  },
  {
    id: 'plans',
    title: 'Plans and billing',
    items: [
      { label: 'Free tier', desc: '50 AI tool uses per day. Unlimited utility tools. No credit card required. Limits may change with notice.' },
      { label: 'Premium', desc: 'Billed monthly. Access to unlimited AI tool usage and priority features.' },
      { label: 'Renewals', desc: 'Subscriptions renew automatically on the same day each month until cancelled.' },
      { label: 'Cancellation', desc: 'Cancel anytime from your Dashboard. Access continues until the end of the current billing period.' },
      { label: 'Refunds', desc: 'Refunds considered within 7 days of charge for accounts with under 50 AI uses in that period. Contact us at hello@toolforge.app.' },
      { label: 'Price changes', desc: 'We will give at least 30 days notice before changing subscription prices.' },
    ],
  },
  {
    id: 'content',
    title: 'Your content',
    content: [
      'Text you submit to tools is yours. We do not claim ownership over your inputs or the outputs generated.',
      'You are responsible for ensuring your inputs do not infringe third-party rights. Do not submit confidential or sensitive personal data to AI tools — inputs are forwarded to HuggingFace for processing.',
    ],
  },
  {
    id: 'availability',
    title: 'Service availability',
    content: [
      'We aim for high availability but do not guarantee uninterrupted service. AI tools depend on HuggingFace infrastructure and may be unavailable during their outages.',
      'We reserve the right to modify, suspend, or discontinue any feature with reasonable notice. Planned maintenance will be announced in advance.',
    ],
  },
  {
    id: 'liability',
    title: 'Limitation of liability',
    content: [
      'ToolForge is provided "as is" without warranties of any kind. We are not liable for indirect, incidental, or consequential damages arising from your use of the platform.',
      'AI-generated outputs may be inaccurate. Do not rely on them for medical, legal, financial, or safety-critical decisions. Always verify important information from authoritative sources.',
      'Our total liability to you for any claim arising from these terms shall not exceed the amount you paid us in the 12 months preceding the claim.',
    ],
  },
  {
    id: 'termination',
    title: 'Termination',
    content: [
      'We may suspend or terminate accounts that violate these terms, engage in abusive behavior, or create legal or security risk for the platform.',
      'You may delete your account at any time by contacting hello@toolforge.app. Upon deletion, your personal data is removed within 48 hours. Usage logs may be retained in anonymized form.',
    ],
  },
  {
    id: 'governing-law',
    title: 'Governing law',
    content: [
      'These terms are governed by applicable law. Any disputes will be resolved through good-faith negotiation first. If unresolved, disputes are subject to binding arbitration.',
    ],
  },
  {
    id: 'contact',
    title: 'Contact',
    content: [
      'Questions about these terms? Email hello@toolforge.app or use our contact form. We respond within 24 hours.',
    ],
  },
]

export default function TermsPage() {
  return (
    <PageWrapper maxWidth="800px">

      <div className={styles.header}>
        <div className={styles.titleRow}>
          <h1 className={styles.title}>Terms of Service</h1>
          <span className={styles.dateBadge}>Last updated {LAST_UPDATED}</span>
        </div>
        <p className={styles.subtitle}>
          These terms govern your use of ToolForge. Written to be read, not avoided.
        </p>
      </div>

      <Card padding="24px" className={`${styles.summaryCard} ${styles.tocCard}`}>
        <p className={styles.summaryLabel}>Plain English Summary</p>
        <div className={styles.summaryList}>
          {[
            "✓  Use the platform lawfully. Don't abuse it.",
            '✓  Free tier gives real access. No bait and switch.',
            '✓  Premium renews monthly. Cancel anytime from your Dashboard.',
            "✓  AI outputs may be wrong. Don't rely on them for critical decisions.",
            "✓  Your content is yours. We don't claim ownership.",
            '✓  We can terminate accounts that violate these terms.',
          ].map(line => (
            <p key={line} className={styles.summaryItem}>{line}</p>
          ))}
        </div>
      </Card>

      <Card padding="20px" className={styles.tocCard}>
        <p className={styles.tocLabel}>Contents</p>
        <div className={styles.tocList}>
          {SECTIONS.map(({ id, title }, i) => (
            <a key={id} href={`#${id}`} className={styles.tocLink}>
              <span className={styles.tocNum}>{String(i + 1).padStart(2, '0')}</span>
              {title}
            </a>
          ))}
        </div>
      </Card>

      <div className={styles.sections}>
        {SECTIONS.map(({ id, title, content, items }) => (
          <div key={id} id={id}>
            <h2 className={styles.sectionTitle}>{title}</h2>

            {content && (
              <div
                className={styles.paragraphs}
                data-has-items={items ? 'true' : 'false'}
              >
                {content.map((para, i) => (
                  <p key={i} className={styles.para}>{para}</p>
                ))}
              </div>
            )}

            {items && (
              <div className={styles.itemList}>
                {items.map(({ label, desc }, i) => (
                  <div
                    key={i}
                    className={styles.item}
                    data-prohibited={label === 'Prohibited' ? 'true' : 'false'}
                  >
                    <p className={styles.itemLabel}>
                      {label === 'Prohibited' ? `✕ ${label}` : label}
                    </p>
                    <p className={styles.itemDesc}>{desc}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      <Card padding="28px" className={styles.footerCard}>
        <p className={styles.footerTitle}>Questions about these terms?</p>
        <p className={styles.footerBody}>We respond to every question personally within 24 hours.</p>
        <div className={styles.footerLinks}>
          <Link href="/contact" className={styles.ctaPrimary}>Contact Us</Link>
          <Link href="/privacy" className={styles.ctaSecondary}>Privacy Policy</Link>
        </div>
      </Card>
    </PageWrapper>
  )
}
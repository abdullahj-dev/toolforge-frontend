import PageWrapper from '@/components/layout/PageWrapper'
import Card from '@/components/ui/Card'
import Link from 'next/link'
import styles from './PrivacyPage.module.css'

const LAST_UPDATED = 'March 15, 2026'

const SECTIONS = [
  {
    id: 'overview',
    title: 'Overview',
    content: [
      'ToolForge ("we", "us", "our") operates toolforge.app. This policy explains what data we collect, why we collect it, and how we handle it.',
      'We built ToolForge with privacy in mind. We collect the minimum data needed to run the platform. We do not sell it, rent it, or use it for advertising.',
    ],
  },
  {
    id: 'data-collected',
    title: 'What we collect',
    items: [
      { label: 'Account data',     desc: 'Username, email address, and a hashed (never plain-text) password when you register.' },
      { label: 'Usage data',       desc: 'Daily tool usage count and reset date — used to enforce plan limits. Reset every 24 hours.' },
      { label: 'Tool logs',        desc: 'Which tool was used, when, and whether it succeeded. Input content is never stored.' },
      { label: 'Short links',      desc: 'The original URL and generated short code. Click counts are tracked per link.' },
      { label: 'Payment data',     desc: 'Handled entirely by Stripe. We store your Stripe customer ID and subscription status only. No card details ever touch our servers.' },
      { label: 'Contact messages', desc: 'Name, email, category, and message body when you use the contact form. Stored in email only, not in our database.' },
    ],
  },
  {
    id: 'not-collected',
    title: 'What we do not collect',
    items: [
      { label: 'AI input content',   desc: 'Text sent to AI tools is forwarded to HuggingFace for processing and is not stored on our servers.' },
      { label: 'IP addresses',       desc: 'We do not log or store IP addresses.' },
      { label: 'Tracking cookies',   desc: 'No advertising cookies, no third-party trackers, no analytics pixels.' },
      { label: 'Device fingerprints',desc: 'We do not fingerprint browsers or devices.' },
    ],
  },
  {
    id: 'how-used',
    title: 'How we use your data',
    items: [
      { label: 'Authentication', desc: 'To identify you when you log in and protect your account.' },
      { label: 'Plan enforcement',desc: 'To track daily AI usage and apply the correct limits per tier.' },
      { label: 'Communication',  desc: 'To respond to contact form submissions. We do not send marketing emails unless you explicitly opt in.' },
      { label: 'Billing',        desc: 'To manage your Premium subscription through Stripe.' },
    ],
  },
  {
    id: 'third-parties',
    title: 'Third parties',
    items: [
      { label: 'HuggingFace', desc: 'AI tool inputs are sent to HuggingFace inference endpoints for processing. Their privacy policy applies to inference requests. We do not send account data to HuggingFace.' },
      { label: 'Stripe',      desc: 'Payment processing. Stripe receives your card details and billing information directly. We never see or store card numbers.' },
      { label: 'No others',   desc: 'We do not use Google Analytics, Facebook Pixel, Mixpanel, Intercom, or any other third-party tracking or analytics service.' },
    ],
  },
  {
    id: 'security',
    title: 'Security',
    items: [
      { label: 'Passwords', desc: "Hashed using Django's PBKDF2 algorithm with a random salt. Never stored in plain text." },
      { label: 'Tokens',    desc: 'JWT access tokens expire after 60 minutes. Refresh tokens rotate automatically.' },
      { label: 'Database',  desc: 'PostgreSQL with SSL connections. Credentials stored in environment variables, never in code.' },
      { label: 'Transport', desc: 'All traffic served over HTTPS in production.' },
    ],
  },
  {
    id: 'your-rights',
    title: 'Your rights',
    items: [
      { label: 'Access',     desc: 'You can view your account data from your Dashboard at any time.' },
      { label: 'Correction', desc: 'Update your email from Account Settings. Contact us to correct other data.' },
      { label: 'Deletion',   desc: 'Email hello@toolforge.app to request full account deletion. Processed within 48 hours.' },
      { label: 'Export',     desc: 'Request a copy of your data by contacting us. Provided within 7 days.' },
    ],
  },
  {
    id: 'children',
    title: 'Children',
    content: [
      'ToolForge is not directed at children under 13. We do not knowingly collect data from anyone under 13. If you believe a child has registered, contact us and we will delete the account immediately.',
    ],
  },
  {
    id: 'changes',
    title: 'Changes to this policy',
    content: [
      'We may update this policy as the platform evolves. Material changes will be announced via the platform. Continued use after changes constitutes acceptance.',
      'The date at the top of this page always reflects the most recent update.',
    ],
  },
  {
    id: 'contact',
    title: 'Contact',
    content: [
      'Questions about this policy? Email hello@toolforge.app or use the contact form. We respond within 24 hours.',
    ],
  },
]

export default function PrivacyPage() {
  return (
    <PageWrapper maxWidth="800px">

      <div className={styles.header}>
        <div className={styles.titleRow}>
          <h1 className={styles.title}>Privacy Policy</h1>
          <span className={styles.dateBadge}>Last updated {LAST_UPDATED}</span>
        </div>
        <p className={styles.subtitle}>
          We keep this simple and readable. No legal jargon designed to obscure what we actually do.
        </p>
      </div>

      <Card padding="24px" className={styles.summaryCard}>
        <p className={styles.summaryLabel}>Plain English Summary</p>
        <div className={styles.summaryList}>
          {[
            '✓  We collect only what we need to run the platform.',
            '✓  We do not sell your data. Ever.',
            '✓  AI tool inputs are not stored on our servers.',
            '✓  Passwords are hashed. Card details never touch our servers.',
            '✓  No ad tracking, no analytics pixels, no third-party trackers.',
            '✓  You can delete your account and all data at any time.',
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
              <div className={styles.paragraphs}>
                {content.map((para, i) => (
                  <p key={i} className={styles.para}>{para}</p>
                ))}
              </div>
            )}

            {items && (
              <div className={styles.itemList}>
                {items.map(({ label, desc }) => (
                  <div key={label} className={styles.item}>
                    <p className={styles.itemLabel}>{label}</p>
                    <p className={styles.itemDesc}>{desc}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      <Card padding="28px" className={styles.footerCard}>
        <p className={styles.footerTitle}>Questions about privacy?</p>
        <p className={styles.footerBody}>
          We respond to every privacy question personally within 24 hours.
        </p>
        <div className={styles.footerLinks}>
          <Link href="/contact" className={styles.ctaPrimary}>Contact Us</Link>
          <Link href="/terms" className={styles.ctaSecondary}>Terms of Service</Link>
        </div>
      </Card>
    </PageWrapper>
  )
}
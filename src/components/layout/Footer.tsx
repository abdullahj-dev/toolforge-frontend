import Link from 'next/link'
import styles from './Footer.module.css'

const LINKS = {
  Tools: [
    { href: '/tools', label: 'Utility Tools' },
    { href: '/ai', label: 'AI Tools' },
    { href: '/tools/shorten', label: 'URL Shortener' },
    { href: '/tools/password', label: 'Password Generator' },
  ],
  Company: [
    { href: '/pricing', label: 'Pricing' },
    { href: '/contact', label: 'Contact' },
    { href: '/help', label: 'Help Center' },
    { href: '/about', label: 'About' },
  ],
  Legal: [
    { href: '/privacy', label: 'Privacy Policy' },
    { href: '/terms', label: 'Terms of Service' },
  ],
}

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>

        <div className={styles.topGrid}>

          {/* Brand */}
          <div>
            <p className={styles.brandName}>ToolForge</p>
            <p className={styles.brandTagline}>
              AI-powered tools for everyone. Free to start, powerful when you need it.
            </p>
            <a href="mailto:hello@toolforge.app" className={styles.brandEmail}>
              hello@toolforge.app
            </a>
          </div>

          {/* Link columns */}
          {Object.entries(LINKS).map(([category, links]) => (
            <div key={category}>
              <p className={styles.colHeading}>{category}</p>
              <div className={styles.linkList}>
                {links.map(({ href, label }) => (
                  <Link key={href} href={href} className={styles.footerLink}>
                    {label}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className={styles.bottomBar}>
          <p className={styles.bottomText}>
            © {new Date().getFullYear()} ToolForge. All rights reserved.
          </p>
          <p className={styles.bottomText}>Built with Next.js + Django</p>
        </div>
      </div>
    </footer>
  )
}
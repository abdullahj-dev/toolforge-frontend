import { ReactNode } from 'react'
import PageWrapper from './PageWrapper'
import Badge from '@/components/ui/Badge'
import Link from 'next/link'
import styles from './ToolPageLayout.module.css'

interface ToolPageLayoutProps {
  children: ReactNode
  title: string
  description: string
  icon: string
  badge?: string
  badgeVariant?: 'default' | 'accent' | 'success' | 'warning' | 'danger'
  backHref: string
  backLabel: string
}

export default function ToolPageLayout({
  children,
  title,
  description,
  icon,
  badge,
  badgeVariant = 'accent',
  backHref,
  backLabel,
}: ToolPageLayoutProps) {
  return (
    <PageWrapper maxWidth="780px">
      <div>
        <Link href={backHref} className={styles.backLink}>
          ← {backLabel}
        </Link>
        <div className={styles.titleRow}>
          <span className={styles.icon}>{icon}</span>
          <h1 className={styles.title}>{title}</h1>
          {badge && <Badge variant={badgeVariant}>{badge}</Badge>}
        </div>
        <p className={styles.description}>{description}</p>
      </div>
      {children}
    </PageWrapper>
  )
}
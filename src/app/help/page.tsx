'use client'

import { useState, useMemo } from 'react'
import PageWrapper from '@/components/layout/PageWrapper'
import Card from '@/components/ui/Card'
import Link from 'next/link'
import { HELP_SECTIONS } from '@/data/helpData'
import styles from './HelpPage.module.css'

export default function HelpPage() {
  const [openItem, setOpenItem] = useState<string | null>(null)
  const [search, setSearch] = useState('')

  const filtered = useMemo(() => {
    if (!search.trim()) return HELP_SECTIONS
    const q = search.toLowerCase()
    return HELP_SECTIONS
      .map(section => ({
        ...section,
        articles: section.articles.filter(
          a =>
            a.q.toLowerCase().includes(q) ||
            a.a.toLowerCase().includes(q) ||
            a.tags?.some(t => t.includes(q))
        ),
      }))
      .filter(s => s.articles.length > 0)
  }, [search])

  const totalArticles = HELP_SECTIONS.reduce((acc, s) => acc + s.articles.length, 0)
  const resultCount = filtered.reduce((a, s) => a + s.articles.length, 0)

  return (
    <PageWrapper maxWidth="780px">

      <div className={styles.header}>
        <h1 className={styles.title}>Help Center</h1>
        <p className={styles.subtitle}>
          {totalArticles} articles across {HELP_SECTIONS.length} topics.
        </p>

        <div className={styles.searchWrap}>
          <span className={styles.searchIcon}>🔍</span>
          <input
            type="text"
            placeholder="Search questions, topics, keywords..."
            value={search}
            onChange={e => { setSearch(e.target.value); setOpenItem(null) }}
            aria-label="Search help articles"
            className={styles.searchInput}
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label="Clear search"
              className={styles.clearBtn}
            >
              ✕
            </button>
          )}
        </div>

        {search && (
          <p className={styles.searchCount}>
            {resultCount} result{resultCount !== 1 ? 's' : ''} for "{search}"
          </p>
        )}
      </div>

      {!search && (
        <div className={styles.pills}>
          {HELP_SECTIONS.map(({ icon, title }) => (
            <a
              key={title}
              href={`#${title.toLowerCase().replace(/\s+/g, '-')}`}
              className={styles.pill}
            >
              {icon} {title}
            </a>
          ))}
        </div>
      )}

      {filtered.length === 0 && (
        <Card padding="32px" className={styles.emptyCard}>
          <p className={styles.emptyIcon}>🔍</p>
          <p className={styles.emptyTitle}>No results for "{search}"</p>
          <p className={styles.emptyBody}>Try different keywords or contact us directly.</p>
          <Link href="/contact" className={styles.emptyLink}>Contact Support →</Link>
        </Card>
      )}

      <div className={styles.sections}>
        {filtered.map(({ icon, title, articles }) => (
          <div key={title} id={title.toLowerCase().replace(/\s+/g, '-')}>
            <div className={styles.sectionHeader}>
              <div className={styles.sectionLeft}>
                <span className={styles.sectionIcon}>{icon}</span>
                <h2 className={styles.sectionTitle}>{title}</h2>
              </div>
              <span className={styles.articleCount}>
                {articles.length} article{articles.length !== 1 ? 's' : ''}
              </span>
            </div>

            <div className={styles.articleList}>
              {articles.map(({ q, a }) => {
                const key = `${title}-${q}`
                const isOpen = openItem === key

                return (
                  <Card key={q} padding="0px" className={styles.articleCard}>
                    <button
                      type="button"
                      onClick={() => setOpenItem(isOpen ? null : key)}
                      className={styles.accordionBtn}
                    >
                      <span className={styles.accordionQ}>{q}</span>
                      <span
                        className={styles.accordionChevron}
                        data-open={isOpen ? 'true' : 'false'}
                      >
                        ▾
                      </span>
                    </button>
                    {isOpen && (
                      <div className={styles.accordionBody}>{a}</div>
                    )}
                  </Card>
                )
              })}
            </div>
          </div>
        ))}
      </div>

      <Card padding="32px" className={styles.ctaCard}>
        <p className={styles.ctaIcon}>💬</p>
        <p className={styles.ctaTitle}>Still need help?</p>
        <p className={styles.ctaBody}>
          Can't find what you're looking for? Our team replies within 24 hours.
        </p>
        <Link href="/contact" className={styles.ctaLink}>Contact Support</Link>
      </Card>
    </PageWrapper>
  )
}
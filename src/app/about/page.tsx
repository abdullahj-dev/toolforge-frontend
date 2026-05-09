'use client'

import Link from 'next/link'
import { useAuth } from '@/context/AuthContext'
import PageWrapper from '@/components/layout/PageWrapper'
import Card from '@/components/ui/Card'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import styles from './AboutPage.module.css'

const VALUES = [
  { icon: '⚡', title: 'Built for speed',        desc: 'Every tool does one thing and does it fast. No dashboards to navigate, no settings to configure. Paste your input, get your result, move on.' },
  { icon: '🤖', title: 'Real AI, not gimmicks',  desc: 'AI tools run on HuggingFace inference — BART, RoBERTa, Llama, Helsinki-NLP. The same models researchers and engineers use daily, made accessible without a PhD.' },
  { icon: '🔓', title: 'Genuinely free to start',desc: 'No credit card. No 7-day trial that expires. The free tier gives real access to every tool from the moment you sign up.' },
  { icon: '🧩', title: 'Tools that actually exist',desc: "No vaporware. Every tool listed works right now. If it's on the platform, you can use it today." },
  { icon: '🔒', title: 'Privacy by default',     desc: "Input text is passed to AI models for processing and not stored on our servers. We don't sell data. We don't run ads." },
  { icon: '🛠️', title: 'Always improving',       desc: 'New tools ship regularly. Premium users get early access. If you have a tool idea, the contact form goes straight to the person building this.' },
]

const STACK = [
  { name: 'Next.js',     role: 'Frontend',   color: 'rgba(255,255,255,0.08)'  },
  { name: 'Django',      role: 'Backend API', color: 'rgba(9,121,105,0.15)'   },
  { name: 'PostgreSQL',  role: 'Database',    color: 'rgba(51,103,145,0.15)'  },
  { name: 'HuggingFace', role: 'AI Models',   color: 'rgba(255,161,0,0.12)'   },
  { name: 'Stripe',      role: 'Payments',    color: 'rgba(99,91,255,0.12)'   },
]

const TIMELINE = [
  { year: 'The problem', event: 'Every useful tool online was scattered, ad-heavy, or locked behind signups just to see what it did.' },
  { year: 'The idea',    event: 'Build one place with all the tools that matter — clean, fast, and free to start. No ads, no dark patterns.' },
  { year: 'The build',   event: 'Next.js frontend, Django backend, PostgreSQL, HuggingFace AI models. Built properly from the ground up.' },
  { year: 'Right now',   event: 'ToolForge is live. Actively built and improved. Every piece of feedback goes directly to the person writing the code.' },
]

const STORY_PARAS = [
  'Most tool sites are the same. You search for something like "free password generator", click the first result, and land on a page with three banner ads, a popup asking you to subscribe, and a tool that looks like it was built in 2009.',
  'ToolForge was built to fix that. The goal was simple: take the most useful everyday tools, build them properly, and put them all in one place with no ads, no dark patterns, and no friction.',
  'AI tools were added when HuggingFace made high-quality inference accessible without running your own infrastructure. Instead of building gimmick features, we focused on tools people actually use — summarization, translation, grammar checking, keyword extraction.',
  'The platform is built and maintained by a small team. Every contact form message is read personally. Feedback directly shapes what gets built next.',
]

const NUMBERS = [
  { value: '12', label: 'Tools available' },
  { value: '6',  label: 'AI models'       },
  { value: '5',  label: 'Languages'       },
  { value: '$0', label: 'To get started'  },
]

export default function AboutPage() {
  const { user } = useAuth()

  return (
    <main>

      {/* Hero */}
      <section className={styles.hero}>
        <div className={styles.heroGradient} />
        <div className={styles.heroInner}>
          <div className={styles.heroBadge}>
            <Badge variant="accent">About ToolForge</Badge>
          </div>
          <h1 className={styles.heroTitle}>Tools that get out of your way</h1>
          <p className={styles.heroBody}>
            ToolForge started as a personal frustration — every useful tool online
            was buried under ads, paywalls, or required an account just to see
            what it did. So we built the alternative.
          </p>
          <div className={styles.heroBtns}>
            <Link href={user ? '/dashboard' : '/register'}>
              <Button size="lg">{user ? 'Go to Dashboard' : 'Try it free'}</Button>
            </Link>
            <Link href="/contact">
              <Button size="lg" variant="secondary">Get in touch</Button>
            </Link>
          </div>
        </div>
      </section>

      <PageWrapper maxWidth="900px">

        {/* Values */}
        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>What we stand for</h2>
            <p className={styles.sectionSubtitle}>Six principles that shape every decision we make.</p>
          </div>
          <div className={styles.valuesGrid}>
            {VALUES.map(({ icon, title, desc }) => (
              <Card key={title} padding="22px" className={styles.valueCard}>
                <div className={styles.valueIconBox}>{icon}</div>
                <p className={styles.valueTitle}>{title}</p>
                <p className={styles.valueDesc}>{desc}</p>
              </Card>
            ))}
          </div>
        </section>

        {/* Story */}
        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>The story</h2>
          </div>
          <Card padding="32px">
            <div className={styles.storyParas}>
              {STORY_PARAS.map((para, i) => (
                <p
                  key={i}
                  className={styles.storyPara}
                  data-first={i === 0 ? 'true' : 'false'}
                >
                  {para}
                </p>
              ))}
            </div>
          </Card>
        </section>

        {/* Timeline */}
        <section className={styles.section}>
          <h2 className={`${styles.sectionTitle} ${styles.sectionTitleSpaced}`}>How we got here</h2>
          <div className={styles.timelineWrap}>
            <div className={styles.timelineLine} />
            <div className={styles.timelineList}>
              {TIMELINE.map(({ year, event }, i) => {
                const isCurrent = i === TIMELINE.length - 1
                const cur = isCurrent ? 'true' : 'false'
                return (
                  <div key={year} className={styles.timelineItem}>
                    <div className={styles.timelineYear} data-current={cur}>{year}</div>
                    <div className={styles.timelineDot} data-current={cur} />
                    <p className={styles.timelineEvent} data-current={cur}>{event}</p>
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        {/* Stack */}
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>What it's built with</h2>
          <p className={`${styles.sectionSubtitle} ${styles.sectionSubtitleSpaced}`}>No magic. Just good tools used properly.</p>
          <div className={styles.stackGrid}>
            {STACK.map(({ name, role, color }) => (
              <div
                key={name}
                className={styles.stackCard}
                ref={(el) => { el?.style.setProperty('--stack-color', color) }}
              >
                <p className={styles.stackName}>{name}</p>
                <p className={styles.stackRole}>{role}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Numbers */}
        <section className={styles.section}>
          <Card padding="32px" className={styles.numbersCard}>
            <div className={styles.numbersGrid}>
              {NUMBERS.map(({ value, label }) => (
                <div key={label}>
                  <p className={styles.numberValue}>{value}</p>
                  <p className={styles.numberLabel}>{label}</p>
                </div>
              ))}
            </div>
          </Card>
        </section>

        {/* CTA */}
        <section className={styles.section}>
          <Card padding="36px" className={styles.ctaCard}>
            <h2 className={styles.ctaTitle}>
              {user ? `You're already here, ${user.username}.` : 'See for yourself.'}
            </h2>
            <p className={styles.ctaBody}>
              {user
                ? 'Your account is active. Everything is ready to use.'
                : 'Free account. No credit card. All tools available from day one.'}
            </p>
            <div className={styles.ctaBtns}>
              {user ? (
                <>
                  <Link href="/dashboard"><Button size="lg">Go to Dashboard</Button></Link>
                  <Link href="/tools"><Button size="lg" variant="secondary">Browse Tools</Button></Link>
                </>
              ) : (
                <>
                  <Link href="/register"><Button size="lg">Create Free Account</Button></Link>
                  <Link href="/tools"><Button size="lg" variant="secondary">Browse Tools</Button></Link>
                </>
              )}
            </div>
          </Card>
        </section>

      </PageWrapper>
    </main>
  )
}
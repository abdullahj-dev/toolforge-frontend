'use client'

import { useState, useEffect } from 'react'
import PageWrapper from '@/components/layout/PageWrapper'
import Card from '@/components/ui/Card'
import Input from '@/components/ui/Input'
import Textarea from '@/components/ui/Textarea'
import Button from '@/components/ui/Button'
import Link from 'next/link'
import { useAuth } from '@/context/AuthContext'
import { api } from '@/lib/api'
import styles from './ContactPage.module.css'

type Category = 'general' | 'bug' | 'billing' | 'feature'

const CATEGORIES: { value: Category; label: string; icon: string; desc: string }[] = [
  { value: 'general', label: 'General',     icon: '💬', desc: 'Question or feedback' },
  { value: 'bug',     label: 'Bug Report',  icon: '🐛', desc: 'Something is broken'  },
  { value: 'billing', label: 'Billing',     icon: '💳', desc: 'Payment or plan issue' },
  { value: 'feature', label: 'Feature',     icon: '💡', desc: 'Suggestion or idea'   },
]

const INFO_ITEMS = [
  { icon: '📧', label: 'Email',          value: 'hello@toolforge.app',    href: 'mailto:hello@toolforge.app' },
  { icon: '⏱️', label: 'Response time', value: 'Within 24 hours',        href: null },
  { icon: '🕐', label: 'Support hours', value: 'Mon–Fri, 9am–6pm UTC',   href: null },
]

interface FormState {
  name: string
  email: string
  category: Category
  message: string
}

interface FormErrors {
  name?: string
  email?: string
  message?: string
  general?: string
}

export default function ContactPage() {
  const { user } = useAuth()

  const [form, setForm] = useState<FormState>({
    name: '',
    email: '',
    category: 'general',
    message: '',
  })
  const [errors, setErrors]     = useState<FormErrors>({})
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading]   = useState(false)
  const [charCount, setCharCount] = useState(0)

  useEffect(() => {
    if (user) {
      setForm(prev => ({ ...prev, name: user.username, email: user.email }))
    }
  }, [user])

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const { name, value } = e.target
    setForm(prev => ({ ...prev, [name]: value }))
    setErrors(prev => ({ ...prev, [name]: undefined }))
    if (name === 'message') setCharCount(value.length)
  }

  function validate(): boolean {
    const newErrors: FormErrors = {}
    if (!form.name.trim()) newErrors.name = 'Name is required.'
    if (!form.email.trim()) newErrors.email = 'Email is required.'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      newErrors.email = 'Enter a valid email address.'
    if (!form.message.trim()) newErrors.message = 'Message is required.'
    else if (form.message.trim().length < 10)
      newErrors.message = 'Message must be at least 10 characters.'
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!validate()) return
    setLoading(true)
    setErrors({})
    const { error } = await api.post('/api/accounts/contact/', form, false)
    setLoading(false)
    if (error) { setErrors({ general: error }); return }
    setSubmitted(true)
  }

  if (submitted) {
    return (
      <PageWrapper maxWidth="520px">
        <div className={styles.successWrap}>
          <div className={styles.successIcon}>✅</div>
          <h1 className={styles.successTitle}>Message sent</h1>
          <p className={styles.successBody}>We got your message and will reply to</p>
          <p className={styles.successEmail}>{form.email}</p>
          <p className={styles.successNote}>
            Usually within 24 hours. Check your spam folder if you don't hear back.
          </p>
          <div className={styles.successBtns}>
            <Link href="/"><Button variant="secondary">Back to Home</Button></Link>
            <Link href="/help"><Button variant="ghost">Browse Help Center</Button></Link>
          </div>
        </div>
      </PageWrapper>
    )
  }

  return (
    <PageWrapper maxWidth="780px">

      <div className={styles.header}>
        <h1 className={styles.title}>Contact us</h1>
        <p className={styles.subtitle}>
          We read every message and reply personally. No bots, no templates.
        </p>
      </div>

      <div className={styles.grid}>

        {/* Form */}
        <Card padding="28px">
          <form onSubmit={handleSubmit} className={styles.form}>

            {/* Category */}
            <div>
              <label className={styles.categoryLabel}>What's this about?</label>
              <div className={styles.categoryGrid}>
                {CATEGORIES.map(({ value, label, icon, desc }) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setForm(p => ({ ...p, category: value }))}
                    className={styles.categoryBtn}
                    data-active={form.category === value ? 'true' : 'false'}
                  >
                    <div className={styles.categoryIcon}>{icon}</div>
                    <p className={styles.categoryName}>{label}</p>
                    <p className={styles.categoryDesc}>{desc}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Name + Email */}
            <div className={styles.nameEmailRow}>
              <Input
                label="Your name"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="John Smith"
                error={errors.name}
                required
              />
              <Input
                label="Email address"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
                error={errors.email}
                required
              />
            </div>

            {/* Message */}
            <div>
              <Textarea
                label="Message"
                name="message"
                value={form.message}
                onChange={handleChange}
                placeholder="Describe your issue or question in as much detail as possible..."
                error={errors.message}
                required
              />
              <div className={styles.messageFooter}>
                <span className={styles.charWarning}>
                  {charCount < 10 && charCount > 0
                    ? `${10 - charCount} more characters needed`
                    : ''}
                </span>
                <span
                  className={styles.charCount}
                  data-over={charCount > 1000 ? 'true' : 'false'}
                >
                  {charCount} / 2000
                </span>
              </div>
            </div>

            {errors.general && (
              <div className={styles.alert}>{errors.general}</div>
            )}

            <Button type="submit" fullWidth loading={loading} disabled={charCount > 2000} size="lg">
              Send Message
            </Button>

            <p className={styles.privacyNote}>
              By submitting you agree to our{' '}
              <Link href="/privacy" className={styles.privacyLink}>Privacy Policy</Link>
            </p>
          </form>
        </Card>

        {/* Sidebar */}
        <div className={styles.sidebar}>

          {INFO_ITEMS.map(({ icon, label, value, href }) => (
            <Card key={label} padding="16px" className={styles.infoCard}>
              <div className={styles.infoIcon}>{icon}</div>
              <div>
                <p className={styles.infoMeta}>{label}</p>
                {href
                  ? <a href={href} className={styles.infoLink}>{value}</a>
                  : <p className={styles.infoValue}>{value}</p>}
              </div>
            </Card>
          ))}

          <Card padding="20px" className={styles.helpCard}>
            <p className={styles.helpTitle}>💡 Quick answers</p>
            <p className={styles.helpBody}>
              Most questions are answered in our Help Center — no waiting required.
            </p>
            <Link href="/help" className={styles.helpLink}>Browse Help Center →</Link>
          </Card>

          {user && (
            <Card padding="16px" className={styles.userCard}>
              <p className={styles.sendingAs}>Sending as</p>
              <div className={styles.userRow}>
                <div className={styles.userAvatar}>{user.username[0].toUpperCase()}</div>
                <div>
                  <p className={styles.userName}>{user.username}</p>
                  <p className={styles.userPlan}>{user.tier} plan</p>
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>
    </PageWrapper>
  )
}
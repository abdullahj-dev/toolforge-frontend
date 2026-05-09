'use client'

import { useState } from 'react'
import { api } from '@/lib/api'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import styles from './PasswordSection.module.css'

interface StrengthResult {
  score: number
  label: string
  tips: string[]
}

function getStrength(password: string): StrengthResult {
  if (!password) return { score: 0, label: '', tips: [] }

  let score = 0
  const tips: string[] = []

  if (password.length >= 8) score++
  else tips.push('Use at least 8 characters')

  if (password.length >= 12) score++
  else if (password.length >= 8) tips.push('12+ characters is stronger')

  if (/[A-Z]/.test(password)) score++
  else tips.push('Add uppercase letters')

  if (/[0-9]/.test(password)) score++
  else tips.push('Add numbers')

  if (/[^A-Za-z0-9]/.test(password)) score++
  else tips.push('Add symbols (!@#$...)')

  const labels = ['', 'Very weak', 'Weak', 'Fair', 'Strong', 'Very strong']

  return { score, label: labels[score], tips }
}

interface ToggleButtonProps {
  field: 'current' | 'new' | 'confirm'
  show: boolean
  onToggle: () => void
}

function ToggleButton({ show, onToggle }: ToggleButtonProps) {
  return (
    <button
      type="button"
      className={styles.toggleBtn}
      aria-label={show ? 'Hide password' : 'Show password'}
      onClick={onToggle}
    >
      {show ? '🙈' : '👁️'}
    </button>
  )
}

export default function PasswordSection() {
  const [form, setForm] = useState({
    current_password: '',
    new_password: '',
    confirm_password: '',
  })
  const [show, setShow] = useState({
    current: false,
    new: false,
    confirm: false,
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const strength = getStrength(form.new_password)
  const matchState = !form.confirm_password
    ? 'none'
    : form.new_password === form.confirm_password ? 'true' : 'false'

  function toggle(field: keyof typeof show) {
    setShow(p => ({ ...p, [field]: !p[field] }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (form.new_password !== form.confirm_password) {
      setError('Passwords do not match.')
      return
    }
    setLoading(true)
    setError(null)

    const { error: err } = await api.post(
      '/api/accounts/settings/password/',
      form
    )

    if (err) {
      setError(err)
    } else {
      setSuccess(true)
      setForm({ current_password: '', new_password: '', confirm_password: '' })
    }
    setLoading(false)
  }

  if (success) {
    return (
      <Card padding="32px" className={styles.successCard}>
        <div className={styles.successIcon}>✅</div>
        <p className={styles.successTitle}>Password changed</p>
        <p className={styles.successBody}>Your password has been updated successfully.</p>
        <Button onClick={() => setSuccess(false)} variant="secondary">
          Change again
        </Button>
      </Card>
    )
  }

  return (
    <Card padding="24px">
      <h2 className={styles.title}>Change Password</h2>
      <p className={styles.subtitle}>
        Use a strong password with a mix of letters, numbers and symbols.
      </p>

      <form onSubmit={handleSubmit} className={styles.form}>

        {/* Current password */}
        <div className={styles.fieldGroup}>
          <label className={styles.fieldLabel}>Current password</label>
          <div className={styles.inputWrap}>
            <input
              type={show.current ? 'text' : 'password'}
              value={form.current_password}
              onChange={e => setForm(p => ({ ...p, current_password: e.target.value }))}
              placeholder="Enter current password"
              aria-label="Current password"
              required
              className={styles.input}
            />
            <ToggleButton field="current" show={show.current} onToggle={() => toggle('current')} />
          </div>
        </div>

        {/* New password */}
        <div className={styles.fieldGroup}>
          <label className={styles.fieldLabel}>New password</label>
          <div className={styles.inputWrap}>
            <input
              type={show.new ? 'text' : 'password'}
              value={form.new_password}
              onChange={e => setForm(p => ({ ...p, new_password: e.target.value }))}
              placeholder="Min 8 characters"
              aria-label="New password"
              required
              className={`${styles.input} ${styles.inputStrength}`}
              data-score={form.new_password ? strength.score : 0}
            />
            <ToggleButton field="new" show={show.new} onToggle={() => toggle('new')} />
          </div>

          {form.new_password && (
            <div
              className={styles.strengthMeter}
              data-score={strength.score}
            >
              <div className={styles.strengthBars}>
                {[1, 2, 3, 4, 5].map(i => (
                  <div
                    key={i}
                    className={styles.strengthBar}
                    data-active={i <= strength.score ? 'true' : 'false'}
                  />
                ))}
              </div>
              <div className={styles.strengthFooter}>
                <p className={styles.strengthLabel}>{strength.label}</p>
                {strength.tips.length > 0 && (
                  <div className={styles.strengthTips}>
                    {strength.tips.slice(0, 2).map(tip => (
                      <p key={tip} className={styles.strengthTip}>{tip}</p>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Confirm password */}
        <div className={styles.fieldGroup}>
          <label className={styles.fieldLabel}>Confirm new password</label>
          <div className={styles.inputWrap}>
            <input
              type={show.confirm ? 'text' : 'password'}
              value={form.confirm_password}
              onChange={e => setForm(p => ({ ...p, confirm_password: e.target.value }))}
              placeholder="Repeat new password"
              aria-label="Confirm new password"
              required
              className={`${styles.input} ${styles.inputMatch}`}
              data-match={matchState}
            />
            <ToggleButton field="confirm" show={show.confirm} onToggle={() => toggle('confirm')} />
          </div>
          {form.confirm_password && (
            <p className={styles.matchMsg} data-match={matchState}>
              {matchState === 'true' ? '✓ Passwords match' : '✕ Passwords do not match'}
            </p>
          )}
        </div>

        {error && <div className={styles.alert}>{error}</div>}

        <Button
          type="submit"
          loading={loading}
          disabled={!form.new_password || matchState !== 'true' || strength.score < 2}
        >
          Change Password
        </Button>

        {strength.score < 2 && form.new_password && (
          <p className={styles.weakNote}>Password is too weak to save</p>
        )}
      </form>
    </Card>
  )
}
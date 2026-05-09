'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'
import { api } from '@/lib/api'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import styles from './DangerSection.module.css'

type Step = 'idle' | 'confirm' | 'final'

type MatchState = 'none' | 'true' | 'false'

function matchState(value: string, expected: string): MatchState {
  if (!value) return 'none'
  return value.toLowerCase() === expected.toLowerCase() ? 'true' : 'false'
}

export default function DangerSection() {
  const { user, logout } = useAuth()
  const router = useRouter()
  const [step, setStep] = useState<Step>('idle')
  const [form, setForm] = useState({
    username: '',
    password: '',
    confirm_phrase: '',
  })
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const usernameMatch = matchState(form.username, user?.username ?? '')
  const phraseMatch = matchState(form.confirm_phrase, 'delete my account')
  const canDelete = usernameMatch === 'true' && form.password && phraseMatch === 'true'

  function handleCancel() {
    setStep('idle')
    setForm({ username: '', password: '', confirm_phrase: '' })
    setError(null)
  }

  async function handleDelete() {
    setLoading(true)
    setError(null)

    const { error: err } = await api.post('/api/accounts/settings/delete/', form)

    if (err) {
      setError(err)
      setLoading(false)
      return
    }

    logout()
    router.push('/?deleted=true')
  }

  if (!user) return null

  const consequences = [
    'Your account and login credentials',
    'All your short links and click data',
    'Your usage history and stats',
    'Your display name, bio and avatar',
    user.tier === 'premium' ? 'Your active Premium subscription' : null,
  ].filter(Boolean) as string[]

  return (
    <div className={styles.container}>

      {/* Warning banner */}
      <Card padding="20px" className={styles.warningCard}>
        <div className={styles.warningRow}>
          <span className={styles.warningIcon}>⚠️</span>
          <div>
            <p className={styles.warningTitle}>Danger Zone</p>
            <p className={styles.warningBody}>
              Actions here are permanent and cannot be undone. Read carefully before proceeding.
            </p>
          </div>
        </div>
      </Card>

      {/* Delete account card */}
      <Card padding="24px">
        <div className={styles.deleteHeader} data-step={step}>
          <div>
            <p className={styles.deleteTitle}>Delete Account</p>
            <p className={styles.deleteDesc}>
              Permanently removes your account, all data, short links and usage history.
              {user.tier === 'premium' && ' Your Premium subscription will be cancelled.'}
            </p>
          </div>
          {step === 'idle' && (
            <Button variant="danger" onClick={() => setStep('confirm')}>
              Delete Account
            </Button>
          )}
        </div>

        {/* Step 1 — awareness */}
        {step === 'confirm' && (
          <div className={styles.stepPanel}>
            <p className={styles.stepTitle}>Before you continue — this will permanently delete:</p>
            <div className={styles.consequenceList}>
              {consequences.map(item => (
                <div key={item} className={styles.consequenceItem}>
                  <span className={styles.consequenceX}>✕</span>
                  <span className={styles.consequenceText}>{item}</span>
                </div>
              ))}
            </div>
            <div className={styles.btnRow}>
              <Button variant="danger" onClick={() => setStep('final')}>
                I understand, continue
              </Button>
              <Button variant="ghost" onClick={handleCancel}>Cancel</Button>
            </div>
          </div>
        )}

        {/* Step 2 — verification */}
        {step === 'final' && (
          <div className={styles.stepPanel}>
            <p className={styles.stepTitle} data-danger="true">
              Final confirmation — verify your identity
            </p>

            <div className={styles.stepForm}>

              {/* Username */}
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>
                  Type your username: <strong>{user.username}</strong>
                </label>
                <input
                  type="text"
                  value={form.username}
                  onChange={e => setForm(p => ({ ...p, username: e.target.value }))}
                  placeholder={user.username}
                  aria-label="Confirm username"
                  className={`${styles.input} ${styles.inputMatch}`}
                  data-match={usernameMatch}
                />
              </div>

              {/* Password */}
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>Enter your password</label>
                <div className={styles.inputWrap}>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={form.password}
                    onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                    placeholder="Your current password"
                    aria-label="Current password"
                    className={`${styles.input} ${styles.inputWithToggle}`}
                  />
                  <button
                    type="button"
                    className={styles.toggleBtn}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPassword(p => !p)}
                  >
                    {showPassword ? '🙈' : '👁️'}
                  </button>
                </div>
              </div>

              {/* Confirm phrase */}
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>
                  Type exactly: <strong>delete my account</strong>
                </label>
                <input
                  type="text"
                  value={form.confirm_phrase}
                  onChange={e => setForm(p => ({ ...p, confirm_phrase: e.target.value }))}
                  placeholder="delete my account"
                  aria-label="Confirm deletion phrase"
                  className={`${styles.input} ${styles.inputMatch}`}
                  data-match={phraseMatch}
                />
              </div>

              {error && <div className={styles.alert}>{error}</div>}

              <div className={styles.btnRow}>
                <Button
                  variant="danger"
                  onClick={handleDelete}
                  loading={loading}
                  disabled={!canDelete}
                >
                  Permanently Delete Account
                </Button>
                <Button variant="ghost" onClick={handleCancel}>Cancel</Button>
              </div>

              {!canDelete && (
                <p className={styles.hint}>Complete all fields correctly to enable deletion.</p>
              )}
            </div>
          </div>
        )}
      </Card>
    </div>
  )
}
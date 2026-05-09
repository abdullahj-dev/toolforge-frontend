'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/context/AuthContext'
import { api } from '@/lib/api'
import Card from '@/components/ui/Card'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import Badge from '@/components/ui/Badge'
import AvatarEditor from '@/components/settings/AvatarEditor'
import { User } from '@/types'
import styles from './ProfileSection.module.css'
import formStyles from '@/components/ui/formField.module.css'

const TIER_BADGE: Record<string, 'default' | 'accent' | 'success' | 'warning'> = {
  guest: 'default',
  registered: 'accent',
  premium: 'success',
  admin: 'warning',
}

const TIER_DESC: Record<string, string> = {
  guest: '3 uses/day',
  registered: '50 uses/day',
  premium: 'Unlimited',
  admin: 'Full access',
}

export default function ProfileSection() {
  const { user, refreshUser } = useAuth()

  const [form, setForm] = useState({
    display_name: user?.display_name || '',
    email: user?.email || '',
    bio: user?.bio || '',
  })
  const [saving, setSaving] = useState(false)
  const [editorOpen, setEditorOpen] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [success, setSuccess] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (user) {
      setForm({
        display_name: user.display_name || '',
        email: user.email || '',
        bio: user.bio || '',
      })
    }
  }, [user])

  const isUnlimited = (user?.daily_limit ?? 0) >= 999999
  const usagePct = user && !isUnlimited
    ? Math.min((user.daily_usage / user.daily_limit) * 100, 100)
    : 0
  const nearLimit = usagePct >= 80

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError(null)
    setSuccess(null)
    const { error: err } = await api.patch<User>(
      '/api/accounts/settings/profile/',
      form,
      true
    )
    if (err) {
      setError(err)
    } else {
      await refreshUser()
      setSuccess('Profile updated.')
    }
    setSaving(false)
  }
  function resolveAvatarUrl(url: string | null): string | null {
    if (!url) return null
    // if backend returned an absolute URL like http://localhost:8000/media/...
    // strip the origin so Next.js rewrite handles it
    try {
      const parsed = new URL(url)
      return parsed.pathname  // becomes /media/avatars/avatar.webp
    } catch {
      return url  // already relative
    }
  }

  const avatarUrl = resolveAvatarUrl(user?.avatar_url ?? '')

  async function handleAvatarSave(blob: Blob) {
    setUploading(true)
    setEditorOpen(false)
    setError(null)
    const formData = new FormData()
    formData.append('avatar', blob, 'avatar.webp')
    const { error: err } = await api.upload('/api/accounts/settings/avatar/', formData)
    if (err) {
      setError(err)
    } else {
      await refreshUser()
      setSuccess('Avatar updated.')
    }
    setUploading(false)
  }

  if (!user) return null

  const initials = (user.display_name || user.username).slice(0, 2).toUpperCase()

  return (
    <div className={styles.container}>

      {/* Avatar + account summary */}
      <Card padding="24px">
        <div className={styles.avatarRow}>

          <div className={styles.avatarWrapper}>
            <div
              className={styles.avatarBox}
              onClick={() => setEditorOpen(true)}
              title="Edit avatar"
            >
              {user.avatar_url
                ? <img src={user.avatar_url} alt="avatar" className={styles.avatarImg} />
                : initials
              }
              {/* hover overlay */}
              <div className={styles.avatarOverlay}>
                {uploading ? '⏳' : '✎'}
              </div>
            </div>
          </div>

          <div className={styles.accountInfo}>
            <div className={styles.nameRow}>
              <p className={styles.displayName}>{user.display_name || user.username}</p>
              <Badge variant={TIER_BADGE[user.tier]}>{user.tier}</Badge>
            </div>

            <p className={styles.subtext}>@{user.username} · {user.email}</p>

            {/* Usage bar — hidden for unlimited tiers */}
            {!isUnlimited ? (
              <div className={styles.usageBlock}>
                <div className={styles.usageLabels}>
                  <span className={styles.usageLabel}>{TIER_DESC[user.tier]}</span>
                  <span className={styles.usageLabel}>
                    {user.daily_usage} / {user.daily_limit}
                  </span>
                </div>
                {/* ProfileSection.tsx — set the variable on the wrapper instead */}
<div
  className={styles.usageTrack}
  style={{ '--usage-width': `${usagePct}%` } as React.CSSProperties}
>
  <div
    className={styles.usageFill}
    data-near-limit={nearLimit ? 'true' : 'false'}
  />
</div>
              </div>
            ) : (
              <p className={styles.usageLabel}>{TIER_DESC[user.tier]}</p>
            )}

            <p className={styles.memberSince}>
              Member since {new Date(user.date_joined).toLocaleDateString('en-US', {
                month: 'long', year: 'numeric',
              })}
            </p>
          </div>
        </div>

        <p className={styles.avatarHint}>
          Click avatar to crop and upload a new photo. Max 5MB — JPG, PNG or WebP.
        </p>
      </Card>

      {/* Edit form */}
      <Card padding="24px">
        <h2 className={styles.formTitle}>Edit Profile</h2>

        <form onSubmit={handleSave} className={styles.form}>
          <Input
            label="Display name"
            value={form.display_name}
            onChange={e => setForm(p => ({ ...p, display_name: e.target.value }))}
            placeholder="How you want to appear on the platform"
          />

          <Input
            label="Email address"
            type="email"
            value={form.email}
            onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
            placeholder="your@email.com"
          />

          <div className={styles.fieldGroup}>
            <label className={styles.fieldLabel}>Bio</label>
            <textarea
              value={form.bio}
              onChange={e => setForm(p => ({ ...p, bio: e.target.value }))}
              placeholder="A short bio (optional)..."
              maxLength={300}
              rows={3}
              className={formStyles.field}
            />
            <p className={styles.charCount}>{form.bio.length} / 300</p>
          </div>

          <div className={styles.fieldGroup}>
            <label className={styles.fieldLabel}>Username</label>
            <div className={styles.readonlyField}>
              <span>@{user.username}</span>
              <span className={styles.readonlyHint}>Cannot be changed</span>
            </div>
          </div>

          {error && <div className={styles.alert} data-type="error">{error}</div>}
          {success && <div className={styles.alert} data-type="success">{success}</div>}

          <Button type="submit" loading={saving}>Save Changes</Button>
        </form>
      </Card>

      {/* Avatar editor modal */}
      {avatarUrl
        ? <img src={avatarUrl} alt="avatar" className={styles.avatarImg} />
        : initials
      }

      {editorOpen && (
        <AvatarEditor
          currentAvatar={user.avatar_url ?? null}
          onSave={handleAvatarSave}
          onCancel={() => setEditorOpen(false)}
        />
      )}
    </div>
  )
}
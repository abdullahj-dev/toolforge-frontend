'use client'

import { useState } from 'react'
import ProtectedLayout from '@/components/layout/ProtectedLayout'
import PageWrapper from '@/components/layout/PageWrapper'
import ProfileSection from '@/components/settings/ProfileSection'
import PasswordSection from '@/components/settings/PasswordSection'
import UsageSection from '@/components/settings/UsageSection'
import DangerSection from '@/components/settings/DangerSection'
import styles from './SettingsPage.module.css'

type Tab = 'profile' | 'security' | 'usage' | 'danger'

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'profile',  label: 'Profile',       icon: '👤' },
  { id: 'security', label: 'Security',       icon: '🔒' },
  { id: 'usage',    label: 'Usage History',  icon: '📊' },
  { id: 'danger',   label: 'Danger Zone',    icon: '⚠️' },
]

export default function SettingsPage() {
  return (
    <ProtectedLayout>
      <SettingsContent />
    </ProtectedLayout>
  )
}

function SettingsContent() {
  const [activeTab, setActiveTab] = useState<Tab>('profile')

  return (
    <PageWrapper maxWidth="860px">
      <div className={styles.header}>
        <h1 className={styles.title}>Settings</h1>
        <p className={styles.subtitle}>Manage your account, security and preferences.</p>
      </div>

      <div className={styles.layout}>
        <div className={styles.sidebar}>
          {TABS.map(({ id, label, icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={styles.tabBtn}
              data-active={activeTab === id ? 'true' : 'false'}
              data-danger={id === 'danger' ? 'true' : 'false'}
            >
              <span className={styles.tabIcon}>{icon}</span>
              {label}
            </button>
          ))}
        </div>

        <div>
          {activeTab === 'profile'  && <ProfileSection />}
          {activeTab === 'security' && <PasswordSection />}
          {activeTab === 'usage'    && <UsageSection />}
          {activeTab === 'danger'   && <DangerSection />}
        </div>
      </div>
    </PageWrapper>
  )
}
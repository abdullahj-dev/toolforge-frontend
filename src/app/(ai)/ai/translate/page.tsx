'use client'

import { useState } from 'react'
import { useTool } from '@/hooks/useTool'
import ToolPageLayout from '@/components/layout/ToolPageLayout'
import ProtectedLayout from '@/components/layout/ProtectedLayout'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Textarea from '@/components/ui/Textarea'
import SavedItems from '@/components/tools/SavedItems'
import { useAuth } from '@/context/AuthContext'
import { api } from '@/lib/api'
import styles from '../Aitool.module.css'
import toolStyles from '@/app/(tools)/tools/Tool.module.css'

interface TranslateResult { translation: string }

const LANGUAGES = [
  { code: 'fr', label: 'French',  flag: '🇫🇷' },
  { code: 'de', label: 'German',  flag: '🇩🇪' },
  { code: 'es', label: 'Spanish', flag: '🇪🇸' },
  { code: 'ar', label: 'Arabic',  flag: '🇸🇦' },
  { code: 'zh', label: 'Chinese', flag: '🇨🇳' },
]

export default function TranslatePage() {
  return <ProtectedLayout><TranslateContent /></ProtectedLayout>
}

function TranslateContent() {
  const { user } = useAuth()
  const isPremium = user?.tier === 'premium' || user?.tier === 'admin'

  const [text, setText]             = useState('')
  const [targetLang, setTargetLang] = useState('fr')
  const [saving, setSaving]         = useState(false)
  const [saveLabel, setSaveLabel]   = useState('')
  const [refreshKey, setRefreshKey] = useState(0)

  const { result, error, loading, run, reset } = useTool<TranslateResult>('/api/ai/translate/')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    await run({ text, target_lang: targetLang })
  }

  async function saveResult() {
    if (!result) return
    const langLabel = LANGUAGES.find(l => l.code === targetLang)?.label ?? targetLang
    setSaving(true)
    await api.post('/api/tools/stored/', {
      tool: 'translate',
      label: saveLabel.trim(),
      content: {
        input: text.slice(0, 300),
        translation: result.translation,
        target_lang: targetLang,
        lang_label: langLabel,
      },
    })
    setSaving(false)
    setSaveLabel('')
    setRefreshKey(k => k + 1)
  }

  const targetLabel = LANGUAGES.find(l => l.code === targetLang)?.label

  return (
    <ToolPageLayout
      title="Translator"
      description="Translate English text into French, German, Spanish, Arabic or Chinese."
      icon="🌍" badge="AI" badgeVariant="accent"
      backHref="/ai" backLabel="All AI Tools"
    >
      <Card>
        <form onSubmit={handleSubmit} className={styles.form}>
          <div>
            <label className={styles.selectorLabel}>Translate to</label>
            <div className={styles.selectorRow}>
              {LANGUAGES.map(({ code, label, flag }) => (
                <button
                  key={code} type="button"
                  onClick={() => { setTargetLang(code); reset() }}
                  className={styles.selectorBtn}
                  data-active={targetLang === code ? 'true' : 'false'}
                >
                  {flag} {label}
                </button>
              ))}
            </div>
          </div>
          <Textarea
            label="English text"
            placeholder="Enter English text to translate..."
            value={text}
            onChange={e => setText(e.target.value)}
            rows={5}
          />
          {error && <div className={styles.errorAlert}>{error}</div>}
          <Button type="submit" loading={loading} disabled={!text.trim()}>
            {loading ? 'Translating...' : `Translate to ${targetLabel}`}
          </Button>
        </form>

        {result && (
          <div className={styles.result}>
            <div className={styles.resultHeader}>
              <p className={styles.resultLabel}>Translation</p>
            </div>
            <div className={styles.resultBody}>{result.translation}</div>

            {isPremium && (
              <div className={toolStyles.saveRow}>
                <input
                  type="text"
                  placeholder="Label (optional)"
                  value={saveLabel}
                  onChange={e => setSaveLabel(e.target.value)}
                  aria-label="Save label"
                  className={toolStyles.saveInput}
                />
                <Button size="sm" variant="secondary" onClick={saveResult} loading={saving}>
                  Save
                </Button>
              </div>
            )}
          </div>
        )}
      </Card>

      <p className={styles.modelNote}>
        Powered by <code className={styles.modelCode}>Helsinki-NLP</code> models via HuggingFace
      </p>

      <SavedItems
        key={refreshKey}
        tool="translate"
        renderPreview={c => {
          const t = (c as any).translation as string
          const lang = (c as any).lang_label as string
          const preview = t?.length > 60 ? t.slice(0, 60) + '…' : t ?? ''
          return lang ? `[${lang}] ${preview}` : preview
        }}
        getCopyText={c => (c as any).translation ?? ''}
      />
    </ToolPageLayout>
  )
}
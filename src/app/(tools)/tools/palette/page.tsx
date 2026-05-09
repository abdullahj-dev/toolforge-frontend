'use client'

import { useState } from 'react'
import { useTool } from '@/hooks/useTool'
import ToolPageLayout from '@/components/layout/ToolPageLayout'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import SavedItems from '@/components/tools/SavedItems'
import { useAuth } from '@/context/AuthContext'
import { api } from '@/lib/api'
import styles from '../Tool.module.css'
import savedStyles from '@/components/tools/SavedItems.module.css'

interface Color { hex: string; rgb: string }
interface PaletteResult { palette: Color[] }

export default function PalettePage() {
  const { user } = useAuth()
  const isPremium = user?.tier === 'premium' || user?.tier === 'admin'

  const [count, setCount]           = useState(5)
  const [copied, setCopied]         = useState<string | null>(null)
  const [saving, setSaving]         = useState(false)
  const [saveLabel, setSaveLabel]   = useState('')
  const [refreshKey, setRefreshKey] = useState(0)

  const { result, error, loading, run } = useTool<PaletteResult>('/api/tools/palette/', 'GET')

  async function generate() {
    await run({}, false, `/api/tools/palette/?count=${count}`)
  }

  function copy(text: string) {
    navigator.clipboard.writeText(text)
    setCopied(text)
    setTimeout(() => setCopied(null), 2000)
  }

  async function saveResult() {
    if (!result) return
    setSaving(true)
    await api.post('/api/tools/stored/', {
      tool: 'color_palette',
      label: saveLabel.trim(),
      content: { palette: result.palette },
    })
    setSaving(false)
    setSaveLabel('')
    setRefreshKey(k => k + 1)
  }

  return (
    <ToolPageLayout
      title="Color Palette Generator"
      description="Generate random color palettes with HEX and RGB values."
      icon="🎨"
      badge="Free"
      badgeVariant="success"
      backHref="/tools"
      backLabel="All Tools"
    >
      <Card>
        <div className={styles.inner}>
          <div className={styles.sliderGroup}>
            <label className={styles.sliderLabel}>Colors: {count}</label>
            <input
              type="range" min={2} max={10} value={count}
              onChange={e => setCount(Number(e.target.value))}
              aria-label="Number of colors to generate"
              className={styles.slider}
            />
          </div>

          <Button type="button" onClick={generate} loading={loading}>Generate Palette</Button>

          {error && <p className={styles.error}>{error}</p>}

          {result && (
            <>
              <div className={styles.paletteList}>
                {result.palette.map(color => (
                  <div key={color.hex} className={styles.paletteRow}>
                    <div
                      className={styles.colorSwatch}
                      ref={el => { el?.style.setProperty('--swatch-color', color.hex) }}
                    />
                    <div className={styles.colorInfo}>
                      <p className={styles.colorHex}>{color.hex}</p>
                      <p className={styles.colorRgb}>{color.rgb}</p>
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => copy(color.hex)}>
                      {copied === color.hex ? '✓' : 'Copy'}
                    </Button>
                  </div>
                ))}
              </div>

              {isPremium && (
                <div className={styles.saveRow}>
                  <input
                    type="text"
                    placeholder="Label (optional)"
                    value={saveLabel}
                    onChange={e => setSaveLabel(e.target.value)}
                    aria-label="Save label"
                    className={styles.saveInput}
                  />
                  <Button size="sm" variant="secondary" onClick={saveResult} loading={saving}>
                    Save palette
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </Card>

      <SavedItems
        key={refreshKey}
        tool="color_palette"
        renderPreview={c => {
          const palette = (c as any).palette as Color[]
          return palette?.map(p => p.hex).join('  ') ?? ''
        }}
        getCopyText={c => {
          const palette = (c as any).palette as Color[]
          return palette?.map(p => `${p.hex}  ${p.rgb}`).join('\n') ?? ''
        }}
        renderExpanded={(c, copiedKey, onCopy) => {
          const palette = (c as any).palette as Color[]
          return palette?.map(color => (
            <div key={color.hex} className={savedStyles.swatchRow}>
              <div
                className={savedStyles.swatch}
                ref={el => { el?.style.setProperty('--swatch-bg', color.hex) }}
              />
              <div className={savedStyles.swatchInfo}>
                <p className={savedStyles.swatchHex}>{color.hex}</p>
                <p className={savedStyles.swatchRgb}>{color.rgb}</p>
              </div>
              <button
                type="button"
                className={savedStyles.expandedCopyBtn}
                onClick={() => onCopy(color.hex, color.hex)}
              >
                {copiedKey === color.hex ? '✓' : 'Copy HEX'}
              </button>
              <button
                type="button"
                className={savedStyles.expandedCopyBtn}
                onClick={() => onCopy(color.rgb, color.rgb)}
              >
                {copiedKey === color.rgb ? '✓' : 'Copy RGB'}
              </button>
            </div>
          ))
        }}
      />
    </ToolPageLayout>
  )
}
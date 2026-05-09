'use client'

import { useState, useRef, useCallback, useEffect } from 'react'
import styles from './AvatarEditor.module.css'

interface Props {
  onSave: (blob: Blob) => void
  onCancel: () => void
  currentAvatar?: string | null
}

export default function AvatarEditor({ onSave, onCancel, currentAvatar }: Props) {
  const [imageSrc, setImageSrc] = useState<string | null>(null)
  const [zoom, setZoom] = useState(1)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const [dragging, setDragging] = useState(false)
  const dragStart = useRef({ x: 0, y: 0 })
  const offsetAtDrag = useRef({ x: 0, y: 0 })
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const previewRef = useRef<HTMLCanvasElement>(null)
  const imgRef = useRef<HTMLImageElement | null>(null)

  const SIZE = 280  // canvas display size
  const OUTPUT = 256 // output resolution

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = ev => setImageSrc(ev.target?.result as string)
    reader.readAsDataURL(file)
  }

  const draw = useCallback(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    const img = imgRef.current
    if (!canvas || !ctx || !img) return

    ctx.clearRect(0, 0, SIZE, SIZE)

    const scale = zoom * Math.min(SIZE / img.naturalWidth, SIZE / img.naturalHeight)
    const w = img.naturalWidth * scale
    const h = img.naturalHeight * scale
    const x = SIZE / 2 - w / 2 + offset.x
    const y = SIZE / 2 - h / 2 + offset.y

    // dark overlay
    ctx.fillStyle = 'rgba(0,0,0,0.6)'
    ctx.fillRect(0, 0, SIZE, SIZE)

    // clip to circle
    ctx.save()
    ctx.beginPath()
    ctx.arc(SIZE / 2, SIZE / 2, SIZE / 2 - 2, 0, Math.PI * 2)
    ctx.clip()
    ctx.drawImage(img, x, y, w, h)
    ctx.restore()

    // circle border
    ctx.strokeStyle = 'rgba(255,255,255,0.2)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.arc(SIZE / 2, SIZE / 2, SIZE / 2 - 2, 0, Math.PI * 2)
    ctx.stroke()

    // update preview
    const preview = previewRef.current
    const pCtx = preview?.getContext('2d')
    if (preview && pCtx) {
      pCtx.clearRect(0, 0, OUTPUT, OUTPUT)
      pCtx.save()
      pCtx.beginPath()
      pCtx.arc(OUTPUT / 2, OUTPUT / 2, OUTPUT / 2, 0, Math.PI * 2)
      pCtx.clip()
      const pScale = zoom * Math.min(OUTPUT / img.naturalWidth, OUTPUT / img.naturalHeight)
      const pw = img.naturalWidth * pScale
      const ph = img.naturalHeight * pScale
      const px = OUTPUT / 2 - pw / 2 + (offset.x / SIZE) * OUTPUT
      const py = OUTPUT / 2 - ph / 2 + (offset.y / SIZE) * OUTPUT
      pCtx.drawImage(img, px, py, pw, ph)
      pCtx.restore()
    }
  }, [zoom, offset])

  useEffect(() => {
    if (!imageSrc) return
    const img = new Image()
    img.onload = () => {
      imgRef.current = img
      setOffset({ x: 0, y: 0 })
      setZoom(1)
      draw()
    }
    img.src = imageSrc
  }, [imageSrc])

  useEffect(() => {
    if (imgRef.current) draw()
  }, [draw])

  function onMouseDown(e: React.MouseEvent) {
    setDragging(true)
    dragStart.current = { x: e.clientX, y: e.clientY }
    offsetAtDrag.current = { ...offset }
  }

  function onMouseMove(e: React.MouseEvent) {
    if (!dragging) return
    setOffset({
      x: offsetAtDrag.current.x + (e.clientX - dragStart.current.x),
      y: offsetAtDrag.current.y + (e.clientY - dragStart.current.y),
    })
  }

  function onMouseUp() { setDragging(false) }

  function handleSave() {
    const preview = previewRef.current
    if (!preview) return
    preview.toBlob(blob => {
      if (blob) onSave(blob)
    }, 'image/webp', 0.92)
  }

  return (
    <div className={styles.overlay} onClick={e => e.target === e.currentTarget && onCancel()}>
      <div className={styles.panel}>
        <div className={styles.panelHeader}>
          <h3 className={styles.panelTitle}>Edit avatar</h3>
          <button className={styles.closeBtn} onClick={onCancel}>✕</button>
        </div>

        {!imageSrc ? (
          <div className={styles.dropzone}>
            <div className={styles.dropIcon}>
              {currentAvatar
                ? <img src={currentAvatar} className={styles.currentAvatar} alt="current" />
                : <div className={styles.dropPlaceholder}>👤</div>
              }
            </div>
            <p className={styles.dropLabel}>Drop an image or click to browse</p>
            <p className={styles.dropSub}>JPG, PNG, WebP — max 5MB</p>
            <label className={styles.browseBtn}>
              Choose file
              <input type="file" accept="image/*" onChange={handleFile} hidden />
            </label>
          </div>
        ) : (
          <div className={styles.editor}>
            <div className={styles.canvasWrap}>
              <canvas
                ref={canvasRef}
                width={SIZE}
                height={SIZE}
                className={`${styles.canvas} ${dragging ? styles.canvasGrabbing : styles.canvasGrab}`}
                onMouseDown={onMouseDown}
                onMouseMove={onMouseMove}
                onMouseUp={onMouseUp}
                onMouseLeave={onMouseUp}
              />
            </div>

            <div className={styles.controls}>
              <label className={styles.zoomLabel}>
                <span>Zoom</span>
                <input
                  type="range" min="0.5" max="3" step="0.01"
                  value={zoom}
                  onChange={e => setZoom(Number(e.target.value))}
                  className={styles.zoomSlider}
                />
                <span>{zoom.toFixed(1)}×</span>
              </label>
            </div>

            <div className={styles.previewRow}>
              <div className={styles.previewItem}>
                <canvas ref={previewRef} width={OUTPUT} height={OUTPUT} className={styles.previewLg} />
                <span className={styles.previewLabel}>Preview</span>
              </div>
              <div className={styles.previewItem}>
                <canvas ref={previewRef} width={OUTPUT} height={OUTPUT} className={styles.previewSm} />
                <span className={styles.previewLabel}>32px</span>
              </div>
            </div>

            <div className={styles.actions}>
              <label className={styles.rePickBtn}>
                Change photo
                <input type="file" accept="image/*" onChange={handleFile} hidden />
              </label>
              <button className={styles.saveBtn} onClick={handleSave}>
                Save avatar
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
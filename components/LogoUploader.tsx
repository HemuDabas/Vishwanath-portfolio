'use client'

import { useRef, useState } from 'react'
import { Upload, X, Image as ImageIcon } from 'lucide-react'

interface LogoUploaderProps {
  label?: string
  value: string
  onChange: (url: string) => void
  onError?: (msg: string) => void
  compact?: boolean
  fallbackText?: string
}

/**
 * Auto-resizes raster logo files client-side (max 256×256, keeping aspect ratio & transparency)
 * so logos upload fast, stay crisp on Retina screens, and auto-fit cleanly everywhere.
 */
async function resizeLogoFile(file: File): Promise<File> {
  const isSvgOrIco =
    file.type === 'image/svg+xml' ||
    file.name.toLowerCase().endsWith('.svg') ||
    file.name.toLowerCase().endsWith('.ico')
  if (isSvgOrIco) return file

  return new Promise((resolve) => {
    const img = new Image()
    const objUrl = URL.createObjectURL(file)
    img.onload = () => {
      URL.revokeObjectURL(objUrl)
      const MAX = 256
      const { naturalWidth: w, naturalHeight: h } = img
      if (!w || !h || (w <= MAX && h <= MAX)) {
        resolve(file)
        return
      }
      const scale = Math.min(MAX / w, MAX / h)
      const tw = Math.max(1, Math.round(w * scale))
      const th = Math.max(1, Math.round(h * scale))
      const canvas = document.createElement('canvas')
      canvas.width = tw
      canvas.height = th
      const ctx = canvas.getContext('2d')
      if (!ctx) {
        resolve(file)
        return
      }
      ctx.clearRect(0, 0, tw, th)
      ctx.drawImage(img, 0, 0, tw, th)
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            resolve(file)
            return
          }
          const base = file.name.replace(/\.[^.]+$/, '') || 'logo'
          resolve(new File([blob], `${base}.webp`, { type: 'image/webp' }))
        },
        'image/webp',
        0.92
      )
    }
    img.onerror = () => {
      URL.revokeObjectURL(objUrl)
      resolve(file)
    }
    img.src = objUrl
  })
}

export default function LogoUploader({
  label = 'Logo (Upload or Image URL)',
  value,
  onChange,
  onError,
  compact = false,
  fallbackText = '?',
}: LogoUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)

  const handleFile = async (raw: File | undefined) => {
    if (!raw) return
    setUploading(true)
    try {
      const processed = await resizeLogoFile(raw)
      const fd = new FormData()
      fd.append('file', processed)
      const res = await fetch('/api/media', { method: 'POST', body: fd })
      const json = (await res.json()) as { ok?: boolean; url?: string; error?: string }
      if (!res.ok || !json.url) {
        throw new Error(json.error || 'Logo upload failed')
      }
      onChange(json.url)
    } catch (err) {
      onError?.(err instanceof Error ? err.message : 'Unable to upload logo')
    } finally {
      setUploading(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  return (
    <div className={`logo-uploader ${compact ? 'compact' : ''}`}>
      {label && !compact && <label className="adm-label">{label}</label>}
      <div className="logo-uploader-row">
        <div className="logo-uploader-preview" title="Auto-fitted logo preview">
          {value ? (
            <img src={value} alt="Logo preview" />
          ) : (
            <span className="logo-uploader-fallback">
              {fallbackText ? fallbackText.slice(0, 2).toUpperCase() : <ImageIcon size={16} />}
            </span>
          )}
        </div>

        <input
          className="adm-input"
          placeholder="Paste logo URL or upload →"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />

        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml,.svg,.png,.jpg,.jpeg,.webp"
          style={{ display: 'none' }}
          onChange={(e) => handleFile(e.target.files?.[0])}
        />

        <button
          type="button"
          className="adm-btn sm"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          title="Upload & auto-resize logo"
        >
          <Upload size={13} /> {uploading ? '…' : compact ? 'Upload' : 'Upload'}
        </button>

        {value && (
          <button
            type="button"
            className="adm-btn sm"
            onClick={() => onChange('')}
            title="Clear logo"
          >
            <X size={13} />
          </button>
        )}
      </div>
    </div>
  )
}

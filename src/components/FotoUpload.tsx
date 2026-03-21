import { useRef, useState } from 'react'
import { Camera, X } from 'lucide-react'

interface FotoUploadProps {
  currentUrl: string | null
  onUpload: (url: string) => void
  onRemove: () => void
  clienteId: number
  type: 'avatar' | 'risultato'
  onUploadFile: (file: File, path: string) => Promise<string>
  onDeleteFile: (path: string) => Promise<void>
}

export function FotoUpload({ currentUrl, onUpload, onRemove, clienteId, type, onUploadFile, onDeleteFile }: FotoUploadProps) {
  const [uploading, setUploading] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const path = `clienti/${clienteId}/${type}_${Date.now()}.jpg`
      const url = await onUploadFile(file, path)
      onUpload(url)
    } finally {
      setUploading(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  async function handleRemove() {
    if (!currentUrl) return
    const marker = '/foto/'
    const idx = currentUrl.indexOf(marker)
    if (idx !== -1) {
      const path = currentUrl.slice(idx + marker.length)
      await onDeleteFile(path)
    }
    onRemove()
  }

  if (type === 'avatar') {
    return (
      <div className="flex flex-col items-center gap-3">
        <div
          className="relative w-24 h-24 rounded-full overflow-hidden flex items-center justify-center cursor-pointer transition-opacity hover:opacity-80"
          style={{
            background: currentUrl ? 'transparent' : 'linear-gradient(135deg, oklch(0.20 0.03 65), oklch(0.16 0.02 60))',
            border: '2px solid oklch(0.28 0.04 65)',
          }}
          onClick={() => !uploading && inputRef.current?.click()}
        >
          {currentUrl
            ? <img src={currentUrl} alt="Foto cliente" className="w-full h-full object-cover" />
            : <Camera size={28} style={{ color: 'oklch(0.52 0.018 60)' }} />
          }
          {uploading && (
            <div className="absolute inset-0 flex items-center justify-center" style={{ background: 'oklch(0 0 0 / 0.5)' }}>
              <div className="w-5 h-5 border-2 rounded-full animate-spin" style={{ borderColor: 'oklch(0.70 0.12 72)', borderTopColor: 'transparent' }} />
            </div>
          )}
        </div>
        {currentUrl && (
          <button
            type="button"
            onClick={handleRemove}
            className="flex items-center gap-1 text-xs transition-colors"
            style={{ color: 'oklch(0.52 0.018 60)' }}
            onMouseEnter={(e) => { e.currentTarget.style.color = 'oklch(0.60 0.22 27)' }}
            onMouseLeave={(e) => { e.currentTarget.style.color = 'oklch(0.52 0.018 60)' }}
          >
            <X size={12} /> Rimuovi foto
          </button>
        )}
        <input ref={inputRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={handleFileChange} />
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {currentUrl ? (
        <div className="space-y-3">
          <img
            src={currentUrl}
            alt="Foto risultato"
            className="max-w-full max-h-80 rounded-xl object-contain"
            style={{ border: '1px solid oklch(0.22 0.01 55)' }}
          />
          <button
            type="button"
            onClick={handleRemove}
            className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg transition-colors"
            style={{
              background: 'oklch(0.15 0.008 55)',
              border: '1px solid oklch(0.22 0.01 55)',
              color: 'oklch(0.60 0.22 27)',
            }}
          >
            <X size={12} /> Rimuovi foto
          </button>
        </div>
      ) : (
        <div
          className="rounded-xl p-8 flex flex-col items-center gap-3 cursor-pointer transition-colors"
          style={{
            border: '2px dashed oklch(0.28 0.01 55)',
            background: 'oklch(0.11 0.008 55)',
          }}
          onClick={() => !uploading && inputRef.current?.click()}
          onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'oklch(0.50 0.06 68)' }}
          onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'oklch(0.28 0.01 55)' }}
        >
          {uploading
            ? <div className="w-8 h-8 border-2 rounded-full animate-spin" style={{ borderColor: 'oklch(0.70 0.12 72)', borderTopColor: 'transparent' }} />
            : (
              <>
                <Camera size={32} style={{ color: 'oklch(0.42 0.015 58)' }} />
                <p className="text-sm text-center" style={{ color: 'oklch(0.52 0.018 60)' }}>
                  Scatta o carica foto del risultato
                </p>
              </>
            )
          }
        </div>
      )}
      <input ref={inputRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={handleFileChange} />
    </div>
  )
}

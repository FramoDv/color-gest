import { useState } from 'react'
import type { ClienteInsert } from '@/lib/types'

interface ClienteFormProps {
  initialValues?: Partial<ClienteInsert>
  onSubmit: (data: ClienteInsert) => Promise<void>
  loading?: boolean
  submitLabel?: string
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label
        className="block text-xs uppercase tracking-wider"
        style={{ color: 'oklch(0.45 0.015 58)', fontWeight: 500 }}
      >
        {label}
      </label>
      {children}
    </div>
  )
}

const inputStyle: React.CSSProperties = {
  background: 'oklch(0.13 0.008 55)',
  border: '1px solid oklch(0.22 0.01 55)',
  color: 'oklch(0.90 0.012 75)',
  fontSize: '15px',
  width: '100%',
  borderRadius: '8px',
  padding: '10px 12px',
  outline: 'none',
  transition: 'border-color 0.15s, box-shadow 0.15s',
}

function StyledInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      style={inputStyle}
      onFocus={(e) => {
        e.target.style.borderColor = 'oklch(0.70 0.12 72 / 0.7)'
        e.target.style.boxShadow = '0 0 0 3px oklch(0.70 0.12 72 / 0.1)'
      }}
      onBlur={(e) => {
        e.target.style.borderColor = 'oklch(0.22 0.01 55)'
        e.target.style.boxShadow = 'none'
      }}
    />
  )
}

export function ClienteForm({ initialValues = {}, onSubmit, loading, submitLabel = 'Salva' }: ClienteFormProps) {
  const [form, setForm] = useState<ClienteInsert>({
    nominativo: initialValues.nominativo ?? '',
    indirizzo: initialValues.indirizzo ?? '',
    citta: initialValues.citta ?? '',
    cap: initialValues.cap ?? '',
    provincia: initialValues.provincia ?? '',
    telefono1: initialValues.telefono1 ?? '',
    telefono2: initialValues.telefono2 ?? '',
    note: initialValues.note ?? '',
  })

  function set(key: keyof ClienteInsert, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    await onSubmit(form)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <Field label="Nominativo *">
        <StyledInput
          required
          autoFocus
          value={form.nominativo}
          onChange={(e) => set('nominativo', e.target.value)}
          placeholder="Nome e cognome"
        />
      </Field>

      <Field label="Indirizzo">
        <StyledInput
          value={form.indirizzo}
          onChange={(e) => set('indirizzo', e.target.value)}
          placeholder="Via/Piazza…"
        />
      </Field>

      <div className="grid grid-cols-3 gap-3">
        <div className="col-span-2">
          <Field label="Città">
            <StyledInput value={form.citta} onChange={(e) => set('citta', e.target.value)} />
          </Field>
        </div>
        <Field label="CAP">
          <StyledInput value={form.cap} onChange={(e) => set('cap', e.target.value)} maxLength={5} />
        </Field>
      </div>

      <Field label="Provincia">
        <StyledInput
          value={form.provincia}
          onChange={(e) => set('provincia', e.target.value.toUpperCase())}
          maxLength={2}
          placeholder="es. MI"
        />
      </Field>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Telefono 1">
          <StyledInput type="tel" value={form.telefono1} onChange={(e) => set('telefono1', e.target.value)} />
        </Field>
        <Field label="Telefono 2">
          <StyledInput type="tel" value={form.telefono2} onChange={(e) => set('telefono2', e.target.value)} />
        </Field>
      </div>

      <Field label="Note">
        <textarea
          value={form.note}
          onChange={(e) => set('note', e.target.value)}
          rows={3}
          placeholder="Note libere…"
          className="w-full resize-none rounded-lg outline-none transition-all"
          style={{
            ...inputStyle,
            width: '100%',
            padding: '10px 12px',
          }}
          onFocus={(e) => {
            e.target.style.borderColor = 'oklch(0.70 0.12 72 / 0.7)'
            e.target.style.boxShadow = '0 0 0 3px oklch(0.70 0.12 72 / 0.1)'
          }}
          onBlur={(e) => {
            e.target.style.borderColor = 'oklch(0.22 0.01 55)'
            e.target.style.boxShadow = 'none'
          }}
        />
      </Field>

      <div className="sticky bottom-0 pb-4 pt-2" style={{ background: 'linear-gradient(to top, oklch(0.09 0.008 55) 80%, transparent)' }}>
        <button
          type="submit"
          disabled={loading}
          className="btn-gold w-full py-3.5 rounded-xl text-sm tracking-wide disabled:opacity-50"
        >
          {loading ? 'Salvataggio…' : submitLabel}
        </button>
      </div>
    </form>
  )
}

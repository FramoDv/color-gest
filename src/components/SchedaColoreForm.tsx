import { useState } from 'react'
import { FotoUpload } from '@/components/FotoUpload'
import type { SchedaColore, SchedaColoreUpdate } from '@/lib/types'
import { Minus, Plus } from 'lucide-react'

interface SchedaColoreFormProps {
  scheda: SchedaColore
  clienteId: number
  onSave: (data: SchedaColoreUpdate & { foto_risultato_url?: string | null }) => Promise<void>
  onFotoUpload: (file: File, path: string) => Promise<string>
  onFotoDelete: (path: string) => Promise<void>
  onFotoChange: (url: string | null) => void
  loading?: boolean
}

/* ── Helpers ── */

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 mb-4">
      <span className="text-xs font-semibold uppercase tracking-widest" style={{ color: 'oklch(0.70 0.12 72)' }}>
        {children}
      </span>
      <div className="flex-1 h-px" style={{ background: 'oklch(0.22 0.01 55)' }} />
    </div>
  )
}

const INPUT_STYLE: React.CSSProperties = {
  background: 'oklch(0.13 0.008 55)',
  border: '1px solid oklch(0.22 0.01 55)',
  color: 'oklch(0.90 0.012 75)',
  fontSize: '15px',
  borderRadius: '8px',
  padding: '10px 12px',
  outline: 'none',
  width: '100%',
  transition: 'border-color 0.15s, box-shadow 0.15s',
}

function onFocus(e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) {
  e.target.style.borderColor = 'oklch(0.70 0.12 72 / 0.7)'
  e.target.style.boxShadow = '0 0 0 3px oklch(0.70 0.12 72 / 0.1)'
}
function onBlur(e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) {
  e.target.style.borderColor = 'oklch(0.22 0.01 55)'
  e.target.style.boxShadow = 'none'
}

function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <label className="block text-xs uppercase tracking-wider mb-1.5" style={{ color: 'oklch(0.45 0.015 58)', fontWeight: 500 }}>
      {children}
    </label>
  )
}

/** Input testo con focus dorato */
function TextInput({ value, onChange, placeholder, mono = false, type = 'text' }: {
  value: string; onChange: (v: string) => void; placeholder?: string; mono?: boolean; type?: string
}) {
  return (
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      style={{ ...INPUT_STYLE, fontFamily: mono ? 'DM Mono, monospace' : undefined, fontSize: mono ? '14px' : '15px', letterSpacing: mono ? '0.02em' : undefined }}
      onFocus={onFocus}
      onBlur={onBlur}
    />
  )
}

/** Switch on/off → valore "si" oppure "" */
function SwitchField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const checked = value === 'si'
  return (
    <div className="flex items-center justify-between py-3 px-1">
      <span className="text-sm" style={{ color: 'oklch(0.75 0.01 75)' }}>{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(checked ? '' : 'si')}
        className="relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors duration-200 focus:outline-none"
        style={{
          background: checked ? 'oklch(0.70 0.12 72)' : 'oklch(0.22 0.01 55)',
          boxShadow: checked ? '0 0 12px oklch(0.70 0.12 72 / 0.3)' : 'none',
        }}
      >
        <span
          className="inline-block h-5 w-5 rounded-full shadow-sm transform transition-transform duration-200"
          style={{
            background: 'oklch(0.93 0.012 75)',
            margin: '2px',
            transform: checked ? 'translateX(20px)' : 'translateX(0)',
          }}
        />
      </button>
    </div>
  )
}

/** Stepper numerico con pulsanti + e − */
function StepperField({ label, value, onChange, min = 0, max = 999, step = 1, suffix }: {
  label: string; value: string; onChange: (v: string) => void
  min?: number; max?: number; step?: number; suffix?: string
}) {
  const num = parseFloat(value) || 0

  function decrement() {
    const next = Math.max(min, parseFloat((num - step).toFixed(2)))
    onChange(String(next))
  }
  function increment() {
    const next = Math.min(max, parseFloat((num + step).toFixed(2)))
    onChange(String(next))
  }

  return (
    <div className="space-y-1.5">
      <FieldLabel>{label}{suffix && <span className="ml-1 normal-case" style={{ color: 'oklch(0.42 0.015 58)' }}>{suffix}</span>}</FieldLabel>
      <div
        className="flex items-center rounded-lg overflow-hidden"
        style={{ border: '1px solid oklch(0.22 0.01 55)', background: 'oklch(0.13 0.008 55)' }}
      >
        <button
          type="button"
          onClick={decrement}
          className="px-3 py-2.5 flex items-center justify-center transition-colors shrink-0"
          style={{ color: 'oklch(0.52 0.018 60)', borderRight: '1px solid oklch(0.22 0.01 55)' }}
          onMouseEnter={(e) => { e.currentTarget.style.background = 'oklch(0.17 0.008 55)'; e.currentTarget.style.color = 'oklch(0.70 0.12 72)' }}
          onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'oklch(0.52 0.018 60)' }}
        >
          <Minus size={14} strokeWidth={2.5} />
        </button>
        <input
          type="number"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="flex-1 text-center outline-none"
          style={{
            background: 'transparent',
            color: 'oklch(0.90 0.012 75)',
            fontSize: '15px',
            fontFamily: 'DM Mono, monospace',
            border: 'none',
            padding: '10px 4px',
            minWidth: 0,
            MozAppearance: 'textfield',
          }}
          min={min}
          max={max}
          step={step}
          onFocus={(e) => { (e.target.parentElement as HTMLElement).style.borderColor = 'oklch(0.70 0.12 72 / 0.7)'; (e.target.parentElement as HTMLElement).style.boxShadow = '0 0 0 3px oklch(0.70 0.12 72 / 0.1)' }}
          onBlur={(e) => { (e.target.parentElement as HTMLElement).style.borderColor = 'oklch(0.22 0.01 55)'; (e.target.parentElement as HTMLElement).style.boxShadow = 'none' }}
        />
        <button
          type="button"
          onClick={increment}
          className="px-3 py-2.5 flex items-center justify-center transition-colors shrink-0"
          style={{ color: 'oklch(0.52 0.018 60)', borderLeft: '1px solid oklch(0.22 0.01 55)' }}
          onMouseEnter={(e) => { e.currentTarget.style.background = 'oklch(0.17 0.008 55)'; e.currentTarget.style.color = 'oklch(0.70 0.12 72)' }}
          onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'oklch(0.52 0.018 60)' }}
        >
          <Plus size={14} strokeWidth={2.5} />
        </button>
      </div>
    </div>
  )
}

/* ── Component principale ── */

export function SchedaColoreForm({
  scheda, clienteId, onSave, onFotoUpload, onFotoDelete, onFotoChange, loading,
}: SchedaColoreFormProps) {
  const [form, setForm] = useState<SchedaColoreUpdate>({
    formula_base:      scheda.formula_base,
    formula_dettaglio: scheda.formula_dettaglio,
    formula_extra1:    scheda.formula_extra1,
    formula_extra2:    scheda.formula_extra2,
    col_naturale:      scheda.col_naturale,
    perc_bianchi:      scheda.perc_bianchi,
    col_artificiale:   scheda.col_artificiale,
    colore:            scheda.colore,
    decolorazione:     scheda.decolorazione,
    decapaggio:        scheda.decapaggio,
    meches:            scheda.meches,
    colpi_di_sole:     scheda.colpi_di_sole,
    tipo_bigodini:     scheda.tipo_bigodini,
    num_bigodini:      scheda.num_bigodini,
    tempo_di_posa:     scheda.tempo_di_posa,
    presa:             scheda.presa,
    tenuta:            scheda.tenuta,
    data_trattamento:  scheda.data_trattamento,
    note1:             scheda.note1,
    note2:             scheda.note2,
  })

  const [fotoUrl, setFotoUrl] = useState<string | null>(scheda.foto_risultato_url)

  function set(key: keyof SchedaColoreUpdate, value: string | null) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    await onSave({ ...form, data_trattamento: form.data_trattamento || null, foto_risultato_url: fotoUrl })
  }

  function handleFotoUpload(url: string) {
    setFotoUrl(url)
    onFotoChange(url)
    void onSave({ foto_risultato_url: url })
  }

  async function handleFotoRemove() {
    setFotoUrl(null)
    onFotoChange(null)
    await onSave({ foto_risultato_url: null })
  }

  return (
    <div className="pb-28 space-y-8">
      <form id="scheda-form" onSubmit={handleSubmit} className="space-y-8">

        {/* ── Formula colore ── */}
        <div className="rounded-xl p-5 space-y-4" style={{ background: 'oklch(0.11 0.010 58)', border: '1px solid oklch(0.25 0.03 68 / 0.5)' }}>
          <SectionLabel>Formula colore</SectionLabel>
          <div className="space-y-3">
            {([
              { key: 'formula_base',      label: 'Base',      placeholder: 'es. BASE 6.00 20 VOL' },
              { key: 'formula_dettaglio', label: 'Dettaglio', placeholder: 'es. L.P PANTING 20 VOL ALTEZZA TONO 8' },
              { key: 'formula_extra1',    label: 'Extra 1',   placeholder: 'es. SHADES 50GR 09GB' },
              { key: 'formula_extra2',    label: 'Extra 2',   placeholder: 'es. SHADES 5NV' },
            ] as const).map(({ key, label, placeholder }) => (
              <div key={key}>
                <FieldLabel>{label}</FieldLabel>
                <TextInput
                  value={(form[key as keyof SchedaColoreUpdate] as string) ?? ''}
                  onChange={(v) => set(key as keyof SchedaColoreUpdate, v)}
                  placeholder={placeholder}
                  mono
                />
              </div>
            ))}
          </div>
        </div>

        {/* ── Colore ── */}
        <div>
          <SectionLabel>Colore base</SectionLabel>
          <div className="grid grid-cols-2 gap-3">
            {([
              { key: 'col_naturale',    label: 'Col. naturale' },
              { key: 'col_artificiale', label: 'Col. artificiale' },
              { key: 'colore',          label: 'Colore' },
            ] as const).map(({ key, label }) => (
              <div key={key}>
                <FieldLabel>{label}</FieldLabel>
                <TextInput
                  value={(form[key] as string) ?? ''}
                  onChange={(v) => set(key, v)}
                />
              </div>
            ))}
            {/* % Bianchi — numerico */}
            <StepperField
              label="% Bianchi"
              value={form.perc_bianchi ?? '0'}
              onChange={(v) => set('perc_bianchi', v)}
              min={0} max={100} step={5}
              suffix="%"
            />
          </div>
        </div>

        {/* ── Trattamenti — switch ── */}
        <div>
          <SectionLabel>Trattamenti</SectionLabel>
          <div
            className="rounded-xl overflow-hidden divide-y"
            style={{ border: '1px solid oklch(0.22 0.01 55)', background: 'oklch(0.12 0.008 55)' }}
          >
            <SwitchField label="Decolorazione"  value={form.decolorazione  ?? ''} onChange={(v) => set('decolorazione', v)} />
            <SwitchField label="Decapaggio"     value={form.decapaggio     ?? ''} onChange={(v) => set('decapaggio', v)} />
            <SwitchField label="Meches"         value={form.meches         ?? ''} onChange={(v) => set('meches', v)} />
            <SwitchField label="Colpi di sole"  value={form.colpi_di_sole  ?? ''} onChange={(v) => set('colpi_di_sole', v)} />
          </div>
        </div>

        {/* ── Permanente / Bigodini ── */}
        <div>
          <SectionLabel>Permanente</SectionLabel>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <FieldLabel>Tipo bigodini</FieldLabel>
              <TextInput value={form.tipo_bigodini ?? ''} onChange={(v) => set('tipo_bigodini', v)} />
            </div>
            <StepperField
              label="Num. bigodini"
              value={form.num_bigodini ?? '0'}
              onChange={(v) => set('num_bigodini', v)}
              min={0} max={100} step={1}
            />
          </div>
        </div>

        {/* ── Posa ── */}
        <div>
          <SectionLabel>Posa e risultato</SectionLabel>
          <div className="grid grid-cols-2 gap-3">
            <StepperField
              label="Tempo di posa"
              value={form.tempo_di_posa ?? '0'}
              onChange={(v) => set('tempo_di_posa', v)}
              min={0} max={300} step={5}
              suffix="min"
            />
            <div>
              <FieldLabel>Data trattamento</FieldLabel>
              <TextInput
                type="date"
                value={form.data_trattamento ?? ''}
                onChange={(v) => set('data_trattamento', v || null)}
              />
            </div>
            <div>
              <FieldLabel>Presa</FieldLabel>
              <TextInput value={form.presa ?? ''} onChange={(v) => set('presa', v)} />
            </div>
            <div>
              <FieldLabel>Tenuta</FieldLabel>
              <TextInput value={form.tenuta ?? ''} onChange={(v) => set('tenuta', v)} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 mt-3">
            {(['note1', 'note2'] as const).map((k) => (
              <div key={k}>
                <FieldLabel>{k === 'note1' ? 'Note 1' : 'Note 2'}</FieldLabel>
                <textarea
                  value={(form[k] as string) ?? ''}
                  onChange={(e) => set(k, e.target.value)}
                  rows={2}
                  className="w-full resize-none rounded-lg outline-none transition-all"
                  style={{ ...INPUT_STYLE }}
                  onFocus={onFocus}
                  onBlur={onBlur}
                />
              </div>
            ))}
          </div>
        </div>

        {/* ── Foto risultato ── */}
        <div>
          <SectionLabel>Foto risultato</SectionLabel>
          <FotoUpload
            currentUrl={fotoUrl}
            onUpload={handleFotoUpload}
            onRemove={handleFotoRemove}
            clienteId={clienteId}
            type="risultato"
            onUploadFile={onFotoUpload}
            onDeleteFile={onFotoDelete}
          />
        </div>
      </form>

      {/* ── Save button fisso ── */}
      <div
        className="fixed bottom-0 left-0 right-0 px-4 pt-3 pb-5"
        style={{ background: 'linear-gradient(to top, oklch(0.09 0.008 55) 70%, transparent)' }}
      >
        <div className="max-w-2xl mx-auto">
          <button
            type="submit"
            form="scheda-form"
            disabled={loading}
            className="btn-gold w-full py-3.5 rounded-xl text-sm tracking-wide disabled:opacity-50"
          >
            {loading ? 'Salvataggio…' : 'Salva trattamento'}
          </button>
        </div>
      </div>
    </div>
  )
}

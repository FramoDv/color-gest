import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Trash2, ChevronDown, ChevronUp, FlaskConical, Clock } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import { ClienteForm } from '@/components/ClienteForm'
import { SchedaColoreForm } from '@/components/SchedaColoreForm'
import { FotoUpload } from '@/components/FotoUpload'
import { DeleteDialog } from '@/components/DeleteDialog'
import { useClienti } from '@/hooks/useClienti'
import { supabase } from '@/lib/supabase'
import { toast } from 'sonner'
import type { Cliente, ClienteInsert, SchedaColoreUpdate, Trattamento } from '@/lib/types'

type TabId = 'scheda' | 'storico' | 'anagrafica'

function TrattamentoCard({ t, index }: { t: Trattamento; index: number }) {
  const [open, setOpen] = useState(index === 0)

  const date = t.data_trattamento
    ? new Date(t.data_trattamento).toLocaleDateString('it-IT', { day: '2-digit', month: 'long', year: 'numeric' })
    : new Date(t.salvato_il).toLocaleDateString('it-IT', { day: '2-digit', month: 'long', year: 'numeric' })

  const hasFormula = t.formula_base || t.formula_dettaglio || t.formula_extra1 || t.formula_extra2
  const hasTecnici = t.decolorazione === 'si' || t.decapaggio === 'si' || t.meches === 'si' || t.colpi_di_sole === 'si'
  const hasPermanente = t.tipo_bigodini || t.num_bigodini || t.tempo_di_posa || t.presa || t.tenuta

  return (
    <div
      className="rounded-xl overflow-hidden"
      style={{
        background: 'oklch(0.12 0.008 55)',
        border: '1px solid oklch(0.22 0.01 55)',
      }}
    >
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full flex items-center gap-3 px-4 py-3 text-left transition-colors"
        style={{ background: open ? 'oklch(0.14 0.01 58)' : 'transparent' }}
        onMouseEnter={(e) => { if (!open) e.currentTarget.style.background = 'oklch(0.14 0.01 58)' }}
        onMouseLeave={(e) => { if (!open) e.currentTarget.style.background = 'transparent' }}
      >
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
          style={{ background: 'oklch(0.18 0.03 68)', color: 'oklch(0.70 0.12 72)' }}
        >
          <FlaskConical size={14} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium" style={{ color: 'oklch(0.93 0.012 75)' }}>{date}</span>
            {index === 0 && (
              <span className="text-xs px-1.5 py-0.5 rounded" style={{ background: 'oklch(0.22 0.04 68)', color: 'oklch(0.70 0.12 72)' }}>
                Ultimo
              </span>
            )}
          </div>
          {!open && t.formula_base && (
            <p className="text-xs truncate mt-0.5" style={{ color: 'oklch(0.52 0.018 60)', fontFamily: 'DM Mono, monospace' }}>
              {t.formula_base}
            </p>
          )}
        </div>
        <div style={{ color: 'oklch(0.40 0.015 60)' }}>
          {open ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </div>
      </button>

      {open && (
        <div className="px-4 pb-4 space-y-4" style={{ borderTop: '1px solid oklch(0.18 0.01 55)' }}>
          <div className="pt-4 space-y-4">
            {hasFormula && (
              <div className="space-y-2">
                <p className="text-xs font-medium uppercase tracking-widest" style={{ color: 'oklch(0.40 0.015 60)' }}>Formula</p>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { label: 'Base', value: t.formula_base },
                    { label: 'Dettaglio', value: t.formula_dettaglio },
                    { label: 'Extra 1', value: t.formula_extra1 },
                    { label: 'Extra 2', value: t.formula_extra2 },
                  ].filter(f => f.value).map(f => (
                    <div key={f.label} className="rounded-lg px-3 py-2" style={{ background: 'oklch(0.10 0.008 55)' }}>
                      <p className="text-xs" style={{ color: 'oklch(0.40 0.015 60)' }}>{f.label}</p>
                      <p className="text-sm mt-0.5" style={{ color: 'oklch(0.85 0.02 70)', fontFamily: 'DM Mono, monospace' }}>{f.value}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2 text-sm">
              {[
                { label: 'Col. naturale', value: t.col_naturale },
                { label: '% bianchi', value: t.perc_bianchi ? `${t.perc_bianchi}%` : '' },
                { label: 'Col. artificiale', value: t.col_artificiale },
                { label: 'Colore', value: t.colore },
              ].filter(f => f.value).map(f => (
                <div key={f.label} className="rounded-lg px-3 py-2" style={{ background: 'oklch(0.10 0.008 55)' }}>
                  <p className="text-xs" style={{ color: 'oklch(0.40 0.015 60)' }}>{f.label}</p>
                  <p className="text-sm mt-0.5" style={{ color: 'oklch(0.85 0.02 70)' }}>{f.value}</p>
                </div>
              ))}
            </div>

            {hasTecnici && (
              <div className="flex flex-wrap gap-2">
                {[
                  { label: 'Decolorazione', value: t.decolorazione },
                  { label: 'Decapaggio', value: t.decapaggio },
                  { label: 'Meches', value: t.meches },
                  { label: 'Colpi di sole', value: t.colpi_di_sole },
                ].filter(f => f.value === 'si').map(f => (
                  <span
                    key={f.label}
                    className="text-xs px-2.5 py-1 rounded-full"
                    style={{ background: 'oklch(0.22 0.04 68)', color: 'oklch(0.70 0.12 72)' }}
                  >
                    {f.label}
                  </span>
                ))}
              </div>
            )}

            {hasPermanente && (
              <div className="space-y-2">
                <p className="text-xs font-medium uppercase tracking-widest" style={{ color: 'oklch(0.40 0.015 60)' }}>Permanente</p>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { label: 'Bigodini', value: t.tipo_bigodini },
                    { label: 'N. bigodini', value: t.num_bigodini },
                    { label: 'Tempo posa', value: t.tempo_di_posa ? `${t.tempo_di_posa} min` : '' },
                    { label: 'Presa', value: t.presa },
                    { label: 'Tenuta', value: t.tenuta },
                  ].filter(f => f.value).map(f => (
                    <div key={f.label} className="rounded-lg px-3 py-2" style={{ background: 'oklch(0.10 0.008 55)' }}>
                      <p className="text-xs" style={{ color: 'oklch(0.40 0.015 60)' }}>{f.label}</p>
                      <p className="text-sm mt-0.5" style={{ color: 'oklch(0.85 0.02 70)' }}>{f.value}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {(t.note1 || t.note2) && (
              <div className="space-y-1">
                <p className="text-xs font-medium uppercase tracking-widest" style={{ color: 'oklch(0.40 0.015 60)' }}>Note</p>
                {t.note1 && <p className="text-sm" style={{ color: 'oklch(0.72 0.018 65)' }}>{t.note1}</p>}
                {t.note2 && <p className="text-sm" style={{ color: 'oklch(0.72 0.018 65)' }}>{t.note2}</p>}
              </div>
            )}

            {t.foto_risultato_url && (
              <img
                src={t.foto_risultato_url}
                alt="Risultato"
                className="w-full max-h-64 rounded-xl object-contain"
                style={{ border: '1px solid oklch(0.22 0.01 55)' }}
              />
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export function ClienteDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const {
    fetchCliente, updateCliente, deleteCliente,
    updateSchedaColore, saveTrattamento, fetchTrattamenti,
    uploadFoto, deleteFoto,
  } = useClienti()

  const [cliente, setCliente] = useState<Cliente | null>(null)
  const [trattamenti, setTrattamenti] = useState<Trattamento[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<TabId>('scheda')
  const [savingAnagrafica, setSavingAnagrafica] = useState(false)
  const [savingScheda, setSavingScheda] = useState(false)
  const [showDelete, setShowDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    if (!id) return
    const numId = Number(id)
    Promise.all([fetchCliente(numId), fetchTrattamenti(numId)])
      .then(([c, t]) => {
        setCliente(c as Cliente)
        setTrattamenti(t)
        setLoading(false)
      })
      .catch(() => { toast.error('Cliente non trovato'); navigate('/') })
  }, [id]) // eslint-disable-line react-hooks/exhaustive-deps

  async function handleUpdateAnagrafica(data: ClienteInsert) {
    if (!cliente) return
    setSavingAnagrafica(true)
    try {
      await updateCliente(cliente.id, data)
      setCliente((prev) => prev ? { ...prev, ...data } : prev)
      toast.success('Cliente aggiornato')
    } catch { toast.error('Errore durante il salvataggio') }
    finally { setSavingAnagrafica(false) }
  }

  async function handleSaveScheda(data: SchedaColoreUpdate & { foto_risultato_url?: string | null }) {
    if (!cliente) return
    const fotoOnly = Object.keys(data).length === 1 && 'foto_risultato_url' in data
    setSavingScheda(true)
    try {
      if (fotoOnly) {
        await updateSchedaColore(cliente.id, data)
      } else {
        await Promise.all([
          updateSchedaColore(cliente.id, data),
          saveTrattamento(cliente.id, data),
        ])
        const updated = await fetchTrattamenti(cliente.id)
        setTrattamenti(updated)
        toast.success('Trattamento salvato nello storico')
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }
      setCliente((prev) => {
        if (!prev?.schede_colore) return prev
        return { ...prev, schede_colore: { ...prev.schede_colore, ...data } }
      })
    } catch { toast.error('Errore durante il salvataggio') }
    finally { setSavingScheda(false) }
  }

  async function handleDelete() {
    if (!cliente) return
    setDeleting(true)
    try {
      await deleteCliente(cliente.id)
      toast.success('Cliente eliminato')
      navigate('/')
    } catch {
      toast.error("Errore durante l'eliminazione")
      setDeleting(false)
      setShowDelete(false)
    }
  }

  async function handleAvatarUpload(url: string) {
    if (!cliente) return
    try {
      const { error } = await supabase.from('clienti').update({ foto_url: url }).eq('id', cliente.id)
      if (error) throw error
      setCliente((prev) => prev ? { ...prev, foto_url: url } : prev)
      toast.success('Foto aggiornata')
    } catch { toast.error('Errore upload foto') }
  }

  async function handleAvatarRemove() {
    if (!cliente) return
    try {
      const { error } = await supabase.from('clienti').update({ foto_url: null }).eq('id', cliente.id)
      if (error) throw error
      setCliente((prev) => prev ? { ...prev, foto_url: null } : prev)
      toast.success('Foto rimossa')
    } catch { toast.error('Errore rimozione foto') }
  }

  if (loading || !cliente) {
    return (
      <div className="min-h-screen" style={{ background: 'oklch(0.09 0.008 55)' }}>
        <div className="max-w-2xl mx-auto px-4 pt-6 space-y-4">
          <Skeleton className="h-8 w-1/2" style={{ background: 'oklch(0.17 0.008 55)' }} />
          <Skeleton className="h-64 w-full" style={{ background: 'oklch(0.14 0.008 55)' }} />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen" style={{ background: 'oklch(0.09 0.008 55)' }}>
      {/* Header */}
      <div
        className="sticky top-0 z-10"
        style={{
          background: 'oklch(0.09 0.008 55)',
          borderBottom: '1px solid oklch(0.22 0.01 55)',
        }}
      >
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center gap-3">
          <button
            onClick={() => navigate('/')}
            className="p-2 -ml-2 rounded-lg transition-colors"
            style={{ color: 'oklch(0.52 0.018 60)' }}
            onMouseEnter={(e) => { e.currentTarget.style.color = 'oklch(0.93 0.012 75)' }}
            onMouseLeave={(e) => { e.currentTarget.style.color = 'oklch(0.52 0.018 60)' }}
          >
            <ArrowLeft size={20} />
          </button>

          <div className="flex-1 min-w-0">
            <h1
              className="font-display truncate leading-tight"
              style={{ color: 'oklch(0.93 0.012 75)', fontSize: '18px' }}
            >
              {cliente.nominativo}
            </h1>
          </div>

          <span
            className="text-xs px-2 py-1 rounded shrink-0"
            style={{
              background: 'oklch(0.17 0.008 55)',
              color: 'oklch(0.70 0.12 72)',
              fontFamily: 'DM Mono, monospace',
              border: '1px solid oklch(0.25 0.02 65)',
            }}
          >
            {cliente.codice}
          </span>

          <button
            onClick={() => setShowDelete(true)}
            className="p-2 rounded-lg transition-colors"
            style={{ color: 'oklch(0.52 0.018 60)' }}
            onMouseEnter={(e) => { e.currentTarget.style.color = 'oklch(0.60 0.22 27)' }}
            onMouseLeave={(e) => { e.currentTarget.style.color = 'oklch(0.52 0.018 60)' }}
          >
            <Trash2 size={18} />
          </button>
        </div>

        {/* Tabs */}
        <div className="max-w-2xl mx-auto px-4 flex gap-1 pb-0">
          {(['scheda', 'storico', 'anagrafica'] as TabId[]).map((tab) => {
            const labels: Record<TabId, string> = { scheda: 'Scheda Colore', storico: 'Storico', anagrafica: 'Anagrafica' }
            const active = activeTab === tab
            return (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className="relative px-4 py-2.5 text-sm font-medium transition-colors"
                style={{
                  color: active ? 'oklch(0.70 0.12 72)' : 'oklch(0.52 0.018 60)',
                  borderBottom: active ? '2px solid oklch(0.70 0.12 72)' : '2px solid transparent',
                  background: 'transparent',
                }}
              >
                {labels[tab]}
                {tab === 'storico' && trattamenti.length > 0 && (
                  <span
                    className="ml-1.5 text-xs px-1.5 py-0.5 rounded-full"
                    style={{
                      background: 'oklch(0.22 0.04 68)',
                      color: 'oklch(0.70 0.12 72)',
                    }}
                  >
                    {trattamenti.length}
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 pt-5">
        {activeTab === 'scheda' && cliente.schede_colore && (
          <SchedaColoreForm
            scheda={cliente.schede_colore}
            clienteId={cliente.id}

            onSave={handleSaveScheda}
            onFotoUpload={uploadFoto}
            onFotoDelete={deleteFoto}
            onFotoChange={(url) => {
              setCliente((prev) => {
                if (!prev?.schede_colore) return prev
                return { ...prev, schede_colore: { ...prev.schede_colore, foto_risultato_url: url } }
              })
            }}
            loading={savingScheda}
          />
        )}

        {activeTab === 'storico' && (
          <div className="space-y-3 pb-24">
            {trattamenti.length === 0 ? (
              <div
                className="rounded-2xl p-10 flex flex-col items-center gap-3 text-center"
                style={{ background: 'oklch(0.12 0.008 55)', border: '1px solid oklch(0.22 0.01 55)' }}
              >
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center"
                  style={{ background: 'oklch(0.18 0.02 58)', color: 'oklch(0.42 0.015 60)' }}
                >
                  <Clock size={22} />
                </div>
                <p className="text-sm" style={{ color: 'oklch(0.52 0.018 60)' }}>
                  Nessun trattamento salvato
                </p>
                <p className="text-xs" style={{ color: 'oklch(0.38 0.012 58)' }}>
                  Salva una scheda colore per iniziare lo storico
                </p>
              </div>
            ) : (
              trattamenti.map((t, i) => (
                <TrattamentoCard key={t.id} t={t} index={i} />
              ))
            )}
          </div>
        )}

        {activeTab === 'anagrafica' && (
          <div className="space-y-6 pb-24">
            <div className="flex flex-col items-center">
              <FotoUpload
                currentUrl={cliente.foto_url}
                onUpload={handleAvatarUpload}
                onRemove={handleAvatarRemove}
                clienteId={cliente.id}
                type="avatar"
                onUploadFile={uploadFoto}
                onDeleteFile={deleteFoto}
              />
            </div>
            <ClienteForm
              initialValues={cliente}
              onSubmit={handleUpdateAnagrafica}
              loading={savingAnagrafica}
              submitLabel="Salva modifiche"
            />
          </div>
        )}
      </div>

      <DeleteDialog
        open={showDelete}
        onOpenChange={setShowDelete}
        nominativo={cliente.nominativo}
        onConfirm={handleDelete}
        loading={deleting}
      />
    </div>
  )
}

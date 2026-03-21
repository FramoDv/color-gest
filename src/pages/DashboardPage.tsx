import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Search, LogOut } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import { ClienteCard } from '@/components/ClienteCard'
import { useAuth } from '@/hooks/useAuth'
import { supabase } from '@/lib/supabase'
import type { Cliente } from '@/lib/types'

function useDebounce(value: string, delay: number) {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(t)
  }, [value, delay])
  return debounced
}

export function DashboardPage() {
  const navigate = useNavigate()
  const { logout } = useAuth()
  const [search, setSearch] = useState('')
  const [clienti, setClienti] = useState<Cliente[]>([])
  const [loading, setLoading] = useState(true)
  const debouncedSearch = useDebounce(search, 300)
  const abortRef = useRef<AbortController | null>(null)

  useEffect(() => {
    abortRef.current?.abort()
    abortRef.current = new AbortController()
    const signal = abortRef.current.signal

    setLoading(true)

    const s = debouncedSearch.trim()
    let query = supabase
      .from('clienti')
      .select('*, schede_colore(*)')
      .order('nominativo')

    if (s) {
      query = query.or(`nominativo.ilike.%${s}%,codice.ilike.%${s}%,telefono1.ilike.%${s}%`)
    }

    query.then(({ data, error }) => {
      if (signal.aborted) return
      if (!error) setClienti((data as Cliente[]) ?? [])
      setLoading(false)
    })

    return () => { abortRef.current?.abort() }
  }, [debouncedSearch])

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
        <div className="max-w-2xl mx-auto px-4">
          <div className="flex items-center justify-between h-14">
            <h1
              className="font-display text-xl"
              style={{ color: 'oklch(0.93 0.012 75)', letterSpacing: '-0.01em' }}
            >
              Clienti
            </h1>
            <div className="flex items-center gap-2">
              <button
                onClick={() => navigate('/clienti/nuovo')}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium transition-opacity hover:opacity-85"
                style={{
                  background: 'oklch(0.70 0.12 72)',
                  color: 'oklch(0.09 0.008 55)',
                }}
              >
                <Plus size={15} strokeWidth={2.5} />
                Nuovo
              </button>
              <button
                onClick={() => logout()}
                className="p-2 rounded-lg transition-colors"
                style={{ color: 'oklch(0.52 0.018 60)' }}
                onMouseEnter={(e) => { e.currentTarget.style.color = 'oklch(0.93 0.012 75)' }}
                onMouseLeave={(e) => { e.currentTarget.style.color = 'oklch(0.52 0.018 60)' }}
              >
                <LogOut size={18} />
              </button>
            </div>
          </div>

          {/* Search */}
          <div className="pb-3">
            <div className="relative">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                style={{ color: 'oklch(0.52 0.018 60)' }}
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cerca per nome, codice, telefono…"
                className="w-full pl-9 pr-4 py-2.5 rounded-lg outline-none transition-all"
                style={{
                  background: 'oklch(0.14 0.008 55)',
                  border: '1px solid oklch(0.22 0.01 55)',
                  color: 'oklch(0.93 0.012 75)',
                  fontSize: '14px',
                }}
                onFocus={(e) => { e.target.style.borderColor = 'oklch(0.70 0.12 72 / 0.6)' }}
                onBlur={(e) => { e.target.style.borderColor = 'oklch(0.22 0.01 55)' }}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 pt-4 pb-8">
        {/* Counter */}
        <p
          className="text-xs mb-4 uppercase tracking-widest"
          style={{ color: 'oklch(0.42 0.015 58)' }}
        >
          {loading
            ? 'Caricamento…'
            : `${clienti.length} client${clienti.length === 1 ? 'e' : 'i'}${search ? ' trovati' : ''}`
          }
        </p>

        {loading ? (
          <div className="space-y-2">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="flex items-center gap-4 px-4 py-3.5 rounded-xl"
                style={{ background: 'oklch(0.12 0.008 55)', border: '1px solid oklch(0.22 0.01 55)' }}
              >
                <Skeleton className="h-11 w-11 rounded-full shrink-0" style={{ background: 'oklch(0.17 0.008 55)' }} />
                <div className="space-y-2 flex-1">
                  <Skeleton className="h-3.5 w-1/2" style={{ background: 'oklch(0.17 0.008 55)' }} />
                  <Skeleton className="h-3 w-1/3" style={{ background: 'oklch(0.15 0.008 55)' }} />
                </div>
              </div>
            ))}
          </div>
        ) : clienti.length === 0 ? (
          <div className="text-center py-20 space-y-4">
            <div
              className="w-16 h-16 rounded-2xl mx-auto flex items-center justify-center"
              style={{ background: 'oklch(0.14 0.008 55)', border: '1px solid oklch(0.22 0.01 55)' }}
            >
              <Search size={24} style={{ color: 'oklch(0.42 0.015 58)' }} />
            </div>
            <p style={{ color: 'oklch(0.52 0.018 60)', fontSize: '14px' }}>
              {search ? 'Nessun cliente trovato' : 'Nessun cliente. Aggiungi il primo!'}
            </p>
            {!search && (
              <button
                onClick={() => navigate('/clienti/nuovo')}
                className="btn-gold px-5 py-2.5 rounded-lg text-sm"
              >
                + Aggiungi cliente
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-2">
            {clienti.map((c) => (
              <ClienteCard
                key={c.id}
                cliente={c}
                onClick={() => navigate(`/clienti/${c.id}`)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

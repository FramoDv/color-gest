import type { Cliente } from '@/lib/types'
import { format } from 'date-fns'
import { it } from 'date-fns/locale'
import { ChevronRight } from 'lucide-react'

interface ClienteCardProps {
  cliente: Cliente
  onClick: () => void
}

function getInitials(name: string) {
  return name.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase()
}

export function ClienteCard({ cliente, onClick }: ClienteCardProps) {
  const dataTrattamento = cliente.schede_colore?.data_trattamento

  return (
    <div
      onClick={onClick}
      className="group relative flex items-center gap-4 px-4 py-3.5 rounded-xl cursor-pointer transition-all duration-200"
      style={{
        background: 'oklch(0.12 0.008 55)',
        border: '1px solid oklch(0.22 0.01 55)',
      }}
      onMouseEnter={(e) => {
        const el = e.currentTarget
        el.style.borderColor = 'oklch(0.70 0.12 72 / 0.5)'
        el.style.background = 'oklch(0.14 0.010 58)'
      }}
      onMouseLeave={(e) => {
        const el = e.currentTarget
        el.style.borderColor = 'oklch(0.22 0.01 55)'
        el.style.background = 'oklch(0.12 0.008 55)'
      }}
    >
      {/* Gold left accent on hover */}
      <div
        className="absolute left-0 top-3 bottom-3 w-0.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
        style={{ background: 'oklch(0.70 0.12 72)' }}
      />

      {/* Avatar */}
      <div
        className="w-11 h-11 rounded-full flex items-center justify-center text-sm font-semibold shrink-0 overflow-hidden"
        style={{
          background: cliente.foto_url
            ? 'transparent'
            : 'linear-gradient(135deg, oklch(0.25 0.04 65), oklch(0.20 0.03 60))',
          color: 'oklch(0.70 0.12 72)',
          border: '1px solid oklch(0.28 0.04 65)',
          fontFamily: 'Outfit, sans-serif',
        }}
      >
        {cliente.foto_url
          ? <img src={cliente.foto_url} alt="" className="w-full h-full object-cover" />
          : getInitials(cliente.nominativo)
        }
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          <span
            className="font-medium truncate"
            style={{ color: 'oklch(0.93 0.012 75)', fontSize: '15px' }}
          >
            {cliente.nominativo}
          </span>
          <span
            className="text-xs px-1.5 py-0.5 rounded shrink-0"
            style={{
              background: 'oklch(0.18 0.01 55)',
              color: 'oklch(0.70 0.12 72)',
              fontFamily: 'DM Mono, monospace',
              letterSpacing: '0.05em',
            }}
          >
            {cliente.codice}
          </span>
        </div>
        {cliente.telefono1 && (
          <p style={{ color: 'oklch(0.52 0.018 60)', fontSize: '13px' }}>
            {cliente.telefono1}
          </p>
        )}
        {dataTrattamento && (
          <p style={{ color: 'oklch(0.42 0.015 58)', fontSize: '12px', marginTop: '2px' }}>
            {format(new Date(dataTrattamento), 'd MMM yyyy', { locale: it })}
          </p>
        )}
      </div>

      <ChevronRight
        className="shrink-0 transition-transform group-hover:translate-x-0.5"
        size={16}
        style={{ color: 'oklch(0.35 0.01 55)' }}
      />
    </div>
  )
}

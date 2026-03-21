import { useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ClienteForm } from '@/components/ClienteForm'
import { useClienti } from '@/hooks/useClienti'
import { useState } from 'react'
import { toast } from 'sonner'
import type { ClienteInsert } from '@/lib/types'

export function ClienteNewPage() {
  const navigate = useNavigate()
  const { createCliente } = useClienti()
  const [loading, setLoading] = useState(false)

  async function handleSubmit(data: ClienteInsert) {
    setLoading(true)
    try {
      const created = await createCliente(data)
      toast.success('Cliente salvato')
      navigate(`/clienti/${created.id}`)
    } catch {
      toast.error('Errore durante il salvataggio')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="sticky top-0 z-10 bg-background border-b">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="font-bold text-lg">Nuovo cliente</h1>
        </div>
      </div>
      <div className="max-w-2xl mx-auto px-4 pt-6">
        <ClienteForm onSubmit={handleSubmit} loading={loading} />
      </div>
    </div>
  )
}

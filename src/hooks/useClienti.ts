import { supabase } from '@/lib/supabase'
import type { ClienteInsert, SchedaColoreUpdate, Trattamento } from '@/lib/types'

export function useClienti() {
  async function fetchClienti(search?: string) {
    let query = supabase
      .from('clienti')
      .select('*, schede_colore(*)')
      .order('nominativo')

    if (search && search.trim()) {
      const s = search.trim()
      query = query.or(`nominativo.ilike.%${s}%,codice.ilike.%${s}%,telefono1.ilike.%${s}%`)
    }

    const { data, error } = await query
    if (error) throw error
    return data
  }

  async function fetchCliente(id: number) {
    const { data, error } = await supabase
      .from('clienti')
      .select('*, schede_colore(*)')
      .eq('id', id)
      .single()
    if (error) throw error
    return data
  }

  async function createCliente(data: ClienteInsert) {
    const { data: created, error } = await supabase
      .from('clienti')
      .insert(data)
      .select('*, schede_colore(*)')
      .single()
    if (error) throw error
    return created
  }

  async function updateCliente(id: number, data: Partial<ClienteInsert>) {
    const { data: updated, error } = await supabase
      .from('clienti')
      .update(data)
      .eq('id', id)
      .select()
      .single()
    if (error) throw error
    return updated
  }

  async function deleteCliente(id: number) {
    const { error } = await supabase
      .from('clienti')
      .delete()
      .eq('id', id)
    if (error) throw error
  }

  async function updateSchedaColore(clienteId: number, data: SchedaColoreUpdate & { foto_risultato_url?: string | null }) {
    const { error } = await supabase
      .from('schede_colore')
      .update(data)
      .eq('cliente_id', clienteId)
    if (error) throw error
  }

  async function saveTrattamento(clienteId: number, data: SchedaColoreUpdate & { foto_risultato_url?: string | null }) {
    const { error } = await supabase
      .from('trattamenti')
      .insert({ cliente_id: clienteId, ...data })
    if (error) throw error
  }

  async function fetchTrattamenti(clienteId: number): Promise<Trattamento[]> {
    const { data, error } = await supabase
      .from('trattamenti')
      .select('*')
      .eq('cliente_id', clienteId)
      .order('salvato_il', { ascending: false })
    if (error) throw error
    return (data ?? []) as Trattamento[]
  }

  async function uploadFoto(file: File, path: string): Promise<string> {
    const compressed = await compressImage(file)
    const { error } = await supabase.storage
      .from('foto')
      .upload(path, compressed, { upsert: true })
    if (error) throw error
    const { data } = supabase.storage.from('foto').getPublicUrl(path)
    return data.publicUrl
  }

  async function deleteFoto(path: string) {
    const { error } = await supabase.storage.from('foto').remove([path])
    if (error) throw error
  }

  return {
    fetchClienti,
    fetchCliente,
    createCliente,
    updateCliente,
    deleteCliente,
    updateSchedaColore,
    saveTrattamento,
    fetchTrattamenti,
    uploadFoto,
    deleteFoto,
  }
}

async function compressImage(file: File): Promise<Blob> {
  return new Promise((resolve) => {
    const img = new Image()
    const url = URL.createObjectURL(file)
    img.onload = () => {
      URL.revokeObjectURL(url)
      const MAX = 800
      let { width, height } = img
      if (width > height && width > MAX) {
        height = Math.round((height * MAX) / width)
        width = MAX
      } else if (height > MAX) {
        width = Math.round((width * MAX) / height)
        height = MAX
      }
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext('2d')!
      ctx.drawImage(img, 0, 0, width, height)
      canvas.toBlob(
        (blob) => resolve(blob ?? file),
        'image/jpeg',
        0.7,
      )
    }
    img.src = url
  })
}

export interface Cliente {
  id: number
  codice: string
  nominativo: string
  indirizzo: string
  citta: string
  cap: string
  provincia: string
  telefono1: string
  telefono2: string
  note: string
  foto_url: string | null
  created_at: string
  updated_at: string
  schede_colore: SchedaColore | null
}

export interface SchedaColore {
  id: number
  cliente_id: number
  formula_base: string
  formula_dettaglio: string
  formula_extra1: string
  formula_extra2: string
  col_naturale: string
  perc_bianchi: string
  col_artificiale: string
  colore: string
  decolorazione: string
  decapaggio: string
  meches: string
  colpi_di_sole: string
  tipo_bigodini: string
  num_bigodini: string
  tempo_di_posa: string
  presa: string
  tenuta: string
  data_trattamento: string | null
  note1: string
  note2: string
  foto_risultato_url: string | null
  updated_at: string
}

export interface ClienteInsert {
  nominativo: string
  indirizzo?: string
  citta?: string
  cap?: string
  provincia?: string
  telefono1?: string
  telefono2?: string
  note?: string
}

export interface Trattamento {
  id: number
  cliente_id: number
  formula_base: string
  formula_dettaglio: string
  formula_extra1: string
  formula_extra2: string
  col_naturale: string
  perc_bianchi: string
  col_artificiale: string
  colore: string
  decolorazione: string
  decapaggio: string
  meches: string
  colpi_di_sole: string
  tipo_bigodini: string
  num_bigodini: string
  tempo_di_posa: string
  presa: string
  tenuta: string
  data_trattamento: string | null
  note1: string
  note2: string
  foto_risultato_url: string | null
  salvato_il: string
}

export interface SchedaColoreUpdate {
  formula_base?: string
  formula_dettaglio?: string
  formula_extra1?: string
  formula_extra2?: string
  col_naturale?: string
  perc_bianchi?: string
  col_artificiale?: string
  colore?: string
  decolorazione?: string
  decapaggio?: string
  meches?: string
  colpi_di_sole?: string
  tipo_bigodini?: string
  num_bigodini?: string
  tempo_di_posa?: string
  presa?: string
  tenuta?: string
  data_trattamento?: string | null
  note1?: string
  note2?: string
}

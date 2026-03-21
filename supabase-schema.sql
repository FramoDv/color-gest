-- ============================================
-- SCHEMA GESTIONALE PARRUCCHIERI
-- ============================================

-- Tabella clienti
CREATE TABLE clienti (
  id            BIGSERIAL PRIMARY KEY,
  codice        TEXT UNIQUE NOT NULL DEFAULT '',
  nominativo    TEXT NOT NULL,
  indirizzo     TEXT DEFAULT '',
  citta         TEXT DEFAULT '',
  cap           TEXT DEFAULT '',
  provincia     TEXT DEFAULT '',
  telefono1     TEXT DEFAULT '',
  telefono2     TEXT DEFAULT '',
  note          TEXT DEFAULT '',
  foto_url      TEXT,
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW()
);

-- Tabella scheda colore (relazione 1:1 con cliente)
CREATE TABLE schede_colore (
  id                BIGSERIAL PRIMARY KEY,
  cliente_id        BIGINT UNIQUE NOT NULL REFERENCES clienti(id) ON DELETE CASCADE,

  -- Formula colore (le 4 righe "Note" del vecchio software DOS)
  formula_base      TEXT DEFAULT '',
  formula_dettaglio TEXT DEFAULT '',
  formula_extra1    TEXT DEFAULT '',
  formula_extra2    TEXT DEFAULT '',

  -- Dettagli tecnici colore
  col_naturale      TEXT DEFAULT '',
  perc_bianchi      TEXT DEFAULT '',
  col_artificiale   TEXT DEFAULT '',
  colore            TEXT DEFAULT '',
  decolorazione     TEXT DEFAULT '',
  decapaggio        TEXT DEFAULT '',
  meches            TEXT DEFAULT '',
  colpi_di_sole     TEXT DEFAULT '',
  tipo_bigodini     TEXT DEFAULT '',
  num_bigodini      TEXT DEFAULT '',
  tempo_di_posa     TEXT DEFAULT '',
  presa             TEXT DEFAULT '',
  tenuta            TEXT DEFAULT '',
  data_trattamento  DATE,
  note1             TEXT DEFAULT '',
  note2             TEXT DEFAULT '',

  foto_risultato_url TEXT,
  updated_at         TIMESTAMPTZ DEFAULT NOW()
);

-- Auto-update di updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER clienti_updated_at
  BEFORE UPDATE ON clienti
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER schede_colore_updated_at
  BEFORE UPDATE ON schede_colore
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Indici per ricerca veloce
CREATE INDEX idx_clienti_nominativo ON clienti (nominativo);
CREATE INDEX idx_clienti_codice ON clienti (codice);

-- Codice progressivo automatico
CREATE OR REPLACE FUNCTION generate_codice()
RETURNS TRIGGER AS $$
DECLARE
  max_codice INT;
BEGIN
  SELECT COALESCE(MAX(codice::INT), 0) + 1 INTO max_codice FROM clienti WHERE codice ~ '^\d+$';
  IF NEW.codice IS NULL OR NEW.codice = '' THEN
    NEW.codice = LPAD(max_codice::TEXT, 5, '0');
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER auto_codice
  BEFORE INSERT ON clienti
  FOR EACH ROW EXECUTE FUNCTION generate_codice();

-- Crea automaticamente scheda colore vuota per ogni nuovo cliente
CREATE OR REPLACE FUNCTION create_scheda_colore()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO schede_colore (cliente_id) VALUES (NEW.id);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER auto_scheda_colore
  AFTER INSERT ON clienti
  FOR EACH ROW EXECUTE FUNCTION create_scheda_colore();

-- Row Level Security
ALTER TABLE clienti ENABLE ROW LEVEL SECURITY;
ALTER TABLE schede_colore ENABLE ROW LEVEL SECURITY;

CREATE POLICY "auth_clienti" ON clienti
  FOR ALL USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "auth_schede" ON schede_colore
  FOR ALL USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

-- Storage bucket per foto
INSERT INTO storage.buckets (id, name, public) VALUES ('foto', 'foto', true);

CREATE POLICY "auth_upload" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'foto' AND auth.role() = 'authenticated');

CREATE POLICY "auth_update" ON storage.objects
  FOR UPDATE USING (bucket_id = 'foto' AND auth.role() = 'authenticated');

CREATE POLICY "auth_delete" ON storage.objects
  FOR DELETE USING (bucket_id = 'foto' AND auth.role() = 'authenticated');

CREATE POLICY "public_read" ON storage.objects
  FOR SELECT USING (bucket_id = 'foto');

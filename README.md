# Gestionale Salone — Gestione clienti e schede colore per parrucchieri

App web PWA per la gestione delle schede clienti di un salone, con anagrafica, scheda colore e foto risultato.

---

## Setup Supabase

1. Crea un account gratuito su [supabase.com](https://supabase.com)
2. Crea un nuovo progetto
3. Vai nel **SQL Editor** e incolla il contenuto di `supabase-schema.sql`, poi clicca **Run**
4. Vai in **Authentication → Users → Add user** e crea:
   - Email: `admin@salone.it`
   - Password: `hairtrend12`
5. Copia **Project URL** e **anon key** da **Settings → API**

---

## Installazione locale

```bash
npm install
cp .env.example .env
# Modifica .env con il tuo Project URL e anon key
npm run dev
```

---

## Deploy su Vercel

1. Pusha il progetto su GitHub
2. Vai su [vercel.com](https://vercel.com) e importa il repo
3. Aggiungi le variabili d'ambiente:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Il deploy è automatico ad ogni push

---

## Accesso

- **Password:** `hairtrend12`
- Vai su `/login` e inserisci la password

L'app si può installare sulla home screen del telefono come PWA: apri nel browser mobile e seleziona **"Aggiungi alla schermata Home"**.

import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'

export function LoginPage() {
  const { user, loading, login } = useAuth()
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (loading) return null
  if (user) return <Navigate to="/" replace />

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await login(password)
    } catch {
      setError('Password non corretta.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center p-6"
      style={{
        background: 'radial-gradient(ellipse 80% 60% at 50% 0%, oklch(0.18 0.04 55) 0%, oklch(0.09 0.008 55) 70%)',
      }}
    >
      {/* Subtle grid texture */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: 'linear-gradient(oklch(0.93 0.012 75) 1px, transparent 1px), linear-gradient(90deg, oklch(0.93 0.012 75) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />

      <div className="relative w-full max-w-sm">
        {/* Logo area */}
        <div className="text-center mb-10">
          <div
            className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-5"
            style={{
              background: 'linear-gradient(135deg, oklch(0.65 0.12 72), oklch(0.75 0.14 78))',
              boxShadow: '0 0 40px oklch(0.70 0.12 72 / 0.3)',
            }}
          >
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="oklch(0.09 0.008 55)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/>
              <line x1="20" y1="4" x2="8.12" y2="15.88"/><line x1="14.47" y1="14.48" x2="20" y2="20"/>
              <line x1="8.12" y1="8.12" x2="12" y2="12"/>
            </svg>
          </div>
          <h1
            className="font-display text-3xl mb-1"
            style={{ color: 'oklch(0.93 0.012 75)', letterSpacing: '-0.01em' }}
          >
            hairtrend-web
          </h1>
          <p style={{ color: 'oklch(0.52 0.018 60)', fontSize: '13px', letterSpacing: '0.05em' }}>
            Gestionale parrucchieri
          </p>
        </div>

        {/* Form card */}
        <div
          className="rounded-2xl p-8"
          style={{
            background: 'oklch(0.12 0.008 55)',
            border: '1px solid oklch(0.22 0.01 55)',
            boxShadow: '0 24px 48px oklch(0 0 0 / 0.4)',
          }}
        >
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <label
                htmlFor="password"
                style={{ color: 'oklch(0.52 0.018 60)', fontSize: '12px', fontWeight: 500, letterSpacing: '0.08em', textTransform: 'uppercase' }}
              >
                Password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoFocus
                required
                placeholder="••••••••••••"
                className="w-full px-4 py-3 rounded-lg outline-none transition-all"
                style={{
                  background: 'oklch(0.09 0.008 55)',
                  border: '1px solid oklch(0.22 0.01 55)',
                  color: 'oklch(0.93 0.012 75)',
                  fontFamily: 'DM Mono, monospace',
                  letterSpacing: '0.15em',
                }}
                onFocus={(e) => { e.target.style.borderColor = 'oklch(0.70 0.12 72)'; e.target.style.boxShadow = '0 0 0 3px oklch(0.70 0.12 72 / 0.15)' }}
                onBlur={(e) => { e.target.style.borderColor = 'oklch(0.22 0.01 55)'; e.target.style.boxShadow = 'none' }}
              />
            </div>

            {error && (
              <p style={{ color: 'oklch(0.60 0.22 27)', fontSize: '13px' }}>{error}</p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="btn-gold w-full py-3 rounded-lg text-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? 'Accesso…' : 'Entra'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

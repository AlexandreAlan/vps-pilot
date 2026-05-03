'use client'
import { useState, FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { api } from '@/lib/api'

export default function LoginPage() {
  const router = useRouter()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await api.login(username, password)
      if (res.ok) {
        localStorage.setItem('admin_logged_in', '1')
        router.push('/dashboard')
      } else {
        const data = await res.json()
        setError(data.detail || 'Credenciais inválidas')
      }
    } catch {
      setError('Erro ao conectar ao servidor')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'radial-gradient(ellipse at 50% 0%, rgba(201,168,76,0.06) 0%, #0d0d0d 70%)',
        padding: '1rem',
      }}
    >
      <div className="glass" style={{ width: '100%', maxWidth: 400, padding: '2.5rem 2rem' }}>
        {/* Logo / Title */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 12,
              background: 'rgba(201,168,76,0.12)',
              border: '1px solid rgba(201,168,76,0.3)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 1rem',
              fontSize: '1.4rem',
            }}
          >
            ⚡
          </div>
          <h1 style={{ fontSize: '1.25rem', fontWeight: 600, color: '#e8e8e8', margin: 0 }}>
            VPS Pilot
          </h1>
          {process.env.NEXT_PUBLIC_SITE_LABEL && (
            <p style={{ fontSize: '0.8rem', color: '#666', marginTop: 4 }}>
              {process.env.NEXT_PUBLIC_SITE_LABEL}
            </p>
          )}
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', color: '#888', marginBottom: 6, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
              Usuário
            </label>
            <input
              type="text"
              value={username}
              onChange={e => setUsername(e.target.value)}
              autoComplete="username"
              required
              style={{
                width: '100%',
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(201,168,76,0.2)',
                borderRadius: 8,
                padding: '0.65rem 0.9rem',
                color: '#e8e8e8',
                fontSize: '0.9rem',
                outline: 'none',
                transition: 'border-color 0.2s',
              }}
              onFocus={e => (e.target.style.borderColor = 'rgba(201,168,76,0.6)')}
              onBlur={e => (e.target.style.borderColor = 'rgba(201,168,76,0.2)')}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', color: '#888', marginBottom: 6, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
              Senha
            </label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              autoComplete="current-password"
              required
              style={{
                width: '100%',
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(201,168,76,0.2)',
                borderRadius: 8,
                padding: '0.65rem 0.9rem',
                color: '#e8e8e8',
                fontSize: '0.9rem',
                outline: 'none',
                transition: 'border-color 0.2s',
              }}
              onFocus={e => (e.target.style.borderColor = 'rgba(201,168,76,0.6)')}
              onBlur={e => (e.target.style.borderColor = 'rgba(201,168,76,0.2)')}
            />
          </div>

          {error && (
            <div style={{
              background: 'rgba(248,113,113,0.1)',
              border: '1px solid rgba(248,113,113,0.25)',
              borderRadius: 8,
              padding: '0.6rem 0.9rem',
              fontSize: '0.82rem',
              color: '#f87171',
            }}>
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              padding: '0.7rem',
              borderRadius: 8,
              border: 'none',
              background: loading ? 'rgba(201,168,76,0.3)' : 'rgba(201,168,76,0.85)',
              color: '#0d0d0d',
              fontWeight: 600,
              fontSize: '0.9rem',
              cursor: loading ? 'not-allowed' : 'pointer',
              transition: 'all 0.2s',
              letterSpacing: '0.02em',
            }}
          >
            {loading ? 'Entrando...' : 'Entrar'}
          </button>
        </form>
      </div>
    </div>
  )
}

'use client'
import type { VpsServer, DomainInfo } from '@/lib/api'

interface Props {
  vps: VpsServer[]
  domains: DomainInfo[]
  loading: boolean
  error: string | null
}

function daysUntil(dateStr: string | null): number | null {
  if (!dateStr) return null
  const diff = new Date(dateStr).getTime() - Date.now()
  return Math.ceil(diff / (1000 * 60 * 60 * 24))
}

export default function HostingerPanel({ vps, domains, loading, error }: Props) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1rem' }}>
      {/* VPS */}
      <div className="glass" style={{ overflow: 'hidden' }}>
        <div style={{
          padding: '1rem 1.4rem 0.75rem',
          borderBottom: '1px solid rgba(201,168,76,0.1)',
          display: 'flex',
          alignItems: 'center',
          gap: '0.6rem',
        }}>
          <span style={{ fontSize: '1rem' }}>🖥️</span>
          <span style={{ fontWeight: 600, fontSize: '0.9rem', color: '#e8e8e8' }}>Hostinger VPS</span>
          {loading && <span style={{ fontSize: '0.72rem', color: '#555', marginLeft: 'auto' }}>carregando...</span>}
        </div>
        <div style={{ padding: '0.5rem 0' }}>
          {error && (
            <div style={{ padding: '1rem', color: '#f87171', fontSize: '0.8rem' }}>
              Erro: {error}
            </div>
          )}
          {!error && vps.length === 0 && !loading && (
            <div style={{ padding: '1rem', color: '#444', fontSize: '0.82rem', textAlign: 'center' }}>
              Nenhum VPS encontrado
            </div>
          )}
          {vps.map(v => (
            <div
              key={v.id}
              className="glass-hover"
              style={{ padding: '0.9rem 1.4rem', borderBottom: '1px solid rgba(255,255,255,0.03)' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                <span style={{ fontWeight: 600, color: '#e8e8e8', fontSize: '0.85rem' }}>
                  {v.hostname || `VPS ${v.id}`}
                </span>
                <span
                  className={v.state === 'running' || v.state === 'online' ? 'badge-active' : 'badge-inactive'}
                  style={{ borderRadius: 20, padding: '2px 10px', fontSize: '0.7rem', fontWeight: 500 }}
                >
                  {v.state === 'running' || v.state === 'online' ? '●' : '○'} {v.state || 'unknown'}
                </span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.25rem', fontSize: '0.75rem', color: '#666' }}>
                {v.plan && <span>Plano: <span style={{ color: '#888' }}>{v.plan}</span></span>}
                {v.location && <span>Local: <span style={{ color: '#888' }}>{v.location}</span></span>}
                {v.ipv4.length > 0 && (
                  <span style={{ fontFamily: 'var(--font-mono), monospace', color: '#c9a84c' }}>
                    {v.ipv4[0]}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Domains */}
      <div className="glass" style={{ overflow: 'hidden' }}>
        <div style={{
          padding: '1rem 1.4rem 0.75rem',
          borderBottom: '1px solid rgba(201,168,76,0.1)',
          display: 'flex',
          alignItems: 'center',
          gap: '0.6rem',
        }}>
          <span style={{ fontSize: '1rem' }}>🌐</span>
          <span style={{ fontWeight: 600, fontSize: '0.9rem', color: '#e8e8e8' }}>Domínios</span>
          <span
            style={{
              marginLeft: 'auto',
              background: 'rgba(201,168,76,0.1)',
              border: '1px solid rgba(201,168,76,0.2)',
              borderRadius: 20,
              padding: '2px 8px',
              fontSize: '0.72rem',
              color: '#c9a84c',
            }}
          >
            {domains.length}
          </span>
        </div>
        <div style={{ padding: '0.5rem 0' }}>
          {!error && domains.length === 0 && !loading && (
            <div style={{ padding: '1rem', color: '#444', fontSize: '0.82rem', textAlign: 'center' }}>
              Nenhum domínio encontrado
            </div>
          )}
          {domains.map(d => {
            const days = daysUntil(d.expires_at)
            const expiryColor = days == null ? '#666' : days <= 30 ? '#f87171' : days <= 90 ? '#fbbf24' : '#4ade80'
            return (
              <div
                key={d.domain}
                className="glass-hover"
                style={{ padding: '0.8rem 1.4rem', borderBottom: '1px solid rgba(255,255,255,0.03)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
              >
                <div>
                  <div style={{ fontFamily: 'var(--font-mono), monospace', color: '#e8e8e8', fontSize: '0.82rem' }}>
                    {d.domain}
                  </div>
                  {d.expires_at && (
                    <div style={{ fontSize: '0.72rem', color: expiryColor, marginTop: 2 }}>
                      {days != null
                        ? days > 0
                          ? `expira em ${days} dias`
                          : `expirado há ${Math.abs(days)} dias`
                        : d.expires_at}
                    </div>
                  )}
                </div>
                <span
                  className={d.status === 'active' ? 'badge-active' : 'badge-inactive'}
                  style={{ borderRadius: 20, padding: '2px 10px', fontSize: '0.7rem', fontWeight: 500 }}
                >
                  {d.status || 'unknown'}
                </span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

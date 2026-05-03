'use client'
import type { Pm2Process } from '@/lib/api'
import { formatUptime } from '@/lib/api'

interface Props {
  processes: Pm2Process[]
  loading: boolean
}

export default function Pm2Table({ processes, loading }: Props) {
  return (
    <div className="glass" style={{ overflow: 'hidden' }}>
      <div style={{
        padding: '1rem 1.4rem 0.75rem',
        borderBottom: '1px solid rgba(201,168,76,0.1)',
        display: 'flex',
        alignItems: 'center',
        gap: '0.6rem',
      }}>
        <span style={{ fontSize: '1rem' }}>🟢</span>
        <span style={{ fontWeight: 600, fontSize: '0.9rem', color: '#e8e8e8' }}>PM2 Processos</span>
        {loading && <span style={{ fontSize: '0.72rem', color: '#555', marginLeft: 'auto' }}>atualizando...</span>}
        <span
          style={{
            marginLeft: loading ? 0 : 'auto',
            background: 'rgba(201,168,76,0.1)',
            border: '1px solid rgba(201,168,76,0.2)',
            borderRadius: 20,
            padding: '2px 8px',
            fontSize: '0.72rem',
            color: '#c9a84c',
          }}
        >
          {processes.filter(p => p.status === 'online').length} online
        </span>
      </div>

      <div className="scrollbar-thin" style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
              {['Nome', 'Status', 'PID', 'CPU', 'RAM', 'Uptime', 'Restarts', 'Modo'].map(h => (
                <th
                  key={h}
                  style={{
                    padding: '0.6rem 1rem',
                    textAlign: 'left',
                    color: '#555',
                    fontWeight: 500,
                    fontSize: '0.72rem',
                    letterSpacing: '0.06em',
                    textTransform: 'uppercase',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {processes.length === 0 && (
              <tr>
                <td colSpan={8} style={{ padding: '1.5rem', textAlign: 'center', color: '#444', fontSize: '0.82rem' }}>
                  {loading ? 'Carregando...' : 'Nenhum processo PM2 encontrado'}
                </td>
              </tr>
            )}
            {processes.map(p => (
              <tr
                key={p.id}
                className="glass-hover"
                style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}
              >
                <td style={{ padding: '0.7rem 1rem', fontFamily: 'var(--font-mono), monospace', color: '#e8e8e8', fontWeight: 500 }}>
                  {p.name}
                </td>
                <td style={{ padding: '0.7rem 1rem' }}>
                  <span
                    className={p.status === 'online' ? 'badge-running' : p.status === 'stopped' ? 'badge-stopped' : 'badge-other'}
                    style={{ borderRadius: 20, padding: '2px 10px', fontSize: '0.72rem', fontWeight: 500 }}
                  >
                    {p.status === 'online' ? '●' : '○'} {p.status}
                  </span>
                </td>
                <td style={{ padding: '0.7rem 1rem', fontFamily: 'var(--font-mono), monospace', color: '#666', fontSize: '0.75rem' }}>
                  {p.pid ?? '—'}
                </td>
                <td style={{ padding: '0.7rem 1rem', fontFamily: 'var(--font-mono), monospace', color: p.cpu_percent > 50 ? '#fbbf24' : '#e8e8e8' }}>
                  {p.cpu_percent.toFixed(1)}%
                </td>
                <td style={{ padding: '0.7rem 1rem', fontFamily: 'var(--font-mono), monospace', color: '#e8e8e8' }}>
                  {p.mem_mb >= 1024 ? `${(p.mem_mb / 1024).toFixed(1)} GB` : `${p.mem_mb.toFixed(0)} MB`}
                </td>
                <td style={{ padding: '0.7rem 1rem', fontFamily: 'var(--font-mono), monospace', color: '#888', fontSize: '0.78rem' }}>
                  {p.uptime_seconds != null ? formatUptime(p.uptime_seconds) : '—'}
                </td>
                <td style={{ padding: '0.7rem 1rem', fontFamily: 'var(--font-mono), monospace', color: p.restarts > 5 ? '#fbbf24' : '#666' }}>
                  {p.restarts}
                </td>
                <td style={{ padding: '0.7rem 1rem', color: '#555', fontSize: '0.75rem' }}>
                  {p.mode}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

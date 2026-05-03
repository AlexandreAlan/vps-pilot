'use client'
import type { ContainerInfo } from '@/lib/api'

interface Props {
  containers: ContainerInfo[]
  loading: boolean
}

export default function DockerTable({ containers, loading }: Props) {
  return (
    <div className="glass" style={{ overflow: 'hidden' }}>
      <div style={{
        padding: '1rem 1.4rem 0.75rem',
        borderBottom: '1px solid rgba(201,168,76,0.1)',
        display: 'flex',
        alignItems: 'center',
        gap: '0.6rem',
      }}>
        <span style={{ fontSize: '1rem' }}>🐳</span>
        <span style={{ fontWeight: 600, fontSize: '0.9rem', color: '#e8e8e8' }}>Docker Containers</span>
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
          {containers.length}
        </span>
      </div>

      <div className="scrollbar-thin" style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
              {['Nome', 'Imagem', 'Status', 'CPU', 'RAM'].map(h => (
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
            {containers.length === 0 && (
              <tr>
                <td colSpan={5} style={{ padding: '1.5rem', textAlign: 'center', color: '#444', fontSize: '0.82rem' }}>
                  {loading ? 'Carregando...' : 'Nenhum container encontrado'}
                </td>
              </tr>
            )}
            {containers.map(c => (
              <tr
                key={c.id}
                className="glass-hover"
                style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', transition: 'background 0.15s' }}
              >
                <td style={{ padding: '0.7rem 1rem', fontFamily: 'var(--font-mono), monospace', color: '#e8e8e8', fontWeight: 500 }}>
                  {c.name}
                </td>
                <td style={{ padding: '0.7rem 1rem', color: '#666', fontFamily: 'var(--font-mono), monospace', fontSize: '0.75rem' }}>
                  {c.image.length > 30 ? c.image.slice(0, 28) + '…' : c.image}
                </td>
                <td style={{ padding: '0.7rem 1rem' }}>
                  <span
                    className={c.state === 'running' ? 'badge-running' : 'badge-stopped'}
                    style={{ borderRadius: 20, padding: '2px 10px', fontSize: '0.72rem', fontWeight: 500 }}
                  >
                    {c.state === 'running' ? '● running' : `○ ${c.status}`}
                  </span>
                </td>
                <td style={{ padding: '0.7rem 1rem', fontFamily: 'var(--font-mono), monospace', color: c.cpu_percent != null && c.cpu_percent > 50 ? '#fbbf24' : '#e8e8e8' }}>
                  {c.cpu_percent != null ? `${c.cpu_percent.toFixed(1)}%` : '—'}
                </td>
                <td style={{ padding: '0.7rem 1rem', fontFamily: 'var(--font-mono), monospace', color: '#e8e8e8' }}>
                  {c.mem_mb != null
                    ? c.mem_mb >= 1024
                      ? `${(c.mem_mb / 1024).toFixed(1)} GB`
                      : `${c.mem_mb.toFixed(0)} MB`
                    : '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

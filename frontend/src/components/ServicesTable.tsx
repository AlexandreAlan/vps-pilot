'use client'
import type { ServiceInfo } from '@/lib/api'

interface Props {
  services: ServiceInfo[]
  loading: boolean
}

function badgeClass(active: string): string {
  if (active === 'active') return 'badge-active'
  if (active === 'inactive' || active === 'failed') return 'badge-inactive'
  return 'badge-other'
}

export default function ServicesTable({ services, loading }: Props) {
  return (
    <div className="glass" style={{ overflow: 'hidden' }}>
      <div style={{
        padding: '1rem 1.4rem 0.75rem',
        borderBottom: '1px solid rgba(201,168,76,0.1)',
        display: 'flex',
        alignItems: 'center',
        gap: '0.6rem',
      }}>
        <span style={{ fontSize: '1rem' }}>⚙️</span>
        <span style={{ fontWeight: 600, fontSize: '0.9rem', color: '#e8e8e8' }}>Serviços do Sistema</span>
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
          {services.filter(s => s.active === 'active').length} ativos
        </span>
      </div>

      <div className="scrollbar-thin" style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
              {['Serviço', 'Estado', 'Sub-estado', 'Descrição'].map(h => (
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
            {services.length === 0 && (
              <tr>
                <td colSpan={4} style={{ padding: '1.5rem', textAlign: 'center', color: '#444' }}>
                  {loading ? 'Carregando...' : 'Nenhum serviço encontrado'}
                </td>
              </tr>
            )}
            {services.map(s => (
              <tr
                key={s.unit}
                className="glass-hover"
                style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}
              >
                <td style={{ padding: '0.7rem 1rem', fontFamily: 'var(--font-mono), monospace', color: '#e8e8e8', fontSize: '0.78rem' }}>
                  {s.unit}
                </td>
                <td style={{ padding: '0.7rem 1rem' }}>
                  <span
                    className={badgeClass(s.active)}
                    style={{ borderRadius: 20, padding: '2px 10px', fontSize: '0.72rem', fontWeight: 500 }}
                  >
                    {s.active === 'active' ? '●' : '○'} {s.active}
                  </span>
                </td>
                <td style={{ padding: '0.7rem 1rem', color: '#888', fontSize: '0.78rem' }}>
                  {s.sub}
                </td>
                <td style={{ padding: '0.7rem 1rem', color: '#666', fontSize: '0.78rem', maxWidth: 280, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {s.description}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

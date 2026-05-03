'use client'
import { progressColor } from '@/lib/api'

interface Props {
  label: string
  value: string
  sub?: string
  percent?: number
  icon: string
}

export default function MetricCard({ label, value, sub, percent, icon }: Props) {
  const color = percent !== undefined ? progressColor(percent) : '#c9a84c'

  return (
    <div
      className="glass glass-hover"
      style={{ padding: '1.2rem 1.4rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: '0.72rem', color: '#888', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
          {label}
        </span>
        <span style={{ fontSize: '1.1rem' }}>{icon}</span>
      </div>

      <div>
        <div style={{ fontSize: '1.6rem', fontWeight: 700, color, fontFamily: 'var(--font-mono), monospace', lineHeight: 1 }}>
          {value}
        </div>
        {sub && (
          <div style={{ fontSize: '0.75rem', color: '#666', marginTop: 4 }}>{sub}</div>
        )}
      </div>

      {percent !== undefined && (
        <div className="progress-bar">
          <div
            className="progress-fill"
            style={{ width: `${Math.min(percent, 100)}%`, background: color }}
          />
        </div>
      )}
    </div>
  )
}

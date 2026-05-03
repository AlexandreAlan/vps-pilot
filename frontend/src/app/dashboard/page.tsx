'use client'
import { useEffect, useState, useCallback, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { api, formatUptime, type SystemMetrics, type ContainerInfo, type ServiceInfo, type VpsServer, type DomainInfo, type Pm2Process } from '@/lib/api'
import MetricCard from '@/components/MetricCard'
import DockerTable from '@/components/DockerTable'
import ServicesTable from '@/components/ServicesTable'
import HostingerPanel from '@/components/HostingerPanel'
import Pm2Table from '@/components/Pm2Table'

const REFRESH_INTERVAL = 12000

export default function Dashboard() {
  const router = useRouter()
  const [metrics, setMetrics] = useState<SystemMetrics | null>(null)
  const [containers, setContainers] = useState<ContainerInfo[]>([])
  const [services, setServices] = useState<ServiceInfo[]>([])
  const [vps, setVps] = useState<VpsServer[]>([])
  const [domains, setDomains] = useState<DomainInfo[]>([])
  const [pm2Processes, setPm2Processes] = useState<Pm2Process[]>([])
  const [loadingPm2, setLoadingPm2] = useState(true)
  const [loadingMetrics, setLoadingMetrics] = useState(true)
  const [loadingDocker, setLoadingDocker] = useState(true)
  const [loadingServices, setLoadingServices] = useState(true)
  const [loadingHostinger, setLoadingHostinger] = useState(true)
  const [hostingerError, setHostingerError] = useState<string | null>(null)
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null)
  const [activeTab, setActiveTab] = useState<'server' | 'hostinger'>('server')
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const fetchMetrics = useCallback(async () => {
    try {
      setLoadingMetrics(true)
      const data = await api.system()
      setMetrics(data)
      setLastUpdate(new Date())
    } catch { /* auth redirect handled in api.ts */ }
    finally { setLoadingMetrics(false) }
  }, [])

  const fetchDocker = useCallback(async () => {
    try {
      setLoadingDocker(true)
      const data = await api.containers()
      setContainers(data)
    } catch { }
    finally { setLoadingDocker(false) }
  }, [])

  const fetchServices = useCallback(async () => {
    try {
      setLoadingServices(true)
      const data = await api.services()
      setServices(data)
    } catch { }
    finally { setLoadingServices(false) }
  }, [])

  const fetchPm2 = useCallback(async () => {
    try {
      setLoadingPm2(true)
      const data = await api.pm2()
      setPm2Processes(data)
    } catch { }
    finally { setLoadingPm2(false) }
  }, [])

  const fetchHostinger = useCallback(async () => {
    try {
      setLoadingHostinger(true)
      setHostingerError(null)
      const [v, d] = await Promise.all([api.vps(), api.domains()])
      setVps(v)
      setDomains(d)
    } catch (e) {
      setHostingerError(e instanceof Error ? e.message : 'Erro desconhecido')
    } finally {
      setLoadingHostinger(false)
    }
  }, [])

  const refreshAll = useCallback(() => {
    fetchMetrics()
    fetchDocker()
    fetchServices()
    fetchPm2()
  }, [fetchMetrics, fetchDocker, fetchServices, fetchPm2])

  useEffect(() => {
    const loggedIn = localStorage.getItem('admin_logged_in')
    if (!loggedIn) { router.replace('/login'); return }
    refreshAll()
    fetchHostinger()
    timerRef.current = setInterval(refreshAll, REFRESH_INTERVAL)
    return () => { if (timerRef.current) clearInterval(timerRef.current) }
  }, [router, refreshAll, fetchHostinger])

  async function handleLogout() {
    await api.logout().catch(() => {})
    localStorage.removeItem('admin_logged_in')
    router.replace('/login')
  }

  const m = metrics

  return (
    <div style={{ minHeight: '100vh', background: '#0d0d0d' }}>
      {/* Header */}
      <header style={{
        borderBottom: '1px solid rgba(201,168,76,0.12)',
        background: 'rgba(20,20,20,0.9)',
        backdropFilter: 'blur(12px)',
        position: 'sticky',
        top: 0,
        zIndex: 50,
        padding: '0 1.5rem',
        display: 'flex',
        alignItems: 'center',
        height: 56,
        gap: '1rem',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <span style={{ fontSize: '1.1rem' }}>⚡</span>
          <span style={{ fontWeight: 700, fontSize: '0.95rem', color: '#c9a84c' }}>VPS Pilot</span>
          {process.env.NEXT_PUBLIC_SITE_LABEL && (
            <>
              <span style={{ color: '#333', fontSize: '0.8rem' }}>|</span>
              <span style={{ fontSize: '0.75rem', color: '#555' }}>{process.env.NEXT_PUBLIC_SITE_LABEL}</span>
            </>
          )}
        </div>

        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          {lastUpdate && (
            <span style={{ fontSize: '0.72rem', color: '#444', fontFamily: 'var(--font-mono), monospace' }}>
              {lastUpdate.toLocaleTimeString('pt-BR')}
            </span>
          )}
          <button
            onClick={refreshAll}
            style={{
              background: 'rgba(201,168,76,0.08)',
              border: '1px solid rgba(201,168,76,0.2)',
              borderRadius: 8,
              padding: '4px 12px',
              color: '#c9a84c',
              fontSize: '0.78rem',
              cursor: 'pointer',
            }}
          >
            ↻ Atualizar
          </button>
          <button
            onClick={handleLogout}
            style={{
              background: 'transparent',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: 8,
              padding: '4px 12px',
              color: '#666',
              fontSize: '0.78rem',
              cursor: 'pointer',
            }}
          >
            Sair
          </button>
        </div>
      </header>

      <main style={{ padding: '1.5rem', maxWidth: 1400, margin: '0 auto' }}>
        {/* Uptime banner */}
        {m && (
          <div style={{
            marginBottom: '1.25rem',
            padding: '0.6rem 1rem',
            background: 'rgba(201,168,76,0.04)',
            border: '1px solid rgba(201,168,76,0.1)',
            borderRadius: 8,
            display: 'flex',
            flexWrap: 'wrap',
            gap: '1.5rem',
            fontSize: '0.78rem',
            color: '#666',
          }}>
            <span>Uptime: <span style={{ color: '#c9a84c', fontFamily: 'var(--font-mono), monospace' }}>{formatUptime(m.uptime_seconds)}</span></span>
            <span>Load: <span style={{ color: '#888', fontFamily: 'var(--font-mono), monospace' }}>{m.load_avg_1} · {m.load_avg_5} · {m.load_avg_15}</span></span>
            <span>Swap: <span style={{ color: m.swap_percent > 50 ? '#fbbf24' : '#888', fontFamily: 'var(--font-mono), monospace' }}>{m.swap_percent.toFixed(0)}%</span></span>
            <span>Rede ↑ <span style={{ color: '#888', fontFamily: 'var(--font-mono), monospace' }}>{m.net_sent_mb >= 1024 ? (m.net_sent_mb/1024).toFixed(1)+'GB' : m.net_sent_mb+'MB'}</span></span>
            <span>Rede ↓ <span style={{ color: '#888', fontFamily: 'var(--font-mono), monospace' }}>{m.net_recv_mb >= 1024 ? (m.net_recv_mb/1024).toFixed(1)+'GB' : m.net_recv_mb+'MB'}</span></span>
          </div>
        )}

        {/* Metric cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
          <MetricCard
            label="CPU"
            value={m ? `${m.cpu_percent.toFixed(1)}%` : '—'}
            sub={m ? `Load ${m.load_avg_1}` : undefined}
            percent={m?.cpu_percent}
            icon="🖥️"
          />
          <MetricCard
            label="RAM"
            value={m ? `${m.memory_percent.toFixed(0)}%` : '—'}
            sub={m ? `${m.memory_used_gb} / ${m.memory_total_gb} GB` : undefined}
            percent={m?.memory_percent}
            icon="🧠"
          />
          <MetricCard
            label="Disco"
            value={m ? `${m.disk_percent.toFixed(0)}%` : '—'}
            sub={m ? `${m.disk_used_gb} / ${m.disk_total_gb} GB` : undefined}
            percent={m?.disk_percent}
            icon="💾"
          />
          <MetricCard
            label="Containers"
            value={`${containers.filter(c => c.state === 'running').length}`}
            sub={`${containers.length} total`}
            icon="🐳"
          />
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: '0.25rem', marginBottom: '1.25rem', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '0' }}>
          {(['server', 'hostinger'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              style={{
                padding: '0.5rem 1.25rem',
                fontSize: '0.82rem',
                fontWeight: 500,
                background: 'transparent',
                border: 'none',
                borderBottom: activeTab === tab ? '2px solid #c9a84c' : '2px solid transparent',
                color: activeTab === tab ? '#c9a84c' : '#555',
                cursor: 'pointer',
                transition: 'all 0.15s',
                marginBottom: -1,
              }}
            >
              {tab === 'server' ? '🖥️ Servidor' : '☁️ Hostinger'}
            </button>
          ))}
        </div>

        {/* Tab content */}
        {activeTab === 'server' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <DockerTable containers={containers} loading={loadingDocker} />
            {pm2Processes.length > 0 || loadingPm2 ? (
              <Pm2Table processes={pm2Processes} loading={loadingPm2} />
            ) : null}
            <ServicesTable services={services} loading={loadingServices} />
          </div>
        )}

        {activeTab === 'hostinger' && (
          <HostingerPanel
            vps={vps}
            domains={domains}
            loading={loadingHostinger}
            error={hostingerError}
          />
        )}
      </main>
    </div>
  )
}

export interface SystemMetrics {
  cpu_percent: number
  memory_percent: number
  memory_used_gb: number
  memory_total_gb: number
  swap_percent: number
  disk_percent: number
  disk_used_gb: number
  disk_total_gb: number
  net_sent_mb: number
  net_recv_mb: number
  uptime_seconds: number
  load_avg_1: number
  load_avg_5: number
  load_avg_15: number
}

export interface ContainerInfo {
  id: string
  name: string
  image: string
  status: string
  state: string
  cpu_percent: number | null
  mem_mb: number | null
  mem_limit_mb: number | null
}

export interface ServiceInfo {
  unit: string
  load: string
  active: string
  sub: string
  description: string
}

export interface VpsServer {
  id: string | number
  hostname: string | null
  state: string | null
  plan: string | null
  location: string | null
  ipv4: string[]
  ipv6: string[]
}

export interface DomainInfo {
  domain: string
  status: string | null
  expires_at: string | null
}

export interface Pm2Process {
  id: number
  name: string
  status: string
  pid: number | null
  cpu_percent: number
  mem_mb: number
  uptime_seconds: number | null
  restarts: number
  mode: string
}

async function apiFetch<T>(path: string): Promise<T> {
  const res = await fetch(path, { credentials: 'include' })
  if (res.status === 401) {
    localStorage.removeItem('admin_logged_in')
    window.location.href = '/login'
    throw new Error('Unauthorized')
  }
  if (!res.ok) throw new Error(`API error: ${res.status}`)
  return res.json() as Promise<T>
}

export const api = {
  login: (username: string, password: string) =>
    fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ username, password }),
    }),

  logout: () =>
    fetch('/api/auth/logout', { method: 'POST', credentials: 'include' }),

  system: () => apiFetch<SystemMetrics>('/api/system/metrics'),
  containers: () => apiFetch<ContainerInfo[]>('/api/docker/containers'),
  services: () => apiFetch<ServiceInfo[]>('/api/services/list'),
  vps: () => apiFetch<VpsServer[]>('/api/hostinger/vps'),
  domains: () => apiFetch<DomainInfo[]>('/api/hostinger/domains'),
  pm2: () => apiFetch<Pm2Process[]>('/api/pm2/list'),
}

export function formatUptime(seconds: number): string {
  const d = Math.floor(seconds / 86400)
  const h = Math.floor((seconds % 86400) / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  if (d > 0) return `${d}d ${h}h ${m}m`
  if (h > 0) return `${h}h ${m}m`
  return `${m}m`
}

export function progressColor(pct: number): string {
  if (pct >= 90) return '#f87171'
  if (pct >= 70) return '#fbbf24'
  return '#c9a84c'
}

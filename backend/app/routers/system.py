import time
import psutil
from fastapi import APIRouter, Depends
from pydantic import BaseModel
from ..auth import require_auth

router = APIRouter()


class SystemMetrics(BaseModel):
    cpu_percent: float
    memory_percent: float
    memory_used_gb: float
    memory_total_gb: float
    swap_percent: float
    disk_percent: float
    disk_used_gb: float
    disk_total_gb: float
    net_sent_mb: float
    net_recv_mb: float
    uptime_seconds: float
    load_avg_1: float
    load_avg_5: float
    load_avg_15: float


@router.get("/metrics", response_model=SystemMetrics)
def get_metrics(_: str = Depends(require_auth)):
    cpu = psutil.cpu_percent(interval=0.5)
    mem = psutil.virtual_memory()
    swap = psutil.swap_memory()
    net = psutil.net_io_counters()
    load = psutil.getloadavg()

    try:
        disk = psutil.disk_usage("/host/root")
        disk_used = round(disk.used / 1024**3, 2)
        disk_total = round(disk.total / 1024**3, 2)
        disk_pct = disk.percent
    except Exception:
        disk = psutil.disk_usage("/")
        disk_used = round(disk.used / 1024**3, 2)
        disk_total = round(disk.total / 1024**3, 2)
        disk_pct = disk.percent

    return SystemMetrics(
        cpu_percent=cpu,
        memory_percent=mem.percent,
        memory_used_gb=round(mem.used / 1024**3, 2),
        memory_total_gb=round(mem.total / 1024**3, 2),
        swap_percent=swap.percent,
        disk_percent=disk_pct,
        disk_used_gb=disk_used,
        disk_total_gb=disk_total,
        net_sent_mb=round(net.bytes_sent / 1024**2, 1),
        net_recv_mb=round(net.bytes_recv / 1024**2, 1),
        uptime_seconds=time.time() - psutil.boot_time(),
        load_avg_1=round(load[0], 2),
        load_avg_5=round(load[1], 2),
        load_avg_15=round(load[2], 2),
    )

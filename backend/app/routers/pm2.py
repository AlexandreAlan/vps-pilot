import json
import os
import subprocess
import time
from fastapi import APIRouter, Depends
from pydantic import BaseModel
from ..auth import require_auth

router = APIRouter()


class Pm2Process(BaseModel):
    id: int
    name: str
    status: str
    pid: int | None
    cpu_percent: float
    mem_mb: float
    uptime_seconds: float | None
    restarts: int
    mode: str


# Configurable via env: set PM2_USER_HOME to the home of the user that owns pm2 (e.g. /home/ubuntu).
# If you don't use pm2, the endpoint just returns an empty list.
_PM2_USER_HOME = os.environ.get("PM2_USER_HOME", "").strip()
_DEFAULT_PATH = "/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin"

PM2_ENV: dict[str, str] = {}
if _PM2_USER_HOME:
    PM2_ENV = {
        "HOME": _PM2_USER_HOME,
        "PM2_HOME": f"{_PM2_USER_HOME}/.pm2",
        "PATH": f"{_PM2_USER_HOME}/.local/bin:{_DEFAULT_PATH}",
    }


def _run_pm2_jlist() -> list[Pm2Process]:
    if not PM2_ENV:
        return []
    try:
        result = subprocess.run(
            ["nsenter", "-t", "1", "-m", "-u", "-i", "-n", "-p", "--", "pm2", "jlist"],
            capture_output=True, text=True, timeout=10,
            env=PM2_ENV,
        )
        if result.returncode != 0 or not result.stdout.strip():
            return []
        processes = json.loads(result.stdout)
        now = time.time() * 1000  # ms
        out = []
        for p in processes:
            env = p.get("pm2_env", {})
            monit = p.get("monit", {})
            uptime_ms = env.get("pm_uptime")
            uptime_sec = (now - uptime_ms) / 1000 if uptime_ms and env.get("status") == "online" else None
            out.append(Pm2Process(
                id=p.get("pm_id", 0),
                name=p.get("name", ""),
                status=env.get("status", "unknown"),
                pid=p.get("pid") or None,
                cpu_percent=monit.get("cpu", 0.0),
                mem_mb=round(monit.get("memory", 0) / 1024**2, 1),
                uptime_seconds=round(uptime_sec, 0) if uptime_sec else None,
                restarts=env.get("restart_time", 0),
                mode=env.get("exec_mode", "fork").replace("_mode", ""),
            ))
        return out
    except Exception:
        return []


@router.get("/list", response_model=list[Pm2Process])
def get_pm2_processes(_: str = Depends(require_auth)):
    return _run_pm2_jlist()

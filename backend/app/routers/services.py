import json
import subprocess
from fastapi import APIRouter, Depends
from pydantic import BaseModel
from ..auth import require_auth

router = APIRouter()

IMPORTANT_SERVICES = [
    "nginx.service",
    "docker.service",
    "postgresql@16-main.service",
    "ssh.service",
    "cron.service",
    "containerd.service",
    "monarx-agent.service",
    "systemd-resolved.service",
    "systemd-networkd.service",
]


class ServiceInfo(BaseModel):
    unit: str
    load: str
    active: str
    sub: str
    description: str


def _run_systemctl() -> list[ServiceInfo]:
    try:
        # Use nsenter to enter host's mount/PID namespace and run systemctl
        result = subprocess.run(
            [
                "nsenter", "-t", "1", "-m", "-u", "-i", "-n", "-p", "--",
                "systemctl", "list-units", "--type=service",
                "--no-pager", "--output=json",
            ],
            capture_output=True, text=True, timeout=15,
        )
        if result.returncode == 0 and result.stdout.strip():
            units = json.loads(result.stdout)
            return [
                ServiceInfo(
                    unit=u.get("unit", ""),
                    load=u.get("load", ""),
                    active=u.get("active", ""),
                    sub=u.get("sub", ""),
                    description=u.get("description", ""),
                )
                for u in units
                if isinstance(u, dict)
            ]
    except Exception:
        pass
    return _fallback_services()


def _fallback_services() -> list[ServiceInfo]:
    """Fallback: check specific known services individually."""
    results = []
    for svc in IMPORTANT_SERVICES:
        try:
            r = subprocess.run(
                ["nsenter", "-t", "1", "-m", "-u", "-i", "-n", "-p", "--",
                 "systemctl", "is-active", svc],
                capture_output=True, text=True, timeout=5,
            )
            active = r.stdout.strip()
            results.append(ServiceInfo(
                unit=svc,
                load="loaded",
                active=active,
                sub=active,
                description=svc.replace(".service", ""),
            ))
        except Exception:
            results.append(ServiceInfo(
                unit=svc,
                load="unknown",
                active="unknown",
                sub="unknown",
                description=svc.replace(".service", ""),
            ))
    return results


@router.get("/list", response_model=list[ServiceInfo])
def get_services(_: str = Depends(require_auth)):
    all_services = _run_systemctl()
    if not all_services:
        return []

    # Return all active + known important ones
    important_set = set(IMPORTANT_SERVICES)
    prioritized = []
    others = []
    for svc in all_services:
        if svc.unit in important_set:
            prioritized.append(svc)
        elif svc.active in ("active", "activating"):
            others.append(svc)

    seen = {s.unit for s in prioritized}
    for s in others:
        if s.unit not in seen:
            prioritized.append(s)

    return sorted(prioritized, key=lambda s: (s.unit not in important_set, s.unit))

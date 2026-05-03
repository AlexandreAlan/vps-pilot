import os
import httpx
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from ..auth import require_auth

router = APIRouter()

HOSTINGER_API_BASE = "https://developers.hostinger.com"
_API_KEY = os.environ.get("HOSTINGER_API_KEY", "")


def _headers() -> dict[str, str]:
    return {
        "Authorization": f"Bearer {_API_KEY}",
        "Content-Type": "application/json",
    }


class VpsServer(BaseModel):
    id: int | str
    hostname: str | None
    state: str | None
    plan: str | None
    location: str | None
    ipv4: list[str]
    ipv6: list[str]


class DomainInfo(BaseModel):
    domain: str
    status: str | None
    expires_at: str | None


@router.get("/vps", response_model=list[VpsServer])
async def get_vps(_: str = Depends(require_auth)):
    if not _API_KEY:
        raise HTTPException(500, "Hostinger API key not configured")
    async with httpx.AsyncClient(timeout=15) as client:
        try:
            resp = await client.get(f"{HOSTINGER_API_BASE}/api/vps/v1/virtual-machines", headers=_headers())
            resp.raise_for_status()
            data = resp.json()
            servers = data if isinstance(data, list) else data.get("data", [])
            def _extract_ips(raw: list) -> list[str]:
                return [
                    ip["address"] if isinstance(ip, dict) else ip
                    for ip in raw
                    if isinstance(ip, (dict, str))
                ]

            return [
                VpsServer(
                    id=s.get("id", ""),
                    hostname=s.get("hostname") or s.get("label"),
                    state=s.get("state") or s.get("status"),
                    plan=s.get("plan", {}).get("name") if isinstance(s.get("plan"), dict) else str(s.get("plan", "")),
                    location=s.get("location", {}).get("city") if isinstance(s.get("location"), dict) else s.get("location") or f"DC {s.get('data_center_id', '')}",
                    ipv4=_extract_ips(s.get("ipv4", [])),
                    ipv6=_extract_ips(s.get("ipv6", [])),
                )
                for s in servers
            ]
        except httpx.HTTPStatusError as e:
            raise HTTPException(status_code=e.response.status_code, detail=f"Hostinger API: {e.response.text}")
        except Exception as e:
            raise HTTPException(status_code=502, detail=str(e))


@router.get("/domains", response_model=list[DomainInfo])
async def get_domains(_: str = Depends(require_auth)):
    if not _API_KEY:
        raise HTTPException(500, "Hostinger API key not configured")
    async with httpx.AsyncClient(timeout=15) as client:
        try:
            resp = await client.get(f"{HOSTINGER_API_BASE}/api/domains/v1/portfolio", headers=_headers())
            resp.raise_for_status()
            data = resp.json()
            domains = data if isinstance(data, list) else data.get("data", [])
            return [
                DomainInfo(
                    domain=d.get("domain") or d.get("name", ""),
                    status=d.get("status"),
                    expires_at=d.get("expires_at") or d.get("expiration_date"),
                )
                for d in domains
            ]
        except httpx.HTTPStatusError as e:
            raise HTTPException(status_code=e.response.status_code, detail=f"Hostinger API: {e.response.text}")
        except Exception as e:
            raise HTTPException(status_code=502, detail=str(e))

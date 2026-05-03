import asyncio
import docker
from fastapi import APIRouter, Depends
from pydantic import BaseModel
from ..auth import require_auth

router = APIRouter()
_docker_client: docker.DockerClient | None = None


def get_docker_client() -> docker.DockerClient:
    global _docker_client
    if _docker_client is None:
        _docker_client = docker.from_env()
    return _docker_client


class ContainerInfo(BaseModel):
    id: str
    name: str
    image: str
    status: str
    state: str
    cpu_percent: float | None
    mem_mb: float | None
    mem_limit_mb: float | None


def _calculate_cpu(stats: dict) -> float:
    try:
        cpu_delta = (
            stats["cpu_stats"]["cpu_usage"]["total_usage"]
            - stats["precpu_stats"]["cpu_usage"]["total_usage"]
        )
        sys_delta = (
            stats["cpu_stats"]["system_cpu_usage"]
            - stats["precpu_stats"]["system_cpu_usage"]
        )
        num_cpus = stats["cpu_stats"].get("online_cpus") or len(
            stats["cpu_stats"]["cpu_usage"].get("percpu_usage", [1])
        )
        if sys_delta <= 0:
            return 0.0
        return round((cpu_delta / sys_delta) * num_cpus * 100.0, 2)
    except (KeyError, ZeroDivisionError):
        return 0.0


def _get_stats_sync(container: docker.models.containers.Container) -> ContainerInfo:
    image_tags = container.image.tags
    image_name = image_tags[0] if image_tags else container.image.short_id

    if container.status != "running":
        return ContainerInfo(
            id=container.short_id,
            name=container.name,
            image=image_name,
            status=container.status,
            state=container.status,
            cpu_percent=None,
            mem_mb=None,
            mem_limit_mb=None,
        )

    try:
        stats = container.stats(stream=False)
        cpu = _calculate_cpu(stats)
        mem_usage = stats["memory_stats"].get("usage", 0)
        mem_limit = stats["memory_stats"].get("limit", 0)
        # Subtract cache from usage if available
        cache = stats["memory_stats"].get("stats", {}).get("cache", 0)
        actual_mem = max(0, mem_usage - cache)
        return ContainerInfo(
            id=container.short_id,
            name=container.name,
            image=image_name,
            status=container.status,
            state="running",
            cpu_percent=cpu,
            mem_mb=round(actual_mem / 1024**2, 1),
            mem_limit_mb=round(mem_limit / 1024**2, 1) if mem_limit else None,
        )
    except Exception:
        return ContainerInfo(
            id=container.short_id,
            name=container.name,
            image=image_name,
            status=container.status,
            state="running",
            cpu_percent=None,
            mem_mb=None,
            mem_limit_mb=None,
        )


@router.get("/containers", response_model=list[ContainerInfo])
async def get_containers(_: str = Depends(require_auth)):
    client = get_docker_client()
    containers = await asyncio.get_event_loop().run_in_executor(
        None, lambda: client.containers.list(all=True)
    )
    tasks = [
        asyncio.get_event_loop().run_in_executor(None, _get_stats_sync, c)
        for c in containers
    ]
    results = await asyncio.gather(*tasks)
    return sorted(results, key=lambda c: (c.state != "running", c.name))

import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .routers import auth, system, docker_router, services, hostinger, pm2

app = FastAPI(title="VPS Pilot", docs_url=None, redoc_url=None)

# Comma-separated list of allowed origins, e.g. "https://admin.example.com,https://other.example.com"
_origins_raw = os.environ.get("CORS_ORIGINS", "").strip()
_allowed_origins = [o.strip() for o in _origins_raw.split(",") if o.strip()] or ["http://localhost:3003"]

app.add_middleware(
    CORSMiddleware,
    allow_origins=_allowed_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)

app.include_router(auth.router, prefix="/api/auth", tags=["auth"])
app.include_router(system.router, prefix="/api/system", tags=["system"])
app.include_router(docker_router.router, prefix="/api/docker", tags=["docker"])
app.include_router(services.router, prefix="/api/services", tags=["services"])
app.include_router(hostinger.router, prefix="/api/hostinger", tags=["hostinger"])
app.include_router(pm2.router, prefix="/api/pm2", tags=["pm2"])


@app.get("/api/ping")
def ping():
    return {"ok": True}

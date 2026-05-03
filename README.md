# VPS Pilot

> **Self-hosted dashboard to monitor your Hostinger VPS and system services — built for VPS beginners who want their server in the palm of their hand.**
>
> **Painel auto-hospedado pra monitorar VPS Hostinger e serviços do sistema — feito pra quem está começando e quer controle da VPS na palma da mão.**

[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Stack](https://img.shields.io/badge/stack-FastAPI%20%2B%20Next.js%20%2B%20Docker-c9a84c.svg)](#stack)

VPS Pilot is a single-VPS control panel. Instead of SSH-ing into your server every time you want to check CPU usage, see if `nginx` is up, or list your running containers, you open a web page and everything is there.

It's intentionally **simple and read-only by default** — you can't accidentally `rm -rf` something through the UI. The target user is someone who just rented their first VPS (Hostinger, Contabo, Hetzner, ...) and wants visibility without learning ten different CLI tools.

> **Security warning** — this tool needs broad access to your host (privileged Docker container, systemd, host filesystem read-only). **Read [`SECURITY.md`](SECURITY.md) before exposing it to the internet.** Wrong configuration can give an attacker full control of your VPS.

---

## ✨ Features

- **System metrics** — CPU, memory, swap, disk, network, load average, uptime
- **Docker** — list all containers with live CPU/memory stats
- **systemd services** — see which services are active/failed (uses `nsenter` to read the host's systemd, even from inside a container)
- **pm2 processes** — optional, list Node processes managed by pm2
- **Hostinger integration** — list your VPS instances and domains via the official Hostinger API (optional — works fine without it for non-Hostinger users)
- **Single-user auth** — bcrypt-hashed password + JWT cookie (HTTP-only, Secure, SameSite=strict)
- **Designed for HTTPS** — cookies refuse to send over plain HTTP

## 📷 Screenshots

> _(Add your own screenshots here once deployed.)_

## 🧰 Stack

- **Backend**: FastAPI · psutil · docker-py · python-jose · bcrypt · httpx
- **Frontend**: Next.js 16 · React 19 · TypeScript
- **Reverse proxy**: nginx (example config provided)
- **Runtime**: Docker Compose (privileged backend, network_mode: host)

---

## 🚀 Quick start

### 1. Prerequisites

- A VPS running Linux (tested on Ubuntu 22.04 / 24.04)
- `docker` and `docker compose` installed
- A subdomain pointing to the VPS (`admin.your-domain.com` for example)
- nginx + certbot on the host, OR another reverse proxy that can do HTTPS

### 2. Clone

```bash
git clone https://github.com/AlexandreAlan/vps-pilot.git
cd vps-pilot
```

### 3. Configure secrets

```bash
cp .env.example .env
```

Open `.env` and set, **at minimum**:

```bash
# Strong random values — DO NOT use the examples below verbatim.
ADMIN_USERNAME=admin
ADMIN_PASSWORD=$(openssl rand -base64 24)
JWT_SECRET=$(openssl rand -hex 32)

# Your public URL (must be HTTPS in production)
CORS_ORIGINS=https://admin.your-domain.com
```

Optional:

```bash
# Hostinger API key — get one at https://hpanel.hostinger.com → API
HOSTINGER_API_KEY=...

# If you run pm2 on the host
PM2_USER_HOME=/home/ubuntu

# Label shown next to "VPS Pilot" in the UI (e.g. your domain)
NEXT_PUBLIC_SITE_LABEL=admin.your-domain.com
```

> **Why `openssl rand`?** A guessable `JWT_SECRET` lets anyone forge login cookies. A guessable `ADMIN_PASSWORD` is one brute-force away from full server access. Generate them — don't make them up.

### 4. Set up nginx (HTTPS)

Copy the example config:

```bash
sudo cp nginx/vps-pilot.conf.example /etc/nginx/sites-available/vps-pilot.conf
```

Edit `/etc/nginx/sites-available/vps-pilot.conf` and replace **all** occurrences of `YOUR_DOMAIN` with your real subdomain. Then:

```bash
sudo ln -s /etc/nginx/sites-available/vps-pilot.conf /etc/nginx/sites-enabled/
sudo certbot --nginx -d admin.your-domain.com   # issue HTTPS cert
sudo nginx -t && sudo systemctl reload nginx
```

### 5. Lock the firewall

The backend (8002) and frontend (3003) MUST NOT be reachable from outside — only nginx should reach them.

```bash
sudo ufw deny 8002/tcp
sudo ufw deny 3003/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw allow OpenSSH
sudo ufw enable
```

### 6. Run

```bash
docker compose up -d --build
```

Wait ~30s for the healthchecks, then open `https://admin.your-domain.com` and log in with the username and password you set in `.env`.

To follow logs:

```bash
docker compose logs -f
```

To update later:

```bash
git pull && docker compose up -d --build
```

---

## ⚙️ Configuration reference

All settings live in `.env`. See [`.env.example`](.env.example) for the full list.

| Variable | Required | Description |
|---|---|---|
| `ADMIN_USERNAME` | no (default `admin`) | Login username for the dashboard |
| `ADMIN_PASSWORD` | **yes** | Login password — use `openssl rand -base64 24` |
| `JWT_SECRET` | **yes** | JWT signing key — use `openssl rand -hex 32` |
| `CORS_ORIGINS` | **yes** | Comma-separated list of public URLs allowed to call the API |
| `HOSTINGER_API_KEY` | no | Token for the Hostinger API; leave empty if you don't use Hostinger |
| `PM2_USER_HOME` | no | Home dir of the user that owns pm2 (e.g. `/home/ubuntu`); empty disables pm2 panel |
| `NEXT_PUBLIC_SITE_LABEL` | no | Optional label shown in the UI |

---

## 🩺 Troubleshooting

**Login returns "Credenciais inválidas" but the password is right.**
The login cookie is `Secure=true` — it only works over HTTPS. If you're testing on `http://localhost`, set `CORS_ORIGINS=http://localhost:3003` and access via `http://localhost:3003`. Browsers won't store a `Secure` cookie over HTTP.

**The Hostinger panel says 500 / "API key not configured".**
Set `HOSTINGER_API_KEY` in `.env` and `docker compose up -d` again. Or just don't open that tab if you're not on Hostinger.

**The systemd / Docker / pm2 panels are empty.**
The backend uses `nsenter -t 1` to read the host's systemd and pm2. This needs `pid: "host"` and `privileged: true` on the backend container — both already set in `docker-compose.yml`. If you removed them, the panels will be empty.

**Disk usage is wrong.**
The host filesystem is mounted at `/host/root` inside the container. The metrics endpoint reads from there. If you change that mount, update `backend/app/routers/system.py` accordingly.

---

## 🤝 Contributing

PRs welcome. The codebase is intentionally small — please keep new features behind env vars where they impose extra requirements (e.g. a new system tool the host needs).

When opening a PR:
- Don't include any real secrets, IPs, or domain names in commits or screenshots
- Write commit messages in English or Portuguese — both fine

## 📜 License

[MIT](LICENSE) © Alexandre Alan

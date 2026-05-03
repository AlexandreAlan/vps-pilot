# Security guide / Guia de segurança

> **Read this BEFORE exposing VPS Pilot to the internet.**
> **Leia ANTES de expor o VPS Pilot na internet.**

VPS Pilot needs broad access to your host to monitor it: it runs as a privileged container and mounts the docker socket, the host filesystem (read-only), and the systemd / dbus sockets. That power is fine *for monitoring your own VPS*, but it means **a successful login = full remote access to your machine**. Treat the credentials and the public URL like SSH keys.

---

## 🇺🇸 English

### 1. Hard requirements

- **Always serve over HTTPS.** The login cookie is sent with `Secure=true` and will not work over plain HTTP.
- **Never expose ports 8002 (backend) and 3003 (frontend) to the internet.** They should only be reachable through a reverse proxy (nginx) on the same host. Bind a firewall rule:
  ```bash
  ufw deny 8002
  ufw deny 3003
  ufw allow 80/tcp
  ufw allow 443/tcp
  ```
- **Set `JWT_SECRET` and `ADMIN_PASSWORD` to strong, random values.** Examples:
  ```bash
  openssl rand -hex 32      # → JWT_SECRET
  openssl rand -base64 24   # → ADMIN_PASSWORD
  ```
  If you reuse a weak password, an attacker who finds your subdomain can brute-force their way in.
- **Pick a non-obvious subdomain.** `admin.yourdomain.com` is fine, `vps.yourdomain.com/secret-123` (behind a basic-auth path) is better. Subdomains show up in Certificate Transparency logs — assume they're discoverable.

### 2. Recommended hardening

- **Add HTTP basic-auth in nginx** in front of the dashboard, using a different password from `ADMIN_PASSWORD`. This gives you a second factor:
  ```nginx
  location / {
      auth_basic "Restricted";
      auth_basic_user_file /etc/nginx/.htpasswd;
      proxy_pass http://127.0.0.1:3003;
      # ...
  }
  ```
- **IP allowlist** if you only access from known IPs:
  ```nginx
  allow 203.0.113.10;
  allow 198.51.100.0/24;
  deny all;
  ```
- **Rotate `JWT_SECRET` periodically.** Restart the backend afterwards; this invalidates all existing sessions.
- **Use `fail2ban`** with a filter on the nginx access log targeting `/api/auth/login` to throttle brute-force attempts.
- **Don't run VPS Pilot as the only line of defense.** Keep your VPS provider's 2FA on, keep SSH key-only, keep `ufw` enabled.

### 3. What VPS Pilot can do once authenticated

The **read-only** scope of the current dashboard:
- system metrics (CPU, memory, disk, network)
- Docker containers (list + stats — no exec, no start/stop yet)
- systemd services (list + status — no restart yet)
- pm2 processes (list + status)
- Hostinger VPS / domains (read-only API calls)

The container has the *capability* to do more (it mounts docker.sock and is `privileged`), so future versions may add write actions. If you build on top of this codebase, treat any added write endpoint as a privileged operation and add re-authentication for it.

### 4. Reporting a vulnerability

If you find a security issue, **do not open a public GitHub issue.** Email the maintainer privately (see the GitHub profile of [@AlexandreAlan](https://github.com/AlexandreAlan)).

---

## 🇧🇷 Português

### 1. Requisitos obrigatórios

- **Sempre servir sob HTTPS.** O cookie de login usa `Secure=true` e não funciona em HTTP puro.
- **Nunca exponha as portas 8002 (backend) e 3003 (frontend) na internet.** Devem ser acessíveis apenas via reverse proxy (nginx) no mesmo host. Trave no firewall:
  ```bash
  ufw deny 8002
  ufw deny 3003
  ufw allow 80/tcp
  ufw allow 443/tcp
  ```
- **Use valores aleatórios fortes pra `JWT_SECRET` e `ADMIN_PASSWORD`.** Gere com:
  ```bash
  openssl rand -hex 32      # → JWT_SECRET
  openssl rand -base64 24   # → ADMIN_PASSWORD
  ```
  Senha fraca = qualquer atacante que descobrir seu subdomínio entra por força bruta.
- **Use subdomínio não-óbvio.** Subdomínios aparecem em logs de Certificate Transparency — considere que são descobríveis.

### 2. Hardening recomendado

- **Adicionar basic-auth do nginx** na frente do dashboard, com senha diferente da `ADMIN_PASSWORD`. Vira um segundo fator simples:
  ```nginx
  location / {
      auth_basic "Restricted";
      auth_basic_user_file /etc/nginx/.htpasswd;
      proxy_pass http://127.0.0.1:3003;
      # ...
  }
  ```
- **Allowlist de IP** se você só acessa de IPs conhecidos:
  ```nginx
  allow 203.0.113.10;
  deny all;
  ```
- **Rotacionar `JWT_SECRET` periodicamente.** Reinicie o backend depois — isso invalida todas as sessões.
- **Use `fail2ban`** filtrando o access log do nginx em `/api/auth/login` pra limitar brute-force.
- **VPS Pilot não substitui as outras camadas.** Mantenha 2FA no painel do provedor, SSH só por chave, `ufw` ligado.

### 3. O que o VPS Pilot pode fazer logado

Atualmente o dashboard é **somente leitura**:
- métricas do sistema (CPU, memória, disco, rede)
- containers Docker (lista + stats — sem exec, sem start/stop ainda)
- serviços systemd (lista + status — sem restart ainda)
- processos pm2 (lista + status)
- VPS / domínios Hostinger (chamadas read-only)

O container *pode* fazer mais (monta `docker.sock` e roda `privileged`), então versões futuras podem adicionar operações de escrita. Se você estender o código, trate qualquer endpoint de escrita como operação privilegiada e adicione re-autenticação.

### 4. Reportar vulnerabilidade

Se você encontrar uma vulnerabilidade, **não abra issue pública no GitHub.** Mande email privado pro mantenedor (perfil do [@AlexandreAlan](https://github.com/AlexandreAlan)).

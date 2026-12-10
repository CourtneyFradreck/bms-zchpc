# ZCHPC Board Management Portal — VM Deployment Guide

Step-by-step instructions for deploying **ZCHPC Board Management Portal (`bms-zchpc`)** to the Ubuntu VM (`bms`) at **`https://board.hpc.ac.zw`**.

**Prerequisites already completed on the VM:**
- Ubuntu 24.04 LTS with SSH access
- Docker Engine and Docker Compose plugin installed and running

---

## 1. Clone the Repository

SSH into the VM and clone the project into `/opt/bms-zchpc`:

```bash
sudo mkdir -p /opt/bms-zchpc
sudo chown "$USER":"$USER" /opt/bms-zchpc
git clone https://github.com/CourtneyFradreck/bms-zchpc.git /opt/bms-zchpc
cd /opt/bms-zchpc
```

---

## 2. Configure Firewall & DNS

### Firewall (UFW)
Allow SSH, HTTP (port 80 — required for Let's Encrypt ACME challenges and HTTP→HTTPS redirects), and HTTPS (port 443). Ports `3000` (app) and `5432` (PostgreSQL) remain bound to `127.0.0.1` in `docker-compose.yml` and are not exposed publicly.

```bash
sudo ufw allow OpenSSH
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
sudo ufw status
```

### DNS
Ensure an `A` record exists for **`board.hpc.ac.zw`** pointing to the VM's public IP address before starting Caddy so automatic Let's Encrypt TLS certificate issuance succeeds.

Verify DNS propagation from the VM:

```bash
dig +short board.hpc.ac.zw
```

---

## 3. Configure `.env` for Production

Copy the template and generate **three** independent 256-bit secrets:

```bash
cp .env.example .env
echo "SESSION_SECRET:        $(openssl rand -hex 32)"
echo "SERVER_SIGNING_SECRET: $(openssl rand -hex 32)"
echo "POSTGRES_PASSWORD:     $(openssl rand -hex 32)"
```

Edit `.env` (`nano .env`) and set the required production variables:

```env
NODE_ENV=production
DOMAIN=board.hpc.ac.zw
ACME_EMAIL=ctaga@hpc.ac.zw
ALLOWED_ORIGIN=https://board.hpc.ac.zw
APP_BASE_URL=https://board.hpc.ac.zw

SESSION_SECRET=<paste first generated hex>
SERVER_SIGNING_SECRET=<paste second generated hex>
POSTGRES_PASSWORD=<paste third generated hex>

ADMIN_EMAIL=admin@zchpc.ac.zw
ORG_NAME=Zimbabwe Center for Higher Performance Computing
```

> **Important checks:**
> - Ensure `DEMO_MODE` remains **commented out** (`# DEMO_MODE=true`).
> - Production refuses to boot with the default database password (`openboard`) or without `SERVER_SIGNING_SECRET` (minimum 32 characters).
> - Back up `SERVER_SIGNING_SECRET` in an offline vault / password manager **separately** from your database backups. Losing it prevents unwrapping the server signing key; storing it alongside DB backups weakens tamper-evidence.

*(Optional)* To enable outbound password-reset and invite emails instead of logging reset links to stdout, also configure `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, and `SMTP_FROM` in `.env`.

Lock down file permissions on `.env`:

```bash
chmod 600 .env
```

---

## 4. Build and Start the Production Stack

```bash
docker compose --profile production up -d --build
```

This builds the application image and starts three services:
- **`db`** — PostgreSQL 16 (`db-data` volume)
- **`app`** — Express API, Socket.IO, and static React SPA (`uploads` volume)
- **`caddy`** — Reverse proxy on ports 80/443 with automatic Let's Encrypt TLS for `board.hpc.ac.zw`

Confirm all three containers are running and healthy:

```bash
docker compose --profile production ps
```

If HTTPS doesn't come up immediately, check Caddy's logs for ACME/DNS messages:

```bash
docker compose --profile production logs -f caddy
```

---

## 5. First-Boot Admin Login & 2FA

Retrieve the generated one-time admin password and record the server signing key fingerprint:

```bash
docker compose logs app | grep -E "One-time password|fingerprint"
```

1. Open **`https://board.hpc.ac.zw`** in your browser.
2. Sign in as **`admin@zchpc.ac.zw`** using the one-time password.
3. Set a strong permanent password when prompted.
4. Enroll **TOTP 2FA** (authenticator app) immediately and store your recovery codes securely.

---

## 6. Daily Database Backups

Create a backup directory and test a manual PostgreSQL dump:

```bash
mkdir -p /opt/bms-backups
docker compose exec -T db pg_dump -U openboard openboard | gzip > "/opt/bms-backups/bms-$(date +%F).sql.gz"
```

To automate daily backups at 02:00 (keeping the last 30 days), open crontab (`crontab -e`) and add:

```cron
0 2 * * * cd /opt/bms-zchpc && docker compose exec -T db pg_dump -U openboard openboard | gzip > /opt/bms-backups/bms-$(date +\%F).sql.gz && find /opt/bms-backups -name 'bms-*.sql.gz' -mtime +30 -delete
```

Copy backups off-host regularly (and encrypt them if stored externally, e.g., with `gpg` or `age`). Never store `SERVER_SIGNING_SECRET` in the same location as the database dumps.

---

## 7. Upgrading Later

```bash
cd /opt/bms-zchpc
# 1. Take a fresh DB backup first
docker compose exec -T db pg_dump -U openboard openboard | gzip > "/opt/bms-backups/pre-upgrade-$(date +%F-%H%M).sql.gz"

# 2. Pull updates and rebuild (SQL migrations run automatically at boot)
git pull
docker compose --profile production up -d --build
```

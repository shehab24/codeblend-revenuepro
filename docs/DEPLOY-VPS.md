# Deploying CodeBlend to a VPS

The app runs as a normal Node.js server (`next start`) behind nginx, kept alive by PM2.
The database stays on Neon: nothing about it changes.

Files used: `.env.example`, `ecosystem.config.cjs`, `deploy/nginx/codeblend.conf`, `deploy/deploy.sh`.

---

## 1. Server setup (once)

Ubuntu 22.04/24.04, at least 2 GB RAM (the build needs it; add swap on 1 GB servers).

```bash
# Node.js 22 LTS, git, nginx, certbot
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs git nginx certbot python3-certbot-nginx
sudo npm install -g pm2

# Firewall: only SSH and web traffic in (keeps the app's port 3000 private)
sudo ufw allow OpenSSH && sudo ufw allow 'Nginx Full' && sudo ufw --force enable

# Optional: 2 GB swap if the server has 1–2 GB RAM
sudo fallocate -l 2G /swapfile && sudo chmod 600 /swapfile && sudo mkswap /swapfile && sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
```

## 2. Get the code

```bash
sudo mkdir -p /var/www && sudo chown $USER /var/www && cd /var/www
git clone git@github.com:shehab24/codeblend-revenuepro.git codeblend
cd codeblend
```
(Add the server's SSH key to GitHub first: `ssh-keygen -t ed25519`, then paste `~/.ssh/id_ed25519.pub` into GitHub → Settings → SSH keys, or as a read-only Deploy key on the repo.)

## 3. Environment variables

```bash
cp .env.example .env
nano .env
```
Copy the values from your local `.env` / Vercel → Project → Settings → Environment Variables.
- `DATABASE_URL`: your current Neon string (see section 6).
- `JWT_SECRET`, `CRON_SECRET`, `CONTENT_API_KEY`: use the same values as on Vercel if they exist there, otherwise make new ones with `openssl rand -hex 32`. **Keep `JWT_SECRET` the same as on Vercel**, or existing logins in the WordPress plugin / apps stop working.
- License key: copy `keys/private_key.pem` from your computer to the same path on the server:
  `scp keys/private_key.pem user@SERVER:/var/www/codeblend/keys/` (create the `keys` folder first), or paste it into `LICENSE_PRIVATE_KEY`.

## 4. Build and start

```bash
./deploy/deploy.sh          # install, build, start with PM2
pm2 startup                 # prints one command: run it, so the app starts after reboots
pm2 save
curl -I http://127.0.0.1:3000/en    # should answer 200
```

## 5. nginx and HTTPS

```bash
sudo cp deploy/nginx/codeblend.conf /etc/nginx/sites-available/codeblend
sudo ln -s /etc/nginx/sites-available/codeblend /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl reload nginx
```

**Test before switching DNS:** on your computer, add `SERVER_IP codeblend.co` to `/etc/hosts`
(Windows: `C:\Windows\System32\drivers\etc\hosts`), open http://codeblend.co, check the
homepage, log in, open an invoice. Remove the line afterwards.

**Switch DNS** (where codeblend.co is managed): point `codeblend.co`, `www` and `pay` A records
to the server IP (remove the Vercel records). When DNS has moved (`dig +short codeblend.co`
shows your IP):

```bash
sudo certbot --nginx -d codeblend.co -d www.codeblend.co -d pay.codeblend.co
```

Keep the Vercel project for a few days as a fallback, then remove the domain from it.

**Recommended: Cloudflare in front.** Free SSL/CDN, and it sends the visitor's country
(`cf-ipcountry`), which the site uses to open `/bn` for Bangladesh. Without it, everyone lands
on `/en` first (on Vercel this came from Vercel's own header). With Cloudflare, set SSL mode to
"Full (strict)".

## 6. The Neon database

**Nothing to migrate.** Neon is a hosted Postgres reachable from anywhere, so the VPS uses the
same database as Vercel does today:

1. Neon dashboard → your project → **Connect** → copy the connection string
   (or use the `DATABASE_URL` from your local `.env`, it's the same database).
2. Put it in the server's `.env` as `DATABASE_URL`. It must end with `?sslmode=require`.
3. Schema is already up to date (the Testimonial and BlogPost tables exist). For future schema
   changes, run once from your computer or the server:
   ```bash
   npx prisma db push
   ```

Good to know:
- **Region:** your Neon database is in **US East (N. Virginia)**. Every page queries it, so put
  the VPS in **US East** too (e.g. New York / Ashburn / Virginia on Hetzner, DigitalOcean,
  Vultr). A VPS in Asia or Europe adds 100–250 ms to each database query.
- **Free tier sleep:** Neon's free compute sleeps after 5 minutes idle; the first request after
  that is ~0.5–1 s slower. Normal; paid plans can turn it off.
- **Backups:** Neon keeps restore points (24 h on free). For your own copies:
  `pg_dump "$DATABASE_URL" -Fc -f codeblend-$(date +%F).dump`
- **Later, moving the database onto the VPS** (optional): install Postgres 16, then
  `pg_dump "NEON_URL" -Fc -f neon.dump` and `pg_restore -d "LOCAL_URL" --no-owner neon.dump`,
  and change `DATABASE_URL`. Not needed now.

## 7. Scheduled jobs (were Vercel Cron)

```bash
crontab -e
```
```cron
# CodePay: expire unpaid checkouts, retry webhooks (every minute)
* * * * * curl -fsS "http://127.0.0.1:3000/api/v1/cron/codepay-webhooks?secret=YOUR_CRON_SECRET" >/dev/null
# Inactive-user reminder emails (daily 09:00 server time)
0 9 * * * curl -fsS "http://127.0.0.1:3000/api/v1/cron/inactive-reminder?secret=YOUR_CRON_SECRET" >/dev/null
```
Use the same `CRON_SECRET` as in `.env`. If Vercel ran these jobs from the dashboard or an
outside cron service (e.g. cron-job.org), turn those off after the switch so they don't run twice.

## 8. Services that point at the domain

The domain stays `codeblend.co`, so most things keep working. Check:
- **Clerk:** Dashboard → Domains: production domain `codeblend.co` (unchanged). Nothing to do.
- **bKash / payment callbacks, CodePay webhooks:** they use `https://codeblend.co/...` and
  `pay.codeblend.co`; they keep working once DNS points at the VPS.
- **Resend / email:** unchanged.

## 9. Updating the site later

Push to `master` on GitHub, then on the server:
```bash
cd /var/www/codeblend && ./deploy/deploy.sh
```
Logs: `pm2 logs codeblend` · status: `pm2 status` · restart: `pm2 restart codeblend`.

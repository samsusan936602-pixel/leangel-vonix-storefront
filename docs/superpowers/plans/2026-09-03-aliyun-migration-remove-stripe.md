# 阿里云迁移与 Stripe 移除实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or **superpowers:executing-plans** to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 将 LEANGEL VONIX 静态站点部署到阿里云 `47.252.86.84`，完整移除旧 Stripe 接入，并通过 `voneliace.com` 完成 HTTPS 验收。

**Architecture:** Next.js static export 由 Nginx 提供；删除 Stripe 前端嵌入结账、Node API、Webhook、回跳页和环境变量，结账恢复为现有浏览器本地订单请求流程。部署先备份，再原子替换静态目录并配置 Let's Encrypt。

**Tech Stack:** Next.js 15、React 19、TypeScript、Vitest、Node.js、Nginx、Certbot、Alibaba Cloud Linux 3。

---

### Task 1: 移除本地 Stripe 实现

**Files:** Modify `src/components/checkout-form.tsx`, `src/components/checkout-form.test.tsx`, `package.json`, `.env.example`, `deploy/nginx-voneliace.conf`; delete `src/app/checkout/return/page.tsx`, `server/stripe-api.mjs`, `server/stripe-checkout.mjs`, `server/stripe-checkout.test.mjs`; create `scripts/stripe-removal-audit.mjs`.

- [ ] **Step 1: Save known-good pre-Stripe files**

```powershell
git show HEAD~2:src/components/checkout-form.tsx | Set-Content -NoNewline "$env:TEMP\checkout-form.before-stripe.tsx"
git show HEAD~2:src/components/checkout-form.test.tsx | Set-Content -NoNewline "$env:TEMP\checkout-form.test.before-stripe.tsx"
```

Expected: both temporary files exist and contain the browser-local checkout flow.

- [ ] **Step 2: Restore checkout and remove Stripe-only files**

```powershell
Copy-Item "$env:TEMP\checkout-form.before-stripe.tsx" "src\components\checkout-form.tsx" -Force
Copy-Item "$env:TEMP\checkout-form.test.before-stripe.tsx" "src\components\checkout-form.test.tsx" -Force
```

Use `apply_patch` to delete the four Stripe-only files, remove `stripe:api` from `package.json`, remove Stripe/Brevo variables from `.env.example`, and remove `location /api/stripe/` from Nginx config.

- [ ] **Step 3: Add removal audit**

Create `scripts/stripe-removal-audit.mjs` that recursively reads `src`, `server`, `deploy`, `package.json`, and `.env.example`, exits 1 when any case-insensitive match of `stripe`, `STRIPE_`, `BREVO_API_KEY`, `api/stripe`, or `js.stripe.com` is found, and otherwise prints `Stripe removal audit passed.`.

- [ ] **Step 4: Verify and commit**

```powershell
npm test -- src/components/checkout-form.test.tsx src/lib/checkout.test.ts src/lib/commerce.test.ts
node scripts/stripe-removal-audit.mjs
git diff --check
git add src/components/checkout-form.tsx src/components/checkout-form.test.tsx src/app/checkout/return/page.tsx server/stripe-api.mjs server/stripe-checkout.mjs server/stripe-checkout.test.mjs scripts/stripe-removal-audit.mjs package.json .env.example deploy/nginx-voneliace.conf
git commit -m "chore: remove Stripe payment integration"
```

Expected: focused tests pass, audit prints its success line, and one removal commit is created.

### Task 2: Build the release

**Files:** Read `next.config.ts`, `src/data/public-catalog.json`, generated `out/`.

- [ ] **Step 1:** Run `npm test`; expect exit 0 and zero failed tests.
- [ ] **Step 2:** Run `npm run typecheck`; expect exit 0 and no TypeScript errors.
- [ ] **Step 3:** Run `npm run build`; expect Next.js export and catalog bundle audit to pass.
- [ ] **Step 4:** Run `rg -n -i "stripe|brevo|api/stripe" out package.json .env.example deploy server src`; expect no matches.

### Task 3: Prepare Alibaba Cloud and remove old runtime

**Server paths:** backup `/var/backups/voneliace/`; web root `/var/www/voneliace.com`; Nginx `/etc/nginx/conf.d/voneliace.com.conf`.

- [ ] **Step 1: Confirm target**

```powershell
$aliyunKey = Join-Path $env:TEMP 'voneliace-aliyun-web-codex.pem'
ssh -o BatchMode=yes -o StrictHostKeyChecking=no -o ConnectTimeout=12 -i $aliyunKey root@47.252.86.84 "hostname; cat /etc/os-release; systemctl is-active nginx 2>/dev/null || true; ss -lntp | grep -E ':80|:443' || true"
```

Expected: the target reports Alibaba Cloud Linux 3.

- [ ] **Step 2: Install required packages**

Run on the server: `dnf install -y nginx certbot python3-certbot-nginx tar curl rsync`. Expect successful installation.

- [ ] **Step 3: Create a non-overwriting rollback backup**

```bash
stamp=$(date +%Y%m%d%H%M%S)
install -d -m 700 /var/backups/voneliace
if [ -d /var/www/voneliace.com ]; then tar -czf "/var/backups/voneliace/pre-migration-web-$stamp.tgz" -C /var/www/voneliace.com .; fi
if [ -f /etc/nginx/conf.d/voneliace.com.conf ]; then cp -a /etc/nginx/conf.d/voneliace.com.conf "/var/backups/voneliace/pre-migration-nginx-$stamp.conf"; fi
if [ -f /etc/systemd/system/voneliace-stripe-api.service ]; then cp -a /etc/systemd/system/voneliace-stripe-api.service "/var/backups/voneliace/pre-migration-stripe-service-$stamp"; fi
find /var/backups/voneliace -maxdepth 1 -type f -printf '%f\n'
```

Expected: a timestamped backup is listed before deletion.

- [ ] **Step 4: Remove old Stripe runtime**

```bash
systemctl disable --now voneliace-stripe-api.service 2>/dev/null || true
rm -f /etc/systemd/system/voneliace-stripe-api.service
rm -rf /opt/voneliace-api
rm -f /etc/voneliace/stripe.env
systemctl daemon-reload
```

Expected: no Stripe unit, directory, env file, or port 3002 remains.

### Task 4: Deploy static site, Nginx, and HTTPS

- [ ] **Step 1: Upload the built artifact**

```powershell
$stamp = Get-Date -Format yyyyMMddHHmmss
$archive = Join-Path $env:TEMP "voneliace-static-$stamp.tgz"
tar -czf $archive out
scp -i (Join-Path $env:TEMP 'voneliace-aliyun-web-codex.pem') $archive root@47.252.86.84:/tmp/
```

Expected: scp exits 0 and the exact archive exists on the server.

- [ ] **Step 2: Extract to staging and replace the web root**

On the server, select the newest uploaded archive and derive its staging directory:

```bash
archive=$(find /tmp -maxdepth 1 -type f -name 'voneliace-static-*.tgz' -printf '%T@ %p\n' | sort -nr | head -n 1 | cut -d' ' -f2-)
stamp=$(basename "$archive" .tgz | sed 's/^voneliace-static-//')
stage=/tmp/voneliace-static-$stamp
rm -rf "$stage"
mkdir -p "$stage"
tar -xzf "$archive" -C "$stage"
mkdir -p /var/www/voneliace.com
rsync -a --delete "$stage/out/" /var/www/voneliace.com/
```

Expected: `/var/www/voneliace.com/index.html` and route files exist.

- [ ] **Step 3: Configure Nginx**

Copy `deploy/nginx-voneliace.conf` to `/etc/nginx/conf.d/voneliace.com.conf`. Before certificate issuance, use an HTTP-only ACME server block; after the certificate exists, enable the repository HTTPS config. Run `nginx -t` before each reload.

- [ ] **Step 4: Switch DNS and issue certificate**

Verify both A records resolve to `47.252.86.84`, then run on the server:

```bash
certbot --nginx --non-interactive --agree-tos --register-unsafely-without-email -d voneliace.com -d www.voneliace.com
nginx -t
systemctl enable --now nginx
systemctl reload nginx
```

Expected: certificate installation succeeds and Nginx is active.

### Task 5: Verify the complete deployment

- [ ] **Step 1:** Request `http://voneliace.com`, `https://voneliace.com`, `https://www.voneliace.com`, `/shop`, `/cart`, `/checkout`, and `/contact`; expect HTTP redirect and HTTPS status 200.
- [ ] **Step 2:** Inspect `https://voneliace.com/shop`; expect USD/$ currency markers and no non-USD marker.
- [ ] **Step 3:** Request the former Stripe paths; expect unavailable/non-200 responses.
- [ ] **Step 4:** On the server verify `systemctl is-active nginx`, no active `voneliace-stripe-api.service`, no listener on 3002, and no Stripe/Brevo reference under `/etc/nginx`, `/etc/systemd/system`, `/etc/voneliace`, `/opt`, or the web root.
- [ ] **Step 5:** Run `curl.exe -sS -I https://voneliace.com` and `curl.exe -sS -I https://www.voneliace.com`; expect valid HTTPS responses without certificate errors, then record `git status --short`.

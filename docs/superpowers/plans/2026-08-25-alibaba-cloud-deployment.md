# Alibaba Cloud Deployment Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Deploy the existing Next.js storefront from this workspace to the Alibaba Cloud Linux server at `47.90.141.239` and verify the live site.

**Architecture:** Build the Next.js application locally, transfer the production bundle and required runtime files over SSH, run it as a systemd service on port 3000, and expose it through Nginx on ports 80/443. Preserve the existing application environment variables by creating or updating a root-owned environment file without printing secret values.

**Tech Stack:** Next.js 15, Node.js/npm, systemd, Nginx, Certbot, Alibaba Cloud Linux 3.

---

### Task 1: Establish safe server access

**Files:**
- Read: `C:\Users\app\Desktop\新建文件夹\阿里云密钥\web.pem`

- [ ] **Step 1: Probe the two allowed SSH ports with the supplied key**

Run PowerShell `ssh` using user `root`, `BatchMode=yes`, and `StrictHostKeyChecking=no` against ports `10022` and `22`; accept only a command that returns the remote OS and hostname.

- [ ] **Step 2: Inspect the remote runtime without changing state**

Run `uname -a`, `/etc/os-release`, `node --version`, `npm --version`, `systemctl is-active nginx`, `systemctl is-active langorace`, and `df -h /` through the working SSH port.

### Task 2: Validate the local release

**Files:**
- Read: `package.json`, `package-lock.json`, `next.config.mjs`, `src/`, `public/`

- [ ] **Step 1: Run the existing test and typecheck suites**

Run `npm test` and `npm run typecheck`; stop if either exits non-zero.

- [ ] **Step 2: Build the production release locally**

Run `npm run build` with the existing public Stripe/site variables available in the local environment; keep `.next/cache` out of the deployment archive.

### Task 3: Transfer and activate the release

**Files:**
- Create on server: `/var/www/langorace`
- Create on server: `/etc/langorace.env` (root-owned, mode 600)
- Create on server: `/etc/systemd/system/langorace.service`

- [ ] **Step 1: Upload the release archive**

Use `scp` with `web.pem` to copy a local archive containing `.next`, `src`, `public`, package manifests, Next config, TypeScript config, and the required runtime dependencies to `/tmp/langorace-release.tar.gz`.

- [ ] **Step 2: Install runtime dependencies and service configuration**

Use the server's existing Node/npm when compatible; otherwise install the minimum supported Node.js runtime using the system package manager. Configure systemd to load `/etc/langorace.env`, run `npm run start -- --hostname 127.0.0.1 --port 3000`, restart on failure, and start after the network is online.

- [ ] **Step 3: Configure Nginx and HTTPS**

Proxy `langorace.com` and `www.langorace.com` to `127.0.0.1:3000`, preserve forwarded host/protocol headers, and obtain or reuse a Let's Encrypt certificate. Keep HTTP available for ACME and redirect ordinary HTTP traffic to HTTPS after certificate issuance.

- [ ] **Step 4: Start and inspect the service**

Run `systemctl daemon-reload`, `systemctl enable --now langorace`, `nginx -t`, and inspect recent `journalctl -u langorace` output without printing environment values.

### Task 4: Verify the public deployment

**Files:**
- Create outside the repository: `C:\Users\app\AppData\Local\Temp\langorace-alibaba-home.png`

- [ ] **Step 1: Verify HTTP endpoints**

Check `https://langorace.com/`, `/robots.txt`, `/sitemap.xml`, `/api/stripe/checkout`, and the support/contact page with `curl` or PowerShell web requests; verify status codes and meaningful response content.

- [ ] **Step 2: Run the browser smoke flow**

Use Playwright to load the production home page, confirm no framework error overlay, open a product, add it to the cart, open checkout, and capture a screenshot of the rendered result.

- [ ] **Step 3: Record remaining risks**

Report any DNS propagation, certificate, missing environment variable, or payment/webhook limitation separately; do not claim deployment complete until the fresh checks above pass.

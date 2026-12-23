# Deploy Runbook — Cloudflare

**Goal:** ship the frontend to Pages and the API to Workers with D1, R2 and KV.

---

## 0. Prerequisites

- Cloudflare account with the school domain (or `smkkj.pages.dev` for a preview).
- Node 22+ and `corepack`.
- `wrangler` logged in: `corepack pnpm exec wrangler login`.
- The repo at `P - SMKKJ`, build green.

---

## 1. One-time resources

```sh
cd "C:\document\UIement\P - SMKKJ"

corepack pnpm exec wrangler d1 create smkkj
corepack pnpm exec wrangler r2 bucket create smkkj-media
corepack pnpm exec wrangler kv namespace create CACHE
corepack pnpm exec wrangler pages project create smkkj --production-branch main
```

Copy the returned D1 `database_id` and KV `id` into `wrangler.toml`.

---

## 2. Secrets

```sh
corepack pnpm exec wrangler secret put SEED_ADMIN_EMAIL
corepack pnpm exec wrangler secret put SEED_ADMIN_PASSWORD
corepack pnpm exec wrangler secret put SESSION_SECRET
corepack pnpm exec wrangler secret put IC_HASH_PEPPER
```

Rules:

- The seed password is used **once**, when `admin_users` is empty. Change it after first login.
- `SESSION_SECRET` and `IC_HASH_PEPPER` are 32+ random bytes. Never reuse them across environments.
- Local values live in `.dev.vars`, which is gitignored.

---

## 3. Local full stack

Terminal 1 — API:

```sh
corepack pnpm exec wrangler dev --local --port 8787
```

Terminal 2 — frontend:

```sh
corepack pnpm dev
```

Set `VITE_API_BASE=http://localhost:8787` in `.env.local` if you want the UI to call the API. Without it, the UI falls back to the local mock data.

Apply migrations locally:

```sh
corepack pnpm exec wrangler d1 migrations apply smkkj --local
```

---

## 4. Deploy

```sh
# API
corepack pnpm exec wrangler d1 migrations apply smkkj --remote
corepack pnpm exec wrangler deploy

# Frontend
corepack pnpm build
corepack pnpm exec wrangler pages deploy dist --project-name smkkj
```

Pages uses `public/_redirects` (`/* /index.html 200`) for SPA routing. Confirm it is in `dist/`.

---

## 5. Domain

1. Pages → `smkkj` → Custom domains → add `smkkj.edu.my` (or the chosen domain).
2. Add the CNAME/A records Cloudflare shows.
3. Workers → `smkkj-api` → Settings → Triggers → add `api.smkkj.edu.my` (or a route `/api/*` on the same domain).
4. If the API is on the same domain, set `VITE_API_BASE=""` and build again.
5. Force HTTPS. Enable HSTS after the certificate is active.

---

## 6. Smoke tests (must all pass)

| Check | Expected |
|---|---|
| `GET /` | 200, landing renders, no console errors |
| `GET /dashboard` | 200, charts render, `Data demo` chip |
| `GET /datafilter` | 200, zero outbound requests after load |
| `GET /spdk` | 200, demo student can complete a ballot |
| `GET /admin` | redirects to `/admin/login` |
| Login with seed | 200, cookie set, `/admin` renders |
| Edit a link in `/admin/pautan` | landing reflects it after reload |
| `GET /api/public/links` | 6 rows, no auth |
| `GET /api/public/metrics` | only `approved = 1` rows |
| `POST /api/spdk/register` twice | same receipt |
| 404 route | branded 404, not a blank screen |

Run the local harness first:

```sh
corepack pnpm shots / /dashboard /datafilter /spdk /organisasi /hubungi /admin/login /nope
node scripts/audit.mjs
```

---

## 7. Rollback

- **Frontend:** Pages keeps every deployment. Deployments → pick the previous one → `Rollback`.
- **API:** `wrangler deployments list`, then `wrangler rollback <id>`.
- **Database:** D1 has time-travel. `wrangler d1 time-travel restore smkkj --timestamp <iso>`.

Test the rollback once before launch. A rollback you have never run is a rumour.

---

## 8. Monitoring

- Workers → Metrics: requests, errors, CPU time.
- D1 → Insights: query latency, rows read.
- Pages → Analytics: Core Web Vitals.
- Set an alert on Worker 5xx > 1% for 5 minutes.
- D1 backup: `wrangler d1 export smkkj --remote --output backup.sql` on a schedule.

---

## 9. Cost sketch (school scale)

| Item | Assumption | Monthly |
|---|---|---|
| Pages | static, 100k requests | free |
| Workers | 100k requests, low CPU | free tier |
| D1 | < 5 GB, < 25M reads | free tier |
| R2 | 2 GB media, 10k reads | cents |
| Domain | `.edu.my` or `.my` | annual |

The expensive part is video. Keep hero clips under 6 MB each, or use Cloudflare Stream if seeking matters.

---

## 10. Go-live checklist

- [ ] Build green, `tsc` clean.
- [ ] `audit.mjs` has zero contrast blockers on public pages.
- [ ] No `Data demo` row published as approved.
- [ ] No staff name without consent.
- [ ] No raw student IC in D1.
- [ ] `/datafilter` network-silence test passes.
- [ ] Admin seed password changed.
- [ ] Privacy notice at `/dasar-privasi`.
- [ ] 404, 500 and offline states checked.
- [ ] Rollback tested.
- [ ] The Pengetua has seen it.

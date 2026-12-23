# Backend Contract — Cloudflare (Wave 3)

**Status:** plan, not implemented. **Owner:** W11. **Depends on:** W7–W10 contracts.

---

## 1. Topology

```text
Browser
  ├── Cloudflare Pages        static SPA, hashed assets, 1y cache
  ├── Worker /api/*           Hono router
  │     ├── D1                relational data
  │     ├── R2                hero media, images
  │     └── KV                public read cache, 60s TTL
  └── Web Worker              DataFilter engine — never leaves the device
```

One Worker, one D1 database, one R2 bucket. No queue, no Durable Object in v1.

---

## 2. D1 schema

```sql
PRAGMA foreign_keys = ON;

CREATE TABLE portal_links (
  id             TEXT PRIMARY KEY,
  title          TEXT NOT NULL,
  description    TEXT NOT NULL DEFAULT '',
  url            TEXT NOT NULL,
  image_key      TEXT NOT NULL DEFAULT '',
  image_position TEXT NOT NULL DEFAULT '50% 50%',
  category       TEXT NOT NULL CHECK (category IN ('kurikulum','hem','kokurikulum','sks','pibg','elearning')),
  sort           INTEGER NOT NULL DEFAULT 0,
  visible        INTEGER NOT NULL DEFAULT 1,
  updated_by     TEXT,
  updated_at     TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE team_members (
  id              TEXT PRIMARY KEY,
  name            TEXT NOT NULL,
  role            TEXT NOT NULL,
  team            TEXT,
  image_key       TEXT NOT NULL DEFAULT '',
  bio             TEXT,
  tags_json       TEXT NOT NULL DEFAULT '[]',
  links_json      TEXT NOT NULL DEFAULT '[]',
  tone            INTEGER NOT NULL DEFAULT 1 CHECK (tone BETWEEN 1 AND 5),
  consent_on_file INTEGER NOT NULL DEFAULT 0,
  sort            INTEGER NOT NULL DEFAULT 0,
  visible         INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE achievements (
  id         TEXT PRIMARY KEY,
  category   TEXT NOT NULL CHECK (category IN ('akademik','kokurikulum','sekolah','anugerah')),
  year       INTEGER NOT NULL,
  title      TEXT NOT NULL,
  detail     TEXT NOT NULL DEFAULT '',
  level      TEXT NOT NULL CHECK (level IN ('sekolah','daerah','negeri','kebangsaan','antarabangsa')),
  approved   INTEGER NOT NULL DEFAULT 0,
  sort       INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE timeline_events (
  id     TEXT PRIMARY KEY,
  year   INTEGER NOT NULL,
  title  TEXT NOT NULL,
  detail TEXT NOT NULL DEFAULT '',
  sort   INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE metric_snapshots (
  id         TEXT PRIMARY KEY,
  period     TEXT NOT NULL,
  scope      TEXT NOT NULL CHECK (scope IN ('school','form','gender','race','religion','teacher','attendance')),
  key        TEXT NOT NULL,
  value      REAL NOT NULL,
  unit       TEXT NOT NULL CHECK (unit IN ('count','percent')),
  source     TEXT NOT NULL,
  approved   INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX idx_metrics_period_scope ON metric_snapshots (period, scope);

CREATE TABLE spdk_units (
  id         TEXT PRIMARY KEY,
  category   TEXT NOT NULL CHECK (category IN ('uniform','kelab','sukan')),
  name       TEXT NOT NULL,
  teacher    TEXT NOT NULL DEFAULT '',
  day        TEXT NOT NULL DEFAULT '',
  time       TEXT NOT NULL DEFAULT '',
  venue      TEXT NOT NULL DEFAULT '',
  quota      INTEGER NOT NULL CHECK (quota >= 0),
  taken      INTEGER NOT NULL DEFAULT 0 CHECK (taken >= 0),
  gender     TEXT NOT NULL DEFAULT 'any' CHECK (gender IN ('L','P','any')),
  forms_json TEXT NOT NULL DEFAULT '[]',
  ppki_ok    INTEGER NOT NULL DEFAULT 1,
  visible    INTEGER NOT NULL DEFAULT 1,
  CHECK (taken <= quota)
);

CREATE TABLE spdk_registrations (
  id              TEXT PRIMARY KEY,
  student_ic_hash TEXT NOT NULL,
  student_name    TEXT NOT NULL,
  form            INTEGER NOT NULL,
  class           TEXT NOT NULL,
  unit_id         TEXT NOT NULL REFERENCES spdk_units(id) ON DELETE CASCADE,
  category        TEXT NOT NULL,
  preference      INTEGER NOT NULL CHECK (preference BETWEEN 1 AND 3),
  status          TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','assigned','waitlist','rejected')),
  receipt         TEXT NOT NULL UNIQUE,
  created_at      TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (student_ic_hash, unit_id),
  UNIQUE (student_ic_hash, category, preference)
);

CREATE INDEX idx_spdk_reg_receipt ON spdk_registrations (receipt);
CREATE INDEX idx_spdk_reg_unit ON spdk_registrations (unit_id, status);

CREATE TABLE admin_users (
  id            TEXT PRIMARY KEY,
  email         TEXT NOT NULL UNIQUE,
  name          TEXT NOT NULL,
  role          TEXT NOT NULL CHECK (role IN ('owner','admin','editor','teacher','viewer')),
  password_hash TEXT NOT NULL,
  salt          TEXT NOT NULL,
  active        INTEGER NOT NULL DEFAULT 1,
  created_by    TEXT,
  created_at    TEXT NOT NULL DEFAULT (datetime('now')),
  last_login    TEXT
);

CREATE TABLE sessions (
  token_hash TEXT PRIMARY KEY,
  user_id    TEXT NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX idx_sessions_user ON sessions (user_id);

CREATE TABLE audit_log (
  id          TEXT PRIMARY KEY,
  actor_id    TEXT,
  action      TEXT NOT NULL,
  entity      TEXT NOT NULL,
  entity_id   TEXT,
  before_json TEXT,
  after_json  TEXT,
  ip_hash     TEXT,
  created_at  TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX idx_audit_created ON audit_log (created_at DESC);
```

**Never store a raw student IC.** `student_ic_hash` is `HMAC-SHA256(IC_HASH_PEPPER, normalised IC)`.

---

## 3. API

### Public

```text
GET  /api/public/links                       -> PortalLink[]
GET  /api/public/metrics?period=2026         -> MetricSnapshot[]
GET  /api/public/team                        -> TeamMember[] (consent only)
GET  /api/public/spdk/units?form=3&gender=L  -> SpdkUnit[] (eligible + quota)
```

Responses are `cache-control: public, max-age=60` and cached in KV. Only `approved = 1` metrics are returned publicly.

### Auth

```text
POST /api/auth/login    { email, password } -> 200 { user } + Set-Cookie
POST /api/auth/logout                       -> 204
GET  /api/auth/me                           -> 200 { user } | 401
```

Cookie: `smkkj_session`, `HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=28800`.
Token: 32 random bytes, stored as SHA-256 hash in `sessions`.

### Admin (role-gated)

```text
POST   /api/admin/links              owner|admin|editor
PUT    /api/admin/links/:id          owner|admin|editor
DELETE /api/admin/links/:id          owner|admin
POST   /api/admin/metrics/import     owner|admin   (CSV body -> aggregate preview)
POST   /api/admin/metrics/publish    owner|admin
POST   /api/admin/spdk/windows       owner|admin
POST   /api/admin/spdk/assign        owner|admin   (run the ballot)
PATCH  /api/admin/spdk/units/:id     owner|admin
GET    /api/admin/spdk/export        owner|admin   (?unit=...)
POST   /api/admin/accounts           owner
PATCH  /api/admin/accounts/:id       owner
GET    /api/admin/audit              owner|admin|viewer
```

Every mutation writes an `audit_log` row with `before_json` / `after_json`.

### SPDK

```text
POST /api/spdk/verify    { ic, name, class }     -> { student } | 404
POST /api/spdk/register  { choices: [{unitId, category, preference}] } -> { receipt }
GET  /api/spdk/status/:receipt                   -> { status, units[] }
```

`register` is idempotent on `(student_ic_hash, unit_id)`. A double-tap returns the same receipt.

---

## 4. SPDK concurrency

Two modes, selected by the admin window.

**Ballot (default).** No race. Students submit preferences; `POST /api/admin/spdk/assign` runs a deterministic pass:

1. Load pending registrations grouped by student.
2. For each category, sort by `preference`, then by a stable hash of the student IC.
3. Assign while `taken < quota`; else waitlist.
4. Write all assignments in one D1 batch.

**Instant (fallback).** Atomic, no lock:

```sql
UPDATE spdk_units
SET taken = taken + 1
WHERE id = ?1 AND taken < quota AND visible = 1
RETURNING taken, quota;
```

Zero rows = full. The unique constraints block double-booking.

**Capacity math.** D1 is single-writer per database. A registration write is a few milliseconds. 120 students in a burst drain in well under a second. Move to a Durable Object per unit only if a window ever exceeds ~500 concurrent writes.

---

## 5. Auth implementation

- PBKDF2-SHA256, 600,000 iterations, 32-byte random salt, 32-byte derived key, via WebCrypto.
- Compare in constant time.
- Login rate limit: 5 attempts / 15 min per email and per IP. Store counters in KV with TTL.
- CSRF: double-submit token on every mutation (`smkkj_csrf` cookie + `X-CSRF-Token` header).
- Seed owner once, only if `admin_users` is empty:

```ts
if ((await db.prepare('SELECT COUNT(*) AS n FROM admin_users').first<{ n: number }>())?.n === 0) {
  // create owner from SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD
}
```

- No email reset in v1. An owner resets another account's password.

---

## 6. Secrets and environments

| Name | Where |
|---|---|
| `SEED_ADMIN_EMAIL` | `wrangler secret put` |
| `SEED_ADMIN_PASSWORD` | `wrangler secret put` |
| `SESSION_SECRET` | `wrangler secret put` |
| `IC_HASH_PEPPER` | `wrangler secret put` |

Local: `.dev.vars` and `.env.local`, both gitignored. Never commit a secret.

Environments: `local` (`wrangler dev`, local D1), `preview` (Pages preview + preview D1), `production`.

```toml
# wrangler.toml
name = "smkkj-api"
main = "worker/index.ts"
compatibility_date = "2026-12-01"
compatibility_flags = ["nodejs_compat"]

[[d1_databases]]
binding = "DB"
database_name = "smkkj"
database_id = "<id>"

[[r2_buckets]]
binding = "MEDIA"
bucket_name = "smkkj-media"

[[kv_namespaces]]
binding = "CACHE"
id = "<id>"
```

---

## 7. Security headers

```text
Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline';
  img-src 'self' data: blob:; media-src 'self' blob:; font-src 'self'; connect-src 'self';
  frame-ancestors 'none'; base-uri 'self';
Strict-Transport-Security: max-age=31536000; includeSubDomains
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=()
```

The `/datafilter` route gets a stricter policy with `connect-src 'none'` and is asserted by a Playwright test.

---

## 8. Deploy

```sh
# one-time
wrangler d1 create smkkj
wrangler r2 bucket create smkkj-media
wrangler kv namespace create CACHE

# every deploy
wrangler d1 migrations apply smkkj --remote
wrangler deploy
pnpm build && wrangler pages deploy dist --project-name smkkj
```

Rollback: Pages keeps every deployment; the Worker keeps versions. Re-point the domain to the previous deployment. Test rollback once before launch.

---

## 9. Acceptance

- Seeded owner can log in; wrong password is rate-limited.
- Editing a link in `/admin/pautan` changes `/` on the next request.
- `/datafilter` makes zero outbound requests (Playwright proof).
- No raw IC, name, or row-level data in any public response.
- Ballot run on 120 synthetic students completes in < 2s and respects quota + eligibility.
- Audit log has one row per mutation.

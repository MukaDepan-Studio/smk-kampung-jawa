-- SMKKJ D1 schema. Mirrors plans/backend-contract.md section 2 exactly.
-- Every table stores aggregates only: no student rows, no raw IC.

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

-- Additive indexes for the admin tables (no new tables, no new columns).
CREATE INDEX idx_links_sort ON portal_links (sort);
CREATE INDEX idx_spdk_units_category ON spdk_units (category, visible);
CREATE INDEX idx_audit_entity ON audit_log (entity, entity_id);

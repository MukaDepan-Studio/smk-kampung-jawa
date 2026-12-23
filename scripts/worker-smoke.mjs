#!/usr/bin/env node
/**
 * W11 smoke test. Starts nothing: run `wrangler dev --port 8787` (with a local
 * D1 migrated) in another terminal, then `node scripts/worker-smoke.mjs`.
 *
 * Reads `.dev.vars` for the seed credentials, or SMKKJ_EMAIL / SMKKJ_PASSWORD.
 *
 * Equivalent curl sequence:
 *
 *   BASE=http://localhost:8787
 *   curl -s $BASE/api/public/links | jq length                       # 6
 *   curl -s -c cookies.txt -H 'Content-Type: application/json' \
 *     -d "{\"email\":\"$SEED_ADMIN_EMAIL\",\"password\":\"$SEED_ADMIN_PASSWORD\"}" \
 *     $BASE/api/auth/login
 *   curl -s -b cookies.txt $BASE/api/auth/me
 *   curl -s -H 'Content-Type: application/json' -d '{
 *     "ic":"090101-10-1234","name":"Murid Ujian","class":"3A",
 *     "choices":[{"unitId":"kelab-bahasa","category":"kelab","preference":1}]
 *   }' $BASE/api/spdk/register
 *   # run the last call twice: the receipt must not change
 */
import { readFileSync } from 'node:fs';

const BASE = (process.env.SMKKJ_API ?? 'http://localhost:8787').replace(/\/+$/, '');

function readDevVars() {
  const vars = {};
  try {
    const text = readFileSync(new URL('../.dev.vars', import.meta.url), 'utf8');
    for (const line of text.split(/\r?\n/)) {
      const match = /^([A-Z0-9_]+)=(.*)$/.exec(line.trim());
      if (match) vars[match[1]] = match[2];
    }
  } catch {
    // no .dev.vars: fall back to the environment
  }
  return vars;
}

const devVars = readDevVars();
const email = process.env.SMKKJ_EMAIL ?? devVars.SEED_ADMIN_EMAIL ?? 'admin@smkkj.demo';
const password = process.env.SMKKJ_PASSWORD ?? devVars.SEED_ADMIN_PASSWORD ?? '';

const results = [];
function check(name, ok, detail = '') {
  results.push({ name, ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

function cookiesFrom(response) {
  const raw =
    typeof response.headers.getSetCookie === 'function'
      ? response.headers.getSetCookie()
      : [response.headers.get('set-cookie') ?? ''];
  const jar = {};
  for (const line of raw) {
    const [pair] = line.split(';');
    const index = pair.indexOf('=');
    if (index > 0) jar[pair.slice(0, index)] = pair.slice(index + 1);
  }
  return jar;
}

async function main() {
  const linksResponse = await fetch(`${BASE}/api/public/links`);
  const links = await linksResponse.json();
  check('GET /api/public/links returns 6 rows', Array.isArray(links) && links.length === 6, `got ${links?.length}`);

  const teamResponse = await fetch(`${BASE}/api/public/team`);
  const team = await teamResponse.json();
  check('GET /api/public/team hides non-consented staff', Array.isArray(team) && team.length === 0, `got ${team?.length}`);

  const loginResponse = await fetch(`${BASE}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const loginBody = await loginResponse.json();
  const cookies = cookiesFrom(loginResponse);
  check(
    'POST /api/auth/login returns 200 + Set-Cookie',
    loginResponse.status === 200 && Boolean(cookies.smkkj_session),
    `status ${loginResponse.status}, user ${loginBody?.user?.role ?? '-'}`,
  );

  const cookieHeader = Object.entries(cookies)
    .map(([key, value]) => `${key}=${value}`)
    .join('; ');
  const meResponse = await fetch(`${BASE}/api/auth/me`, { headers: { Cookie: cookieHeader } });
  const meBody = await meResponse.json();
  check(
    'GET /api/auth/me returns the user',
    meResponse.status === 200 && meBody?.user?.email === email,
    `status ${meResponse.status}`,
  );

  const registration = {
    ic: '090101-10-1234',
    name: 'Murid Ujian',
    class: '3A',
    choices: [{ unitId: 'kelab-bahasa', category: 'kelab', preference: 1 }],
  };
  const first = await fetch(`${BASE}/api/spdk/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(registration),
  }).then((response) => response.json());
  const second = await fetch(`${BASE}/api/spdk/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(registration),
  }).then((response) => response.json());
  check(
    'POST /api/spdk/register is idempotent',
    Boolean(first?.receipt) && first.receipt === second?.receipt,
    `${first?.receipt} / ${second?.receipt}`,
  );

  const status = await fetch(`${BASE}/api/spdk/status/${first?.receipt ?? 'x'}`).then((response) =>
    response.json(),
  );
  check('GET /api/spdk/status/:receipt returns units', Array.isArray(status?.units), status?.status ?? '-');

  const ballotResponse = await fetch(`${BASE}/api/admin/spdk/assign`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Cookie: cookieHeader,
      'X-CSRF-Token': cookies.smkkj_csrf ?? '',
    },
    body: '{}',
  });
  const ballot = await ballotResponse.json();
  check(
    'POST /api/admin/spdk/assign runs the ballot',
    ballotResponse.status === 200 && typeof ballot?.assigned === 'number',
    `assigned ${ballot?.assigned ?? '-'}, waitlisted ${ballot?.waitlisted ?? '-'}`,
  );

  const failed = results.filter((result) => !result.ok);
  console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
  process.exit(failed.length === 0 ? 0 : 1);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});

/**
 * SMKKJ API Worker.
 *
 *   /api/public/*   unauthenticated reads (KV cached, 60s)
 *   /api/auth/*     login / logout / me
 *   /api/spdk/*     public co-curricular registration
 *   /api/admin/*    role gated staff surface, CSRF protected, fully audited
 */
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import type { ContentfulStatusCode } from 'hono/utils/http-status';
import adminRoutes from './routes/admin';
import publicRoutes from './routes/public';
import spdkRoutes from './routes/spdk';
import {
  attachIpHash,
  loginHandler,
  logoutHandler,
  meHandler,
  requireCsrf,
} from './auth';
import { ensureOwner } from './seed';
import type { AppEnv } from './types';
import { HttpError } from './validate';

const app = new Hono<AppEnv>();

const LOCAL_ORIGIN = 'http://localhost:8443';

const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "media-src 'self' blob:",
  "font-src 'self'",
  "connect-src 'self'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
].join('; ');

function allowedOrigins(env: Env): string[] {
  const extra = (env.ALLOWED_ORIGIN ?? '')
    .split(',')
    .map((value) => value.trim())
    .filter((value) => value.length > 0);
  return [...new Set([LOCAL_ORIGIN, ...extra])];
}

// ---------------------------------------------------------------- middleware

app.use('*', async (c, next) => {
  c.header('Content-Security-Policy', CSP);
  c.header('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  c.header('X-Content-Type-Options', 'nosniff');
  c.header('Referrer-Policy', 'strict-origin-when-cross-origin');
  c.header('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  await next();
});

app.use(
  '/api/*',
  cors({
    origin: (origin, c) => (allowedOrigins(c.env).includes(origin) ? origin : null),
    allowMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowHeaders: ['Content-Type', 'X-CSRF-Token'],
    exposeHeaders: ['Retry-After'],
    credentials: true,
    maxAge: 600,
  }),
);

app.use('/api/*', async (c, next) => {
  // One COUNT per isolate: creates the owner from SEED_ADMIN_* on a fresh DB.
  await ensureOwner(c.env);
  await next();
});

// CSRF must be registered before the admin routes so it runs first.
app.use('/api/admin/*', attachIpHash, requireCsrf);

// ------------------------------------------------------------------- routes

app.get('/', (c) => c.json({ name: 'smkkj-api', status: 'ok' }));
app.get('/api/health', (c) => c.json({ ok: true }));

app.route('/api/public', publicRoutes);

app.post('/api/auth/login', attachIpHash, loginHandler);
app.post('/api/auth/logout', attachIpHash, logoutHandler);
app.get('/api/auth/me', meHandler);

app.route('/api/spdk', spdkRoutes);

app.route('/api/admin', adminRoutes);

// -------------------------------------------------------------------- errors

app.notFound((c) => c.json({ error: 'not_found', message: 'Laluan tidak dijumpai.' }, 404));

app.onError((error, c) => {
  if (error instanceof HttpError) {
    return c.json(
      { error: error.code, message: error.message },
      error.status as ContentfulStatusCode,
    );
  }
  console.error('unhandled error', error);
  return c.json({ error: 'internal_error', message: 'Ralat pelayan. Sila cuba lagi.' }, 500);
});

export default app;

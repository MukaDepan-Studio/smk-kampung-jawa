/**
 * Secret loading. Nothing is read from disk: Workers secrets arrive on `env`,
 * locally from `.dev.vars`, remotely from `wrangler secret put`.
 */
import { hmacHex } from './crypto';
import { HttpError } from './validate';

export type SecretName = 'SESSION_SECRET' | 'IC_HASH_PEPPER';

export function requireSecret(env: Env, name: SecretName): string {
  const value = env[name];
  if (typeof value !== 'string' || value.length < 16) {
    throw new HttpError(
      500,
      'not_configured',
      `Rahsia ${name} belum ditetapkan (minimum 16 aksara).`,
    );
  }
  return value;
}

/** Raw client IP for rate limiting. Hashed before it is stored or audited. */
export function clientIp(headers: Headers): string {
  const cf = headers.get('CF-Connecting-IP');
  if (cf) return cf;
  const forwarded = headers.get('X-Forwarded-For');
  if (forwarded) {
    const first = forwarded.split(',')[0];
    if (first) return first.trim();
  }
  return 'local';
}

export async function hashIp(env: Env, ip: string): Promise<string> {
  return hmacHex(requireSecret(env, 'SESSION_SECRET'), `ip:${ip}`);
}

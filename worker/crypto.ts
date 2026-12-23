/**
 * Cryptography for the Worker. Everything runs on WebCrypto; no Node crypto,
 * no third-party dependency.
 *
 * Password storage: PBKDF2-SHA256, 600_000 iterations, 32-byte random salt,
 * 32-byte derived key. The salt and key are stored base64 in admin_users.
 */

const PBKDF2_ITERATIONS = 600_000;
const DERIVED_BITS = 256;
const SALT_BYTES = 32;
const TEXT = new TextEncoder();

const BASE32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

function toBase64(bytes: Uint8Array): string {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

function fromBase64(value: string): Uint8Array {
  const binary = atob(value);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) out[i] = binary.charCodeAt(i);
  return out;
}

function toAlphabet(bytes: Uint8Array, alphabet: string, length: number): string {
  let out = '';
  let buffer = 0;
  let bits = 0;
  for (const byte of bytes) {
    buffer = (buffer << 8) | byte;
    bits += 8;
    while (bits >= 5 && out.length < length) {
      bits -= 5;
      out += alphabet.charAt((buffer >> bits) & 31);
    }
    if (out.length >= length) break;
  }
  return out;
}

function toBase64Url(bytes: Uint8Array): string {
  return toBase64(bytes).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');
}

/** 32 random bytes, base64url, cookie safe. */
export function randomToken(byteLength = 32): string {
  return toBase64Url(crypto.getRandomValues(new Uint8Array(byteLength)));
}

/** Short opaque id, e.g. `lnk_x7k2m4xa9b3c`. */
export function randomId(prefix: string, byteLength = 10): string {
  return `${prefix}_${toBase64Url(crypto.getRandomValues(new Uint8Array(byteLength))).toLowerCase()}`;
}

/** Human readable receipt: `K7Q2-M4XA-9B3C-D5EF`. Deterministic when seeded. */
export function receiptFromBytes(bytes: Uint8Array): string {
  const chars = toAlphabet(bytes, BASE32, 16);
  return `${chars.slice(0, 4)}-${chars.slice(4, 8)}-${chars.slice(8, 12)}-${chars.slice(12, 16)}`;
}

export async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', TEXT.encode(value));
  return toHex(new Uint8Array(digest));
}

export async function hmacBytes(secret: string, value: string): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey(
    'raw',
    TEXT.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const signature = await crypto.subtle.sign('HMAC', key, TEXT.encode(value));
  return new Uint8Array(signature);
}

export async function hmacHex(secret: string, value: string): Promise<string> {
  return toHex(await hmacBytes(secret, value));
}

/**
 * IC hashes are HMAC-SHA256 with the IC_HASH_PEPPER secret, so a leaked D1
 * dump cannot be brute forced against the (small) Malaysian IC space without
 * the pepper. The raw IC is never stored.
 */
export function normalizeIc(ic: string): string {
  return ic.replace(/\D/g, '');
}

export async function hashIc(pepper: string, ic: string): Promise<string> {
  return hmacHex(pepper, `ic:${normalizeIc(ic)}`);
}

export async function derivePassword(password: string, saltBase64: string): Promise<string> {
  const salt = new Uint8Array(fromBase64(saltBase64));
  const key = await crypto.subtle.importKey('raw', TEXT.encode(password), 'PBKDF2', false, [
    'deriveBits',
  ]);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations: PBKDF2_ITERATIONS, hash: 'SHA-256' },
    key,
    DERIVED_BITS,
  );
  return toBase64(new Uint8Array(bits));
}

export async function hashPassword(password: string): Promise<{ hash: string; salt: string }> {
  const salt = toBase64(crypto.getRandomValues(new Uint8Array(SALT_BYTES)));
  const hash = await derivePassword(password, salt);
  return { hash, salt };
}

export async function verifyPassword(
  password: string,
  hash: string,
  salt: string,
): Promise<boolean> {
  const candidate = await derivePassword(password, salt);
  return timingSafeEqual(candidate, hash);
}

/** Constant-time string compare. Length is public for hashes and tokens. */
export function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export function toHex(bytes: Uint8Array): string {
  let out = '';
  for (const byte of bytes) out += byte.toString(16).padStart(2, '0');
  return out;
}

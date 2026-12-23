/**
 * Hand written request validation. No schema library: the payloads are small and
 * a dependency would double the Worker bundle for no gain.
 */
import type { Context } from 'hono';
import type { AppEnv } from './types';

export class HttpError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    this.code = code;
  }
}

export function badRequest(field: string, message: string): never {
  throw new HttpError(400, 'invalid_body', `${field}: ${message}`);
}

export function notFound(message: string): never {
  throw new HttpError(404, 'not_found', message);
}

export function conflict(code: string, message: string): never {
  throw new HttpError(409, code, message);
}

export type JsonObject = Record<string, unknown>;

export function isJsonObject(value: unknown): value is JsonObject {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export async function readJson(c: Context<AppEnv>): Promise<JsonObject> {
  let value: unknown;
  try {
    value = await c.req.json<unknown>();
  } catch {
    throw new HttpError(400, 'invalid_json', 'Badan permintaan mestilah JSON yang sah.');
  }
  if (!isJsonObject(value)) {
    throw new HttpError(400, 'invalid_json', 'Badan permintaan mestilah objek JSON.');
  }
  return value;
}

interface StringOptions {
  max?: number;
  min?: number;
  trim?: boolean;
}

export function requiredString(
  body: JsonObject,
  key: string,
  options: StringOptions = {},
): string {
  const raw = body[key];
  if (typeof raw !== 'string') badRequest(key, 'medan teks diperlukan.');
  const value = options.trim === false ? raw : raw.trim();
  const min = options.min ?? 1;
  const max = options.max ?? 500;
  if (value.length < min) badRequest(key, `sekurang-kurangnya ${min} aksara.`);
  if (value.length > max) badRequest(key, `maksimum ${max} aksara.`);
  return value;
}

export function optionalString(
  body: JsonObject,
  key: string,
  options: StringOptions = {},
): string | undefined {
  const raw = body[key];
  if (raw === undefined || raw === null) return undefined;
  if (typeof raw !== 'string') badRequest(key, 'medan teks diperlukan.');
  const value = options.trim === false ? raw : raw.trim();
  if (value.length === 0 && (options.min ?? 0) === 0) return value;
  if (value.length > (options.max ?? 500)) badRequest(key, 'terlalu panjang.');
  return value;
}

export function requiredInt(
  body: JsonObject,
  key: string,
  bounds: { min?: number; max?: number } = {},
): number {
  const raw = body[key];
  if (typeof raw !== 'number' || !Number.isInteger(raw)) badRequest(key, 'nombor bulat diperlukan.');
  return inBounds(raw, key, bounds);
}

export function optionalInt(
  body: JsonObject,
  key: string,
  bounds: { min?: number; max?: number } = {},
): number | undefined {
  const raw = body[key];
  if (raw === undefined || raw === null) return undefined;
  if (typeof raw !== 'number' || !Number.isInteger(raw)) badRequest(key, 'nombor bulat diperlukan.');
  return inBounds(raw, key, bounds);
}

function inBounds(value: number, key: string, bounds: { min?: number; max?: number }): number {
  if (bounds.min !== undefined && value < bounds.min) badRequest(key, `minimum ${bounds.min}.`);
  if (bounds.max !== undefined && value > bounds.max) badRequest(key, `maksimum ${bounds.max}.`);
  return value;
}

export function optionalBool(body: JsonObject, key: string): boolean | undefined {
  const raw = body[key];
  if (raw === undefined || raw === null) return undefined;
  if (typeof raw !== 'boolean') badRequest(key, 'nilai boolean diperlukan.');
  return raw;
}

export function requiredBool(body: JsonObject, key: string): boolean {
  const value = optionalBool(body, key);
  if (value === undefined) badRequest(key, 'nilai boolean diperlukan.');
  return value;
}

export function oneOfValue<T extends string>(
  raw: unknown,
  key: string,
  allowed: readonly T[],
): T {
  if (typeof raw !== 'string' || !allowed.includes(raw as T)) {
    badRequest(key, `mesti salah satu daripada: ${allowed.join(', ')}.`);
  }
  return raw as T;
}

export function requiredEnum<T extends string>(
  body: JsonObject,
  key: string,
  allowed: readonly T[],
): T {
  return oneOfValue(body[key], key, allowed);
}

export function optionalEnum<T extends string>(
  body: JsonObject,
  key: string,
  allowed: readonly T[],
): T | undefined {
  const raw = body[key];
  if (raw === undefined || raw === null) return undefined;
  return oneOfValue(raw, key, allowed);
}

export function requireArray(body: JsonObject, key: string, max: number): unknown[] {
  const raw = body[key];
  if (!Array.isArray(raw)) badRequest(key, 'senarai diperlukan.');
  if (raw.length === 0) badRequest(key, 'senarai tidak boleh kosong.');
  if (raw.length > max) badRequest(key, `maksimum ${max} item.`);
  return raw;
}

export function optionalArray(body: JsonObject, key: string, max: number): unknown[] | undefined {
  const raw = body[key];
  if (raw === undefined || raw === null) return undefined;
  if (!Array.isArray(raw)) badRequest(key, 'senarai diperlukan.');
  if (raw.length > max) badRequest(key, `maksimum ${max} item.`);
  return raw;
}

/** Query param helpers, `c.req.query()` returns `string | undefined`. */
export function queryInt(raw: string | undefined, key: string): number | undefined {
  if (raw === undefined || raw === '') return undefined;
  const value = Number(raw);
  if (!Number.isFinite(value) || !Number.isInteger(value)) badRequest(key, 'nombor bulat diperlukan.');
  return value;
}

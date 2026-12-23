/**
 * SPDK registration window. The contract has no window table, so the window is
 * a single KV document. Missing document = open ballot (a fresh local DB is
 * usable without an admin step).
 */
import type { SpdkMode, SpdkWindow } from './types';

const KEY = 'spdk:window';

export const DEFAULT_WINDOW: SpdkWindow = {
  opensAt: null,
  closesAt: null,
  mode: 'ballot',
  open: true,
};

export async function readWindow(env: Env): Promise<SpdkWindow> {
  const raw = await env.CACHE.get(KEY).catch(() => null);
  if (!raw) return DEFAULT_WINDOW;
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (typeof parsed !== 'object' || parsed === null) return DEFAULT_WINDOW;
    const record = parsed as Record<string, unknown>;
    const mode: SpdkMode = record.mode === 'instant' ? 'instant' : 'ballot';
    return {
      opensAt: typeof record.opensAt === 'string' ? record.opensAt : null,
      closesAt: typeof record.closesAt === 'string' ? record.closesAt : null,
      mode,
      open: record.open !== false,
    };
  } catch {
    return DEFAULT_WINDOW;
  }
}

export async function writeWindow(env: Env, window: SpdkWindow): Promise<void> {
  await env.CACHE.put(KEY, JSON.stringify(window));
}

export function isWindowOpen(window: SpdkWindow, now: Date = new Date()): boolean {
  if (!window.open) return false;
  const time = now.getTime();
  if (window.opensAt) {
    const opens = Date.parse(window.opensAt);
    if (Number.isFinite(opens) && time < opens) return false;
  }
  if (window.closesAt) {
    const closes = Date.parse(window.closesAt);
    if (Number.isFinite(closes) && time > closes) return false;
  }
  return true;
}

/**
 * Typed client for the SMKKJ Worker.
 *
 * Every function returns `null` instead of throwing: the UI falls back to the
 * local seed data when the API is unreachable (static demo, offline preview).
 *
 * `VITE_API_BASE` is empty by default so Pages can proxy `/api` to the Worker.
 */
import type {
  AdminUser,
  MetricSnapshot,
  PortalLink,
  SpdkUnit,
  TeamMember,
} from './types';

const BASE = String(
  (import.meta.env as unknown as { VITE_API_BASE?: string }).VITE_API_BASE ?? '',
).replace(/\/+$/, '');

export interface BallotUnitResult {
  unitId: string;
  name: string;
  category: string;
  quota: number;
  taken: number;
}

export interface BallotResult {
  assigned: number;
  waitlisted: number;
  rejected: number;
  pending: number;
  units: BallotUnitResult[];
}

export interface LinkPatch {
  title?: string;
  description?: string;
  url?: string;
  imageKey?: string;
  imagePosition?: string;
  category?: PortalLink['category'];
  sort?: number;
  visible?: boolean;
}

export interface SpdkUnitQuery {
  form?: number;
  gender?: 'L' | 'P';
}

function readCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  for (const part of document.cookie.split(';')) {
    const [key, ...rest] = part.trim().split('=');
    if (key === name) return rest.join('=');
  }
  return null;
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T | null> {
  try {
    const response = await fetch(`${BASE}${path}`, { credentials: 'include', ...init });
    if (!response.ok) return null;
    if (response.status === 204) return null;
    return (await response.json()) as T;
  } catch {
    return null;
  }
}

function mutation(method: 'POST' | 'PUT' | 'PATCH' | 'DELETE', body?: unknown): RequestInit {
  const headers: Record<string, string> = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const csrf = readCookie('smkkj_csrf');
  if (csrf) headers['X-CSRF-Token'] = csrf;
  return {
    method,
    headers,
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  };
}

function query(params: Record<string, string | number | undefined>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== '') search.set(key, String(value));
  }
  const text = search.toString();
  return text ? `?${text}` : '';
}

// ------------------------------------------------------------------- public

export function getLinks(): Promise<PortalLink[] | null> {
  return request<PortalLink[]>('/api/public/links');
}

export function getMetrics(period?: string): Promise<MetricSnapshot[] | null> {
  return request<MetricSnapshot[]>(`/api/public/metrics${query({ period })}`);
}

export function getTeam(): Promise<TeamMember[] | null> {
  return request<TeamMember[]>('/api/public/team');
}

export function getSpdkUnits(params: SpdkUnitQuery = {}): Promise<SpdkUnit[] | null> {
  return request<SpdkUnit[]>(`/api/public/spdk/units${query({ form: params.form, gender: params.gender })}`);
}

// --------------------------------------------------------------------- auth

export async function login(email: string, password: string): Promise<AdminUser | null> {
  const result = await request<{ user: AdminUser }>(
    '/api/auth/login',
    mutation('POST', { email, password }),
  );
  return result?.user ?? null;
}

export async function logout(): Promise<boolean> {
  try {
    const response = await fetch(`${BASE}/api/auth/logout`, mutation('POST'));
    return response.ok;
  } catch {
    return false;
  }
}

export async function me(): Promise<AdminUser | null> {
  const result = await request<{ user: AdminUser }>('/api/auth/me');
  return result?.user ?? null;
}

// -------------------------------------------------------------------- admin

export function updateLink(id: string, patch: LinkPatch): Promise<PortalLink | null> {
  return request<PortalLink>(`/api/admin/links/${encodeURIComponent(id)}`, mutation('PUT', patch));
}

export function runBallot(): Promise<BallotResult | null> {
  return request<BallotResult>('/api/admin/spdk/assign', mutation('POST', {}));
}

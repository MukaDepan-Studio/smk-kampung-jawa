import type { AdminRole } from '../src/lib/types';

/** The authenticated identity attached to a request. Never includes a hash. */
export interface SessionUser {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
  active: boolean;
}

export interface RequestVars {
  user: SessionUser;
  csrfToken?: string;
  ipHash?: string;
}

export type AppEnv = {
  Bindings: Env;
  Variables: RequestVars;
};

export const ROLES = ['owner', 'admin', 'editor', 'teacher', 'viewer'] as const;

export const PORTAL_CATEGORIES = [
  'kurikulum',
  'hem',
  'kokurikulum',
  'sks',
  'pibg',
  'elearning',
] as const;

export const METRIC_SCOPES = [
  'school',
  'form',
  'gender',
  'race',
  'religion',
  'teacher',
  'attendance',
] as const;

export const SPDK_CATEGORIES = ['uniform', 'kelab', 'sukan'] as const;
export const SPDK_STATUSES = ['pending', 'assigned', 'waitlist', 'rejected'] as const;

export type SpdkMode = 'ballot' | 'instant';

/** Stored in KV as `spdk:window`, never in D1 (no table in the contract). */
export interface SpdkWindow {
  opensAt: string | null;
  closesAt: string | null;
  mode: SpdkMode;
  open: boolean;
}

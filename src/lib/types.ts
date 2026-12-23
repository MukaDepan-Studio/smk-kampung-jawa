/**
 * Shared contract. Every workstream imports from here.
 * Changing a type is a cross-workstream event: flag the orchestrator first.
 */

export type Tone = 1 | 2 | 3 | 4 | 5;

export type PortalCategory =
  | 'kurikulum'
  | 'hem'
  | 'kokurikulum'
  | 'sks'
  | 'pibg'
  | 'elearning';

export interface PortalLink {
  id: string;
  title: string;
  description: string;
  url: string;
  imageKey: string;
  /** CSS object-position, so several cards can crop the same photo differently. */
  imagePosition?: string;
  category: PortalCategory;
  sort: number;
  visible: boolean;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  team?: string;
  image: string;
  bio?: string;
  tags?: string[];
  links?: { label: string; href: string }[];
  tone?: Tone;
  /** Names and photos may only be published when this is true. */
  consentOnFile: boolean;
}

export type AchievementCategory = 'akademik' | 'kokurikulum' | 'sekolah' | 'anugerah';

export type AchievementLevel =
  | 'sekolah'
  | 'daerah'
  | 'negeri'
  | 'kebangsaan'
  | 'antarabangsa';

export interface Achievement {
  id: string;
  category: AchievementCategory;
  year: number;
  title: string;
  detail: string;
  level: AchievementLevel;
  /** False = shown with a visible "Data demo" badge. */
  approved: boolean;
}

export interface TimelineEvent {
  id: string;
  year: number;
  title: string;
  detail: string;
}

export type MetricScope =
  | 'school'
  | 'form'
  | 'gender'
  | 'race'
  | 'religion'
  | 'teacher'
  | 'attendance';

export interface MetricSnapshot {
  id: string;
  period: string;
  scope: MetricScope;
  key: string;
  value: number;
  unit: 'count' | 'percent';
  source: string;
  approved: boolean;
  updatedAt: string;
}

export type SpdkCategory = 'uniform' | 'kelab' | 'sukan';

export interface SpdkUnit {
  id: string;
  category: SpdkCategory;
  name: string;
  teacher: string;
  day: string;
  time: string;
  venue: string;
  quota: number;
  taken: number;
  gender: 'L' | 'P' | 'any';
  forms: number[];
  ppkiOk: boolean;
  visible: boolean;
}

export type SpdkStatus = 'pending' | 'assigned' | 'waitlist' | 'rejected';

export interface SpdkRegistration {
  id: string;
  unitId: string;
  category: SpdkCategory;
  preference: 1 | 2 | 3;
  status: SpdkStatus;
  receipt: string;
}

export type AdminRole = 'owner' | 'admin' | 'editor' | 'teacher' | 'viewer';

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
  active: boolean;
}

export interface SchoolFact {
  label: string;
  value: string;
  verified: boolean;
}

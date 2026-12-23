import type { SpdkStatus } from '@/lib/types';

/**
 * Resit demo disimpan dalam localStorage sahaja. Tiada pelayan, tiada
 * penghantaran data. Ini membolehkan tab "Semak status" memaparkan keputusan
 * dalam sesi pelayar yang sama.
 */

export interface ReceiptChoice {
  unitId: string;
  category: 'uniform' | 'kelab' | 'sukan';
  rank: number;
  status: SpdkStatus;
}

export interface StoredReceipt {
  receipt: string;
  name: string;
  className: string;
  form: number;
  icMasked: string;
  createdAt: string;
  status: SpdkStatus;
  choices: ReceiptChoice[];
}

const STORAGE_KEY = 'smkkj.spdk.receipts.v1';

/** Dua resit contoh supaya semakan status boleh dicuba tanpa mendaftar. */
export const SEEDED_RECEIPTS: StoredReceipt[] = [
  {
    receipt: 'SPDK-2026-DEMO01',
    name: 'Nur Aisyah binti Kamal',
    className: '3 Amanah',
    form: 3,
    icMasked: '••••••-••-0002',
    createdAt: '2026-12-08T09:12:00+08:00',
    status: 'assigned',
    choices: [
      { unitId: 'pandu-puteri', category: 'uniform', rank: 1, status: 'assigned' },
      { unitId: 'kelab-stem', category: 'kelab', rank: 1, status: 'assigned' },
      { unitId: 'badminton', category: 'sukan', rank: 1, status: 'assigned' },
    ],
  },
  {
    receipt: 'SPDK-2026-DEMO02',
    name: 'Muhammad Irfan bin Rosli',
    className: '3 Amanah',
    form: 3,
    icMasked: '••••••-••-0001',
    createdAt: '2026-12-08T09:20:00+08:00',
    status: 'waitlist',
    choices: [
      { unitId: 'kadet-polis', category: 'uniform', rank: 1, status: 'waitlist' },
      { unitId: 'krs', category: 'uniform', rank: 2, status: 'pending' },
      { unitId: 'kelab-stem', category: 'kelab', rank: 1, status: 'pending' },
      { unitId: 'bola-sepak', category: 'sukan', rank: 1, status: 'waitlist' },
      { unitId: 'badminton', category: 'sukan', rank: 2, status: 'pending' },
    ],
  },
];

const CATEGORIES = ['uniform', 'kelab', 'sukan'] as const;
const STATUSES: SpdkStatus[] = ['pending', 'assigned', 'waitlist', 'rejected'];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isChoice(value: unknown): value is ReceiptChoice {
  if (!isRecord(value)) return false;
  return (
    typeof value.unitId === 'string' &&
    typeof value.rank === 'number' &&
    typeof value.status === 'string' &&
    STATUSES.includes(value.status as SpdkStatus) &&
    typeof value.category === 'string' &&
    (CATEGORIES as readonly string[]).includes(value.category)
  );
}

function isReceipt(value: unknown): value is StoredReceipt {
  if (!isRecord(value)) return false;
  return (
    typeof value.receipt === 'string' &&
    typeof value.name === 'string' &&
    typeof value.className === 'string' &&
    typeof value.form === 'number' &&
    typeof value.icMasked === 'string' &&
    typeof value.createdAt === 'string' &&
    typeof value.status === 'string' &&
    STATUSES.includes(value.status as SpdkStatus) &&
    Array.isArray(value.choices) &&
    value.choices.every(isChoice)
  );
}

export function readStoredReceipts(): StoredReceipt[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isReceipt);
  } catch {
    return [];
  }
}

export function saveReceipt(receipt: StoredReceipt): void {
  if (typeof window === 'undefined') return;
  try {
    const existing = readStoredReceipts();
    const next = [receipt, ...existing.filter((entry) => entry.receipt !== receipt.receipt)];
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next.slice(0, 50)));
  } catch {
    /* Demo sahaja: storan penuh atau disekat tidak sepatutnya mematahkan aliran. */
  }
}

export function findReceipt(code: string): StoredReceipt | null {
  const key = code.trim().toUpperCase();
  if (!key) return null;
  return (
    [...SEEDED_RECEIPTS, ...readStoredReceipts()].find(
      (entry) => entry.receipt.toUpperCase() === key,
    ) ?? null
  );
}

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function createReceiptCode(taken: string[] = []): string {
  const used = new Set(taken.map((code) => code.toUpperCase()));

  for (let attempt = 0; attempt < 10; attempt += 1) {
    const bytes = new Uint8Array(5);
    if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
      crypto.getRandomValues(bytes);
    } else {
      for (let index = 0; index < bytes.length; index += 1) {
        bytes[index] = Math.floor(Math.random() * 256);
      }
    }
    const suffix = Array.from(bytes, (byte) => ALPHABET[byte % ALPHABET.length]).join('');
    const code = `SPDK-2026-${suffix}`;
    if (!used.has(code)) return code;
  }

  return `SPDK-2026-${Date.now().toString(36).slice(-5).toUpperCase()}`;
}

const MONTHS = [
  'Januari',
  'Februari',
  'Mac',
  'April',
  'Mei',
  'Jun',
  'Julai',
  'Ogos',
  'September',
  'Oktober',
  'November',
  'Disember',
];

export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}, ${hours}:${minutes}`;
}

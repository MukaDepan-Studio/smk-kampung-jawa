import type { SpdkCategory, SpdkUnit } from '@/lib/types';
import type { SpdkStudent } from './roster';

export interface Eligibility {
  eligible: boolean;
  /** Sebab yang dipaparkan apabila `Tunjuk semua` dihidupkan. */
  reason: string | null;
}

export const SPDK_CATEGORIES: SpdkCategory[] = ['uniform', 'kelab', 'sukan'];

/**
 * Kelayakan dikira daripada tiga syarat yang sama seperti padanan sebenar:
 * jantina, tingkatan, dan sokongan PPKI. Satu unit boleh gagal lebih daripada
 * satu syarat; sebab pertama yang gagal dipaparkan supaya mesejnya jelas.
 */
export function checkEligibility(unit: SpdkUnit, student: SpdkStudent): Eligibility {
  if (!unit.visible) {
    return { eligible: false, reason: 'Unit ini tidak dibuka untuk pendaftaran' };
  }

  if (unit.gender !== 'any' && unit.gender !== student.gender) {
    return {
      eligible: false,
      reason: unit.gender === 'P' ? 'Untuk murid perempuan sahaja' : 'Untuk murid lelaki sahaja',
    };
  }

  if (!unit.forms.includes(student.form)) {
    return { eligible: false, reason: `Tingkatan ${student.form} tiada dalam senarai` };
  }

  if (student.ppki && !unit.ppkiOk) {
    return { eligible: false, reason: 'Unit ini belum menyediakan sokongan PPKI' };
  }

  return { eligible: true, reason: null };
}

export function isFull(unit: SpdkUnit): boolean {
  return unit.taken >= unit.quota;
}

export type SpdkPicks = Record<SpdkCategory, string[]>;

export function emptyPicks(): SpdkPicks {
  return { uniform: [], kelab: [], sukan: [] };
}

/** Kedudukan 1–3 bagi sesuatu unit, atau null jika belum dipilih. */
export function rankOf(picks: SpdkPicks, category: SpdkCategory, unitId: string): number | null {
  const index = picks[category].indexOf(unitId);
  return index === -1 ? null : index + 1;
}

/**
 * Letakkan unit pada kedudukan tertentu. Unit yang sudah dipilih dialihkan,
 * bukan diduplikasi. Senarai kekal maksimum tiga.
 */
export function assignRank(
  picks: SpdkPicks,
  category: SpdkCategory,
  unitId: string,
  rank: 1 | 2 | 3,
): SpdkPicks {
  const without = picks[category].filter((id) => id !== unitId);
  const index = Math.min(rank - 1, without.length);
  const next = [...without];
  next.splice(index, 0, unitId);

  return { ...picks, [category]: next.slice(0, 3) };
}

export function removePick(
  picks: SpdkPicks,
  category: SpdkCategory,
  unitId: string,
): SpdkPicks {
  return { ...picks, [category]: picks[category].filter((id) => id !== unitId) };
}

export function missingCategories(picks: SpdkPicks): SpdkCategory[] {
  return SPDK_CATEGORIES.filter((category) => picks[category].length === 0);
}

export function isComplete(picks: SpdkPicks): boolean {
  return missingCategories(picks).length === 0;
}

export interface FlatPick {
  category: SpdkCategory;
  unitId: string;
  rank: number;
}

export function flattenPicks(picks: SpdkPicks): FlatPick[] {
  return SPDK_CATEGORIES.flatMap((category) =>
    picks[category].map((unitId, index) => ({ category, unitId, rank: index + 1 })),
  );
}

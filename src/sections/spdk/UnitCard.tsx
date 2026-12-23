import { useId } from 'react';
import type { SpdkUnit } from '@/lib/types';
import { isFull } from './eligibility';
import { Chip, QuotaBar } from './ui';

function genderLabel(gender: SpdkUnit['gender']): string {
  if (gender === 'L') return 'Lelaki sahaja';
  if (gender === 'P') return 'Perempuan sahaja';
  return 'Semua jantina';
}

function formsLabel(forms: number[]): string {
  const sorted = [...forms].sort((a, b) => a - b);
  if (sorted.length === 0) return 'Tiada tingkatan';
  if (sorted.length === 1) return `Tingkatan ${sorted[0]}`;

  const contiguous = sorted.every((form, index) => index === 0 || form === sorted[index - 1] + 1);
  if (contiguous) return `T${sorted[0]}–T${sorted[sorted.length - 1]}`;
  return `T${sorted.join(', T')}`;
}

interface UnitCardProps {
  unit: SpdkUnit;
  rank: number | null;
  categoryFull: boolean;
  /** Diisi hanya apabila unit dipaparkan melalui `Tunjuk semua`. */
  ineligibleReason: string | null;
  onAssign: (rank: 1 | 2 | 3) => void;
  onClear: () => void;
}

export function UnitCard({
  unit,
  rank,
  categoryFull,
  ineligibleReason,
  onAssign,
  onClear,
}: UnitCardProps) {
  const headingId = useId();
  const full = isFull(unit);
  const ineligible = ineligibleReason !== null;
  const selected = rank !== null;

  return (
    <li
      className={`min-w-0 rounded-card border p-4 transition-colors duration-300 sm:p-5 ${
        ineligible
          ? 'border-dashed border-line-strong bg-canvas-warm'
          : selected
            ? 'border-ink bg-surface'
            : 'border-line bg-surface hover:border-ink/40'
      }`}
    >
      <div className="flex min-w-0 items-start justify-between gap-2">
        <h4
          id={headingId}
          className="min-w-0 font-display text-[19px] leading-tight text-ink"
        >
          {unit.name}
        </h4>
        <div className="flex shrink-0 flex-col items-end gap-1">
          {full && <Chip tone="gold">Penuh</Chip>}
          {selected && <Chip tone="line">Pilihan {rank}</Chip>}
        </div>
      </div>

      <p className="mt-1 text-[13px] leading-snug text-ink-soft">{unit.teacher}</p>
      <p className="mt-2 text-[13px] leading-snug text-ink-soft">
        <span className="text-muted">{unit.day}</span> · {unit.time}
      </p>
      <p className="text-[13px] leading-snug text-ink-soft">{unit.venue}</p>

      <div className="mt-4">
        <QuotaBar taken={unit.taken} quota={unit.quota} />
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        <Chip tone="quiet">{genderLabel(unit.gender)}</Chip>
        <Chip tone="quiet">{formsLabel(unit.forms)}</Chip>
        <Chip tone="quiet">
          {unit.ppkiOk ? 'PPKI dibuka' : 'PPKI tidak dibuka'}
        </Chip>
      </div>

      {ineligible ? (
        <div className="mt-4 border-t border-line pt-3">
          <p className="flex items-start gap-2 text-[12px] leading-relaxed text-ink-soft">
            <span aria-hidden="true" className="mt-0.5 text-muted">
              ⊘
            </span>
            <span>
              <span className="font-medium text-ink">Tidak layak:</span> {ineligibleReason}
            </span>
          </p>
          <p className="mt-1 pl-5 text-[11px] text-muted">Tidak boleh dipilih.</p>
        </div>
      ) : (
        <div className="mt-4 border-t border-line pt-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="eyebrow mr-1 text-ink-soft">Pilihan</span>
            {([1, 2, 3] as const).map((value) => {
              const active = rank === value;
              const disabled = !active && categoryFull;
              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={active}
                  disabled={disabled}
                  aria-label={`Jadikan ${unit.name} pilihan ${value}`}
                  onClick={() => onAssign(value)}
                  className={`grid min-h-11 min-w-11 place-items-center rounded-full border px-2 font-condensed text-[12px] font-semibold transition-colors duration-200 ${
                    active
                      ? 'border-gold bg-gold text-brand-deep'
                      : disabled
                        ? 'cursor-not-allowed border-line text-muted'
                        : 'border-line text-ink hover:border-ink'
                  }`}
                >
                  {value}
                </button>
              );
            })}
            {selected && (
              <button
                type="button"
                onClick={onClear}
                className="ml-auto min-h-11 px-2 text-[12px] text-ink-soft underline decoration-line-strong underline-offset-4 transition-colors duration-200 hover:text-ink"
              >
                Kosongkan
              </button>
            )}
          </div>
          {categoryFull && !selected && (
            <p className="mt-1 text-[11px] text-muted">
              Tiga pilihan sudah penuh — kosongkan satu dahulu.
            </p>
          )}
        </div>
      )}
    </li>
  );
}

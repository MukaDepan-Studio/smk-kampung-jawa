import { useState } from 'react';
import type { SpdkCategory, SpdkUnit } from '@/lib/types';
import { SPDK_UNITS, SPDK_CATEGORY_LABELS } from '@/data/spdk';
import { checkEligibility, SPDK_CATEGORIES } from './eligibility';
import type { SpdkPicks } from './eligibility';
import type { SpdkStudent } from './roster';
import { UnitCard } from './UnitCard';

interface ChoiceStepProps {
  student: SpdkStudent;
  picks: SpdkPicks;
  onAssign: (category: SpdkCategory, unitId: string, rank: 1 | 2 | 3) => void;
  onClear: (category: SpdkCategory, unitId: string) => void;
  onBack: () => void;
  onReview: () => void;
}

export function ChoiceStep({
  student,
  picks,
  onAssign,
  onClear,
  onBack,
  onReview,
}: ChoiceStepProps) {
  const [showAll, setShowAll] = useState(false);

  const hidden = SPDK_UNITS.filter((unit) => !checkEligibility(unit, student).eligible);

  return (
    <div className="min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-display text-2xl leading-tight text-ink sm:text-[28px]">
            Susun tiga pilihan
          </h2>
          <p className="mt-2 max-w-[52ch] text-[13px] leading-relaxed text-ink-soft">
            Pilih sehingga tiga unit bagi setiap kategori. Pilihan 1 diutamakan semasa
            padanan. Pilihan boleh dikosongkan pada bila-bila masa.
          </p>
        </div>
        <p className="rounded-full border border-line px-3 py-1 font-condensed text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-soft">
          {student.className} · Tingkatan {student.form}
        </p>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-card border border-line bg-surface p-4">
        <p className="min-w-0 max-w-[56ch] text-[12px] leading-relaxed text-ink-soft">
          <span className="font-medium text-ink">
            {hidden.length} unit tidak dipaparkan
          </span>{' '}
          {showAll
            ? '— ditandakan di bawah dengan sebab setiap satu.'
            : 'kerana jantina, tingkatan atau sokongan PPKI. Tunjuk semua untuk melihat sebabnya.'}
        </p>
        <button
          type="button"
          role="switch"
          aria-checked={showAll}
          onClick={() => setShowAll((value) => !value)}
          className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border px-4 text-[12px] transition-colors duration-200 ${
            showAll
              ? 'border-ink bg-ink text-canvas'
              : 'border-line text-ink hover:border-ink'
          }`}
        >
          <span
            aria-hidden="true"
            className={`size-2 rounded-full ${showAll ? 'bg-gold' : 'bg-line-strong'}`}
          />
          {showAll ? 'Sembunyikan unit tidak layak' : 'Tunjuk semua'}
        </button>
      </div>

      <div className="mt-8 grid min-w-0 gap-8 md:grid-cols-3 md:gap-6">
        {SPDK_CATEGORIES.map((category, index) => {
          const units = SPDK_UNITS.filter((unit) => unit.category === category);
          const eligible: SpdkUnit[] = [];
          const ineligible: { unit: SpdkUnit; reason: string }[] = [];

          for (const unit of units) {
            const result = checkEligibility(unit, student);
            if (result.eligible) eligible.push(unit);
            else if (result.reason) ineligible.push({ unit, reason: result.reason });
          }

          const count = picks[category].length;
          const full = count >= 3;
          const headingId = `spdk-cat-${category}`;

          return (
            <section key={category} aria-labelledby={headingId} className="min-w-0">
              <div className="flex items-start justify-between gap-3 border-t-2 border-ink pt-4">
                <div className="min-w-0">
                  <p className="eyebrow text-muted">0{index + 1} / Kategori</p>
                  <h3
                    id={headingId}
                    className="mt-1 min-w-0 font-display text-[22px] leading-tight text-ink"
                  >
                    {SPDK_CATEGORY_LABELS[category]}
                  </h3>
                </div>
                <span className="shrink-0 rounded-full border border-line px-2 py-1 font-mono text-[11px] tabular-nums text-ink-soft">
                  {count}/3
                </span>
              </div>

              {eligible.length === 0 ? (
                <p className="mt-3 rounded-card border border-dashed border-line-strong p-4 text-[13px] text-muted">
                  Tiada unit yang layak untuk anda dalam kategori ini. Hubungi guru
                  penasihat kokurikulum.
                </p>
              ) : (
                <ul className="mt-3 grid gap-3">
                  {eligible.map((unit) => (
                    <UnitCard
                      key={unit.id}
                      unit={unit}
                      rank={
                        picks[category].indexOf(unit.id) === -1
                          ? null
                          : picks[category].indexOf(unit.id) + 1
                      }
                      categoryFull={full}
                      ineligibleReason={null}
                      onAssign={(rank) => onAssign(category, unit.id, rank)}
                      onClear={() => onClear(category, unit.id)}
                    />
                  ))}
                </ul>
              )}

              {showAll && ineligible.length > 0 && (
                <div className="mt-4">
                  <p className="eyebrow text-muted">Tidak layak untuk anda</p>
                  <ul className="mt-2 grid gap-3">
                    {ineligible.map(({ unit, reason }) => (
                      <UnitCard
                        key={unit.id}
                        unit={unit}
                        rank={null}
                        categoryFull={full}
                        ineligibleReason={reason}
                        onAssign={() => undefined}
                        onClear={() => undefined}
                      />
                    ))}
                  </ul>
                </div>
              )}
            </section>
          );
        })}
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
        <button
          type="button"
          onClick={onBack}
          className="min-h-11 rounded-full border border-line px-5 text-sm text-ink transition-colors duration-200 hover:border-ink"
        >
          Kembali
        </button>
        <button
          type="button"
          onClick={onReview}
          className="inline-flex min-h-11 items-center gap-3 rounded-full bg-gold px-6 py-2.5 text-sm font-semibold text-brand-deep transition-transform duration-300 ease-[cubic-bezier(0.19,1,0.22,1)] hover:-translate-y-0.5"
        >
          Semak pilihan
          <span aria-hidden="true">→</span>
        </button>
      </div>
    </div>
  );
}

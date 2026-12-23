import type { SpdkCategory, SpdkUnit } from '@/lib/types';
import { SPDK_CATEGORY_LABELS, SPDK_UNITS } from '@/data/spdk';
import {
  isComplete,
  isFull,
  missingCategories,
  SPDK_CATEGORIES,
} from './eligibility';
import type { SpdkPicks } from './eligibility';
import { maskIc } from './roster';
import type { SpdkStudent } from './roster';
import { Chip } from './ui';

interface ReviewStepProps {
  student: SpdkStudent;
  picks: SpdkPicks;
  onBack: () => void;
  onChangeIdentity: () => void;
  onSubmit: () => void;
}

export function ReviewStep({
  student,
  picks,
  onBack,
  onChangeIdentity,
  onSubmit,
}: ReviewStepProps) {
  const complete = isComplete(picks);
  const missing = missingCategories(picks);
  const missingLabels = missing.map((category) => SPDK_CATEGORY_LABELS[category]);
  const missingSentence =
    missingLabels.length > 1
      ? `${missingLabels.slice(0, -1).join(', ')} dan ${missingLabels[missingLabels.length - 1]}`
      : missingLabels[0] ?? '';

  const selected = SPDK_CATEGORIES.flatMap((category) =>
    picks[category]
      .map((unitId) => SPDK_UNITS.find((unit) => unit.id === unitId))
      .filter((unit): unit is SpdkUnit => unit !== undefined),
  );
  const fullPicks = selected.filter(isFull);

  return (
    <div className="grid min-w-0 gap-10 lg:grid-cols-[1.35fr_0.9fr] lg:gap-14">
      <div className="min-w-0">
        <div className="flex flex-wrap items-start justify-between gap-3 border-y border-line py-4">
          <div className="min-w-0">
            <p className="eyebrow text-muted">Identiti disahkan</p>
            <p className="mt-1 break-words text-[15px] font-medium text-ink">{student.name}</p>
            <p className="mt-0.5 text-[12px] text-ink-soft">
              {student.className} · Tingkatan {student.form} · {maskIc(student.ic)}
            </p>
          </div>
          <button
            type="button"
            onClick={onChangeIdentity}
            className="min-h-11 shrink-0 text-[12px] text-ink-soft underline decoration-line-strong underline-offset-4 transition-colors duration-200 hover:text-ink"
          >
            Tukar identiti
          </button>
        </div>

        {SPDK_CATEGORIES.map((category) => (
          <section key={category} className="mt-6" aria-labelledby={`review-${category}`}>
            <div className="flex items-baseline justify-between gap-3 border-t-2 border-ink pt-3">
              <h3
                id={`review-${category}`}
                className="min-w-0 font-display text-xl leading-tight text-ink"
              >
                {SPDK_CATEGORY_LABELS[category]}
              </h3>
              <span className="shrink-0 font-mono text-[11px] tabular-nums text-muted">
                {picks[category].length}/3
              </span>
            </div>

            {picks[category].length === 0 ? (
              <p className="mt-3 text-[13px] text-ink-soft">Belum ada pilihan.</p>
            ) : (
              <ol className="mt-1 divide-y divide-line">
                {picks[category].map((unitId, index) => {
                  const unit = SPDK_UNITS.find((entry) => entry.id === unitId);
                  if (!unit) return null;
                  return (
                    <li
                      key={unitId}
                      className="grid grid-cols-[30px_1fr] gap-3 py-3 sm:grid-cols-[36px_1fr]"
                    >
                      <span className="pt-0.5 font-condensed text-[12px] font-semibold tracking-[0.14em] text-muted">
                        P{index + 1}
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                          <p className="min-w-0 text-[14px] font-medium text-ink">{unit.name}</p>
                          {isFull(unit) ? (
                            <Chip tone="gold">Penuh {unit.taken}/{unit.quota}</Chip>
                          ) : (
                            <Chip tone="quiet">
                              {unit.taken}/{unit.quota} terisi
                            </Chip>
                          )}
                        </div>
                        <p className="mt-0.5 break-words text-[12px] leading-relaxed text-ink-soft">
                          {unit.teacher} · {unit.day}, {unit.time} · {unit.venue}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}
          </section>
        ))}
      </div>

      <aside className="min-w-0 lg:sticky lg:top-28 lg:self-start">
        <div className="rounded-card border border-line bg-surface p-5">
          <p className="eyebrow text-muted">Sebelum hantar</p>
          <p className="mt-3 text-[13px] leading-relaxed text-ink-soft">
            Satu pilihan diperlukan bagi setiap kategori. Pilihan 2 dan 3 hanya digunakan
            jika pilihan 1 tidak mendapat tempat.
          </p>

          <ul className="mt-4 grid gap-2">
            {SPDK_CATEGORIES.map((category: SpdkCategory) => {
              const ready = picks[category].length > 0;
              return (
                <li key={category} className="flex items-center justify-between gap-3 text-[12px]">
                  <span className="flex min-w-0 items-center gap-2 text-ink-soft">
                    <span
                      aria-hidden="true"
                      className={`size-1.5 shrink-0 rounded-full ${ready ? 'bg-brand' : 'bg-line-strong'}`}
                    />
                    <span className="truncate">{SPDK_CATEGORY_LABELS[category]}</span>
                  </span>
                  <span className={`shrink-0 ${ready ? 'text-ink' : 'text-muted'}`}>
                    {ready ? 'Sedia' : 'Belum dipilih'}
                  </span>
                </li>
              );
            })}
          </ul>

          {!complete && (
            <div
              role="status"
              className="mt-4 border-l-2 border-gold bg-gold-soft p-3 text-[12px] leading-relaxed text-brand-deep"
            >
              <span className="font-semibold">Pendaftaran belum lengkap.</span>{' '}
              Pilih sekurang-kurangnya satu unit bagi {missingSentence}.
            </div>
          )}

          {fullPicks.length > 0 && (
            <div className="mt-3 border-l-2 border-gold bg-gold-soft p-3 text-[12px] leading-relaxed text-brand-deep">
              <span className="font-semibold">Kuota penuh.</span>{' '}
              {fullPicks.map((unit) => unit.name).join(', ')} sudah penuh. Pilihan ini akan
              masuk senarai menunggu jika tiada tempat diperoleh.
            </div>
          )}

          <button
            type="button"
            onClick={onSubmit}
            disabled={!complete}
            aria-describedby={!complete ? 'spdk-incomplete' : undefined}
            className="mt-5 flex min-h-12 w-full items-center justify-center gap-3 rounded-full bg-gold px-6 py-3 text-sm font-semibold text-brand-deep transition-transform duration-300 ease-[cubic-bezier(0.19,1,0.22,1)] hover:-translate-y-0.5 active:translate-y-0 disabled:cursor-not-allowed disabled:border disabled:border-line disabled:bg-canvas-warm disabled:text-muted disabled:hover:translate-y-0"
          >
            Hantar pendaftaran
            <span aria-hidden="true">→</span>
          </button>
          {!complete && (
            <p id="spdk-incomplete" className="mt-2 text-[11px] text-muted">
              Butang aktif selepas setiap kategori mempunyai sekurang-kurangnya satu pilihan.
            </p>
          )}

          <p className="mt-3 text-[11px] leading-relaxed text-muted">
            Menghantar tidak menjamin tempat. Keputusan diumumkan oleh guru penasihat
            selepas tetingkap ditutup. Demo: tiada data dihantar ke pelayan.
          </p>
        </div>

        <button
          type="button"
          onClick={onBack}
          className="mt-3 min-h-11 w-full rounded-full border border-line px-5 text-sm text-ink transition-colors duration-200 hover:border-ink"
        >
          Kembali ke pilihan
        </button>
      </aside>
    </div>
  );
}

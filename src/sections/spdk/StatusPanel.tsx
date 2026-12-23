import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import type { SpdkStatus } from '@/lib/types';
import { SPDK_CATEGORY_LABELS, SPDK_UNITS } from '@/data/spdk';
import { SPDK_CATEGORIES } from './eligibility';
import { findReceipt, formatDateTime, SEEDED_RECEIPTS } from './mockStore';
import { StatusPill, statusLabel } from './ui';

function overallNote(status: SpdkStatus): string {
  if (status === 'assigned') return 'Semua pilihan telah ditetapkan. Sila hadir pada sesi pertama.';
  if (status === 'waitlist')
    return 'Sekurang-kurangnya satu pilihan dalam senarai menunggu. Tempat mungkin dibuka selepas sesi pertama.';
  if (status === 'rejected')
    return 'Satu atau lebih pilihan tidak diterima. Hubungi guru penasihat kokurikulum.';
  return 'Padanan belum dijalankan. Keputusan akan diumumkan oleh guru penasihat.';
}

export function StatusPanel({ initialReceipt = '' }: { initialReceipt?: string }) {
  const [input, setInput] = useState(initialReceipt);
  const [query, setQuery] = useState(initialReceipt.trim().toUpperCase());
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!initialReceipt) return;
    setInput(initialReceipt);
    setQuery(initialReceipt.trim().toUpperCase());
    setError(null);
  }, [initialReceipt]);

  const record = useMemo(() => (query ? findReceipt(query) : null), [query]);

  function lookup(code: string) {
    const key = code.trim().toUpperCase();
    if (!key) {
      setError('Masukkan kod resit yang tertera pada resit anda.');
      setQuery('');
      return;
    }
    setError(null);
    setInput(key);
    setQuery(key);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    lookup(input);
  }

  return (
    <div className="grid min-w-0 gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14">
      <div className="min-w-0">
        <form onSubmit={handleSubmit} noValidate className="border-t-2 border-ink pt-6">
          <h2 className="font-display text-2xl leading-tight text-ink">Semak keputusan</h2>
          <p className="mt-2 max-w-[38ch] text-[13px] leading-relaxed text-ink-soft">
            Masukkan kod resit untuk melihat status setiap pilihan. Tiada log masuk
            diperlukan.
          </p>

          <div className="mt-5 grid gap-2">
            <label htmlFor="spdk-receipt-input" className="eyebrow text-ink-soft">
              Kod resit
            </label>
            <input
              id="spdk-receipt-input"
              value={input}
              onChange={(event) => setInput(event.target.value.toUpperCase())}
              placeholder="SPDK-2026-XXXXX"
              autoComplete="off"
              spellCheck={false}
              aria-describedby={error ? 'spdk-receipt-error' : undefined}
              className="h-11 w-full rounded-input border border-line bg-surface px-3 font-mono text-[14px] tracking-[0.04em] text-ink outline-none transition-colors duration-200 focus:border-ink"
            />
          </div>

          {error && (
            <p
              id="spdk-receipt-error"
              role="alert"
              className="mt-3 border-l-2 border-red pl-3 text-[12px] leading-relaxed text-ink"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            className="mt-4 flex min-h-12 w-full items-center justify-center gap-3 rounded-full bg-gold px-6 py-3 text-sm font-semibold text-brand-deep transition-transform duration-300 ease-[cubic-bezier(0.19,1,0.22,1)] hover:-translate-y-0.5"
          >
            Semak status
            <span aria-hidden="true">→</span>
          </button>

          <div className="mt-5 border-t border-line pt-4">
            <p className="eyebrow text-muted">Resit demo</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {SEEDED_RECEIPTS.map((entry) => (
                <button
                  key={entry.receipt}
                  type="button"
                  onClick={() => lookup(entry.receipt)}
                  className="min-h-11 rounded-full border border-line px-3 font-mono text-[11px] text-ink-soft transition-colors duration-200 hover:border-ink hover:text-ink"
                >
                  {entry.receipt}
                </button>
              ))}
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-muted">
              DEMO01 menunjukkan semua pilihan ditetapkan. DEMO02 menunjukkan kes murid
              lelaki Tingkatan 3 yang tersangkut pada unit penuh.
            </p>
          </div>
        </form>

        <div className="mt-6 border-t border-line pt-4">
          <p className="eyebrow text-muted">Maksud status</p>
          <ul className="mt-2 grid gap-2">
            {(['assigned', 'pending', 'waitlist'] as SpdkStatus[]).map((status) => (
              <li key={status} className="flex flex-wrap items-center gap-2">
                <StatusPill status={status} />
                <span className="text-[12px] text-ink-soft">
                  {status === 'assigned'
                    ? 'Tempat dikonfirmasi.'
                    : status === 'pending'
                      ? 'Menunggu padanan dijalankan.'
                      : 'Tempat penuh; menunggu kekosongan.'}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="min-w-0" aria-live="polite">
        {!query && !error && (
          <div className="rounded-card border border-dashed border-line-strong p-6 sm:p-8">
            <p className="eyebrow text-muted">Belum ada semakan</p>
            <p className="mt-3 max-w-[38ch] font-display text-2xl leading-tight text-ink">
              Resit adalah bukti anda mendaftar, bukan bukti anda mendapat tempat.
            </p>
            <p className="mt-3 max-w-[46ch] text-[13px] leading-relaxed text-ink-soft">
              Gunakan salah satu resit demo di sebelah kiri, atau kod yang diterima selepas
              menghantar pendaftaran.
            </p>
          </div>
        )}

        {query && !record && (
          <div className="rounded-card border border-line bg-surface p-6 sm:p-8">
            <p role="alert" className="border-l-2 border-red pl-3 text-[13px] leading-relaxed text-ink">
              <span className="font-semibold">Kod resit tidak dijumpai.</span> Semak semula
              kod pada resit anda. Resit yang dibuat dalam pelayar ini disimpan dalam
              peranti yang sama sahaja.
            </p>
          </div>
        )}

        {record && (
          <div className="rounded-card border border-line bg-surface p-5 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="eyebrow text-muted">Resit</p>
                <p className="mt-1 break-all font-mono text-lg text-ink">{record.receipt}</p>
              </div>
              <StatusPill status={record.status} />
            </div>

            <dl className="mt-5 grid gap-x-8 gap-y-3 border-y border-line py-4 sm:grid-cols-2">
              <div className="min-w-0">
                <dt className="eyebrow text-muted">Nama</dt>
                <dd className="mt-1 break-words text-[14px] text-ink">{record.name}</dd>
              </div>
              <div className="min-w-0">
                <dt className="eyebrow text-muted">Kelas</dt>
                <dd className="mt-1 text-[14px] text-ink">
                  {record.className} · Tingkatan {record.form}
                </dd>
              </div>
              <div className="min-w-0">
                <dt className="eyebrow text-muted">Dihantar</dt>
                <dd className="mt-1 text-[13px] text-ink">{formatDateTime(record.createdAt)}</dd>
              </div>
              <div className="min-w-0">
                <dt className="eyebrow text-muted">IC</dt>
                <dd className="mt-1 font-mono text-[13px] text-ink">{record.icMasked}</dd>
              </div>
            </dl>

            <p className="mt-4 text-[12px] leading-relaxed text-ink-soft">
              {overallNote(record.status)}
            </p>

            <div className="mt-5">
              {SPDK_CATEGORIES.map((category) => {
                const choices = record.choices
                  .filter((choice) => choice.category === category)
                  .sort((a, b) => a.rank - b.rank);
                if (choices.length === 0) return null;

                return (
                  <section key={category} className="mt-4 first:mt-0">
                    <h3 className="eyebrow border-t border-line pt-3 text-ink-soft">
                      {SPDK_CATEGORY_LABELS[category]}
                    </h3>
                    <ol>
                      {choices.map((choice) => {
                        const unit = SPDK_UNITS.find((entry) => entry.id === choice.unitId);
                        return (
                          <li
                            key={`${category}-${choice.unitId}`}
                            className="grid grid-cols-[28px_1fr_auto] items-baseline gap-3 border-b border-line py-2 last:border-b-0"
                          >
                            <span className="font-condensed text-[11px] font-semibold tracking-[0.14em] text-muted">
                              P{choice.rank}
                            </span>
                            <span className="min-w-0 break-words text-[13px] text-ink">
                              {unit ? unit.name : choice.unitId}
                              {unit && (
                                <span className="block text-[11px] text-muted">
                                  {unit.teacher} · {unit.taken}/{unit.quota}
                                </span>
                              )}
                            </span>
                            <span className="shrink-0 text-[11px] text-ink-soft">
                              {statusLabel(choice.status)}
                            </span>
                          </li>
                        );
                      })}
                    </ol>
                  </section>
                );
              })}
            </div>

            <p className="mt-5 border-t border-line pt-4 text-[11px] leading-relaxed text-muted">
              Data demo. Keputusan rasmi diumumkan oleh guru penasihat kokurikulum.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

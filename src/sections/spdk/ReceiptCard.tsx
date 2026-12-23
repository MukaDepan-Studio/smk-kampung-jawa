import { Link } from 'react-router-dom';
import type { SpdkStatus } from '@/lib/types';
import { SPDK_CATEGORY_LABELS, SPDK_UNITS } from '@/data/spdk';
import { formatDateTime } from './mockStore';
import type { StoredReceipt } from './mockStore';
import { SPDK_CATEGORIES } from './eligibility';
import { Chip, StatusPill, statusLabel } from './ui';

const PRINT_CSS = `
@media print {
  .belt-header, header.belt-header, nav, footer, .spdk-noprint { display: none !important; }
  html, body { background: Canvas !important; color: CanvasText !important; }
  main { padding: 0 !important; }
  .page-container { padding: 0 !important; max-width: none !important; }
  .spdk-print-area { max-width: none; margin: 0; }
  .spdk-receipt { border: 1px solid CanvasText !important; border-radius: 0 !important; padding: 8mm !important; }
  .spdk-receipt .spdk-muted { color: CanvasText !important; }
  .spdk-receipt a { color: CanvasText !important; text-decoration: none !important; }
  @page { margin: 14mm; }
}
`;

function statusNote(status: SpdkStatus): string {
  if (status === 'assigned') return 'Semua pilihan telah ditetapkan.';
  if (status === 'waitlist')
    return 'Sekurang-kurangnya satu pilihan berada dalam senarai menunggu.';
  if (status === 'rejected')
    return 'Satu atau lebih pilihan tidak diterima. Hubungi guru penasihat.';
  return 'Padanan akan dijalankan selepas tetingkap ditutup. Tiada tempat dijanjikan lagi.';
}

interface ReceiptCardProps {
  receipt: StoredReceipt;
  onReset: () => void;
}

export function ReceiptCard({ receipt, onReset }: ReceiptCardProps) {
  return (
    <div className="spdk-print-area mx-auto min-w-0 max-w-2xl">
      <style>{PRINT_CSS}</style>

      <div
        role="status"
        className="spdk-receipt rounded-card border border-ink bg-surface p-5 sm:p-8"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <p className="eyebrow text-muted">Resit pendaftaran · SPDK 2026</p>
          <Chip tone="gold">Demo</Chip>
        </div>

        <h2 className="mt-4 font-display text-[clamp(30px,5vw,44px)] leading-[1.02] text-ink">
          Pendaftaran diterima.
        </h2>

        <p className="mt-4 break-all font-mono text-[clamp(20px,5vw,26px)] leading-none tracking-[0.06em] text-ink">
          {receipt.receipt}
        </p>
        <p className="spdk-muted mt-2 text-[12px] text-muted">
          Simpan kod ini. Ia diperlukan untuk menyemak keputusan.
        </p>

        <dl className="mt-6 grid gap-x-8 gap-y-3 border-y border-line py-4 sm:grid-cols-2">
          <div className="min-w-0">
            <dt className="eyebrow text-muted">Nama</dt>
            <dd className="mt-1 break-words text-[14px] text-ink">{receipt.name}</dd>
          </div>
          <div className="min-w-0">
            <dt className="eyebrow text-muted">Kelas</dt>
            <dd className="mt-1 text-[14px] text-ink">
              {receipt.className} · Tingkatan {receipt.form}
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="eyebrow text-muted">IC</dt>
            <dd className="mt-1 font-mono text-[13px] text-ink">{receipt.icMasked}</dd>
          </div>
          <div className="min-w-0">
            <dt className="eyebrow text-muted">Dihantar</dt>
            <dd className="mt-1 text-[13px] text-ink">{formatDateTime(receipt.createdAt)}</dd>
          </div>
        </dl>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <StatusPill status={receipt.status} />
          <p className="spdk-muted min-w-0 max-w-[46ch] text-[12px] leading-relaxed text-ink-soft">
            {statusNote(receipt.status)}
          </p>
        </div>

        <div className="mt-6">
          {SPDK_CATEGORIES.map((category) => {
            const choices = receipt.choices
              .filter((choice) => choice.category === category)
              .sort((a, b) => a.rank - b.rank);
            if (choices.length === 0) return null;

            return (
              <section key={category} className="mt-4 first:mt-0">
                <h3 className="eyebrow border-t border-line pt-3 text-ink-soft">
                  {SPDK_CATEGORY_LABELS[category]}
                </h3>
                <ol className="mt-1">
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
                            <span className="spdk-muted block text-[11px] text-muted">
                              {unit.day}, {unit.time} · {unit.venue}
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

        <p className="spdk-muted mt-6 border-t border-line pt-4 text-[11px] leading-relaxed text-muted">
          Sekolah Menengah Kebangsaan Kampung Jawa · Pendaftaran kokurikulum 2026.
          Rekod ini adalah demo dan disimpan dalam pelayar anda sahaja.
        </p>
      </div>

      <div className="spdk-noprint mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex min-h-11 items-center gap-2 rounded-full bg-gold px-5 text-sm font-semibold text-brand-deep transition-transform duration-300 ease-[cubic-bezier(0.19,1,0.22,1)] hover:-translate-y-0.5"
        >
          Cetak resit
          <span aria-hidden="true">↗</span>
        </button>
        <Link
          to={`/spdk?tab=status&resit=${receipt.receipt}`}
          className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line px-5 text-sm text-ink transition-colors duration-200 hover:border-ink"
        >
          Semak status
          <span aria-hidden="true">→</span>
        </Link>
        <button
          type="button"
          onClick={onReset}
          className="min-h-11 rounded-full px-4 text-sm text-ink-soft underline decoration-line-strong underline-offset-4 transition-colors duration-200 hover:text-ink"
        >
          Daftar murid lain
        </button>
      </div>
    </div>
  );
}

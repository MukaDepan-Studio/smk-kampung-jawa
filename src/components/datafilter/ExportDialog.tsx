import { useEffect, useRef, useState } from 'react';
import { AlertIcon } from './Icons';

interface ExportDialogProps {
  open: boolean;
  matched: number;
  busy: boolean;
  onClose: () => void;
  onConfirm: (includeSensitive: boolean) => void;
}

export function ExportDialog({ open, matched, busy, onClose, onConfirm }: ExportDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const [includeSensitive, setIncludeSensitive] = useState(false);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      setIncludeSensitive(false);
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby="row-export-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="w-[min(92vw,480px)] rounded-media border border-line bg-surface p-0 text-ink backdrop:bg-ink/45"
    >
      <div className="p-6">
        <div className="flex items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-red/10 text-red">
            <AlertIcon className="size-5" />
          </span>
          <div>
            <p className="eyebrow text-red">Amaran</p>
            <h2 id="row-export-title" className="mt-1 font-display text-2xl leading-tight text-ink">
              Eksport data baris demi baris?
            </h2>
          </div>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-ink-soft">
          Fail ini mengandungi nama, IC dan alamat murid. Eksport baris memindahkan kesemua{' '}
          <span className="font-medium tabular-nums text-ink">{matched.toLocaleString('ms-MY')}</span> baris
          sepadan ke fail CSV dalam peranti ini.
        </p>

        <ul className="mt-3 space-y-1.5 text-xs leading-relaxed text-ink-soft">
          <li>· Simpan hanya pada peranti sekolah yang dibenarkan.</li>
          <li>· Jangan hantar melalui WhatsApp, e-mel atau pemacu awam.</li>
          <li>· Padam fail sebaik sahaja urusan selesai.</li>
        </ul>

        <label className="mt-5 flex items-start gap-3 rounded-input border border-line bg-canvas-warm/60 p-3">
          <input
            type="checkbox"
            checked={includeSensitive}
            onChange={(event) => setIncludeSensitive(event.target.checked)}
            className="mt-0.5 size-4 accent-brand"
          />
          <span className="text-xs leading-relaxed text-ink">
            Sertakan nilai sensitif penuh (IC, telefon, alamat, akaun bank, pendaftaran OKU).
            <span className="mt-1 block text-muted">
              Jika tidak ditanda, medan tersebut dieksport dalam bentuk bertopeng.
            </span>
          </span>
        </label>

        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-line px-5 py-2.5 text-sm font-medium text-ink transition-colors hover:border-ink-soft"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={() => onConfirm(includeSensitive)}
            disabled={busy}
            className="rounded-full bg-red px-5 py-2.5 text-sm font-medium text-gold-soft transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            {busy ? 'Menyediakan…' : 'Eksport CSV baris'}
          </button>
        </div>
      </div>
    </dialog>
  );
}

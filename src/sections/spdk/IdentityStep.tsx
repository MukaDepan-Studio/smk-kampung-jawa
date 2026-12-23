import { useId, useState } from 'react';
import type { FormEvent } from 'react';
import {
  DEMO_STUDENT,
  SAMPLE_STUDENTS,
  verifyCode,
  verifyIdentity,
} from './roster';
import type { SpdkStudent } from './roster';
import { Chip, FieldLabel } from './ui';

const INPUT_CLASS =
  'h-11 w-full rounded-input border border-line bg-surface px-3 text-[15px] text-ink outline-none transition-colors duration-200 focus:border-ink';

const STEPS = [
  {
    title: 'Sahkan identiti',
    body: 'IC, nama dan kelas disemak dengan senarai kelas. Kod sekali guna juga diterima.',
  },
  {
    title: 'Susun pilihan',
    body: 'Satu unit bagi setiap kategori, dengan dua pilihan sandaran jika tempat penuh.',
  },
  {
    title: 'Tunggu padanan',
    body: 'Tempat diagihkan mengikut pilihan, kemudian kuota. Tiada siapa perlu menekan butang dahulu.',
  },
];

interface IdentityStepProps {
  onVerified: (student: SpdkStudent) => void;
}

export function IdentityStep({ onVerified }: IdentityStepProps) {
  const baseId = useId();
  const icId = `${baseId}-ic`;
  const nameId = `${baseId}-name`;
  const classId = `${baseId}-class`;
  const codeId = `${baseId}-code`;
  const errorId = `${baseId}-error`;

  const [mode, setMode] = useState<'ic' | 'code'>('ic');
  const [ic, setIc] = useState('');
  const [name, setName] = useState('');
  const [className, setClassName] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);

  function fillSample(student: SpdkStudent) {
    setMode('ic');
    setIc(student.ic);
    setName(student.name);
    setClassName(student.className);
    setCode(student.code);
    setError(null);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = mode === 'ic' ? verifyIdentity({ ic, name, className }) : verifyCode(code);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setError(null);
    onVerified(result.student);
  }

  return (
    <div className="grid min-w-0 gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
      <form onSubmit={handleSubmit} noValidate className="min-w-0 border-t-2 border-ink pt-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-2xl leading-tight text-ink">Masuk sebagai murid</h2>
          <Chip tone="quiet">Rekod contoh</Chip>
        </div>

        <div
          role="group"
          aria-label="Cara pengesahan identiti"
          className="mt-5 inline-flex rounded-full border border-line bg-canvas-warm p-1"
        >
          <button
            type="button"
            aria-pressed={mode === 'ic'}
            onClick={() => {
              setMode('ic');
              setError(null);
            }}
            className={`min-h-11 rounded-full px-4 font-condensed text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors duration-200 ${
              mode === 'ic' ? 'bg-surface text-ink' : 'text-muted hover:text-ink'
            }`}
          >
            IC &amp; kelas
          </button>
          <button
            type="button"
            aria-pressed={mode === 'code'}
            onClick={() => {
              setMode('code');
              setError(null);
            }}
            className={`min-h-11 rounded-full px-4 font-condensed text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors duration-200 ${
              mode === 'code' ? 'bg-surface text-ink' : 'text-muted hover:text-ink'
            }`}
          >
            Kod sekali guna
          </button>
        </div>

        {mode === 'ic' ? (
          <div className="mt-6 grid gap-4">
            <div className="grid gap-2">
              <FieldLabel htmlFor={icId}>Nombor kad pengenalan</FieldLabel>
              <input
                id={icId}
                value={ic}
                onChange={(event) => setIc(event.target.value)}
                placeholder="110405-10-0001"
                autoComplete="off"
                spellCheck={false}
                inputMode="text"
                aria-describedby={error ? errorId : undefined}
                className={INPUT_CLASS}
              />
            </div>

            <div className="grid gap-2">
              <FieldLabel htmlFor={nameId}>Nama penuh</FieldLabel>
              <input
                id={nameId}
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Seperti dalam kad pengenalan"
                autoComplete="off"
                aria-describedby={error ? errorId : undefined}
                className={INPUT_CLASS}
              />
            </div>

            <div className="grid gap-2">
              <FieldLabel htmlFor={classId}>Kelas</FieldLabel>
              <input
                id={classId}
                value={className}
                onChange={(event) => setClassName(event.target.value)}
                placeholder="Contoh: 3 Amanah"
                autoComplete="off"
                aria-describedby={error ? errorId : undefined}
                className={INPUT_CLASS}
              />
            </div>
          </div>
        ) : (
          <div className="mt-6 grid gap-2">
            <FieldLabel htmlFor={codeId}>Kod sekali guna</FieldLabel>
            <input
              id={codeId}
              value={code}
              onChange={(event) => setCode(event.target.value)}
              placeholder="KAD-3A-014"
              autoComplete="off"
              spellCheck={false}
              aria-describedby={error ? errorId : undefined}
              className={INPUT_CLASS}
            />
            <p className="text-[12px] text-muted">
              Kod dikeluarkan oleh guru kelas dan hanya boleh digunakan sekali.
            </p>
          </div>
        )}

        {error && (
          <p
            id={errorId}
            role="alert"
            className="mt-5 border-l-2 border-red bg-red/5 py-2 pl-3 text-[13px] leading-relaxed text-red"
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          className="mt-6 flex min-h-12 w-full items-center justify-center gap-3 rounded-full bg-gold px-6 py-3 text-sm font-semibold text-brand-deep transition-transform duration-300 ease-[cubic-bezier(0.19,1,0.22,1)] hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.99]"
        >
          Sahkan identiti
          <span aria-hidden="true">→</span>
        </button>

        <button
          type="button"
          onClick={() => onVerified(DEMO_STUDENT)}
          className="mt-3 flex min-h-11 w-full items-center justify-between gap-3 rounded-full border border-ink px-5 text-sm text-ink transition-colors duration-200 hover:bg-canvas-warm"
        >
          <span>Guna akaun demo</span>
          <span className="text-[12px] text-ink-soft">Lelaki · Tingkatan 3</span>
        </button>
        <p className="mt-2 text-center text-[11px] text-muted">
          Akaun demo melangkau langkah 1 untuk menunjukkan kes kuota penuh.
        </p>

        <details className="mt-6 border-t border-line pt-4">
          <summary className="cursor-pointer font-condensed text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-soft">
            Identiti contoh lain
          </summary>
          <ul className="mt-2 grid gap-1">
            {SAMPLE_STUDENTS.map((student) => (
              <li
                key={student.id}
                className="flex flex-wrap items-center justify-between gap-2 border-b border-line py-1.5 text-[12px] text-ink-soft"
              >
                <span className="min-w-0">
                  {student.name}
                  <span className="text-muted"> · {student.className}</span>
                </span>
                <button
                  type="button"
                  onClick={() => fillSample(student)}
                  className="min-h-11 px-2 font-condensed text-[11px] font-semibold uppercase tracking-[0.12em] text-ink underline decoration-gold decoration-2 underline-offset-4"
                >
                  Isi
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[11px] text-muted">
            Semua nama dan nombor di halaman ini adalah rekaan. Tiada data murid sebenar.
          </p>
        </details>
      </form>

      <aside className="min-w-0 border-t border-line pt-6 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-1">
        <p className="eyebrow text-muted">Cara ia berfungsi</p>
        <p className="mt-4 font-display text-[clamp(28px,4vw,40px)] leading-[1.02] text-ink">
          Kuota bukan perlumbaan.
        </p>
        <p className="mt-4 max-w-[42ch] text-sm leading-relaxed text-ink-soft">
          Anda memilih dan menyusun pilihan. Selepas tetingkap ditutup, tempat diagihkan
          mengikut pilihan, kemudian kuota, dengan pemecah seri yang stabil.
        </p>

        <ol className="mt-7 grid gap-5">
          {STEPS.map((step, index) => (
            <li key={step.title} className="grid grid-cols-[28px_1fr] gap-3 border-t border-line pt-4">
              <span className="font-condensed text-[12px] font-semibold tracking-[0.14em] text-muted">
                0{index + 1}
              </span>
              <div className="min-w-0">
                <p className="text-[14px] font-medium text-ink">{step.title}</p>
                <p className="mt-1 text-[13px] leading-relaxed text-ink-soft">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-7 border-l-2 border-gold pl-4">
          <p className="text-[13px] leading-relaxed text-ink-soft">
            Unit yang tidak layak — jantina, tingkatan atau PPKI — tidak dipaparkan. Ini
            menghalang murid daripada terperangkap dengan unit yang tidak boleh disertai.
          </p>
        </div>

        <p className="mt-6 text-[11px] leading-relaxed text-muted">
          Demo: pengesahan berlaku dalam pelayar ini sahaja. Tiada data dihantar ke pelayan.
        </p>
      </aside>
    </div>
  );
}

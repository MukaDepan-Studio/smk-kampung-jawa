import { useMemo, useState } from 'react';
import type { SpdkCategory, SpdkUnit } from '@/lib/types';
import { SPDK_CATEGORY_LABELS, SPDK_UNITS } from '@/data/spdk';
import { isFull } from './eligibility';
import {
  ISSUE_STATUS_LABELS,
  TEACHER_CONFLICTS,
  TEACHER_ISSUES,
  TEACHER_WAITLIST,
} from './teacherMock';
import type { IssueStatus } from './teacherMock';
import { Chip, QuotaBar } from './ui';

const CATEGORY_ORDER: Record<SpdkCategory, number> = { uniform: 0, kelab: 1, sukan: 2 };

const UNITS: SpdkUnit[] = [...SPDK_UNITS].sort(
  (a, b) => CATEGORY_ORDER[a.category] - CATEGORY_ORDER[b.category] || a.name.localeCompare(b.name),
);

const TOTAL_TAKEN = SPDK_UNITS.reduce((sum, unit) => sum + unit.taken, 0);
const FULL_UNITS = SPDK_UNITS.filter(isFull);
const WAITLIST_TOTAL = TEACHER_WAITLIST.reduce((sum, group) => sum + group.names.length, 0);

const ISSUE_TONES: Record<IssueStatus, 'gold' | 'brand' | 'quiet'> = {
  baru: 'gold',
  tindakan: 'brand',
  selesai: 'quiet',
};

export function TeacherConsole() {
  const [attendance, setAttendance] = useState<Set<string>>(() => new Set());
  const [resolvedConflicts, setResolvedConflicts] = useState<Set<string>>(() => new Set());
  const [issues, setIssues] = useState(TEACHER_ISSUES);

  const openConflicts = useMemo(
    () => TEACHER_CONFLICTS.filter((conflict) => !resolvedConflicts.has(conflict.id)).length,
    [resolvedConflicts],
  );

  const openIssues = issues.filter((issue) => issue.status !== 'selesai').length;

  function toggleAttendance(unitId: string) {
    setAttendance((current) => {
      const next = new Set(current);
      if (next.has(unitId)) next.delete(unitId);
      else next.add(unitId);
      return next;
    });
  }

  function toggleConflict(conflictId: string) {
    setResolvedConflicts((current) => {
      const next = new Set(current);
      if (next.has(conflictId)) next.delete(conflictId);
      else next.add(conflictId);
      return next;
    });
  }

  function setIssueStatus(issueId: string, status: IssueStatus) {
    setIssues((current) =>
      current.map((issue) => (issue.id === issueId ? { ...issue, status } : issue)),
    );
  }

  return (
    <div className="min-w-0">
      <div className="grid grid-cols-2 gap-x-6 gap-y-6 border-y border-line py-5 md:grid-cols-4">
        <div>
          <p className="font-condensed text-[clamp(32px,4vw,44px)] font-bold leading-none tracking-[-0.03em] text-ink tabular-nums">
            {TOTAL_TAKEN}
          </p>
          <p className="eyebrow mt-2 text-ink-soft">Tempat terisi</p>
          <p className="mt-1 text-[11px] text-muted">Daripada 12 unit</p>
        </div>
        <div>
          <p className="font-condensed text-[clamp(32px,4vw,44px)] font-bold leading-none tracking-[-0.03em] text-ink tabular-nums">
            {FULL_UNITS.length}
          </p>
          <p className="eyebrow mt-2 text-ink-soft">Unit penuh</p>
          <p className="mt-1 text-[11px] text-muted">Kuota 100%</p>
        </div>
        <div>
          <p className="font-condensed text-[clamp(32px,4vw,44px)] font-bold leading-none tracking-[-0.03em] text-ink tabular-nums">
            {WAITLIST_TOTAL}
          </p>
          <p className="eyebrow mt-2 text-ink-soft">Senarai menunggu</p>
          <p className="mt-1 text-[11px] text-muted">Menunggu kekosongan</p>
        </div>
        <div>
          <p className="font-condensed text-[clamp(32px,4vw,44px)] font-bold leading-none tracking-[-0.03em] text-ink tabular-nums">
            {openConflicts}
          </p>
          <p className="eyebrow mt-2 text-ink-soft">Konflik kelayakan</p>
          <p className="mt-1 text-[11px] text-muted">Belum diselesaikan</p>
        </div>
      </div>

      <div className="mt-8 grid min-w-0 gap-8 lg:grid-cols-[1.55fr_1fr] lg:gap-10">
        <section aria-labelledby="isi-unit" className="min-w-0">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="isi-unit" className="font-display text-2xl leading-tight text-ink">
              Pengisian unit
            </h2>
            <p className="eyebrow text-muted">12 unit · 2026</p>
          </div>

          <div className="mt-4 hidden grid-cols-[minmax(0,1fr)_150px_96px_128px] gap-4 border-b border-line pb-2 md:grid">
            <span className="eyebrow text-muted">Unit</span>
            <span className="sr-only">Kuota</span>
            <span className="eyebrow text-muted">Menunggu</span>
            <span className="eyebrow text-muted">Kehadiran</span>
          </div>

          <ul className="mt-1">
            {UNITS.map((unit) => {
              const waitlist = TEACHER_WAITLIST.find((group) => group.unitId === unit.id);
              const present = attendance.has(unit.id);
              return (
                <li
                  key={unit.id}
                  className="grid min-w-0 gap-3 border-b border-line py-4 md:grid-cols-[minmax(0,1fr)_150px_96px_128px] md:items-center md:gap-4"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="min-w-0 text-[14px] font-medium text-ink">{unit.name}</p>
                      {isFull(unit) && <Chip tone="gold">Penuh</Chip>}
                    </div>
                    <p className="mt-0.5 text-[11px] text-muted">
                      {SPDK_CATEGORY_LABELS[unit.category]} · {unit.teacher}
                    </p>
                  </div>

                  <div className="min-w-0">
                    <QuotaBar taken={unit.taken} quota={unit.quota} />
                  </div>

                  <p className="text-[12px] text-ink-soft">
                    <span className="font-mono tabular-nums text-ink">
                      {waitlist ? waitlist.names.length : 0}
                    </span>{' '}
                    menunggu
                  </p>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={present}
                    aria-label={`Kehadiran sesi ${unit.name}`}
                    onClick={() => toggleAttendance(unit.id)}
                    className={`flex min-h-11 items-center justify-between gap-2 rounded-full border px-3 text-[11px] transition-colors duration-200 ${
                      present
                        ? 'border-brand bg-brand text-gold-soft'
                        : 'border-line text-ink-soft hover:border-ink hover:text-ink'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`size-1.5 rounded-full ${present ? 'bg-gold' : 'bg-line-strong'}`}
                    />
                    {present ? 'Direkod' : 'Rekod'}
                  </button>
                </li>
              );
            })}
          </ul>

          <p className="mt-4 text-[11px] leading-relaxed text-muted">
            Kehadiran disimpan dalam pelayar ini sahaja. Tiada rekod dihantar ke pelayan.
          </p>
        </section>

        <div className="min-w-0 grid gap-8">
          <section aria-labelledby="senarai-menunggu" className="min-w-0">
            <h2 id="senarai-menunggu" className="font-display text-xl leading-tight text-ink">
              Senarai menunggu
            </h2>
            <div className="mt-3 grid gap-4">
              {TEACHER_WAITLIST.map((group) => {
                const unit = SPDK_UNITS.find((entry) => entry.id === group.unitId);
                return (
                  <div key={group.unitId} className="rounded-card border border-line bg-surface p-4">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="text-[13px] font-medium text-ink">
                        {unit ? unit.name : group.unitId}
                      </p>
                      <span className="font-mono text-[11px] text-ink-soft">
                        {unit ? `${unit.taken}/${unit.quota}` : '—'}
                      </span>
                    </div>
                    <ol className="mt-2 grid gap-1">
                      {group.names.map((name, index) => (
                        <li key={name} className="flex items-baseline gap-2 text-[12px] text-ink-soft">
                          <span className="font-mono text-[10px] text-muted">
                            {String(index + 1).padStart(2, '0')}
                          </span>
                          <span className="min-w-0 break-words">{name}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                );
              })}
            </div>
          </section>

          <section aria-labelledby="konflik" className="min-w-0">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 id="konflik" className="font-display text-xl leading-tight text-ink">
                Konflik kelayakan
              </h2>
              <span className="font-mono text-[11px] text-ink-soft">{openConflicts} terbuka</span>
            </div>
            <ul className="mt-3 grid gap-2">
              {TEACHER_CONFLICTS.map((conflict) => {
                const resolved = resolvedConflicts.has(conflict.id);
                const unit = SPDK_UNITS.find((entry) => entry.id === conflict.unitId);
                return (
                  <li
                    key={conflict.id}
                    className={`rounded-card border p-3 ${
                      resolved ? 'border-line bg-canvas-warm' : 'border-line bg-surface'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[12px] font-medium text-ink">{conflict.student}</p>
                        <p className="text-[11px] text-muted">
                          {conflict.className} · {unit ? unit.name : conflict.unitId}
                        </p>
                      </div>
                      <Chip tone={resolved ? 'quiet' : 'gold'}>
                        {resolved ? 'Selesai' : 'Semak'}
                      </Chip>
                    </div>
                    <p className="mt-2 text-[11px] leading-relaxed text-ink-soft">{conflict.reason}</p>
                    <button
                      type="button"
                      aria-pressed={resolved}
                      onClick={() => toggleConflict(conflict.id)}
                      className="mt-2 min-h-11 text-[11px] text-ink-soft underline decoration-line-strong underline-offset-4 transition-colors duration-200 hover:text-ink"
                    >
                      {resolved ? 'Buka semula' : 'Tanda selesai'}
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>

          <section aria-labelledby="kotak-isu" className="min-w-0">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 id="kotak-isu" className="font-display text-xl leading-tight text-ink">
                Kotak isu
              </h2>
              <span className="font-mono text-[11px] text-ink-soft">{openIssues} terbuka</span>
            </div>
            <ul className="mt-3 grid gap-2">
              {issues.map((issue) => (
                <li key={issue.id} className="rounded-card border border-line bg-surface p-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[12px] font-medium text-ink">{issue.from}</p>
                      <p className="text-[11px] text-muted">
                        {issue.role} · {issue.ref}
                      </p>
                    </div>
                    <Chip tone={ISSUE_TONES[issue.status]}>{ISSUE_STATUS_LABELS[issue.status]}</Chip>
                  </div>
                  <p className="mt-2 text-[11px] leading-relaxed text-ink-soft">{issue.body}</p>
                  <div className="mt-2 flex items-center gap-2">
                    <label htmlFor={`isu-${issue.id}`} className="eyebrow text-muted">
                      Status
                    </label>
                    <select
                      id={`isu-${issue.id}`}
                      value={issue.status}
                      onChange={(event) =>
                        setIssueStatus(issue.id, event.target.value as IssueStatus)
                      }
                      className="h-11 min-w-0 flex-1 rounded-input border border-line bg-surface px-2 text-[12px] text-ink outline-none transition-colors duration-200 focus:border-ink"
                    >
                      {(['baru', 'tindakan', 'selesai'] as IssueStatus[]).map((status) => (
                        <option key={status} value={status}>
                          {ISSUE_STATUS_LABELS[status]}
                        </option>
                      ))}
                    </select>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      <p className="mt-10 border-t border-line pt-4 text-[11px] leading-relaxed text-muted">
        Data demo untuk semakan reka bentuk. Semua nama, kiraan dan aduan adalah contoh;
        tiada data murid sebenar dan tiada pengesahan guru dalam versi ini.
      </p>
    </div>
  );
}

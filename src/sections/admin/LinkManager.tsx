import { useMemo, useState } from 'react';
import type { PortalCategory, PortalLink } from '@/lib/types';
import { PORTAL_LINKS } from '@/data/portal';
import { PortalCard } from '@/sections/portal/PortalCard';
import {
  AdminHeader,
  DataTable,
  Notice,
  Panel,
  Toast,
  Toggle,
  btnGold,
  btnOutline,
  inputClass,
  tdClass,
  thClass,
} from './ui';

const DRAFT_KEY = 'smkkj:portal-draft';

const CATEGORY_LABELS: Record<PortalCategory, string> = {
  kurikulum: 'Kurikulum',
  hem: 'Hal Ehwal Murid',
  kokurikulum: 'Kokurikulum',
  sks: 'SK@S',
  pibg: 'PIBG',
  elearning: 'e-Pembelajaran',
};

const CATEGORY_KEYS = Object.keys(CATEGORY_LABELS) as PortalCategory[];

function cloneLinks(source: PortalLink[]): PortalLink[] {
  return source.map((link) => ({ ...link }));
}

function isPortalLink(value: unknown): value is PortalLink {
  if (typeof value !== 'object' || value === null) return false;
  const row = value as Record<string, unknown>;
  return (
    typeof row.id === 'string' &&
    typeof row.title === 'string' &&
    typeof row.description === 'string' &&
    typeof row.url === 'string' &&
    typeof row.imageKey === 'string' &&
    typeof row.category === 'string' &&
    row.category in CATEGORY_LABELS &&
    typeof row.sort === 'number' &&
    typeof row.visible === 'boolean'
  );
}

/** Reads the demo draft. Anything malformed is ignored rather than thrown. */
function loadDraft(): { links: PortalLink[]; savedAt: string } | null {
  try {
    const raw = window.localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return null;
    const links = (parsed as { links?: unknown }).links;
    const savedAt = (parsed as { savedAt?: unknown }).savedAt;
    if (!Array.isArray(links) || links.length === 0 || !links.every(isPortalLink)) return null;
    return {
      links: (links as PortalLink[]).slice().sort((a, b) => a.sort - b.sort),
      savedAt: typeof savedAt === 'string' ? savedAt : '',
    };
  } catch {
    return null;
  }
}

/** '' and '#' are valid: the public card renders "Akan dikemas kini". */
function urlIssue(url: string): string | null {
  const value = url.trim();
  if (value === '' || value === '#') return null;
  if (value.startsWith('/') || /^https?:\/\/\S+$/i.test(value)) return null;
  return 'Guna https://…, /laluan atau #';
}

function formatStamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString('ms-MY', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function LinkManager() {
  const seed = useMemo(() => loadDraft(), []);
  const [links, setLinks] = useState<PortalLink[]>(() =>
    seed ? seed.links : cloneLinks(PORTAL_LINKS),
  );
  const [baseline, setBaseline] = useState<PortalLink[]>(() =>
    seed ? cloneLinks(seed.links) : cloneLinks(PORTAL_LINKS),
  );
  const [savedAt, setSavedAt] = useState<string>(() => seed?.savedAt ?? '');
  const [toast, setToast] = useState<string | null>(null);

  const dirty = JSON.stringify(links) !== JSON.stringify(baseline);
  const errors = links
    .map((link, index) => ({ index, message: urlIssue(link.url), title: link.title.trim() }))
    .filter((row) => row.message !== null || row.title === '');
  const blocked = errors.length > 0;

  const patch = (index: number, changes: Partial<PortalLink>) => {
    setLinks((prev) => prev.map((link, i) => (i === index ? { ...link, ...changes } : link)));
  };

  const move = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= links.length) return;
    setLinks((prev) => {
      const next = [...prev];
      const [row] = next.splice(index, 1);
      if (!row) return prev;
      next.splice(target, 0, row);
      return next.map((link, i) => ({ ...link, sort: i + 1 }));
    });
  };

  const save = () => {
    if (blocked) return;
    try {
      const stamp = new Date().toISOString();
      window.localStorage.setItem(DRAFT_KEY, JSON.stringify({ savedAt: stamp, links }));
      setBaseline(cloneLinks(links));
      setSavedAt(stamp);
      setToast('Perubahan disimpan (demo)');
    } catch {
      setToast('Penyimpanan demo gagal dalam pelayar ini.');
    }
  };

  const reset = () => {
    const original = cloneLinks(PORTAL_LINKS);
    setLinks(original);
    setBaseline(cloneLinks(original));
    setSavedAt('');
    try {
      window.localStorage.removeItem(DRAFT_KEY);
    } catch {
      // Ignore storage failures: the table already shows the seed data.
    }
    setToast('Draf diset semula kepada data asal.');
  };

  const preview = links
    .slice()
    .sort((a, b) => a.sort - b.sort);

  return (
    <div className="grid gap-8">
      <AdminHeader
        eyebrow="Pautan"
        title="Pengurus pautan portal"
        intro="Enam kad di laman utama. Sunting di sini, semak pratonton, kemudian simpan draf. Ini belum menulis ke laman sebenar."
        actions={
          <>
            {dirty && (
              <span className="rounded-full border border-gold bg-gold-soft px-3 py-1 font-condensed text-[10px] font-semibold uppercase tracking-[0.14em] text-on-gold">
                Belum disimpan
              </span>
            )}
            <button type="button" onClick={reset} className={btnOutline}>
              Set semula
            </button>
            <button type="button" onClick={save} disabled={!dirty || blocked} className={btnGold}>
              Simpan
            </button>
          </>
        }
      />

      <Notice tone="info">
        <span className="font-medium text-ink">Draf demo.</span> Simpan menulis ke{' '}
        <code className="font-mono text-[12px]">localStorage</code> pelayar ini sahaja
        {savedAt ? ` — kali terakhir ${formatStamp(savedAt)}` : ''}. Tiada perubahan dihantar ke
        pelayan.
      </Notice>

      {blocked && (
        <Notice tone="warn" title="Semak medan bertanda">
          Tajuk tidak boleh kosong dan URL mesti bermula dengan{' '}
          <code className="font-mono text-[12px]">https://</code>, <code className="font-mono text-[12px]">/</code>{' '}
          atau <code className="font-mono text-[12px]">#</code>.
        </Notice>
      )}

      <Panel
        title="Kad portal"
        description="Susun semula dengan anak panah. Perubahan serta-merta muncul dalam pratonton di bawah."
        bodyClassName="overflow-hidden"
      >
        <DataTable minWidth="min-w-[900px]" fixed>
          <colgroup>
            <col className="w-[104px]" />
            <col className="w-[17%]" />
            <col className="w-[24%]" />
            <col className="w-[25%]" />
            <col className="w-[170px]" />
            <col className="w-[88px]" />
          </colgroup>
          <thead>
            <tr>
              <th
                scope="col"
                className={`${thClass} sticky left-0 z-10 w-[104px] border-r border-line`}
              >
                Urutan
              </th>
              <th scope="col" className={thClass}>
                Tajuk
              </th>
              <th scope="col" className={thClass}>
                Penerangan
              </th>
              <th scope="col" className={thClass}>
                URL
              </th>
              <th scope="col" className={thClass}>
                Kategori
              </th>
              <th scope="col" className={`${thClass} w-[88px]`}>
                Papar
              </th>
            </tr>
          </thead>
          <tbody>
            {links.map((link, index) => {
              const issue = urlIssue(link.url);
              const emptyTitle = link.title.trim() === '';

              return (
                <tr key={link.id} className="align-top">
                  <td
                    className={`${tdClass} sticky left-0 z-10 border-r border-line bg-surface`}
                  >
                    <div className="flex items-center gap-1.5">
                      <span className="w-6 font-mono text-xs tabular-nums text-muted">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <button
                        type="button"
                        onClick={() => move(index, -1)}
                        disabled={index === 0}
                        aria-label={`Naikkan ${link.title || 'kad'}`}
                        className="grid size-7 place-items-center rounded-[2px] border border-line text-xs text-ink-soft transition-colors hover:border-ink hover:text-ink disabled:opacity-30"
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        onClick={() => move(index, 1)}
                        disabled={index === links.length - 1}
                        aria-label={`Turunkan ${link.title || 'kad'}`}
                        className="grid size-7 place-items-center rounded-[2px] border border-line text-xs text-ink-soft transition-colors hover:border-ink hover:text-ink disabled:opacity-30"
                      >
                        ↓
                      </button>
                    </div>
                  </td>

                  <td className={tdClass}>
                    <label className="sr-only" htmlFor={`title-${link.id}`}>
                      Tajuk kad {index + 1}
                    </label>
                    <input
                      id={`title-${link.id}`}
                      value={link.title}
                      onChange={(event) => patch(index, { title: event.target.value })}
                      aria-invalid={emptyTitle}
                      aria-describedby={emptyTitle ? `title-${link.id}-error` : undefined}
                      className={inputClass}
                    />
                    {emptyTitle && (
                      <p id={`title-${link.id}-error`} className="mt-1 text-[11px] text-red">
                        Tajuk diperlukan
                      </p>
                    )}
                  </td>

                  <td className={tdClass}>
                    <label className="sr-only" htmlFor={`desc-${link.id}`}>
                      Penerangan kad {index + 1}
                    </label>
                    <input
                      id={`desc-${link.id}`}
                      value={link.description}
                      onChange={(event) => patch(index, { description: event.target.value })}
                      className={inputClass}
                    />
                  </td>

                  <td className={tdClass}>
                    <label className="sr-only" htmlFor={`url-${link.id}`}>
                      URL kad {index + 1}
                    </label>
                    <input
                      id={`url-${link.id}`}
                      value={link.url}
                      inputMode="url"
                      onChange={(event) => patch(index, { url: event.target.value })}
                      aria-invalid={issue !== null}
                      aria-describedby={issue ? `url-${link.id}-error` : undefined}
                      className={inputClass}
                    />
                    {issue && (
                      <p id={`url-${link.id}-error`} className="mt-1 text-[11px] text-red">
                        {issue}
                      </p>
                    )}
                  </td>

                  <td className={tdClass}>
                    <label className="sr-only" htmlFor={`cat-${link.id}`}>
                      Kategori kad {index + 1}
                    </label>
                    <select
                      id={`cat-${link.id}`}
                      value={link.category}
                      onChange={(event) =>
                        patch(index, { category: event.target.value as PortalCategory })
                      }
                      className={`${inputClass} pr-7`}
                    >
                      {CATEGORY_KEYS.map((key) => (
                        <option key={key} value={key}>
                          {CATEGORY_LABELS[key]}
                        </option>
                      ))}
                    </select>
                  </td>

                  <td className={tdClass}>
                    <div className="flex items-center gap-2">
                      <Toggle
                        checked={link.visible}
                        onChange={(next) => patch(index, { visible: next })}
                        label={`Papar ${link.title || 'kad'}`}
                      />
                      <span className="text-[11px] text-muted">{link.visible ? 'Ya' : 'Tidak'}</span>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </DataTable>
      </Panel>

      <Panel
        title="Pratonton"
        description="Kad sebenar dengan nilai semasa. Pautan dinyahaktifkan dalam pratonton."
        bodyClassName="px-5 py-5"
      >
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {preview.map((link, index) => (
            <div key={link.id} className="grid min-w-0 content-start gap-2">
              <div className={link.visible ? 'min-w-0' : 'min-w-0 opacity-55'} inert>
                <PortalCard link={link} index={index} />
              </div>
              <p className="text-[11px] text-muted">
                {link.visible
                  ? 'Dipaparkan di laman utama'
                  : 'Tersembunyi — tidak dipaparkan di laman utama'}
              </p>
            </div>
          ))}
        </div>
      </Panel>

      <Toast message={toast} onDone={() => setToast(null)} />
    </div>
  );
}

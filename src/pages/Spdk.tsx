import { useRef } from 'react';
import type { KeyboardEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { SpdkFlow } from '@/sections/spdk/SpdkFlow';
import { StatusPanel } from '@/sections/spdk/StatusPanel';
import { DemoBadge } from '@/sections/spdk/ui';

type TabId = 'daftar' | 'status';

const TABS: { id: TabId; label: string }[] = [
  { id: 'daftar', label: 'Pendaftaran' },
  { id: 'status', label: 'Semak status' },
];

export default function Spdk() {
  const [params, setParams] = useSearchParams();
  const tab: TabId = params.get('tab') === 'status' ? 'status' : 'daftar';
  const receipt = params.get('resit') ?? '';
  const tabRefs = useRef(new Map<TabId, HTMLButtonElement>());

  function selectTab(next: TabId) {
    const nextParams = new URLSearchParams(params);
    if (next === 'status') {
      nextParams.set('tab', 'status');
    } else {
      nextParams.delete('tab');
      nextParams.delete('resit');
    }
    setParams(nextParams, { replace: true });
  }

  function handleTabKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const isArrow = event.key === 'ArrowRight' || event.key === 'ArrowLeft';
    const isEdge = event.key === 'Home' || event.key === 'End';
    if (!isArrow && !isEdge) return;

    event.preventDefault();
    let nextIndex = index;
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % TABS.length;
    else if (event.key === 'ArrowLeft') nextIndex = (index - 1 + TABS.length) % TABS.length;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = TABS.length - 1;

    const next = TABS[nextIndex];
    if (!next) return;
    selectTab(next.id);
    tabRefs.current.get(next.id)?.focus();
  }

  return (
    <div className="page-container pb-24 pt-28 sm:pt-36">
      <div className="spdk-noprint flex flex-wrap items-start justify-between gap-x-8 gap-y-5">
        <div className="min-w-0">
          <p className="eyebrow">SPDK · Pendaftaran kokurikulum</p>
          <h1 className="display-serif mt-4 max-w-[18ch] text-4xl sm:text-5xl">
            Pilih dengan tenang.
          </h1>
          <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-ink-soft sm:text-lg">
            Bukan siapa paling laju. Susun pilihan mengikut kategori; tempat diagihkan
            selepas tetingkap ditutup.
          </p>
        </div>

        <div className="flex shrink-0 flex-row flex-wrap items-center gap-x-4 gap-y-2 sm:flex-col sm:items-end sm:gap-3">
          <DemoBadge label="Demo · data contoh" />
          <Link
            to="/spdk/guru"
            className="group inline-flex min-h-11 items-center gap-2 font-condensed text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-soft transition-colors duration-200 hover:text-ink"
          >
            Konsol guru
            <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">
              →
            </span>
          </Link>
        </div>
      </div>

      <div className="spdk-noprint mt-10 border-b border-line">
        <div role="tablist" aria-label="SPDK" className="flex gap-6">
          {TABS.map((item, index) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                ref={(node) => {
                  if (node) tabRefs.current.set(item.id, node);
                  else tabRefs.current.delete(item.id);
                }}
                type="button"
                role="tab"
                id={`spdk-tab-${item.id}`}
                aria-selected={active}
                aria-controls={`spdk-panel-${item.id}`}
                tabIndex={active ? 0 : -1}
                onClick={() => selectTab(item.id)}
                onKeyDown={(event) => handleTabKey(event, index)}
                className={`-mb-px min-h-11 border-b-2 px-0 pb-3 pt-2 font-condensed text-[12px] font-semibold uppercase tracking-[0.14em] transition-colors duration-200 ${
                  active
                    ? 'border-ink text-ink'
                    : 'border-transparent text-muted hover:text-ink'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      <div
        role="tabpanel"
        id="spdk-panel-daftar"
        aria-labelledby="spdk-tab-daftar"
        hidden={tab !== 'daftar'}
        className="mt-8"
      >
        <SpdkFlow />
      </div>

      <div
        role="tabpanel"
        id="spdk-panel-status"
        aria-labelledby="spdk-tab-status"
        hidden={tab !== 'status'}
        className="mt-8"
      >
        <StatusPanel initialReceipt={receipt} />
      </div>
    </div>
  );
}

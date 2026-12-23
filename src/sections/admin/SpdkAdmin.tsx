import { useState } from 'react';
import type { SpdkUnit } from '@/lib/types';
import { SPDK_UNITS, SPDK_CATEGORY_LABELS } from '@/data/spdk';
import {
  AdminHeader,
  DataTable,
  Notice,
  Panel,
  Toast,
  Toggle,
  btnOutline,
  inputClass,
  tdClass,
  thClass,
} from './ui';
import { SPDK_WAITLIST } from './demoData';

function cloneUnits(source: SpdkUnit[]): SpdkUnit[] {
  return source.map((unit) => ({ ...unit, forms: [...unit.forms] }));
}

function eligibility(unit: SpdkUnit): string {
  const gender = unit.gender === 'L' ? 'Lelaki' : unit.gender === 'P' ? 'Perempuan' : 'Semua';
  const forms = unit.forms.length > 0 ? `T${unit.forms[0]}–T${unit.forms[unit.forms.length - 1]}` : 'Tiada';
  return `${gender} · ${forms}${unit.ppkiOk ? ' · PPKI' : ''}`;
}

function csvCell(value: string | number | boolean): string {
  return `"${String(value).replace(/"/g, '""')}"`;
}

function downloadCsv(filename: string, rows: (string | number | boolean)[][]) {
  const csv = rows.map((row) => row.map(csvCell).join(',')).join('\r\n');
  const blob = new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function SpdkAdmin() {
  const [units, setUnits] = useState<SpdkUnit[]>(() => cloneUnits(SPDK_UNITS));
  const [toast, setToast] = useState<string | null>(null);

  const totalQuota = units.reduce((total, unit) => total + unit.quota, 0);
  const totalTaken = units.reduce((total, unit) => total + unit.taken, 0);
  const fullCount = units.filter((unit) => unit.taken >= unit.quota).length;

  const patch = (id: string, changes: Partial<SpdkUnit>) => {
    setUnits((prev) => prev.map((unit) => (unit.id === id ? { ...unit, ...changes } : unit)));
  };

  const exportRoster = () => {
    const header = [
      'Unit',
      'Kategori',
      'Guru',
      'Kuota',
      'Diambil',
      'Baki',
      'Kelayakan',
      'Papar',
    ];
    const unitRows = units.map((unit) => [
      unit.name,
      SPDK_CATEGORY_LABELS[unit.category],
      unit.teacher,
      unit.quota,
      unit.taken,
      Math.max(unit.quota - unit.taken, 0),
      eligibility(unit),
      unit.visible ? 'Ya' : 'Tidak',
    ]);
    const waitRows = SPDK_WAITLIST.map((row) => [
      `Senarai menunggu · ${row.unit}`,
      'Senarai menunggu',
      '',
      '',
      '',
      '',
      `${row.name} (${row.klass}) — pilihan ${row.preference}`,
      row.since,
    ]);

    downloadCsv('smkkj-spdk-senarai.csv', [header, ...unitRows, ...waitRows]);
    setToast('Senarai dieksport (demo) — semak muat turun pelayar.');
  };

  return (
    <div className="grid gap-8">
      <AdminHeader
        eyebrow="SPDK"
        title="Kuota dan senarai menunggu"
        intro="Kuota, bilangan diambil dan kelayakan setiap unit kokurikulum. Perubahan di sini tidak disimpan ke pelayan."
        actions={
          <button type="button" onClick={exportRoster} className={btnOutline}>
            Eksport senarai
          </button>
        }
      />

      <div className="grid grid-cols-3 divide-x divide-line rounded-media border border-line bg-surface">
        {[
          { label: 'Jumlah kuota', value: totalQuota },
          { label: 'Telah diambil', value: totalTaken },
          { label: 'Unit penuh', value: fullCount },
        ].map((stat) => (
          <div key={stat.label} className="min-w-0 px-3 py-3 sm:px-5 sm:py-4">
            <p className="eyebrow text-[10px]">{stat.label}</p>
            <p className="mt-2 font-condensed text-xl font-bold leading-none tracking-[-0.02em] text-ink tabular-nums sm:text-2xl">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      <Panel
        title="Unit kokurikulum"
        description={`${units.length} unit · kuota boleh disunting · kelayakan dipaparkan untuk semakan.`}
        bodyClassName="overflow-hidden"
      >
        <DataTable minWidth="min-w-[860px]">
          <thead>
            <tr>
              <th scope="col" className={`${thClass} sticky left-0 z-10 border-r border-line`}>
                Unit
              </th>
              <th scope="col" className={thClass}>
                Kategori
              </th>
              <th scope="col" className={`${thClass} w-[92px]`}>
                Kuota
              </th>
              <th scope="col" className={`${thClass} w-[92px]`}>
                Diambil
              </th>
              <th scope="col" className={`${thClass} w-[160px]`}>
                Baki
              </th>
              <th scope="col" className={thClass}>
                Kelayakan
              </th>
              <th scope="col" className={`${thClass} w-[88px]`}>
                Papar
              </th>
            </tr>
          </thead>
          <tbody>
            {units.map((unit) => {
              const remaining = Math.max(unit.quota - unit.taken, 0);
              const fill = unit.quota > 0 ? Math.min(unit.taken / unit.quota, 1) : 1;
              const full = unit.taken >= unit.quota;

              return (
                <tr key={unit.id}>
                  <td className={`${tdClass} sticky left-0 z-10 border-r border-line bg-surface`}>
                    <div className="min-w-[180px]">
                      <p className="text-sm text-ink">{unit.name}</p>
                      <p className="mt-0.5 text-[11px] text-muted">
                        {unit.day} · {unit.time}
                      </p>
                    </div>
                  </td>
                  <td className={`${tdClass} whitespace-nowrap`}>
                    {SPDK_CATEGORY_LABELS[unit.category]}
                  </td>
                  <td className={tdClass}>
                    <label className="sr-only" htmlFor={`quota-${unit.id}`}>
                      Kuota {unit.name}
                    </label>
                    <input
                      id={`quota-${unit.id}`}
                      type="number"
                      min={0}
                      step={1}
                      value={unit.quota}
                      onChange={(event) => {
                        const next = Number(event.target.value);
                        patch(unit.id, {
                          quota: Number.isFinite(next) ? Math.max(0, Math.trunc(next)) : 0,
                        });
                      }}
                      className={`${inputClass} w-20 tabular-nums`}
                    />
                  </td>
                  <td className={`${tdClass} tabular-nums`}>{unit.taken}</td>
                  <td className={tdClass}>
                    <div className="flex items-center gap-2">
                      <span className="h-1.5 w-20 overflow-hidden rounded-full bg-canvas-warm">
                        <span
                          className={`block h-full rounded-full ${full ? 'bg-gold' : 'bg-brand'}`}
                          style={{ width: `${Math.round(fill * 100)}%` }}
                        />
                      </span>
                      <span className="text-xs tabular-nums text-ink-soft">{remaining} baki</span>
                    </div>
                    {full && (
                      <span className="mt-1 inline-block font-condensed text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-soft">
                        Penuh
                      </span>
                    )}
                  </td>
                  <td className={`${tdClass} whitespace-nowrap text-xs`}>{eligibility(unit)}</td>
                  <td className={tdClass}>
                    <Toggle
                      checked={unit.visible}
                      onChange={(next) => patch(unit.id, { visible: next })}
                      label={`Papar unit ${unit.name}`}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </DataTable>
      </Panel>

      <Panel
        title="Senarai menunggu"
        description={`${SPDK_WAITLIST.length} murid menunggu tempat. Nama ialah data demo.`}
        bodyClassName="overflow-hidden"
      >
        <DataTable minWidth="min-w-[620px]">
          <thead>
            <tr>
              <th scope="col" className={`${thClass} sticky left-0 z-10 border-r border-line`}>
                Murid
              </th>
              <th scope="col" className={thClass}>
                Kelas
              </th>
              <th scope="col" className={thClass}>
                Unit
              </th>
              <th scope="col" className={`${thClass} w-[100px]`}>
                Pilihan
              </th>
              <th scope="col" className={`${thClass} w-[130px]`}>
                Sejak
              </th>
            </tr>
          </thead>
          <tbody>
            {SPDK_WAITLIST.map((row) => (
              <tr key={row.id}>
                <td className={`${tdClass} sticky left-0 z-10 border-r border-line bg-surface text-ink`}>
                  {row.name}
                </td>
                <td className={tdClass}>{row.klass}</td>
                <td className={tdClass}>{row.unit}</td>
                <td className={`${tdClass} tabular-nums`}>{row.preference}</td>
                <td className={`${tdClass} whitespace-nowrap text-xs text-muted`}>{row.since}</td>
              </tr>
            ))}
          </tbody>
        </DataTable>
      </Panel>

      <Notice tone="info" title="Pengesahan dan overrides">
        Tindakan pengesahan, penolakan dan override kuota memerlukan API D1 (M5). Halaman ini
        menyunting salinan tempatan sahaja.
      </Notice>

      <Toast message={toast} onDone={() => setToast(null)} />
    </div>
  );
}

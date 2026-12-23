import { Link } from 'react-router-dom';
import { PORTAL_LINKS } from '@/data/portal';
import { SPDK_UNITS } from '@/data/spdk';
import { AdminHeader, DataTable, Notice, Panel, tdClass, thClass } from './ui';
import { RECENT_CHANGES, SPDK_WAITLIST, SPDK_WINDOWS } from './demoData';

const LAST_IMPORT = '12 Nov 2026';
const DAYS_SINCE_IMPORT = 26;

const windowStyle: Record<string, string> = {
  menunggu: 'border-gold bg-gold-soft text-on-gold',
  draf: 'border-line bg-canvas-warm text-ink-soft',
  dibuka: 'border-brand bg-brand-soft text-brand-deep',
};

export default function Overview() {
  const missingUrls = PORTAL_LINKS.filter((link) => link.url.trim() === '' || link.url.trim() === '#');
  const hidden = PORTAL_LINKS.filter((link) => !link.visible);
  const fullUnits = SPDK_UNITS.filter((unit) => unit.taken >= unit.quota);

  const cards = [
    {
      label: 'Pautan diterbitkan',
      value: String(PORTAL_LINKS.length),
      note:
        missingUrls.length > 0
          ? `${missingUrls.length} kad tanpa URL · ${hidden.length} tersembunyi`
          : `${hidden.length} kad tersembunyi`,
      to: '/admin/pautan',
      href: 'Urus pautan',
    },
    {
      label: 'Unit SPDK',
      value: String(SPDK_UNITS.length),
      note: `${fullUnits.length} penuh · ${SPDK_WAITLIST.length} di senarai menunggu`,
      to: '/admin/spdk',
      href: 'Urus SPDK',
    },
    {
      label: 'Import analitik',
      value: LAST_IMPORT,
      note: `${DAYS_SINCE_IMPORT} hari lalu — data lapuk`,
      to: '/admin/analitik',
      href: 'Import data',
    },
  ];

  return (
    <div className="grid gap-8">
      <AdminHeader
        eyebrow="Overview"
        title="Keadaan pentadbir"
        intro="Ringkasan perubahan, tingkap SPDK dan status data. Semua angka di bawah ialah data demo."
        actions={
          <span className="font-condensed text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
            08 Dis 2026
          </span>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => (
          <div
            key={card.label}
            className="flex flex-col justify-between gap-6 rounded-media border border-line bg-surface p-5"
          >
            <div>
              <p className="eyebrow">{card.label}</p>
              <p className="mt-3 font-condensed font-bold text-[2rem] leading-none tracking-[-0.02em] text-ink tabular-nums">
                {card.value}
              </p>
              <p className="mt-2 text-xs text-muted">{card.note}</p>
            </div>
            <Link
              to={card.to}
              className="inline-flex w-fit items-center gap-1.5 text-xs font-medium text-ink-soft underline-offset-4 hover:text-ink hover:underline"
            >
              {card.href}
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <Panel
          title="Perubahan terkini"
          description="Lima mutasi terakhir daripada log audit (demo)."
          bodyClassName="overflow-hidden"
          action={
            <Link to="/admin/audit" className="text-xs text-ink-soft underline-offset-4 hover:underline">
              Lihat audit
            </Link>
          }
        >
          <DataTable minWidth="min-w-[560px]">
            <thead>
              <tr>
                <th scope="col" className={thClass}>
                  Tindakan
                </th>
                <th scope="col" className={thClass}>
                  Butiran
                </th>
                <th scope="col" className={thClass}>
                  Masa
                </th>
              </tr>
            </thead>
            <tbody>
              {RECENT_CHANGES.map((change) => (
                <tr key={change.id}>
                  <td className={`${tdClass} text-ink`}>{change.action}</td>
                  <td className={tdClass}>
                    {change.detail}
                    <span className="mt-0.5 block font-condensed text-[11px] uppercase tracking-[0.1em] text-muted">
                      {change.actor}
                    </span>
                  </td>
                  <td className={`${tdClass} whitespace-nowrap text-xs text-muted`}>{change.time}</td>
                </tr>
              ))}
            </tbody>
          </DataTable>
        </Panel>

        <div className="grid content-start gap-6">
          <Panel
            title="Tingkap SPDK"
            description="Menunggu tindakan sebelum pilihan dibuka."
            bodyClassName="px-5 py-4"
            action={
              <Link to="/admin/spdk" className="text-xs text-ink-soft underline-offset-4 hover:underline">
                Urus
              </Link>
            }
          >
            <ul className="grid gap-3">
              {SPDK_WINDOWS.map((win) => (
                <li key={win.id} className="grid gap-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm text-ink">{win.label}</span>
                    <span
                      className={`rounded-full border px-2 py-0.5 font-condensed text-[10px] font-semibold uppercase tracking-[0.14em] ${
                        windowStyle[win.status] ?? windowStyle.draf
                      }`}
                    >
                      {win.status}
                    </span>
                  </div>
                  <p className="text-xs text-muted tabular-nums">
                    {win.range} · {win.note}
                  </p>
                </li>
              ))}
            </ul>
          </Panel>

          <Notice tone="warn" title="Data analitik mungkin lapuk">
            Import terakhir {LAST_IMPORT}, {DAYS_SINCE_IMPORT} hari lalu. Sasaran sekolah: satu
            import setiap awal bulan.{' '}
            <Link to="/admin/analitik" className="underline underline-offset-2">
              Buka halaman analitik
            </Link>
            .
          </Notice>
        </div>
      </div>
    </div>
  );
}

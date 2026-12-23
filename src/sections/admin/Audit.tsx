import { AdminHeader, DataTable, Notice, Panel, tdClass, thClass } from './ui';
import { AUDIT_ROWS } from './demoData';

export default function Audit() {
  return (
    <div className="grid gap-8">
      <AdminHeader
        eyebrow="Audit"
        title="Log perubahan"
        intro="Setiap mutasi direkod dengan pelaku, tindakan, entiti dan masa. Lapan baris demo di bawah."
        actions={
          <span className="rounded-full border border-line bg-canvas-warm px-3 py-1 font-condensed text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-soft">
            8 rekod
          </span>
        }
      />

      <Panel
        title="Mutasi terkini"
        description="Tertua di bawah, terbaharu di atas."
        bodyClassName="overflow-hidden"
      >
        <DataTable minWidth="min-w-[720px]">
          <thead>
            <tr>
              <th
                scope="col"
                className={`${thClass} sticky left-0 z-10 w-[160px] border-r border-line`}
              >
                Masa
              </th>
              <th scope="col" className={thClass}>
                Pelaku
              </th>
              <th scope="col" className={thClass}>
                Tindakan
              </th>
              <th scope="col" className={thClass}>
                Entiti
              </th>
            </tr>
          </thead>
          <tbody>
            {AUDIT_ROWS.map((row) => (
              <tr key={row.id}>
                <td
                  className={`${tdClass} sticky left-0 z-10 whitespace-nowrap border-r border-line bg-surface text-xs text-muted tabular-nums`}
                >
                  {row.time}
                </td>
                <td className={`${tdClass} text-xs text-ink`}>{row.actor}</td>
                <td className={`${tdClass} text-ink`}>{row.action}</td>
                <td className={tdClass}>{row.entity}</td>
              </tr>
            ))}
          </tbody>
        </DataTable>
      </Panel>

      <Notice tone="info" title="Apa yang belum direkod">
        Nilai sebelum/selepas, cincangan IP dan id sesi memerlukan API D1 (M5). Demo ini menyimpan
        log dalam memori sahaja.
      </Notice>
    </div>
  );
}

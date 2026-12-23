import { Link } from 'react-router-dom';
import { TeacherConsole } from '@/sections/spdk/TeacherConsole';
import { DemoBadge } from '@/sections/spdk/ui';

/** W9 owns this file. Konsol guru untuk kuota, senarai menunggu dan isu. */
export default function SpdkGuru() {
  return (
    <div className="page-container pb-24 pt-32">
      <Link
        to="/spdk"
        className="inline-flex min-h-11 items-center gap-2 text-[12px] text-ink-soft transition-colors duration-200 hover:text-ink"
      >
        <span aria-hidden="true">←</span>
        Kembali ke pendaftaran
      </Link>

      <div className="mt-5 flex flex-wrap items-start justify-between gap-x-8 gap-y-5">
        <div className="min-w-0">
          <p className="eyebrow">SPDK · Konsol guru</p>
          <h1 className="display-serif mt-4 max-w-[20ch] text-4xl sm:text-5xl">
            Kuota, senarai menunggu, isu.
          </h1>
          <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-ink-soft sm:text-lg">
            Satu meja untuk memantau pengisian unit, menandakan kehadiran dan
            menyelesaikan kes kelayakan.
          </p>
        </div>

        <div className="flex shrink-0 flex-col items-start gap-2 sm:items-end">
          <DemoBadge label="Demo · data contoh" />
          <p className="max-w-[22ch] text-[11px] leading-relaxed text-muted sm:text-right">
            Tiada log masuk pada pas ini. Semua tindakan disimpan dalam pelayar.
          </p>
        </div>
      </div>

      <div className="mt-10">
        <TeacherConsole />
      </div>
    </div>
  );
}

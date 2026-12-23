import { useEffect, useState } from 'react';
import { Attendance } from '@/sections/dashboard/Attendance';
import { DashboardHeader } from '@/sections/dashboard/DashboardHeader';
import {
  DashboardError,
  DashboardSkeleton,
  DemoStateControl,
  StaleBanner,
  type PreviewState,
} from '@/sections/dashboard/DashboardStates';
import { Demographics } from '@/sections/dashboard/Demographics';
import { Enrolment } from '@/sections/dashboard/Enrolment';
import { KpiRow } from '@/sections/dashboard/KpiRow';
import { Teachers } from '@/sections/dashboard/Teachers';
import { CURRENT_YEAR } from '@/sections/dashboard/dashboardData';

/**
 * W7 — the public analytics dashboard.
 *
 * Data is local (src/data/metrics.ts) and synchronous; the short skeleton
 * stands in for the future D1 read so the loading state exists in the page.
 * Every chart is hand-built SVG with an sr-only table and a local CSV export.
 */
export default function Dashboard() {
  const [year, setYear] = useState<string>(CURRENT_YEAR);
  const [loading, setLoading] = useState(true);
  const [preview, setPreview] = useState<PreviewState>('ready');

  useEffect(() => {
    const timeout = window.setTimeout(() => setLoading(false), 450);
    return () => window.clearTimeout(timeout);
  }, []);

  const isError = preview === 'error';
  const isStale = preview === 'stale' || year !== CURRENT_YEAR;

  return (
    <div className="page-container pb-24 pt-32 md:pt-36">
      <DashboardHeader year={year} onYearChange={setYear} />

      <p className="sr-only" role="status" aria-live="polite">
        {loading ? 'Memuatkan data dashboard.' : `Paparan data tahun ${year}.`}
      </p>

      {loading ? (
        <DashboardSkeleton />
      ) : (
        <div className="mt-10 space-y-10 md:mt-12 md:space-y-14">
          {isError ? (
            <DashboardError onRetry={() => setPreview('ready')} />
          ) : (
            <>
              {isStale && <StaleBanner year={year} />}
              <KpiRow year={year} />
              <Enrolment year={year} onYearChange={setYear} />
              <Demographics year={year} onYearChange={setYear} />
              <Teachers year={year} onYearChange={setYear} />
              <Attendance year={year} onYearChange={setYear} />
            </>
          )}

          <DemoStateControl value={preview} onChange={setPreview} />
        </div>
      )}
    </div>
  );
}

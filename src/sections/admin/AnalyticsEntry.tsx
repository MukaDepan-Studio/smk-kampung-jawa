import { useMemo, useState } from 'react';
import Papa from 'papaparse';
import { METRICS } from '@/data/metrics';
import {
  AdminHeader,
  DataTable,
  Notice,
  Panel,
  btnGold,
  btnOutline,
  tdClass,
  thClass,
} from './ui';

interface CsvColumn {
  name: string;
  count: number;
  sum: number;
  mean: number;
}

interface CsvSummary {
  fileName: string;
  sizeKb: string;
  rows: number;
  columns: number;
  emptyCells: number;
  numeric: CsvColumn[];
}

function metric(key: string): string {
  const row = METRICS.find((item) => item.id === key || (item.scope === 'school' && item.key === key));
  if (!row) return '—';
  return row.unit === 'percent' ? `${row.value}%` : row.value.toLocaleString('en-MY');
}

/** Columns that parse as numbers in at least half their non-empty cells. */
function numericColumns(data: Record<string, string>[]): CsvColumn[] {
  const headers = Object.keys(data[0] ?? {});
  const found: CsvColumn[] = [];

  for (const header of headers) {
    const values: number[] = [];
    let nonEmpty = 0;

    for (const row of data) {
      const raw = (row[header] ?? '').trim();
      if (raw === '') continue;
      nonEmpty += 1;
      const cleaned = raw.replace(/[\s,%]/g, '');
      const parsed = Number(cleaned);
      if (cleaned !== '' && Number.isFinite(parsed)) values.push(parsed);
    }

    if (values.length > 0 && values.length >= Math.ceil(nonEmpty / 2)) {
      const sum = values.reduce((total, value) => total + value, 0);
      found.push({
        name: header,
        count: values.length,
        sum,
        mean: sum / values.length,
      });
    }
  }

  return found.slice(0, 8);
}

const DEMO_AGGREGATES = [
  { label: 'Jumlah murid', value: metric('enrol-2026'), source: 'EMIS · Okt 2026' },
  { label: 'Jumlah guru', value: metric('teacher-total'), source: 'EMIS · Okt 2026' },
  { label: 'Kehadiran bulanan', value: metric('att-nov'), source: 'APDM · Nov 2026' },
  { label: 'Kelas', value: '60', source: 'Data demo' },
];

export default function AnalyticsEntry() {
  const [summary, setSummary] = useState<CsvSummary | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  const handleFile = async (file: File) => {
    setError(null);
    setFileName(file.name);

    if (!file.name.toLowerCase().endsWith('.csv')) {
      setSummary(null);
      setError('Hanya fail CSV diterima dalam demo ini.');
      return;
    }

    try {
      const text = await file.text();
      const parsed = Papa.parse<Record<string, string>>(text, {
        header: true,
        skipEmptyLines: true,
      });
      const rows = parsed.data.filter((row) => Object.values(row).some((cell) => (cell ?? '') !== ''));
      const headers = parsed.meta.fields ?? Object.keys(rows[0] ?? {});

      if (rows.length === 0 || headers.length === 0) {
        setSummary(null);
        setError('Fail kosong atau tiada baris data yang sah.');
        return;
      }

      const emptyCells = rows.reduce(
        (total, row) => total + headers.filter((header) => (row[header] ?? '').trim() === '').length,
        0,
      );

      setSummary({
        fileName: file.name,
        sizeKb: `${Math.max(file.size / 1024, 0.1).toFixed(1)} KB`,
        rows: rows.length,
        columns: headers.length,
        emptyCells,
        numeric: numericColumns(rows),
      });
    } catch {
      setSummary(null);
      setError('Fail tidak dapat dibaca dalam pelayar ini.');
    }
  };

  const tiles = useMemo(() => {
    if (!summary) return DEMO_AGGREGATES.map((row) => ({ label: row.label, value: row.value }));
    return [
      { label: 'Baris data', value: summary.rows.toLocaleString('en-MY') },
      { label: 'Lajur', value: String(summary.columns) },
      { label: 'Lajur berangka', value: String(summary.numeric.length) },
      { label: 'Sel kosong', value: summary.emptyCells.toLocaleString('en-MY') },
    ];
  }, [summary]);

  return (
    <div className="grid gap-8">
      <AdminHeader
        eyebrow="Analitik"
        title="Import data analitik"
        intro="Muat naik eksport KPM untuk pratonton agregat. Fail dibaca dalam pelayar dan tidak dimuat naik ke pelayan."
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Panel
          title="Fail KPM"
          description="CSV sahaja untuk demo ini."
          bodyClassName="px-5 py-5"
        >
          <label
            htmlFor="csv-input"
            onDragOver={(event) => {
              event.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(event) => {
              event.preventDefault();
              setDragging(false);
              const file = event.dataTransfer.files[0];
              if (file) void handleFile(file);
            }}
            className={`grid cursor-pointer place-items-center gap-2 rounded-media border border-dashed px-6 py-12 text-center transition-colors focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-gold ${
              dragging ? 'border-gold bg-gold-soft/50' : 'border-line-strong bg-canvas'
            }`}
          >
            <span className="font-condensed text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
              Lepaskan fail di sini
            </span>
            <span className="text-sm text-ink">atau pilih fail CSV</span>
            <span className="max-w-xs text-xs text-muted">
              Contoh: eksport EMIS / APDM. Tiada muat naik pelayan.
            </span>
            <input
              id="csv-input"
              type="file"
              accept=".csv,text/csv"
              className="sr-only"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) void handleFile(file);
                event.target.value = '';
              }}
            />
          </label>

          <div className="mt-4 grid gap-2 text-sm">
            {fileName ? (
              <p className="text-ink">
                <span className="text-muted">Fail:</span> {fileName}
                {summary && <span className="text-muted"> · {summary.sizeKb}</span>}
              </p>
            ) : (
              <p className="text-muted">Belum ada fail dipilih.</p>
            )}
            {error && (
              <p role="alert" className="text-sm text-red">
                {error}
              </p>
            )}
          </div>

          <div className="mt-5 border-t border-line pt-4">
            <p className="text-xs text-muted">
              Import terakhir: 12 Nov 2026 · 42 agregat. Sumber: EMIS (demo).
            </p>
          </div>

          <div className="mt-4 border-t border-line pt-4">
            <p className="eyebrow mb-2">Format dijangka</p>
            <ul className="grid gap-1 text-xs text-ink-soft">
              <li>Satu baris tajuk, kemudian satu baris setiap rekod.</li>
              <li>Lajur berangka dikira sebagai agregat (jumlah dan purata).</li>
              <li>Tiada nama penuh atau nombor kad pengenalan murid.</li>
            </ul>
          </div>
        </Panel>

        <div className="grid content-start gap-6">
          <Panel
            title="Agregat dikira"
            description={summary ? 'Daripada fail yang dipilih.' : 'Nilai semasa laman (data demo).'}
            bodyClassName="px-5 py-5"
          >
            <dl className="grid grid-cols-2 gap-4">
              {tiles.map((tile) => (
                <div key={tile.label}>
                  <dt className="text-xs text-muted">{tile.label}</dt>
                  <dd className="mt-1 font-condensed text-[28px] font-bold leading-none tracking-[-0.02em] text-ink tabular-nums">
                    {tile.value}
                  </dd>
                </div>
              ))}
            </dl>

            {summary && summary.numeric.length > 0 && (
              <div className="mt-5 border-t border-line pt-4">
                <p className="eyebrow mb-2">Lajur berangka</p>
                <DataTable minWidth="min-w-[420px]">
                  <thead>
                    <tr>
                      <th scope="col" className={thClass}>
                        Lajur
                      </th>
                      <th scope="col" className={`${thClass} text-right`}>
                        Jumlah
                      </th>
                      <th scope="col" className={`${thClass} text-right`}>
                        Purata
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {summary.numeric.map((column) => (
                      <tr key={column.name}>
                        <td className={`${tdClass} text-ink`}>{column.name}</td>
                        <td className={`${tdClass} text-right tabular-nums`}>
                          {column.sum.toLocaleString('en-MY', { maximumFractionDigits: 2 })}
                        </td>
                        <td className={`${tdClass} text-right tabular-nums`}>
                          {column.mean.toLocaleString('en-MY', { maximumFractionDigits: 2 })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </DataTable>
              </div>
            )}

            {summary && summary.numeric.length === 0 && (
              <p className="mt-5 border-t border-line pt-4 text-xs text-muted">
                Tiada lajur berangka dikesan dalam fail ini.
              </p>
            )}
          </Panel>

          <Panel
            title="Terbit"
            description="Hanya agregat disimpan. Baris individu tidak dimasukkan."
            bodyClassName="px-5 py-5"
          >
            <div className="flex flex-wrap items-center gap-3">
              <button type="button" disabled className={btnGold}>
                Terbitkan
              </button>
              <span className="rounded-full border border-line bg-canvas-warm px-2.5 py-1 font-condensed text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-soft">
                Demo sahaja
              </span>
              <button type="button" className={btnOutline} onClick={() => setSummary(null)}>
                Kosongkan
              </button>
            </div>
            <p className="mt-3 text-xs text-muted">
              Penerbitan sebenar memerlukan API D1 pada M5. Butang ini tidak menghantar apa-apa.
            </p>
          </Panel>
        </div>
      </div>

      <Notice tone="info" title="Privasi">
        Fail diproses sepenuhnya dalam pelayar. Tiada permintaan rangkaian dihantar semasa import.
      </Notice>
    </div>
  );
}

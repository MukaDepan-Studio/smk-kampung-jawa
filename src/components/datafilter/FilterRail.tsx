import type { ColumnMeta, DerivedStats, EngineQuery, FilterRule, Operator, QueryResult } from '@/core/types';
import { describeRules } from '@/core/queryText';
import { AlertIcon, CloseIcon, PlusIcon } from './Icons';
import { formatCount, operatorsFor, valueHint } from './labels';

interface FilterRailProps {
  columns: ColumnMeta[];
  query: EngineQuery;
  result: QueryResult | null;
  derived: DerivedStats | null;
  onChange: (query: EngineQuery) => void;
  onReset: () => void;
  idPrefix: string;
  onClose?: () => void;
}

export function FilterRail({
  columns,
  query,
  result,
  derived,
  onChange,
  onReset,
  idPrefix,
  onClose,
}: FilterRailProps) {
  const sourceColumns = columns.filter((column) => !column.derived);
  const derivedColumns = columns.filter((column) => column.derived);
  const sentence = describeRules(query.rules, columns, query.conjunction);
  const hasIncome = derivedColumns.some((column) => column.role === 'incomeGroup');
  const hasAge = derivedColumns.some((column) => column.role === 'age');
  const hasGuardians = derivedColumns.some((column) => column.role === 'siblings');
  const hasGenderCheck =
    columns.some((column) => column.role === 'ic') && columns.some((column) => column.role === 'gender');
  const thresholdInvalid = query.thresholds.t20 <= query.thresholds.b40;

  const update = (patch: Partial<EngineQuery>) => onChange({ ...query, ...patch });

  const updateRule = (id: string, patch: Partial<FilterRule>) => {
    update({ rules: query.rules.map((rule) => (rule.id === id ? { ...rule, ...patch } : rule)) });
  };

  const addRule = () => {
    if (query.rules.length >= 5) return;
    const preferred =
      columns.find((column) => column.role === 'form') ??
      columns.find((column) => column.role === 'gender') ??
      columns.find((column) => !column.derived) ??
      columns[0];
    if (!preferred) return;
    const rule: FilterRule = {
      id: `s-${Date.now()}-${query.rules.length}`,
      column: preferred.index,
      op: 'eq',
      value: '',
    };
    update({ rules: [...query.rules, rule] });
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between gap-3">
        <p className="eyebrow text-ink-soft">Penapis</p>
        <button
          type="button"
          onClick={onReset}
          disabled={query.rules.length === 0}
          className="rounded-full px-2 py-1 text-xs font-medium text-ink-soft underline decoration-line-strong underline-offset-4 transition-colors hover:text-brand disabled:opacity-40"
        >
          Set semula
        </button>
      </div>

      <div className="mt-3 rounded-media border border-line bg-canvas-warm/70 p-3.5">
        <p className="font-display text-lg leading-snug text-ink">{sentence}</p>
        <p className="mt-2 text-xs tabular-nums text-muted" aria-live="polite" aria-atomic="true">
          {result ? (
            <>
              {formatCount(result.matched)} daripada {formatCount(result.total)} baris
            </>
          ) : (
            'Menunggu fail'
          )}
        </p>
      </div>

      {query.rules.length > 1 && (
        <div className="mt-3 flex items-center justify-between gap-3">
          <span className="text-xs text-ink-soft">Gabungkan syarat</span>
          <div className="inline-flex rounded-full border border-line bg-surface p-0.5" role="group" aria-label="Gabungan syarat">
            {(['and', 'or'] as const).map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={query.conjunction === value}
                onClick={() => update({ conjunction: value })}
                className={[
                  'rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] transition-colors',
                  query.conjunction === value ? 'bg-brand text-gold-soft' : 'text-muted hover:text-ink',
                ].join(' ')}
              >
                {value === 'and' ? 'Dan' : 'Atau'}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="mt-4 space-y-3">
        {query.rules.map((rule, index) => (
          <RuleEditor
            key={rule.id}
            rule={rule}
            index={index}
            columns={columns}
            sourceColumns={sourceColumns}
            derivedColumns={derivedColumns}
            idPrefix={idPrefix}
            onUpdate={(patch) => updateRule(rule.id, patch)}
            onRemove={() => update({ rules: query.rules.filter((item) => item.id !== rule.id) })}
          />
        ))}
      </div>

      <button
        type="button"
        onClick={addRule}
        disabled={query.rules.length >= 5}
        className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-input border border-dashed border-line-strong px-3 py-2.5 text-sm font-medium text-ink-soft transition-colors hover:border-brand hover:text-brand disabled:cursor-not-allowed disabled:opacity-40"
      >
        <PlusIcon className="size-4" />
        Tambah syarat
      </button>
      <p className="mt-1.5 text-[11px] text-muted">Maksimum 5 syarat. Semua diproses dalam tab ini.</p>

      <section className="mt-6 border-t border-line pt-5" aria-labelledby={`${idPrefix}-derived`}>
        <p id={`${idPrefix}-derived`} className="eyebrow text-ink-soft">
          Medan terbitan
        </p>

        {hasIncome ? (
          <div className="mt-3">
            <p className="text-xs leading-relaxed text-ink-soft">
              Kumpulan pendapatan isi rumah daripada kedua-dua lajur pendapatan penjaga.
            </p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <ThresholdField
                label="Had B40"
                value={query.thresholds.b40}
                onChange={(value) => update({ thresholds: { ...query.thresholds, b40: value } })}
              />
              <ThresholdField
                label="Had T20"
                value={query.thresholds.t20}
                onChange={(value) => update({ thresholds: { ...query.thresholds, t20: value } })}
              />
            </div>
            <p className={`mt-2 text-[11px] tabular-nums ${thresholdInvalid ? 'text-red' : 'text-muted'}`}>
              {thresholdInvalid
                ? 'Had T20 mesti lebih besar daripada had B40.'
                : `B40 < RM ${formatCount(query.thresholds.b40)} · M40 tengah · T20 ≥ RM ${formatCount(query.thresholds.t20)}`}
            </p>
            <p className="mt-1 text-[11px] text-muted">Sumber: DOSM {query.thresholds.year}. Boleh diubah.</p>

            {derived && (
              <dl className="mt-3 space-y-1.5 text-xs">
                <StatRow label="Pendapatan tidak diketahui" value={derived.incomeUnknown} />
                <StatRow label="Pendapatan tidak lengkap" value={derived.incomePartial} />
              </dl>
            )}
          </div>
        ) : (
          <p className="mt-2 text-xs leading-relaxed text-muted">
            Tiada lajur pendapatan penjaga dalam fail ini, jadi B40 / M40 / T20 tidak dikira.
          </p>
        )}

        {hasAge && (
          <label className="mt-4 block">
            <span className="block text-xs text-ink-soft">Tarikh rujukan umur</span>
            <input
              type="date"
              value={query.referenceDate}
              onChange={(event) => update({ referenceDate: event.target.value })}
              className="mt-1 w-full rounded-input border border-line bg-surface px-2.5 py-2 text-sm text-ink tabular-nums"
            />
            <span className="mt-1 block text-[11px] text-muted">Umur dikira pada tarikh ini.</span>
          </label>
        )}

        {hasGuardians && derived && (
          <dl className="mt-4 space-y-1.5 border-t border-line pt-3 text-xs">
            <StatRow label="Penjaga unik" value={derived.uniqueGuardians} />
            <StatRow label="Murid tanpa IC penjaga" value={derived.studentsWithoutGuardianIc} />
            <StatRow label="Penjaga 2 anak atau lebih" value={derived.guardiansWithTwoPlus} />
          </dl>
        )}

        {hasGenderCheck && derived && derived.icGenderMismatch > 0 && (
          <p className="mt-3 flex items-start gap-2 rounded-input border border-gold/60 bg-gold-soft/50 px-2.5 py-2 text-[11px] leading-relaxed text-on-gold">
            <AlertIcon className="mt-0.5 size-3.5 shrink-0 text-brand-deep" />
            <span>
              {formatCount(derived.icGenderMismatch)} IC tidak sepadan dengan JANTINA. JANTINA tidak
              ditukar secara automatik.
            </span>
          </p>
        )}
      </section>

      {onClose && (
        <div className="mt-6 flex gap-2 border-t border-line pt-4">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-full border border-line px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:border-ink-soft"
          >
            Tutup
          </button>
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-full bg-brand px-4 py-2.5 text-sm font-medium text-gold-soft transition-transform hover:-translate-y-0.5"
          >
            Lihat hasil
          </button>
        </div>
      )}
    </div>
  );
}

function RuleEditor({
  rule,
  index,
  columns,
  sourceColumns,
  derivedColumns,
  idPrefix,
  onUpdate,
  onRemove,
}: {
  rule: FilterRule;
  index: number;
  columns: ColumnMeta[];
  sourceColumns: ColumnMeta[];
  derivedColumns: ColumnMeta[];
  idPrefix: string;
  onUpdate: (patch: Partial<FilterRule>) => void;
  onRemove: () => void;
}) {
  const column = columns[rule.column] ?? columns[0];
  const operators = operatorsFor(column.kind);
  const needsValue = rule.op !== 'empty' && rule.op !== 'notEmpty';
  const valueId = `${idPrefix}-value-${rule.id}`;
  const listId = `${idPrefix}-list-${rule.id}`;

  const changeColumn = (nextIndex: number) => {
    const next = columns[nextIndex];
    if (!next) return;
    const nextOperators = operatorsFor(next.kind);
    const op = nextOperators.some((option) => option.value === rule.op) ? rule.op : nextOperators[0].value;
    onUpdate({ column: nextIndex, op, value: '' });
  };

  const changeOperator = (op: Operator) => {
    onUpdate({ op, value: op === 'empty' || op === 'notEmpty' ? '' : rule.value });
  };

  return (
    <div className="rounded-media border border-line bg-canvas/50 p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="eyebrow text-muted">Syarat {String(index + 1).padStart(2, '0')}</span>
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Buang syarat ${index + 1}`}
          className="rounded-full p-1 text-muted transition-colors hover:bg-canvas-warm hover:text-red"
        >
          <CloseIcon className="size-3.5" />
        </button>
      </div>

      <label className="sr-only" htmlFor={`${idPrefix}-column-${rule.id}`}>
        Lajur
      </label>
      <select
        id={`${idPrefix}-column-${rule.id}`}
        value={rule.column}
        onChange={(event) => changeColumn(Number(event.target.value))}
        className="mt-2 w-full rounded-input border border-line bg-surface px-2 py-2 text-sm text-ink"
      >
        <optgroup label="Lajur fail">
          {sourceColumns.map((option) => (
            <option key={option.index} value={option.index}>
              {option.label}
            </option>
          ))}
        </optgroup>
        {derivedColumns.length > 0 && (
          <optgroup label="Medan terbitan">
            {derivedColumns.map((option) => (
              <option key={option.index} value={option.index}>
                {option.label}
              </option>
            ))}
          </optgroup>
        )}
      </select>

      <label className="sr-only" htmlFor={`${idPrefix}-op-${rule.id}`}>
        Syarat
      </label>
      <select
        id={`${idPrefix}-op-${rule.id}`}
        value={rule.op}
        onChange={(event) => changeOperator(event.target.value as Operator)}
        className="mt-2 w-full rounded-input border border-line bg-surface px-2 py-2 text-sm text-ink"
      >
        {operators.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>

      {needsValue ? (
        <div className="mt-2">
          <label className="sr-only" htmlFor={valueId}>
            Nilai untuk {column.label}
          </label>
          {column.topValues.length > 0 ? (
            <select
              id={valueId}
              value={rule.value}
              onChange={(event) => onUpdate({ value: event.target.value })}
              className="w-full rounded-input border border-line bg-surface px-2 py-2 text-sm text-ink"
            >
              <option value="">Pilih nilai</option>
              {rule.value && !column.topValues.includes(rule.value) && (
                <option value={rule.value}>{rule.value}</option>
              )}
              {column.topValues.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          ) : (
            <>
              <input
                id={valueId}
                list={column.sensitive ? undefined : listId}
                type="text"
                inputMode={column.kind === 'number' || column.kind === 'income' ? 'decimal' : 'text'}
                value={rule.value}
                onChange={(event) => onUpdate({ value: event.target.value })}
                placeholder={valueHint(column.kind)}
                className="w-full rounded-input border border-line bg-surface px-2 py-2 text-sm text-ink placeholder:text-muted/70"
              />
              {!column.sensitive && column.cardinality <= 200 && (
                <datalist id={listId}>
                  {column.topValues.map((value) => (
                    <option key={value} value={value} />
                  ))}
                </datalist>
              )}
              {column.sensitive && (
                <p className="mt-1 text-[11px] text-muted">
                  Nilai sensitif ditapis tanpa dipaparkan dalam senarai.
                </p>
              )}
            </>
          )}
        </div>
      ) : (
        <p className="mt-2 rounded-input border border-dashed border-line px-2 py-2 text-[11px] text-muted">
          Tiada nilai diperlukan.
        </p>
      )}
    </div>
  );
}

function ThresholdField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <label className="block">
      <span className="block text-[11px] text-ink-soft">{label}</span>
      <span className="mt-1 flex items-center gap-1 rounded-input border border-line bg-surface px-2">
        <span className="text-[11px] text-muted">RM</span>
        <input
          type="number"
          min={0}
          step={100}
          value={value}
          onChange={(event) => {
            const next = Number(event.target.value);
            if (Number.isFinite(next) && next >= 0) onChange(next);
          }}
          className="w-full min-w-0 bg-transparent py-2 text-sm text-ink tabular-nums outline-none"
        />
      </span>
    </label>
  );
}

function StatRow({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <dt className="text-ink-soft">{label}</dt>
      <dd className="tabular-nums text-ink">{formatCount(value)}</dd>
    </div>
  );
}

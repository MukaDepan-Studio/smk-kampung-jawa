import { LockIcon } from './Icons';

/** The permanent R1 claim: everything is processed in this browser tab. */
export function PrivacyBadge() {
  return (
    <p className="inline-flex items-center gap-2 rounded-full border border-brand/25 bg-brand-soft px-3.5 py-1.5 text-xs font-medium text-brand-deep dark:text-ink">
      <LockIcon className="size-3.5 shrink-0" />
      Diproses dalam pelayar anda. Tiada fail dimuat naik.
    </p>
  );
}

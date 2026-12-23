import { useEffect, useRef, useState } from 'react';
import type { SpdkCategory, SpdkStatus } from '@/lib/types';
import { SPDK_UNITS } from '@/data/spdk';
import { gsap, getLenis, prefersReducedMotion } from '@/lib/scroll';
import {
  assignRank,
  emptyPicks,
  flattenPicks,
  isComplete,
  removePick,
} from './eligibility';
import type { SpdkPicks } from './eligibility';
import { ChoiceStep } from './ChoiceStep';
import { IdentityStep } from './IdentityStep';
import { maskIc } from './roster';
import type { SpdkStudent } from './roster';
import { ReceiptCard } from './ReceiptCard';
import { ReviewStep } from './ReviewStep';
import {
  createReceiptCode,
  readStoredReceipts,
  saveReceipt,
  SEEDED_RECEIPTS,
} from './mockStore';
import type { ReceiptChoice, StoredReceipt } from './mockStore';

type Step = 'identity' | 'choices' | 'review' | 'done';

const STEP_ITEMS: { id: Exclude<Step, 'done'>; title: string }[] = [
  { id: 'identity', title: 'Sahkan identiti' },
  { id: 'choices', title: 'Susun pilihan' },
  { id: 'review', title: 'Semak dan hantar' },
];

function progressOf(step: Step): number {
  if (step === 'identity') return 0;
  if (step === 'choices') return 1;
  if (step === 'review') return 2;
  return 3;
}

export function SpdkFlow() {
  const [student, setStudent] = useState<SpdkStudent | null>(null);
  const [picks, setPicks] = useState<SpdkPicks>(emptyPicks);
  const [step, setStep] = useState<Step>('identity');
  const [receipt, setReceipt] = useState<StoredReceipt | null>(null);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const lastStep = useRef<Step>('identity');
  const submitLock = useRef(false);

  useEffect(() => {
    // StrictMode menjalankan effect dua kali semasa mount. Jejak langkah
    // terakhir mengelakkan halaman melompat ke panel pada muatan pertama.
    if (lastStep.current === step) return;
    lastStep.current = step;

    const node = panelRef.current;
    if (!node) return;

    const reduced = prefersReducedMotion();
    node.focus({ preventScroll: true });

    const anchor = rootRef.current ?? node;
    const top = Math.max(
      0,
      window.scrollY + anchor.getBoundingClientRect().top - 150,
    );
    const lenis = getLenis();
    if (lenis) {
      lenis.scrollTo(top, { immediate: reduced });
    } else {
      window.scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' });
    }

    if (reduced) return;

    const tween = gsap.fromTo(
      node,
      { autoAlpha: 0, y: 16 },
      {
        autoAlpha: 1,
        y: 0,
        duration: 0.55,
        ease: 'power2.out',
        clearProps: 'opacity,visibility,transform',
      },
    );

    return () => {
      tween.kill();
    };
  }, [step]);

  function handleVerified(nextStudent: SpdkStudent) {
    setStudent(nextStudent);
    setPicks(emptyPicks());
    setReceipt(null);
    submitLock.current = false;
    setStep('choices');
  }

  function handleAssign(category: SpdkCategory, unitId: string, rank: 1 | 2 | 3) {
    setPicks((current) => assignRank(current, category, unitId, rank));
  }

  function handleClear(category: SpdkCategory, unitId: string) {
    setPicks((current) => removePick(current, category, unitId));
  }

  function handleSubmit() {
    // Kunci segerit: dua klik berturut-turut sebelum render tidak boleh
    // menghasilkan dua resit.
    if (!student || !isComplete(picks) || receipt || submitLock.current) return;
    submitLock.current = true;

    const takenCodes = [
      ...SEEDED_RECEIPTS.map((entry) => entry.receipt),
      ...readStoredReceipts().map((entry) => entry.receipt),
    ];

    const choices: ReceiptChoice[] = flattenPicks(picks).flatMap((pick) => {
      const unit = SPDK_UNITS.find((entry) => entry.id === pick.unitId);
      if (!unit) return [];
      const status: SpdkStatus = unit.taken >= unit.quota ? 'waitlist' : 'pending';
      return [
        {
          unitId: pick.unitId,
          category: pick.category,
          rank: pick.rank,
          status,
        },
      ];
    });

    const record: StoredReceipt = {
      receipt: createReceiptCode(takenCodes),
      name: student.name,
      className: student.className,
      form: student.form,
      icMasked: maskIc(student.ic),
      createdAt: new Date().toISOString(),
      status: 'pending',
      choices,
    };

    saveReceipt(record);
    setReceipt(record);
    setStep('done');
  }

  function handleReset() {
    submitLock.current = false;
    setStudent(null);
    setPicks(emptyPicks());
    setReceipt(null);
    setStep('identity');
  }

  function goToStep(target: Step) {
    if (target !== 'identity' && !student) return;
    if (target === 'done' && !receipt) return;
    setStep(target);
  }

  const progress = progressOf(step);

  return (
    <div ref={rootRef} className="min-w-0">
      {step !== 'done' && (
        <>
          <div className="mb-6 sm:hidden">
            <div className="flex items-baseline justify-between gap-3">
              <p className="eyebrow text-muted">Langkah {progress + 1} / 3</p>
              <p className="min-w-0 truncate font-condensed text-[11px] font-semibold uppercase tracking-[0.14em] text-ink">
                {STEP_ITEMS[progress]?.title}
              </p>
            </div>
            <div className="mt-2 grid grid-cols-3 gap-1" aria-hidden="true">
              {STEP_ITEMS.map((item, index) => (
                <span
                  key={item.id}
                  className={`h-1 rounded-full ${index <= progress ? 'bg-ink' : 'bg-line'}`}
                />
              ))}
            </div>
          </div>

          <ol className="mb-8 hidden gap-px overflow-hidden rounded-card border border-line bg-line sm:grid sm:grid-cols-3">
            {STEP_ITEMS.map((item, index) => {
              const active = item.id === step;
              const done = progress > index;
              const disabled = !student && item.id !== 'identity';
              return (
                <li key={item.id} className="min-w-0">
                  <button
                    type="button"
                    onClick={() => goToStep(item.id)}
                    disabled={disabled}
                    aria-current={active ? 'step' : undefined}
                    className={`flex h-full w-full items-center gap-3 px-4 py-3 text-left transition-colors duration-200 ${
                      active ? 'bg-canvas-warm' : 'bg-surface hover:bg-canvas-warm/60'
                    } ${disabled ? 'cursor-not-allowed' : ''}`}
                  >
                    <span
                      aria-hidden="true"
                      className={`grid size-6 shrink-0 place-items-center rounded-full border text-[11px] font-semibold ${
                        done
                          ? 'border-brand bg-brand text-gold-soft'
                          : active
                            ? 'border-gold bg-gold text-brand-deep'
                            : 'border-line text-muted'
                      }`}
                    >
                      {done ? '✓' : index + 1}
                    </span>
                    <span className="min-w-0">
                      <span className="block font-condensed text-[10px] font-semibold uppercase tracking-[0.18em] text-muted">
                        Langkah {index + 1}
                      </span>
                      <span
                        className={`block truncate text-[13px] ${active ? 'text-ink' : 'text-ink-soft'}`}
                      >
                        {item.title}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </>
      )}

      <div ref={panelRef} tabIndex={-1} className="min-w-0 outline-none">
        {step === 'identity' && <IdentityStep onVerified={handleVerified} />}

        {step === 'choices' && student && (
          <ChoiceStep
            key={student.id}
            student={student}
            picks={picks}
            onAssign={handleAssign}
            onClear={handleClear}
            onBack={() => goToStep('identity')}
            onReview={() => goToStep('review')}
          />
        )}

        {step === 'review' && student && (
          <ReviewStep
            student={student}
            picks={picks}
            onBack={() => goToStep('choices')}
            onChangeIdentity={() => goToStep('identity')}
            onSubmit={handleSubmit}
          />
        )}

        {step === 'done' && receipt && <ReceiptCard receipt={receipt} onReset={handleReset} />}
      </div>
    </div>
  );
}

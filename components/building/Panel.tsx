import type { ReactNode } from "react";

/** The heading, button and stepper laid over the building. */
export function Heading({ title, note, narrow }: { title: string; note: string; narrow?: boolean }) {
  return (
    <div className={`pointer-events-none absolute left-7 top-7 z-20 max-w-[24rem] md:left-10 md:top-9 ${narrow ? "max-md:max-w-[10.5rem]" : ""}`} aria-live="polite">
      <p className="text-2xl font-semibold leading-tight md:text-3xl">{title}</p>
      <p className="mt-1 leading-snug text-[#b9cdfb] max-md:text-[0.9375rem]">{note}</p>
    </div>
  );
}

export function Controls({ action, onAction }: { action: string; onAction: () => void }) {
  return (
    <button type="button" onClick={onAction} className="absolute bottom-7 left-7 z-30 h-12 rounded-lg bg-white px-6 font-medium text-[#0c2c8c] transition-opacity duration-200 hover:opacity-85 md:bottom-10 md:left-10">
      {action}
    </button>
  );
}

/** Previous, next and close, while something is seen up close. */
export function Stepper({ what, onStep, onClose, children }: { what: string; onStep: (by: number) => void; onClose: () => void; children?: ReactNode }) {
  const b = "grid size-11 place-items-center hover:bg-white/15";
  return (
    <div className="absolute right-7 top-7 z-30 flex flex-col-reverse items-end gap-2 md:right-10 md:top-9 md:flex-row">
      {children && <div className="border border-[#d5e3ff]/80 bg-[#0a2578]">{children}</div>}
      <div className="flex divide-x divide-[#d5e3ff]/80 border border-[#d5e3ff]/80 bg-[#0a2578]">
      <button type="button" className={b} onClick={() => onStep(-1)} aria-label={`Previous ${what}`}><Chevron back /></button>
      <button type="button" className={b} onClick={() => onStep(1)} aria-label={`Next ${what}`}><Chevron /></button>
      <button type="button" className={b} onClick={onClose} aria-label={`Back to every ${what}`}>
        <svg width="14" height="14" stroke="currentColor" strokeWidth="2" aria-hidden><path d="m1 1 12 12M13 1 1 13" /></svg>
      </button>
      </div>
    </div>
  );
}

function Chevron({ back }: { back?: boolean }) {
  return (
    <svg width="12" height="18" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <path d={back ? "M10 2 3 9l7 7" : "m2 2 7 7-7 7"} />
    </svg>
  );
}

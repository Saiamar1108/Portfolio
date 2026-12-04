type Tone = "ink" | "paper";

const BG: Record<Tone, string> = { ink: "bg-ink", paper: "bg-paper" };
// text colour that reads on each background
const FG: Record<Tone, string> = { ink: "text-paper", paper: "text-ink" };
const ACCENT: Record<Tone, string> = { ink: "text-accent", paper: "text-accent-deep" };

/**
 * Scroll-linked typography transition between two sections.
 *
 * A large heading sits in a full-height stage. On desktop the stage is
 * pinned briefly while the heading scales up around one letter
 * (`focus`, an index into `text`). The next section's colour (`to`)
 * opens inside that letter's counter and grows until it fills the
 * screen, so the next section continues without a jump. On smaller
 * screens there is no pin: the heading eases up and the colour rises
 * from below. Choreography lives in Motion.tsx (`data-zoom*`).
 *
 * Without JS or with reduced motion it is a plain statement heading.
 * The text is decorative (the next section carries the real heading),
 * so it is hidden from assistive tech.
 */
export function ZoomTransition({
  text,
  focus,
  accent,
  label,
  from = "ink",
  to = "paper",
}: {
  text: string;
  focus: number;
  accent?: string;
  label?: string;
  from?: Tone;
  to?: Tone;
}) {
  return (
    <div
      aria-hidden
      className={`relative h-svh overflow-clip ${BG[from]} ${FG[from]}`}
      data-zoom
    >
      {label && (
        <p className="label shell absolute inset-x-0 top-24 md:top-28" data-zoom-label>
          {label}
        </p>
      )}

      <div className="absolute inset-0 flex items-center justify-center px-4">
        <p
          className="display whitespace-nowrap text-[clamp(4.5rem,19vw,19rem)] leading-none"
          data-zoom-text
        >
          {text.slice(0, focus)}
          <span data-zoom-focus>{text[focus]}</span>
          {text.slice(focus + 1)}
          {accent && <span className={`italic ${ACCENT[from]}`}> {accent}</span>}
        </p>
      </div>

      {/* the next section's colour, opened by Motion.tsx */}
      <div
        className={`pointer-events-none absolute inset-0 ${BG[to]}`}
        style={{ clipPath: "circle(0px at 50% 50%)" }}
        data-zoom-panel
      />
    </div>
  );
}

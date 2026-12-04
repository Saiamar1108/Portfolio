const items = [
  "Full-stack development",
  "Applied AI",
  "Retail software",
  "Retrieval & search",
  "QA automation",
  "Problem solving",
];

/**
 * Accent band whose two rows slide in opposite directions as the page
 * scrolls (see `data-marquee` in Motion). Static when motion is reduced.
 */
export function Marquee() {
  const row = [...items, ...items, ...items];
  return (
    <div className="overflow-hidden bg-accent py-5 text-ink md:py-7" aria-hidden data-marquee-band>
      {[0, 1].map((r) => (
        <div
          key={r}
          className={`flex w-max gap-8 whitespace-nowrap md:gap-12 ${r === 1 ? "-ml-[30%] mt-1 md:mt-2" : ""}`}
          data-marquee={r === 0 ? "-1" : "1"}
        >
          {row.map((t, i) => (
            <span key={i} className="flex items-center gap-8 md:gap-12">
              <span
                className={
                  r === 0
                    ? "display text-4xl md:text-6xl"
                    : "font-mono text-xs uppercase tracking-[0.14em] md:text-sm"
                }
              >
                {t}
              </span>
              <span className="h-1.5 w-1.5 rotate-45 bg-ink" />
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}

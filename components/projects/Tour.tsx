import Image from "next/image";
import type { Area, Project, Screenshot } from "@/lib/projects";

/** The box around everything a stop lifts. */
function around(areas: Area[]): Area {
  const x = Math.min(...areas.map((a) => a.x));
  const y = Math.min(...areas.map((a) => a.y));
  return {
    x,
    y,
    w: Math.max(...areas.map((a) => a.x + a.w)) - x,
    h: Math.max(...areas.map((a) => a.y + a.h)) - y,
  };
}

/** Crop a screen to an area for the close-ups, never showing past its edges. */
function closeUp(a: Area) {
  const zoom = Math.max(1, Math.min(2.4, 100 / (a.w + 6), 100 / (a.h + 6)));
  const shift = (at: number) => Math.min(0, Math.max(100 - zoom * 100, 50 - at * zoom));
  return `translate(${shift(a.x + a.w / 2)}%, ${shift(a.y + a.h / 2)}%) scale(${zoom})`;
}

/**
 * A flight through the real screens. On large screens they hang in one dark
 * space and scrolling flies a camera from one to the next, where the part
 * being described lifts off the screen (`fly` in Motion.tsx). On phones and
 * without motion every stop has its own close-up instead.
 */
export function Tour({ project: p }: { project: Project }) {
  if (!p.tour) return null;
  const screens = [...new Map(p.tour.map((t) => [t.screen.src, t.screen])).values()] as Screenshot[];
  const path = p.tour.map((t) => ({
    screen: screens.findIndex((s) => s.src === t.screen.src),
    area: around(t.lift),
  }));

  return (
    <section
      aria-labelledby="tour-title"
      className={`flight ${p.darkScreens ? "light-stage" : "dark-room"}`}
      style={{ "--stops": p.tour.length } as React.CSSProperties}
      data-flight={JSON.stringify(path)}
    >
      <h2 id="tour-title" className="sr-only">A closer look</h2>
      <div className="flight-view">
        <div className="flight-world" data-flight-world>
          {screens.map((s, i) => (
            <div key={s.src} className="flight-screen" data-flight-screen>
              <Image src={s.src} alt={s.alt} width={s.width} height={s.height} sizes="(min-width: 1024px) 100vw, 1px" className="size-full rounded-[1vw] ring-1 ring-white/15" />
              <div className={`absolute inset-0 rounded-[1vw] opacity-0 ${p.darkScreens ? "bg-ground" : "bg-black"}`} data-flight-dim />
              {p.tour!.map((t, k) =>
                path[k].screen === i
                  ? t.lift.map((a) => (
                      <div
                        key={`${k}-${a.x}-${a.y}`}
                        className="flight-lift ring-1 ring-white/25"
                        style={{ left: `${a.x}%`, top: `${a.y}%`, width: `${a.w}%`, height: `${a.h}%` }}
                        data-flight-lift={k}
                        aria-hidden
                      >
                        <Image
                          src={s.src}
                          alt=""
                          width={s.width}
                          height={s.height}
                          sizes="(min-width: 1024px) 100vw, 1px"
                          className="absolute h-auto max-w-none"
                          style={{
                            width: `${10000 / a.w}%`,
                            left: `${(-100 * a.x) / a.w}%`,
                            top: `${(-100 * a.y) / a.h}%`,
                          }}
                        />
                      </div>
                    ))
                  : null,
              )}
            </div>
          ))}
        </div>
        <div className="flight-shade" data-flight-shade />
        <div className="shell flight-text">
          <ol>
            {p.tour.map((t, k) => (
              <li key={t.title} className="flight-stop" data-flight-stop>
                <h3 className="display text-3xl lg:text-[2.75rem]">{t.title}</h3>
                <p className="mt-4 max-w-[34rem] text-lg leading-normal text-muted">{t.body}</p>
                <div className="flight-close-up">
                  <Image
                    src={t.screen.src}
                    alt={t.screen.alt}
                    fill
                    sizes="(min-width: 1024px) 1px, 220vw"
                    className="origin-top-left object-cover"
                    style={{ transform: closeUp(path[k].area) }}
                    data-close-up
                  />
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

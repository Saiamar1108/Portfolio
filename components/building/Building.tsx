"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CoachFloor, FLOOR, HodFloor, RecordsFloor, Roof, StudentFloor, ViceChancellorFloor } from "./drawing";
import { Tower } from "./Tower";
import { TicketDesk } from "./TicketDesk";

/** CONNECT's building in its panel. The 3D is fetched when it is nearly on screen. */
export function Building() {
  const panel = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  // without WebGL the flat drawing takes over
  const [flat, setFlat] = useState(false);
  const fail = useCallback(() => setFlat(true), []);

  useEffect(() => {
    const watch = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setNear(true);
        watch.disconnect();
      },
      { rootMargin: "60% 0px" },
    );
    watch.observe(panel.current!);
    return () => watch.disconnect();
  }, []);

  return (
    <div ref={panel} className="building relative h-[47rem] select-none overflow-hidden rounded-2xl text-[#eaf1ff] lg:h-[min(46rem,86svh)] lg:min-h-[39rem]">
      {flat ? <Flat /> : near && <Tower onFail={fail} />}
    </div>
  );
}

const drawings = [RecordsFloor, StudentFloor, CoachFloor, HodFloor, ViceChancellorFloor, Roof];
const quiet = () => {};

function Flat() {
  const [said, setSaid] = useState("Send a complaint up the building.");
  const scale = 0.8;
  const height = (FLOOR.h + FLOOR.rise * (drawings.length - 1)) * scale;
  return (
    <div className="absolute inset-0 flex items-center justify-center gap-16 p-8">
      <div className="relative shrink-0 max-md:hidden" style={{ width: FLOOR.w * scale, height }} aria-hidden>
        {drawings.map((Drawing, i) => (
          <div key={i} className="absolute left-0 origin-bottom-left" style={{ width: FLOOR.w, height: FLOOR.h, bottom: i * FLOOR.rise * scale, scale }}>
            <Drawing />
          </div>
        ))}
      </div>
      <div className="w-[340px]">
        <p className="text-3xl font-semibold leading-tight">CONNECT, floor by floor</p>
        <p className="mb-5 mt-2 min-h-[4.5rem] leading-snug text-[#b9cdfb]" aria-live="polite">{said}</p>
        <div className="relative h-[312px]"><TicketDesk live say={setSaid} onDesk={quiet} onTicket={quiet} /></div>
      </div>
    </div>
  );
}

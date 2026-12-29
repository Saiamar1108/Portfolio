import type { ReactNode } from "react";

const INK = "#d5e3ff";
const PAPER = "#0c2c8c";

/**
 * CONNECT's university, one drawing per floor. Rooms are 190 x 190 with
 * walls 70 high, in isometric projection. Everything in them is a box, so a
 * desk is written as "where, how big" and its three visible sides follow.
 */
export const FLOOR = { w: 332, h: 272, rise: 80 };
const SIDE = 190;
const WALL = 70;
const DARK = "#081f68";
const MID = "#123aa8";

/** Room coordinates to drawing coordinates. */
const at = (x: number, y: number, z = 0): [number, number] => [166 + (x - y) * 0.866, 72 + (x + y) * 0.5 - z];
const pts = (...p: [number, number][]) => p.map(([a, b]) => `${a.toFixed(1)},${b.toFixed(1)}`).join(" ");

function Box({ x, y, z = 0, w, d, h, top = MID, left = PAPER, right = DARK }: {
  x: number; y: number; z?: number; w: number; d: number; h: number; top?: string; left?: string; right?: string;
}) {
  return (
    <g>
      <polygon points={pts(at(x, y + d, z + h), at(x + w, y + d, z + h), at(x + w, y + d, z), at(x, y + d, z))} fill={left} />
      <polygon points={pts(at(x + w, y, z + h), at(x + w, y + d, z + h), at(x + w, y + d, z), at(x + w, y, z))} fill={right} />
      <polygon points={pts(at(x, y, z + h), at(x + w, y, z + h), at(x + w, y + d, z + h), at(x, y + d, z + h))} fill={top} />
    </g>
  );
}

/** Lines and shapes drawn flat on the left-hand back wall (x runs right, y runs up from the floor). */
const onLeft = `matrix(-0.866 0.5 0 -1 ${at(0, 0)[0]} ${at(0, 0)[1]})`;
const onRight = `matrix(0.866 0.5 0 -1 ${at(0, 0)[0]} ${at(0, 0)[1]})`;
const onFloor = `matrix(0.866 0.5 -0.866 0.5 ${at(0, 0)[0]} ${at(0, 0)[1]})`;

function Person({ x, y, z = 0, solid }: { x: number; y: number; z?: number; solid?: boolean }) {
  const [px, py] = at(x, y, z);
  return (
    <g transform={`translate(${px.toFixed(1)} ${py.toFixed(1)})`}>
      <path d="M-7 0V-17a7 7 0 0 1 14 0V0Z" fill={solid ? INK : PAPER} />
      <circle cy="-31" r="6.5" fill={solid ? INK : PAPER} />
    </g>
  );
}

function Desk({ x, y, w = 58, d = 28 }: { x: number; y: number; w?: number; d?: number }) {
  return (
    <>
      <Box x={x + 2} y={y + 2} w={5} d={d - 4} h={17} />
      <Box x={x + w - 7} y={y + 2} w={5} d={d - 4} h={17} />
      <Box x={x} y={y} z={17} w={w} d={d} h={4} top={INK} />
      <Box x={x + w * 0.3} y={y + 6} z={21} w={20} d={3} h={14} top={INK} left={DARK} />
    </>
  );
}

/** The slab, the back walls, what is in the room, then the glass front that lights up. */
function Room({ children, walls, plain }: { children: ReactNode; walls?: ReactNode; plain?: boolean }) {
  const mullions = Array.from({ length: 7 }, (_, i) => (i + 1) * (SIDE / 8));
  return (
    <svg width={FLOOR.w} height={FLOOR.h} className="absolute left-0 top-0 overflow-visible" fill="none" stroke={INK} strokeWidth="1.1" strokeLinejoin="round" aria-hidden>
      <polygon points={pts(at(0, 0, WALL), at(0, SIDE, WALL), at(0, SIDE), at(0, 0))} fill={PAPER} />
      <polygon points={pts(at(0, 0, WALL), at(SIDE, 0, WALL), at(SIDE, 0), at(0, 0))} fill="#0f35a0" />
      <Box x={0} y={0} z={-9} w={SIDE} d={SIDE} h={9} top={PAPER} left={DARK} right={DARK} />
      <g transform={onFloor} strokeOpacity="0.22">
        {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${(i + 1) * 19} 0V${SIDE}M0 ${(i + 1) * 19}H${SIDE}`} />)}
      </g>
      {walls}
      {children}
      {!plain && (
        <g className="floor-glass">
          <polygon points={pts(at(0, SIDE, WALL), at(SIDE, SIDE, WALL), at(SIDE, SIDE), at(0, SIDE))} fill={INK} className="floor-light" stroke="none" />
          <polygon points={pts(at(SIDE, 0, WALL), at(SIDE, SIDE, WALL), at(SIDE, SIDE), at(SIDE, 0))} fill={INK} className="floor-light" stroke="none" />
          <polyline points={pts(at(0, SIDE), at(0, SIDE, WALL), at(SIDE, SIDE, WALL), at(SIDE, 0, WALL), at(SIDE, 0))} />
          <path d={`M${at(SIDE, SIDE, WALL).join(" ")}L${at(SIDE, SIDE).join(" ")}`} strokeWidth="1.6" />
          <path strokeOpacity="0.45" d={mullions.map((m) => `M${at(m, SIDE, WALL).join(" ")}L${at(m, SIDE).join(" ")}M${at(SIDE, m, WALL).join(" ")}L${at(SIDE, m).join(" ")}`).join("")} />
        </g>
      )}
    </svg>
  );
}

const paper = (x: number, y: number, w = 22, h = 16, key?: number) => (
  <g key={key ?? `${x}-${y}`}>
    <rect x={x} y={y} width={w} height={h} fill={DARK} />
    <path d={`M${x + 4} ${y + h - 5}h${w - 8}M${x + 4} ${y + h - 10}h${w - 13}`} strokeOpacity="0.7" />
  </g>
);

export function RecordsFloor() {
  const rack = (x: number, y: number) => (
    <g key={`${x}-${y}`}>
      <Box x={x} y={y} w={34} d={30} h={52} />
      {[8, 18, 28, 38].map((z) => (
        <g key={z}>
          <path d={`M${at(x + 4, y + 30, z).join(" ")}L${at(x + 30, y + 30, z).join(" ")}`} strokeOpacity="0.8" />
          <circle cx={at(x + 27, y + 30, z + 4)[0]} cy={at(x + 27, y + 30, z + 4)[1]} r="1.6" fill={INK} />
        </g>
      ))}
    </g>
  );
  const [lx, ly] = at(140, 140);
  return (
    <Room
      walls={
        <g transform={onRight}>
          <rect x="16" y="14" width="156" height="44" />
          <path d="M16 46H172M16 36H172M16 25H172M60 14V58M112 14V58" strokeOpacity="0.7" />
          <rect x="16" y="46" width="156" height="12" fill={INK} fillOpacity="0.35" />
        </g>
      }
    >
      {[18, 60, 102].map((x) => rack(x, 22))}
      {[18, 60].map((x) => rack(x, 78))}
      <Box x={112} y={112} w={56} d={56} h={8} top={DARK} />
      <g transform={`translate(${lx.toFixed(1)} ${(ly - 12).toFixed(1)})`}>
        <path d="M-10-16v-8a10 10 0 0 1 20 0v8" strokeWidth="3" />
        <rect x="-15" y="-16" width="30" height="22" rx="4" fill={INK} />
        <path d="M0-9a3 3 0 0 1 2 5l1 5h-6l1-5a3 3 0 0 1 2-5Z" fill={PAPER} stroke="none" />
      </g>
    </Room>
  );
}

export function StudentFloor() {
  return (
    <Room
      walls={
        <>
          <g transform={onLeft}>
            <rect x="24" y="18" width="104" height="40" rx="2" />
            {[30, 62, 94].map((x) => paper(x, 24, 26, 26))}
          </g>
          <g transform={onRight}>
            <rect x="26" y="0" width="34" height="52" fill={DARK} />
            <circle cx="54" cy="25" r="2" fill={INK} />
            <rect x="84" y="24" width="86" height="28" />
            <path d="M84 38H170M127 24V52" strokeOpacity="0.6" />
          </g>
        </>
      }
    >
      {[0, 1, 2].map((i) => <Box key={i} x={14} y={54 + i * 34} w={16} d={26} h={12} top={INK} />)}
      <Person x={78} y={52} />
      <Person x={118} y={84} />
      <Box x={92} y={126} w={36} d={24} h={26} top={INK} />
      <Box x={102} y={130} z={26} w={16} d={3} h={13} top={INK} left={DARK} />
      <Person x={142} y={152} solid />
      <Person x={48} y={146} />
    </Room>
  );
}

export function CoachFloor() {
  return (
    <Room
      walls={
        <>
          <g transform={onRight}>
            <rect x="18" y="14" width="150" height="46" fill={DARK} />
            <path d="M68 14V60M118 14V60" />
            {[24, 74, 124].map((x, i) => [0, 1].slice(0, 2 - (i % 2)).map((r) => <rect key={`${x}-${r}`} x={x} y={42 - r * 18} width="38" height="13" fill={i === 1 ? INK : MID} />))}
          </g>
          <g transform={onLeft}>
            <rect x="96" y="0" width="34" height="52" fill={DARK} />
            <path d="M26 44H76M26 34H66M26 24H72" strokeOpacity="0.7" />
          </g>
        </>
      }
    >
      <Person x={64} y={40} solid />
      <Desk x={38} y={62} w={70} d={30} />
      <Box x={64} y={104} w={17} d={17} h={11} top={INK} />
      <Person x={73} y={114} z={9} />
      <Box x={138} y={34} w={30} d={24} h={42} />
      <path d={`M${at(138, 58, 28).join(" ")}L${at(168, 58, 28).join(" ")}M${at(138, 58, 14).join(" ")}L${at(168, 58, 14).join(" ")}`} />
      <Box x={128} y={122} w={40} d={40} h={9} top={DARK} />
      <Box x={134} y={128} z={9} w={28} d={28} h={3} top={INK} />
      <Box x={22} y={150} w={44} d={18} h={13} />
    </Room>
  );
}

export function HodFloor() {
  return (
    <Room
      walls={
        <>
          <g transform={onRight}>
            {[14, 54].map((y) => <path key={y} d={`M14 ${y}H110`} strokeWidth="2" />)}
            {Array.from({ length: 13 }, (_, i) => <rect key={i} x={17 + i * 7} y="14" width="5.5" height={24 + ((i * 7) % 5) * 3} fill={i % 4 ? MID : INK} />)}
            <circle cx="146" cy="40" r="17" fill={DARK} />
            <path d="M146 40V52M146 40l8-5" strokeWidth="1.8" />
          </g>
          <g transform={onLeft}>
            <rect x="20" y="20" width="58" height="36" fill={DARK} />
            <path d="M28 28l10 12 9-7 12 14 11-9" strokeWidth="1.6" />
            <rect x="112" y="0" width="36" height="54" fill={DARK} />
          </g>
        </>
      }
    >
      <Person x={76} y={42} solid />
      <Desk x={40} y={60} w={92} d={36} />
      <Box x={92} y={68} z={21} w={24} d={16} h={3} top={PAPER} />
      {[54, 98].map((x) => <Box key={x} x={x} y={112} w={18} d={18} h={11} top={INK} />)}
      <Person x={108} y={122} z={9} />
      <Box x={146} y={120} w={24} d={46} h={12} />
      <Box x={24} y={146} w={14} d={14} h={12} top={DARK} />
      <path d={`M${at(31, 153, 12).join(" ")}q-14-20-4-32q4 16 4 32q2-22 14-26q0 16-14 26`} fill={MID} />
    </Room>
  );
}

export function ViceChancellorFloor() {
  return (
    <Room
      walls={
        <>
          <g transform={onRight}>
            <rect x="24" y="12" width="96" height="48" fill={DARK} />
            {[34, 48, 62, 76, 90, 104].map((x, i) => <rect key={x} x={x} y="18" width="8" height={[14, 22, 18, 30, 24, 36][i]} fill={INK} />)}
            <path d="M140 8V62M140 60h28l-6-9 6-9h-28" fill={MID} />
          </g>
          <g transform={onLeft}>
            {[18, 62, 106].map((x) => <path key={x} d={`M${x} 10H${x + 32}V44a16 16 0 0 1-32 0ZM${x + 16} 10V60M${x} 32H${x + 32}`} />)}
          </g>
        </>
      }
    >
      <Person x={62} y={34} solid />
      <Desk x={28} y={50} w={82} d={34} />
      <g transform={onFloor}>
        <circle cx="122" cy="126" r="46" strokeOpacity="0.4" />
      </g>
      <Box x={96} y={102} w={52} d={48} h={15} top={INK} />
      {[[112, 84], [84, 122], [160, 120], [120, 160]].map(([x, y]) => <Box key={`${x}-${y}`} x={x} y={y} w={14} d={14} h={9} top={MID} />)}
      <Box x={24} y={140} w={30} d={26} h={26} />
    </Room>
  );
}

/** The roof carries the name and the weekly dial. */
export function Roof() {
  const ticks = Array.from({ length: 13 }, (_, i) => {
    const a = Math.PI * (1 + i / 12);
    return `M${(Math.cos(a) * 26).toFixed(1)} ${(Math.sin(a) * 26).toFixed(1)}L${(Math.cos(a) * 31).toFixed(1)} ${(Math.sin(a) * 31).toFixed(1)}`;
  }).join("");
  const [sx, sy] = at(96, 96);
  return (
    <svg width={FLOOR.w} height={FLOOR.h} className="absolute left-0 top-0 overflow-visible" fill="none" stroke={INK} strokeWidth="1.1" strokeLinejoin="round" aria-hidden>
      <Box x={-7} y={-7} z={-9} w={SIDE + 14} d={SIDE + 14} h={9} top={PAPER} left={DARK} right={DARK} />
      <g transform={onFloor}>
        <rect x="8" y="8" width={SIDE - 16} height={SIDE - 16} strokeOpacity="0.5" />
        <rect x="20" y="118" width="60" height="50" strokeOpacity="0.8" />
        <path d="M20 130H80M20 143H80M20 156H80M40 118V168M60 118V168" strokeOpacity="0.6" />
        <text x="96" y="162" fontSize="21" fontWeight="600" stroke="none" fill={INK}>CONNECT</text>
      </g>
      <Box x={18} y={20} w={42} d={34} h={26} />
      <Box x={126} y={24} w={34} d={34} h={16} top={INK} />
      <g transform={`translate(${sx.toFixed(1)} ${(sy - 14).toFixed(1)})`}>
        <path d="M-34 0a34 34 0 0 1 68 0Z" fill={DARK} strokeWidth="1.5" />
        <path d={ticks} />
        <path d="M0 0 16-20" strokeWidth="2.4" />
        <circle r="4" fill={INK} />
        <path d="M-22 0V12M22 0V12" strokeWidth="2" />
      </g>
      <path d={`M${at(172, 172).join(" ")}v-58h26l-6 8 6 8h-26`} fill={MID} strokeWidth="1.4" />
    </svg>
  );
}

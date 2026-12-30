/**
 * The name, cut into small squares of its own letters. At rest the squares
 * are simply the drawn name, so it is sharp. A square that is pushed away is
 * erased from the name and drawn as a loose dot until it is home again.
 *
 * Three things move them: the entrance (they gather from all over the
 * opening), the pointer (or a tap), and scrolling (they fall towards the
 * projects). The loop stops as soon as nothing moves.
 */
type Piece = {
  /** its square in the name, in device pixels of the drawn name */
  sx: number;
  sy: number;
  /** home, in CSS pixels of the canvas */
  hx: number;
  hy: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** where it waits before the entrance */
  fx: number;
  fy: number;
  wait: number;
  seed: number;
  size: number;
  blue: boolean;
};
type Scrap = { text: string; fx: number; fy: number; hx: number; hy: number; wait: number; seed: number };

// what the pieces came from: a bill, a ticket, an answer with its source
const SCRAPS = ["₹744", "3 × toor dal", "INV-2026-0042", "stock 9", "CON-2026-0042", "Escalated", "Resolved", "to the HOD", "Source 1", "Supported", "25 documents", "2 × salt", "Open", "154 passages", "Paid", "Source 2"];
const LIGHT = "#f4f5f7";
const BLUE = "#86a8ff";
const GATHER = 1.15; // seconds one piece takes to get home

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => (v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2);
/** Steady noise, so a resize does not reshuffle everything. */
const noise = (n: number) => {
  const v = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return v - Math.floor(v);
};

export function createPieces(canvas: HTMLCanvasElement, name: HTMLElement, { entrance }: { entrance: boolean }) {
  const ctx = canvas.getContext("2d")!;
  const drawn = document.createElement("canvas");
  let pieces: Piece[] = [];
  let scraps: Scrap[] = [];
  let ratio = 1;
  let cell = 4; // device pixels
  let left = 0; // the drawn name's corner on the canvas
  let top = 0;
  let width = 0;
  let height = 0;
  let em = 100;
  let family = "sans-serif";
  let started = entrance ? performance.now() : -1e6;
  let gathered = !entrance;
  let at: { x: number; y: number; r: number; force: number } | null = null;
  let fall = 0;
  let frame = 0;
  let last = 0;
  let owed = 0;
  let tap = 0;
  let tapped = -1e6;

  /** Draw the name exactly where the page has it, and cut it up. */
  const build = () => {
    ratio = Math.min(2, devicePixelRatio || 1);
    const box = canvas.getBoundingClientRect();
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);

    const style = getComputedStyle(name);
    em = parseFloat(style.fontSize);
    family = getComputedStyle(document.body).fontFamily;
    const around = name.getBoundingClientRect();
    left = Math.floor((around.left - box.left - 8) * ratio) / ratio;
    top = Math.floor((around.top - box.top) * ratio) / ratio;
    drawn.width = Math.ceil((around.width + 16) * ratio);
    drawn.height = Math.ceil(around.height * ratio);
    const pen = drawn.getContext("2d", { willReadFrequently: true })!;
    pen.fillStyle = LIGHT;

    name.querySelectorAll<HTMLElement>("[data-name-line]").forEach((line) => {
      const own = getComputedStyle(line);
      pen.font = `${own.fontWeight} ${parseFloat(own.fontSize) * ratio}px ${own.fontFamily}`;
      const mark = document.createElement("span");
      mark.style.cssText = "display:inline-block;width:0;height:0";
      line.append(mark);
      const base = (mark.getBoundingClientRect().bottom - box.top - top) * ratio;
      mark.remove();
      for (const el of line.children) {
        // letter by letter, so spacing and kerning are the page's own
        pen.fillText(el.textContent ?? "", (el.getBoundingClientRect().left - box.left - left) * ratio, base);
      }
    });

    cell = Math.max(3, Math.round((Math.max(2.4, em / 36)) * ratio));
    const { data } = pen.getImageData(0, 0, drawn.width, drawn.height);
    // they gather from the whole text side of the opening
    const wide = width < 640 ? width : width * 0.66;
    pieces = [];
    for (let y = 0; y < drawn.height; y += cell) {
      for (let x = 0; x < drawn.width; x += cell) {
        let ink = 0;
        for (let j = y; j < Math.min(y + cell, drawn.height); j++)
          for (let i = x; i < Math.min(x + cell, drawn.width); i++) ink += data[(j * drawn.width + i) * 4 + 3];
        if (!ink) continue;
        const n = pieces.length;
        const seed = noise(n);
        const hx = left + (x + cell / 2) / ratio;
        const hy = top + (y + cell / 2) / ratio;
        pieces.push({
          sx: x, sy: y, hx, hy, x: hx, y: hy, vx: 0, vy: 0,
          fx: noise(n + 0.3) * wide,
          fy: noise(n + 0.6) * Math.min(height, innerHeight),
          wait: 0.35 + ((x / drawn.width) * 0.55 + seed * 0.4),
          seed,
          size: Math.sqrt(clamp(ink / (255 * cell * cell))) * (cell / ratio) * 0.56,
          blue: seed > 0.9,
        });
      }
    }
    scraps = SCRAPS.slice(0, width < 640 ? 9 : 16).map((text, i) => {
      const goal = pieces[Math.floor(noise(i + 40) * pieces.length)];
      return { text, fx: noise(i + 70) * wide * 0.9, fy: (0.08 + noise(i + 90) * 0.84) * Math.min(height, innerHeight), hx: goal?.hx ?? 0, hy: goal?.hy ?? 0, wait: 0.35 + noise(i + 110) * 0.7, seed: noise(i + 130) };
    });
  };

  const arrive = (now: number) => {
    const t = (now - started) / 1000;
    let home = true;
    for (const p of pieces) {
      const e = smooth(clamp((t - p.wait) / GATHER));
      if (e < 1) home = false;
      const bend = Math.sin(e * Math.PI) * (p.seed - 0.5) * 220;
      const drift = (1 - e) * 12;
      p.x = p.fx + (p.hx - p.fx) * e + bend * 0.5 + Math.sin(t * 0.9 + p.seed * 40) * drift;
      p.y = p.fy + (p.hy - p.fy) * e + bend + Math.cos(t * 0.8 + p.seed * 30) * drift;
    }
    return home;
  };

  /** One sixtieth of a second of springs. */
  const step = () => {
    let moving = false;
    // after a tap they drift home slowly, or nobody would see them go
    const pull = 0.006 + 0.039 * clamp((performance.now() - tapped - 700) / 900);
    for (const p of pieces) {
      const gone = smooth(clamp(fall * 1.5 - p.seed * 0.5));
      const tx = p.hx + gone * (noise(p.seed * 91) - 0.4) * width * 0.34;
      const ty = p.hy + gone * (0.25 + p.seed * 0.75) * height * 0.62;
      if (at) {
        const dx = p.x - at.x;
        const dy = p.y - at.y;
        const d = Math.hypot(dx, dy);
        if (d < at.r) {
          const push = (1 - d / at.r) ** 1.5 * em * at.force * (0.2 + p.seed * 1.9);
          // outwards, with a little turn, so they swirl instead of parting
          p.vx += ((dx - dy * 0.45) / (d || 1)) * push;
          p.vy += ((dy + dx * 0.45) / (d || 1)) * push;
        }
      }
      p.vx = (p.vx + (tx - p.x) * pull) * 0.84;
      p.vy = (p.vy + (ty - p.y) * pull) * 0.84;
      p.x += p.vx;
      p.y += p.vy;
      if (Math.abs(p.vx) + Math.abs(p.vy) > 0.02 || Math.abs(tx - p.x) + Math.abs(ty - p.y) > 0.3) moving = true;
      else {
        p.x = tx;
        p.y = ty;
        p.vx = p.vy = 0;
      }
    }
    return moving;
  };

  const draw = (now: number) => {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const [ox, oy] = [left * ratio, top * ratio];
    ctx.drawImage(drawn, ox, oy);
    const loose = pieces.filter((p) => Math.abs(p.x - p.hx) + Math.abs(p.y - p.hy) > 0.6);
    for (const p of loose) ctx.clearRect(ox + p.sx, oy + p.sy, cell, cell);

    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    const t = (now - started) / 1000;
    const fade = gathered ? 1 : clamp(t / 0.5);
    // nearly home: full strength; far away: fainter, and some turn blue
    for (const [blue, far] of [[false, true], [true, true], [false, false]] as const) {
      ctx.beginPath();
      for (const p of loose) {
        const away = Math.hypot(p.x - p.hx, p.y - p.hy) > em * 0.35;
        if (away !== far || (away && p.blue !== blue)) continue;
        const r = far ? p.size * (0.45 + p.seed * 0.5) : p.size;
        ctx.moveTo(p.x + r, p.y);
        ctx.arc(p.x, p.y, r, 0, 7);
      }
      ctx.fillStyle = blue ? BLUE : LIGHT;
      ctx.globalAlpha = (far ? (blue ? 0.95 : 0.5) * (1 - fall * 0.6) : 1) * fade;
      ctx.fill();
    }

    if (!gathered) {
      ctx.font = `500 ${width < 640 ? 13 : 15}px ${family}`;
      ctx.textBaseline = "middle";
      ctx.textAlign = "center";
      for (const s of scraps) {
        const e = smooth(clamp((t - s.wait) / GATHER));
        const seen = clamp((1 - e) * 1.6) * fade;
        if (seen <= 0) continue;
        ctx.globalAlpha = seen;
        ctx.fillStyle = s.seed > 0.55 ? BLUE : "#b3b7bf";
        ctx.fillText(s.text, s.fx + (s.hx - s.fx) * e, s.fy + (s.hy - s.fy) * e + Math.sin(t + s.seed * 9) * 5 * (1 - e));
      }
    }
    ctx.globalAlpha = 1;
  };

  const tick = (now: number) => {
    frame = 0;
    let moving = true;
    if (!gathered) {
      gathered = arrive(now);
      if (gathered) for (const p of pieces) [p.x, p.y, p.vx, p.vy] = [p.hx, p.hy, 0, 0];
    } else {
      // the same speed on every screen, whatever its refresh rate
      owed = Math.min(3, owed + (now - last) / (1000 / 60));
      while (owed >= 1) {
        moving = step();
        owed--;
      }
    }
    last = now;
    draw(now);
    if (moving || at) wake();
  };
  const wake = () => {
    if (frame) return;
    if (gathered && performance.now() - last > 100) {
      last = performance.now();
      owed = 1;
    }
    frame = requestAnimationFrame(tick);
  };

  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse" || !gathered) return;
    const box = canvas.getBoundingClientRect();
    const x = e.clientX - box.left;
    const y = e.clientY - box.top;
    const r = em * 0.72;
    const near = x > left - r && x < left + drawn.width / ratio + r && y > top - r && y < top + drawn.height / ratio + r;
    if (!near && !at) return;
    at = near ? { x, y, r, force: 0.06 } : null;
    wake();
  };
  const onLeave = () => {
    at = null;
    wake();
  };
  const onTap = (e: PointerEvent) => {
    if (e.pointerType === "mouse" || !gathered) return;
    const box = canvas.getBoundingClientRect();
    const x = e.clientX - box.left;
    const y = e.clientY - box.top;
    if (x < left || x > left + drawn.width / ratio || y < top || y > top + drawn.height / ratio) return;
    tapped = performance.now();
    at = { x, y, r: em * 2.4, force: 0.1 };
    clearTimeout(tap);
    tap = window.setTimeout(onLeave, 260);
    wake();
  };
  const onScroll = () => {
    const next = clamp(scrollY / (Math.min(height, innerHeight) * 0.75));
    if (next === fall) return;
    fall = next;
    wake();
  };
  let wide = 0;
  const fit = new ResizeObserver(() => {
    if (canvas.clientWidth === wide && canvas.clientHeight === height) return;
    wide = canvas.clientWidth;
    build();
    onScroll();
    wake();
  });
  fit.observe(canvas);
  addEventListener("pointermove", onMove, { passive: true });
  addEventListener("pointerdown", onTap, { passive: true });
  addEventListener("scroll", onScroll, { passive: true });
  document.documentElement.addEventListener("pointerleave", onLeave);

  return () => {
    started = 0;
    cancelAnimationFrame(frame);
    clearTimeout(tap);
    fit.disconnect();
    removeEventListener("pointermove", onMove);
    removeEventListener("pointerdown", onTap);
    removeEventListener("scroll", onScroll);
    document.documentElement.removeEventListener("pointerleave", onLeave);
  };
}

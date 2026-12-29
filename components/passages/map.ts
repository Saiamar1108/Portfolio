/**
 * The 154 passages as points in space, drawn on a 2D canvas. `ask` drops a
 * question among them, joins it to the 25 nearest and keeps five.
 */
export type Passage = { id: string; title: string; text: string; at: number[] };
export type Found = { at: number[]; near: string[]; best: string[] };

const BLUE = "134,168,255";
const LIGHT = "244,245,247";
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (v: number) => 1 - Math.pow(1 - clamp(v), 3);

export function createMap(
  canvas: HTMLCanvasElement,
  passages: Passage[],
  { still, onHover, onPick }: { still: boolean; onHover: (p: Passage | null, x: number, y: number) => void; onPick: (id: string) => void },
) {
  const ctx = canvas.getContext("2d")!;
  const index = new Map(passages.map((p, i) => [p.id, i]));
  let width = 0;
  let height = 0;
  let found: Found | null = null;
  let asked = 0; // when the question was asked, on the frame clock
  let kept = 0; // when the five last changed
  let chosen: string | null = null;
  let hovered = -1;
  let yaw = 0.5;
  let pitch = -0.22;
  let spin = 0; // what is left of a throw
  let drag: { x: number; y: number; moved: number } | null = null;
  const centre = [0, 0, 0];
  let frame = 0;
  let visible = false;
  let last = 0;
  let spots: { x: number; y: number; s: number }[] = [];

  const project = (p: number[]) => {
    const [x, y, z] = [p[0] - centre[0], p[1] - centre[1], p[2] - centre[2]];
    const [cy, sy, cp, sp] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch)];
    const x1 = x * cy + z * sy;
    const z1 = z * cy - x * sy;
    const y1 = y * cp - z1 * sp;
    const s = 3 / (3 + z1 * cp + y * sp); // nearer is bigger
    const size = Math.min(width * 0.6, height * 0.68);
    return { x: width / 2 + x1 * size * s, y: height / 2 + y1 * size * s, s };
  };

  const dot = (x: number, y: number, r: number, fill: string) => {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
  };

  const draw = (now: number) => {
    const t = still ? 99 : (now - asked) / 1000;
    const k = still ? 99 : (now - kept) / 1000;
    ctx.clearRect(0, 0, width, height);
    spots = passages.map((p) => project(p.at));
    const near = new Set(found?.near);
    const best = found?.best ?? [];
    const calm = found ? ease((t - 1.5) / 0.6) : 0;

    // far points first, so near ones cover them
    const order = spots.map((_, i) => i).sort((a, b) => spots[a].s - spots[b].s);
    for (const i of order) {
      if (best.includes(passages[i].id) && t > 1.5) continue;
      const { x, y, s } = spots[i];
      const lit = near.has(passages[i].id) ? ease((t - 0.8) / 0.4) * (1 - calm * 0.55) : 0;
      const alpha = clamp((s - 0.55) * 1.7) * (1 - calm * 0.3);
      dot(x, y, 4.2 * s + lit * 1.4, lit ? `rgba(${BLUE},${Math.max(alpha, lit)})` : `rgba(179,183,191,${alpha})`);
    }

    if (found) {
      const land = ease(t / 0.9);
      const home = project(found.at);
      const q = { x: home.x + (1 - land) * width * -0.35, y: home.y - (1 - land) * height * 0.6, s: home.s };
      found.near.forEach((id, n) => {
        const to = spots[index.get(id)!];
        const reach = ease((t - 0.8 - n * 0.012) / 0.55);
        const fade = best.includes(id) ? 0 : calm;
        if (reach <= 0 || fade >= 1) return;
        line(q, to, reach, `rgba(${BLUE},${0.45 * (1 - fade)})`, 1);
      });
      best.forEach((id, n) => {
        const to = spots[index.get(id)!];
        const grow = Math.min(ease((t - 1.5 - n * 0.1) / 0.45), ease((k - n * 0.08) / 0.45));
        if (grow <= 0) return;
        line(q, to, grow, `rgba(${BLUE},0.9)`, 1.75);
        const r = 12 * grow;
        const on = chosen === id;
        dot(to.x, to.y, r + 2, "#161618");
        dot(to.x, to.y, r, on ? `rgb(${LIGHT})` : `rgb(${BLUE})`);
        if (grow > 0.6) {
          ctx.fillStyle = "#161618";
          ctx.font = `600 14px ${getComputedStyle(canvas).fontFamily}`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(String(n + 1), to.x, to.y + 1);
        }
      });
      const wave = clamp((t - 0.8) / 0.9);
      if (wave > 0 && wave < 1) {
        ctx.beginPath();
        ctx.arc(q.x, q.y, 10 + wave * 90, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${LIGHT},${0.5 * (1 - wave)})`;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
      dot(q.x, q.y, 11, "#161618");
      dot(q.x, q.y, 8, `rgb(${LIGHT})`);
    }

    // a chosen or pointed-at passage outside the five gets a ring
    [chosen ? (index.get(chosen) ?? -1) : -1, hovered].forEach((i) => {
      if (i < 0 || (best.includes(passages[i].id) && t > 1.5)) return;
      ctx.beginPath();
      ctx.arc(spots[i].x, spots[i].y, 9, 0, Math.PI * 2);
      ctx.strokeStyle = `rgb(${LIGHT})`;
      ctx.lineWidth = 2;
      ctx.stroke();
    });
  };

  const line = (a: { x: number; y: number }, b: { x: number; y: number }, part: number, stroke: string, w: number) => {
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(a.x + (b.x - a.x) * part, a.y + (b.y - a.y) * part);
    ctx.strokeStyle = stroke;
    ctx.lineWidth = w;
    ctx.stroke();
  };

  const tick = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!drag) {
      yaw += spin * dt + (hovered < 0 ? 0.07 * dt : 0);
      spin *= Math.exp(-3 * dt);
    }
    // lean the view towards the question
    const pull = 1 - Math.exp(-2.4 * dt);
    centre.forEach((c, i) => (centre[i] = c + ((found ? found.at[i] * 0.5 : 0) - c) * pull));
    draw(now);
    frame = requestAnimationFrame(tick);
  };
  const run = () => {
    cancelAnimationFrame(frame);
    if (!visible) return;
    if (still) {
      if (found) found.at.forEach((v, i) => (centre[i] = v * 0.5));
      return draw(performance.now());
    }
    last = performance.now();
    frame = requestAnimationFrame(tick);
  };

  const fit = new ResizeObserver(() => {
    const ratio = Math.min(2, devicePixelRatio);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    run();
  });
  fit.observe(canvas);
  const watch = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    run();
  });
  watch.observe(canvas);

  const under = (e: PointerEvent) => {
    const box = canvas.getBoundingClientRect();
    const [x, y] = [e.clientX - box.left, e.clientY - box.top];
    let hit = -1;
    let close = e.pointerType === "mouse" ? 14 : 24;
    spots.forEach((s, i) => {
      const d = Math.hypot(s.x - x, s.y - y) - (found?.best.includes(passages[i].id) ? 8 : 0);
      if (d < close) [hit, close] = [i, d];
    });
    return hit;
  };
  const point = (i: number) => {
    hovered = i;
    canvas.style.cursor = i < 0 ? "grab" : "pointer";
    onHover(i < 0 ? null : passages[i], i < 0 ? 0 : spots[i].x, i < 0 ? 0 : spots[i].y);
    if (still) run();
  };
  const down = (e: PointerEvent) => {
    drag = { x: e.clientX, y: e.clientY, moved: 0 };
    spin = 0;
    canvas.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent) => {
    if (!drag) return void (e.pointerType === "mouse" && point(under(e)));
    const [dx, dy] = [e.clientX - drag.x, e.clientY - drag.y];
    drag = { x: e.clientX, y: e.clientY, moved: drag.moved + Math.abs(dx) + Math.abs(dy) };
    if (drag.moved > 5 && hovered >= 0) point(-1);
    yaw -= dx * 0.006;
    spin = -dx * 0.12;
    if (e.pointerType === "mouse") pitch = Math.max(-1.1, Math.min(1.1, pitch - dy * 0.005));
    if (still) run();
  };
  const up = (e: PointerEvent) => {
    if (drag && drag.moved < 6) {
      const hit = under(e);
      if (hit >= 0) onPick(passages[hit].id);
    }
    drag = null;
  };
  const leave = () => {
    drag = null;
    point(-1);
  };
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", leave);
  canvas.addEventListener("pointerleave", leave);

  return {
    ask(next: Found) {
      found = next;
      chosen = null;
      asked = kept = performance.now();
      run();
    },
    /** the same question, searched another way */
    keep(best: string[]) {
      if (!found) return;
      found = { ...found, best };
      kept = performance.now();
      run();
    },
    choose(id: string | null) {
      chosen = id;
      run();
    },
    destroy() {
      cancelAnimationFrame(frame);
      fit.disconnect();
      watch.disconnect();
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", leave);
      canvas.removeEventListener("pointerleave", leave);
    },
  };
}

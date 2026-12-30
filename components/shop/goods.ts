import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/** Shapes for the shop. Every one is a single mesh: its colours are in its corners. */

export type Shape = THREE.BufferGeometry;

const colour = new THREE.Color();
function paint(g: THREE.BufferGeometry, hex: number): Shape {
  const flat = g.index ? g.toNonIndexed() : g;
  const n = flat.attributes.position.count;
  const out = new Float32Array(n * 3);
  colour.setHex(hex);
  for (let i = 0; i < n; i++) colour.toArray(out, i * 3);
  flat.setAttribute("color", new THREE.BufferAttribute(out, 3));
  return flat;
}

/** A box standing on `y`, with soft edges. */
export const block = (w: number, h: number, d: number, hex: number, x = 0, y = 0, z = 0, r = 0.02) =>
  paint(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.1, h / 2.1, d / 2.1)), hex).translate(x, y + h / 2, z);
export const ball = (r: number, hex: number, x = 0, y = 0, z = 0, sy = 1) =>
  paint(new THREE.SphereGeometry(r, 20, 14).scale(1, sy, 1), hex).translate(x, y, z);
export const drum = (r: number, h: number, hex: number, x = 0, y = 0, z = 0, r2 = r) =>
  paint(new THREE.CylinderGeometry(r2, r, h, 24), hex).translate(x, y + h / 2, z);
export const turned = (profile: [r: number, y: number][], hex: number) =>
  paint(new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), 24), hex);
export const cone = (r: number, h: number, hex: number, x = 0, y = 0, z = 0) =>
  paint(new THREE.ConeGeometry(r, h, 12), hex).translate(x, y + h / 2, z);

export const join = (...parts: Shape[]): Shape => {
  const merged = mergeGeometries(parts)!;
  parts.forEach((p) => p.dispose());
  return merged;
};

const sack = (w: number, h: number, d: number, body: number, band: number) =>
  join(
    block(w, h * 0.9, d, body, 0, 0, 0, d * 0.36),
    block(w * 0.82, h * 0.13, d * 0.3, body, 0, h * 0.87, 0, 0.03),
    block(w * 1.015, h * 0.32, d * 1.03, band, 0, h * 0.26, 0, d * 0.36),
  );

/** One unit of each product, and how many of them stand side by side. */
export const makes: Record<string, { shape: () => Shape; across: number }> = {
  atta: { across: 4, shape: () => sack(0.36, 0.5, 0.22, 0xf1e8d8, 0xe8622a) },
  rice: { across: 4, shape: () => sack(0.36, 0.48, 0.22, 0xf4f1ea, 0x4a5a78) },
  dal: { across: 5, shape: () => sack(0.28, 0.38, 0.18, 0xb9763f, 0xf4f1ea) },
  sugar: { across: 5, shape: () => sack(0.28, 0.36, 0.18, 0xfbfaf7, 0x9aa7bb) },
  salt: { across: 5, shape: () => sack(0.25, 0.34, 0.16, 0xfbfaf7, 0x2c3d63) },
  maggi: { across: 5, shape: () => join(block(0.29, 0.27, 0.12, 0xd9431e, 0, 0, 0, 0.05), block(0.2, 0.1, 0.13, 0xfbfaf7, 0, 0.1, 0, 0.04)) },
  oil: {
    across: 6,
    shape: () => join(turned([[0, 0], [0.095, 0], [0.1, 0.03], [0.1, 0.3], [0.045, 0.39], [0.04, 0.43], [0, 0.43]], 0xc7893c), drum(0.048, 0.06, 0xe8622a, 0, 0.42), drum(0.102, 0.13, 0xfbfaf7, 0, 0.1)),
  },
  milk: {
    across: 6,
    shape: () => join(turned([[0, 0], [0.095, 0], [0.1, 0.03], [0.1, 0.27], [0.05, 0.36], [0.048, 0.4], [0, 0.4]], 0xfdfcf9), drum(0.055, 0.05, 0x3f6db0, 0, 0.39), drum(0.102, 0.07, 0x3f6db0, 0, 0.12)),
  },
  egg: {
    across: 4,
    shape: () => join(block(0.36, 0.11, 0.24, 0x8d8a86, 0, 0, 0, 0.03), ...[-0.12, 0, 0.12].flatMap((x) => [-0.06, 0.06].map((z) => ball(0.052, 0xf6e6d6, x, 0.13, z, 1.25)))),
  },
  onion: { across: 5, shape: () => join(ball(0.125, 0x8c4f4a, 0, 0.115, 0, 0.92), cone(0.035, 0.1, 0xc9a27c, 0, 0.21)) },
  tea: { across: 5, shape: () => join(block(0.23, 0.34, 0.14, 0x25594a, 0, 0, 0, 0.02), block(0.232, 0.1, 0.143, 0xf1e8d8, 0, 0.13, 0, 0.02)) },
  soap: { across: 5, shape: () => join(block(0.27, 0.13, 0.17, 0xfbfaf7, 0, 0, 0, 0.03), block(0.12, 0.132, 0.172, 0x6f9aa8, 0.03, 0, 0, 0.03)) },
};

/** Someone in the shop: calm shapes, two eyes, no more. */
export function figure({ shirt, hair, skin, apron, plait }: { shirt: number; hair: number; skin: number; apron?: number; plait?: boolean }): Shape {
  const parts = [
    paint(new THREE.CapsuleGeometry(0.11, 0.42, 6, 14), 0x34363d).translate(-0.13, 0.3, 0),
    paint(new THREE.CapsuleGeometry(0.11, 0.42, 6, 14), 0x34363d).translate(0.13, 0.3, 0),
    turned([[0, 0.42], [0.31, 0.42], [0.33, 0.55], [0.3, 0.95], [0.24, 1.13], [0.1, 1.2], [0, 1.2]], shirt),
    paint(new THREE.CapsuleGeometry(0.075, 0.42, 6, 12).rotateZ(0.2), shirt).translate(0.35, 0.83, 0.03),
    paint(new THREE.CapsuleGeometry(0.075, 0.42, 6, 12).rotateZ(-0.2), shirt).translate(-0.35, 0.83, 0.03),
    ball(0.075, skin, 0.4, 0.56, 0.04),
    ball(0.075, skin, -0.4, 0.56, 0.04),
    drum(0.09, 0.12, skin, 0, 1.15),
    ball(0.235, skin, 0, 1.43, 0, 1.06),
    ball(0.028, 0x23242a, -0.08, 1.45, 0.215),
    ball(0.028, 0x23242a, 0.08, 1.45, 0.215),
    // hair sits back, so the face stays open
    paint(new THREE.SphereGeometry(0.258, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.56).scale(1, 1.02, 1).rotateX(-0.42), hair).translate(0, 1.46, -0.02),
  ];
  if (plait) parts.push(paint(new THREE.CapsuleGeometry(0.06, 0.4, 6, 12), hair).translate(0, 1.16, -0.27));
  if (apron) parts.push(block(0.42, 0.62, 0.08, apron, 0, 0.48, 0.28, 0.035), block(0.24, 0.2, 0.06, apron, 0, 1.0, 0.22, 0.03));
  return join(...parts);
}

/** Points of one half of the bill. `part` says which folds move it. */
type Corner = { x: number; y: number; flap: boolean; wing: boolean };
const W = 0.75;
const H = 1.05;
const KEEL = 0.23;
export const SHEET = { w: W * 2, h: H * 2 };

/**
 * The bill that folds into a paper plane, crease by crease: the corners come
 * to the middle, the two halves close, the wings open.
 */
export function foldingBill() {
  const half: Corner[][] = [];
  const quad = (a: number[][], flap: boolean, wing: boolean) => {
    const c = a.map(([x, y]) => ({ x, y, flap, wing }));
    for (let i = 1; i < c.length - 1; i++) half.push([c[0], c[i], c[i + 1]]);
  };
  // counter-clockwise from the front; the flap is given where it ends up
  quad([[0, H], [0, -H], [KEEL, -H], [KEEL, H - KEEL]], false, false);
  quad([[KEEL, H - KEEL], [KEEL, -H], [W, -H], [W, H - W]], false, true);
  quad([[0, H], [KEEL, H - KEEL], [KEEL, H - W], [0, H - W]], true, false);
  quad([[KEEL, H - KEEL], [W, H - W], [KEEL, H - W]], true, true);

  // a flap's corner folds over the 45 degree crease, so its place on the open sheet is its mirror image
  const open = (c: Corner) => (c.flap ? { x: H - c.y, y: H - c.x } : c);
  const corners = [1, -1].flatMap((side) => half.flatMap((tri) => {
    // mirroring turns a triangle over, and so does folding the flap
    const turn = side < 0;
    return (turn ? [tri[0], tri[2], tri[1]] : tri).map((c) => ({ ...c, side }));
  }));

  const g = new THREE.BufferGeometry();
  const place = new Float32Array(corners.length * 3);
  const uv = new Float32Array(corners.length * 2);
  corners.forEach((c, i) => {
    const o = open(c);
    uv[i * 2] = (o.x * c.side + W) / (2 * W);
    uv[i * 2 + 1] = (o.y + H) / (2 * H);
  });
  g.setAttribute("position", new THREE.BufferAttribute(place, 3));
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));

  const v = new THREE.Vector3();
  const crease = new THREE.Vector3(1, -1, 0).normalize();
  const down = new THREE.Vector3(0, 1, 0);
  /** Each from 0 to 1: corners in, halves together, wings out. */
  const fold = (a: number, b: number, c: number) => {
    corners.forEach((p, i) => {
      const o = open(p);
      v.set(o.x, o.y, 0);
      if (p.flap) {
        v.y -= H;
        v.applyAxisAngle(crease, a * Math.PI * 0.995);
        v.y += H;
        v.z += a * 0.004;
      }
      if (p.wing) {
        v.x -= KEEL;
        v.applyAxisAngle(down, -c * 1.3);
        v.x += KEEL;
      }
      v.applyAxisAngle(down, b * 1.42);
      place[i * 3] = v.x * p.side;
      place[i * 3 + 1] = v.y;
      place[i * 3 + 2] = v.z;
    });
    g.attributes.position.needsUpdate = true;
    g.computeVertexNormals();
  };
  fold(0, 0, 0);
  return { geometry: g, fold };
}

import * as THREE from "three";
import { gsap } from "gsap";
import { LineMaterial } from "three/examples/jsm/lines/LineMaterial.js";
import { LineSegments2 } from "three/examples/jsm/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/examples/jsm/lines/LineSegmentsGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/**
 * CONNECT's university in 3D, drawn like a blueprint. Loaded only when the
 * building is shown (Tower.tsx); it knows nothing about React or tickets.
 *
 * Rooms use the drawing's own coordinates: x and y along the floor from 0 to
 * 190, z up. Walls on the side nearest the viewer turn to glass by
 * themselves, so a room can be seen into from every direction.
 */
const INK = 0xd5e3ff;
const PAPER = 0x0c2c8c;
const MID = 0x123aa8;
const DARK = 0x081f68;
const WALL = 0x0f35a0;
// the shaded sides of white things
const LIT = { top: INK, a: 0x9fb9f2, b: 0xbccffa };
const SIDE = 190;
const HIGH = 70;
const RISE = 80;
const ISO = Math.atan(1 / Math.SQRT2);
/** Pixels per unit at drawing scale 1, matching the flat drawing in building.tsx. */
const UNIT = 1.2247;

export type TowerMode = "apart" | "closed" | "use" | number;
export type Bubble = { at: string; text: string; after: number; side?: "left" | "right" };
type Point3 = [x: number, y: number, z: number];
type Shade = { top?: number; a?: number; b?: number };
type Side = "x0" | "y0" | "x1" | "y1";

type Wall = { solid: THREE.Group; glass: THREE.Group; nx: number; nz: number };
type Floor = {
  group: THREE.Group;
  walls: Partial<Record<Side, Wall>>;
  pane: THREE.MeshBasicMaterial;
  hit: THREE.Mesh;
  people: THREE.Group[];
  host?: THREE.Group;
  parts: Record<string, THREE.Object3D[]>;
  /** animated by GSAP: height, how far it slides out, how lit it is */
  at: { y: number; out: number; lit: number };
};

const world = (x: number, y: number, z: number): Point3 => [x - SIDE / 2, z, y - SIDE / 2];

/** Collects boxes and lines, then makes one mesh and one line object of them. */
class Sketch {
  private solids: THREE.BufferGeometry[] = [];
  private edges: number[] = [];
  constructor(
    private lines: LineMaterial,
    private fill: THREE.Material,
    private origin: Point3 = [0, 0, 0],
  ) {}

  line(a: Point3, b: Point3) {
    for (const p of [a, b]) {
      const w = world(...p);
      this.edges.push(w[0] - this.origin[0], w[1] - this.origin[1], w[2] - this.origin[2]);
    }
    return this;
  }

  box(x: number, y: number, z: number, w: number, d: number, h: number, { top = MID, a = DARK, b = PAPER }: Shade = {}) {
    const g = new THREE.BoxGeometry(w, h, d);
    const c = world(x + w / 2, y + d / 2, z + h / 2);
    g.translate(c[0] - this.origin[0], c[1] - this.origin[1], c[2] - this.origin[2]);
    this.paint(g, [a, a, top, DARK, b, b].flatMap((hex) => [hex, hex, hex, hex]));
    const at = (i: number, j: number, k: number): Point3 => [x + i * w, y + j * d, z + k * h];
    for (const [p, q] of [
      [at(0, 0, 0), at(1, 0, 0)], [at(1, 0, 0), at(1, 1, 0)], [at(1, 1, 0), at(0, 1, 0)], [at(0, 1, 0), at(0, 0, 0)],
      [at(0, 0, 1), at(1, 0, 1)], [at(1, 0, 1), at(1, 1, 1)], [at(1, 1, 1), at(0, 1, 1)], [at(0, 1, 1), at(0, 0, 1)],
      [at(0, 0, 0), at(0, 0, 1)], [at(1, 0, 0), at(1, 0, 1)], [at(1, 1, 0), at(1, 1, 1)], [at(0, 1, 0), at(0, 1, 1)],
    ]) this.line(p, q);
    return this;
  }

  /** A flat thing on a wall: `u` along the wall, `v` up it. */
  onWall(wall: "x0" | "y0", u: number, v: number, w: number, h: number, colour = DARK, depth = 1.6) {
    const all = { top: colour, a: colour, b: colour };
    return wall === "y0" ? this.box(u, 0, v, w, depth, h, all) : this.box(0, u, v, depth, w, h, all);
  }

  drum(x: number, y: number, z: number, r: number, h: number, colour = INK) {
    const g = new THREE.CylinderGeometry(r, r, h, 28);
    const c = world(x, y, z + h / 2);
    g.translate(c[0] - this.origin[0], c[1] - this.origin[1], c[2] - this.origin[2]);
    this.paint(g, Array.from({ length: g.attributes.position.count }, (_, i) => (g.attributes.normal.getY(i) > 0.5 ? colour : DARK)));
    for (let i = 0; i < 28; i++) {
      const [p, q] = [i, i + 1].map((k) => (k / 28) * Math.PI * 2);
      for (const top of [z, z + h]) this.line([x + Math.cos(p) * r, y + Math.sin(p) * r, top], [x + Math.cos(q) * r, y + Math.sin(q) * r, top]);
    }
    return this;
  }

  private paint(g: THREE.BufferGeometry, hexes: number[]) {
    const c = new THREE.Color();
    const out = new Float32Array(hexes.length * 3);
    hexes.forEach((hex, i) => c.setHex(hex).toArray(out, i * 3));
    g.setAttribute("color", new THREE.BufferAttribute(out, 3));
    this.solids.push(g);
  }

  build() {
    const group = new THREE.Group();
    if (this.solids.length) {
      const merged = mergeGeometries(this.solids)!;
      this.solids.forEach((g) => g.dispose());
      group.add(new THREE.Mesh(merged, this.fill));
    }
    if (this.edges.length) {
      const g = new LineSegmentsGeometry();
      g.setPositions(this.edges);
      group.add(new LineSegments2(g, this.lines));
    }
    return group;
  }
}

export type Tower = ReturnType<typeof createTower>;

export function createTower(host: HTMLElement, overlay: HTMLElement, on: {
  hover: (floor: number | null) => void;
  pick: (floor: number) => void;
}, still: boolean) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.domElement.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block";
  host.append(renderer.domElement);

  const scene = new THREE.Scene();
  const spin = new THREE.Group();
  scene.add(spin);
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 6000);

  const fill = new THREE.MeshBasicMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 2 });
  const ink = new LineMaterial({ color: INK, linewidth: 1.25 });
  const faint = new LineMaterial({ color: INK, linewidth: 1, transparent: true, opacity: 0.24, depthWrite: false });
  const soft = new LineMaterial({ color: INK, linewidth: 1, transparent: true, opacity: 0.55, depthWrite: false });
  const white = new THREE.MeshBasicMaterial({ color: INK });
  const blue = new THREE.MeshBasicMaterial({ color: MID });
  const outline = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });
  const shadow = new THREE.MeshBasicMaterial({ color: DARK, side: THREE.BackSide });
  const unseen = new THREE.MeshBasicMaterial({ visible: false });
  const sketch = (origin?: Point3) => new Sketch(ink, fill, origin);

  // ---------- pieces used in several rooms ----------

  const body = new THREE.CapsuleGeometry(6.5, 13, 4, 14);
  const head = new THREE.SphereGeometry(6, 18, 14);
  function person(f: Floor, x: number, y: number, z = 0, isHost = false) {
    const g = new THREE.Group();
    const skin = isHost ? white : blue;
    const torso = new THREE.Mesh(body, skin);
    torso.position.y = 13;
    const face = new THREE.Mesh(head, skin);
    face.position.y = 33;
    g.add(torso, face);
    for (const [mesh, grow] of [[torso, 1.12], [face, 1.17]] as const) {
      const hull = new THREE.Mesh(mesh.geometry, isHost ? shadow : outline);
      hull.position.copy(mesh.position);
      hull.scale.setScalar(grow);
      g.add(hull);
    }
    g.position.set(...world(x, y, z));
    g.userData = { home: g.position.clone(), phase: x + y };
    f.group.add(g);
    f.people.push(g);
    if (isHost) f.host = g;
    return g;
  }

  const desk = (s: Sketch, x: number, y: number, w: number, d: number) =>
    s
      .box(x + 2, y + 2, 0, 5, d - 4, 17)
      .box(x + w - 7, y + 2, 0, 5, d - 4, 17)
      .box(x, y, 17, w, d, 4, { top: INK })
      .box(x + w * 0.3, y + 6, 21, 20, 3, 14, { top: INK });

  /** Things that move on their own: each is a group whose origin is its foot. */
  function part(f: Floor, name: string, foot: Point3, draw: (s: Sketch) => void, parent: THREE.Object3D = f.group) {
    const o = world(...foot);
    const s = sketch(o);
    draw(s);
    const g = s.build();
    g.position.set(...o);
    g.userData.home = g.position.clone();
    parent.add(g);
    (f.parts[name] ??= []).push(g);
    return g;
  }

  function wall(f: Floor, side: Side, decor?: (s: Sketch) => void) {
    const solid = new THREE.Group();
    const s = sketch();
    const flat = { top: WALL, a: WALL, b: WALL };
    if (side === "y0") s.box(0, -1.5, 0, SIDE, 1.5, HIGH, flat);
    if (side === "y1") s.box(0, SIDE, 0, SIDE, 1.5, HIGH, flat);
    if (side === "x0") s.box(-1.5, 0, 0, 1.5, SIDE, HIGH, flat);
    if (side === "x1") s.box(SIDE, 0, 0, 1.5, SIDE, HIGH, flat);
    decor?.(s);
    solid.add(s.build());

    const glass = new THREE.Group();
    const along = side.startsWith("y");
    const fixed = side.endsWith("0") ? 0 : SIDE;
    const p = (u: number, z: number): Point3 => (along ? [u, fixed, z] : [fixed, u, z]);
    const thick = new Sketch(ink, fill).line(p(0, 0), p(0, HIGH)).line(p(0, HIGH), p(SIDE, HIGH)).line(p(SIDE, HIGH), p(SIDE, 0));
    const thin = new Sketch(soft, fill);
    for (let i = 1; i < 8; i++) thin.line(p((i * SIDE) / 8, 0), p((i * SIDE) / 8, HIGH));
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(SIDE, HIGH), f.pane);
    pane.position.set(...world(along ? SIDE / 2 : fixed, along ? fixed : SIDE / 2, HIGH / 2));
    if (!along) pane.rotation.y = Math.PI / 2;
    glass.add(thick.build(), thin.build(), pane);

    f.group.add(solid, glass);
    const w: Wall = { solid, glass, nx: side === "x0" ? 1 : side === "x1" ? -1 : 0, nz: side === "y0" ? 1 : side === "y1" ? -1 : 0 };
    f.walls[side] = w;
    return w;
  }

  function room(): Floor {
    const group = new THREE.Group();
    spin.add(group);
    const pane = new THREE.MeshBasicMaterial({ color: INK, transparent: true, opacity: 0.1, side: THREE.DoubleSide, depthWrite: false });
    const hit = new THREE.Mesh(new THREE.BoxGeometry(SIDE, HIGH + 10, SIDE), unseen);
    hit.position.y = HIGH / 2 - 5;
    group.add(hit);
    return { group, walls: {}, pane, hit, people: [], parts: {}, at: { y: 0, out: 0, lit: 0 } };
  }
  function slab(f: Floor, over = 0, tiles = true) {
    const s = sketch().box(-over, -over, -9, SIDE + over * 2, SIDE + over * 2, 9, { top: PAPER, a: DARK, b: DARK });
    f.group.add(s.build());
    if (!tiles) return;
    const grid = new Sketch(faint, fill);
    for (let i = 1; i < 10; i++) grid.line([i * 19, 0, 0.3], [i * 19, SIDE, 0.3]).line([0, i * 19, 0.3], [SIDE, i * 19, 0.3]);
    f.group.add(grid.build());
  }

  // ---------- the six floors, from the ground up ----------

  const lamps: THREE.Mesh[] = [];

  function records() {
    const f = room();
    slab(f);
    wall(f, "y0", (s) => {
      s.onWall("y0", 16, 14, 156, 44);
      for (const v of [25, 36, 47]) s.line([16, 2, v], [172, 2, v]);
      for (const u of [60, 112]) s.line([u, 2, 14], [u, 2, 58]);
    });
    wall(f, "x0");
    wall(f, "x1");
    wall(f, "y1");
    for (const [x, y] of [[18, 22], [60, 22], [102, 22], [18, 78], [60, 78]]) {
      part(f, "racks", [x + 17, y + 15, 0], (s) => {
        s.box(x, y, 0, 34, 30, 54);
        for (const z of [9, 19, 29, 39]) s.line([x + 3, y + 30.4, z], [x + 31, y + 30.4, z]).line([x + 34.4, y + 3, z], [x + 34.4, y + 27, z]);
      });
      for (const z of [13, 23, 33, 43]) {
        const lamp = new THREE.Mesh(new THREE.BoxGeometry(4, 3, 1.5), white);
        lamp.position.set(...world(x + 26, y + 31, z));
        lamps.push(lamp);
        f.group.add(lamp);
      }
    }
    f.group.add(sketch().box(112, 112, 0, 56, 56, 8, { top: DARK }).build());
    part(f, "lock", [140, 140, 8], (s) => s.box(124, 133, 8, 32, 14, 24, LIT).box(138, 147.2, 15, 4, 0.8, 9, { top: PAPER, a: PAPER, b: PAPER }));
    const shackle = new THREE.Group();
    const bow = new THREE.TorusGeometry(9, 2.2, 8, 24, Math.PI);
    shackle.add(new THREE.Mesh(bow, white));
    shackle.position.set(...world(140, 140, 32));
    shackle.userData.home = shackle.position.clone();
    f.group.add(shackle);
    f.parts.shackle = [shackle];
    return f;
  }

  function student() {
    const f = room();
    slab(f);
    const left = wall(f, "x0", (s) => s.onWall("x0", 24, 18, 104, 42));
    for (const u of [32, 64, 96]) {
      part(f, "papers", [2, u + 12, 24], (s) => {
        s.box(1.8, u, 24, 1.5, 24, 28, LIT);
        for (const v of [45, 39, 33]) s.line([3.6, u + 4, v], [3.6, u + 20, v]);
      }, left.solid);
    }
    wall(f, "y0", (s) => s.onWall("y0", 26, 0, 34, 54).onWall("y0", 84, 24, 86, 30, MID).line([84, 2, 39], [170, 2, 39]).line([127, 2, 24], [127, 2, 54]));
    wall(f, "x1");
    wall(f, "y1");
    const s = sketch();
    for (const i of [0, 1, 2]) s.box(14, 54 + i * 34, 0, 16, 26, 12, { top: INK });
    s.box(92, 126, 0, 36, 24, 28, { top: INK }).box(102, 130, 28, 16, 3, 13, { top: INK });
    f.group.add(s.build());
    part(f, "slip", [110, 138, 34], (k) => k.box(101, 134, 34, 18, 1.5, 12, LIT));
    f.parts.slip[0].visible = false;
    person(f, 78, 52);
    person(f, 118, 84);
    person(f, 48, 146);
    person(f, 142, 156, 0, true);
    return f;
  }

  function coach() {
    const f = room();
    slab(f);
    const back = wall(f, "y0", (s) => {
      s.onWall("y0", 18, 12, 150, 50);
      for (const u of [68, 118]) s.line([u, 2, 12], [u, 2, 62]);
    });
    for (const [u, v, c] of [[24, 44, MID], [24, 27, MID], [74, 44, INK], [124, 44, MID], [124, 27, INK]]) {
      part(f, "cards", [u + 19, 2, v], (s) => s.box(u, 1.8, v, 38, 1.5, 13, { top: c, a: c, b: c }), back.solid);
    }
    wall(f, "x0", (s) => s.onWall("x0", 96, 0, 34, 54).line([0.5, 26, 46], [0.5, 76, 46]).line([0.5, 26, 36], [0.5, 66, 36]).line([0.5, 26, 26], [0.5, 72, 26]));
    wall(f, "x1");
    wall(f, "y1");
    const s = sketch();
    desk(s, 38, 62, 70, 30);
    s.box(64, 104, 0, 17, 17, 11, { top: INK }).box(138, 34, 0, 30, 24, 44).box(128, 122, 0, 40, 40, 9, { top: DARK }).box(134, 128, 9, 28, 28, 3, { top: INK }).box(22, 150, 0, 44, 18, 13);
    for (const z of [15, 30]) s.line([138, 58.4, z], [168, 58.4, z]).line([168.4, 34, z], [168.4, 58, z]);
    f.group.add(s.build());
    person(f, 64, 42, 0, true);
    person(f, 73, 113, 10);
    return f;
  }

  function hod() {
    const f = room();
    slab(f);
    const back = wall(f, "y0", (s) => {
      s.box(14, 0, 12, 100, 8, 2).box(14, 0, 40, 100, 8, 2);
      s.onWall("y0", 132, 24, 34, 34);
    });
    for (let i = 0; i < 12; i++) {
      const c = i % 4 ? MID : INK;
      const h = 17 + ((i * 7) % 5) * 2;
      part(f, "books", [20 + i * 8, 4, 14], (s) => s.box(17 + i * 8, 1, 14, 6, 6, h, { top: c, a: c, b: c }), back.solid);
    }
    wall(f, "x0", (s) => {
      s.onWall("x0", 20, 20, 58, 38).onWall("x0", 112, 0, 36, 56);
      const trend: [number, number][] = [[28, 30], [38, 42], [47, 35], [59, 50], [70, 40]];
      trend.slice(1).forEach(([u, v], i) => s.line([2.2, trend[i][0], trend[i][1]], [2.2, u, v]));
    });
    wall(f, "x1");
    wall(f, "y1");
    const s = sketch();
    desk(s, 40, 60, 92, 36);
    s.box(54, 112, 0, 18, 18, 11, { top: INK }).box(98, 112, 0, 18, 18, 11, { top: INK }).box(146, 118, 0, 24, 48, 12).box(24, 146, 0, 14, 14, 12, { top: DARK });
    f.group.add(s.build());
    for (const [dx, dy, tilt] of [[0, 0, 0], [3, 2, 0.5], [-3, 1, -0.5]]) {
      const leaf = new THREE.Mesh(new THREE.ConeGeometry(4.5, 26, 6), blue);
      const hull = new THREE.Mesh(leaf.geometry, outline);
      hull.scale.set(1.18, 1.05, 1.18);
      leaf.add(hull);
      leaf.position.set(...world(31 + dx, 153 + dy, 24));
      leaf.rotation.z = tilt;
      f.group.add(leaf);
    }
    part(f, "ruling", [104, 78, 21], (k) => {
      k.box(92, 70, 21, 24, 17, 1.5, LIT);
      for (const y of [74, 78, 82]) k.line([95, y, 22.8], [112, y, 22.8]);
    });
    person(f, 76, 42, 0, true);
    person(f, 107, 121, 10);
    return f;
  }

  function vice() {
    const f = room();
    slab(f);
    const back = wall(f, "y0", (s) => s.onWall("y0", 22, 10, 104, 52).box(144, 1, 6, 2, 2, 58).box(146, 1, 42, 26, 1.5, 20, { top: MID, a: MID, b: MID }));
    [14, 23, 18, 31, 25, 38].forEach((h, i) => {
      part(f, "bars", [35 + i * 15, 3, 15], (s) => s.box(30 + i * 15, 1.8, 15, 10, 2.5, h, LIT), back.solid);
    });
    wall(f, "x0", (s) => {
      for (const u of [18, 62, 106]) s.onWall("x0", u, 10, 32, 50, MID).line([2.2, u + 16, 10], [2.2, u + 16, 60]).line([2.2, u, 36], [2.2, u + 32, 36]);
    });
    wall(f, "x1");
    wall(f, "y1");
    const s = sketch();
    desk(s, 28, 50, 82, 34);
    s.drum(122, 126, 0, 7, 14, DARK).drum(122, 126, 14, 28, 4).box(24, 140, 0, 30, 26, 26);
    for (const [x, y] of [[115, 78], [74, 119], [158, 119], [115, 162]]) s.box(x, y, 0, 14, 14, 10, { top: MID });
    f.group.add(s.build());
    person(f, 62, 34, 0, true);
    person(f, 81, 126, 9);
    person(f, 165, 126, 9);
    return f;
  }

  function roof() {
    const f = room();
    slab(f, 7, false);
    f.hit.scale.y = 0.5;
    f.hit.position.y = 12;
    const s = sketch();
    s.box(18, 20, 0, 42, 34, 26).box(126, 24, 0, 34, 34, 16, { top: INK }).box(20, 118, 0, 60, 50, 4, { top: DARK });
    for (const y of [131, 143, 156]) s.line([20, y, 4.3], [80, y, 4.3]);
    for (const x of [40, 60]) s.line([x, 118, 4.3], [x, 168, 4.3]);
    s.box(66, 92, 0, 3, 5, 12).box(123, 92, 0, 3, 5, 12);
    s.box(176, 12, 0, 2, 2, 60, LIT);
    f.group.add(s.build());

    // the weekly dial stands up and faces the front corner
    const dial = new THREE.Group();
    const plate = new THREE.Mesh(new THREE.CircleGeometry(33, 40, 0, Math.PI), new THREE.MeshBasicMaterial({ color: DARK, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 2 }));
    const ring: number[] = [];
    for (let i = 0; i < 24; i++) {
      const [p, q] = [i, i + 1].map((k) => (k / 24) * Math.PI);
      ring.push(Math.cos(p) * 33, Math.sin(p) * 33, 0, Math.cos(q) * 33, Math.sin(q) * 33, 0);
      if (i % 2 === 0) ring.push(Math.cos(p) * 30, Math.sin(p) * 30, 0, Math.cos(p) * 25, Math.sin(p) * 25, 0);
    }
    ring.push(-33, 0, 0, 33, 0, 0);
    const ringGeometry = new LineSegmentsGeometry();
    ringGeometry.setPositions(ring);
    const needle = new THREE.Mesh(new THREE.BoxGeometry(2.4, 27, 1.6).translate(0, 12, 1.5), white);
    needle.rotation.z = -0.6;
    dial.add(plate, new LineSegments2(ringGeometry, ink), needle);
    dial.position.set(...world(96, 94, 12));
    f.group.add(dial);
    f.parts.dial = [dial];
    f.parts.needle = [needle];

    const flag = part(f, "flag", [178, 13, 44], (k) => k.box(178, 12.5, 44, 28, 1, 15, { top: MID, a: MID, b: MID }));
    flag.userData.wave = true;

    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 96;
    const pen = canvas.getContext("2d")!;
    pen.fillStyle = "#d5e3ff";
    pen.font = `600 82px ${getComputedStyle(document.body).fontFamily}`;
    pen.textAlign = "center";
    pen.fillText("CONNECT", 256, 76);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(92, 17), new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false }));
    sign.rotation.x = -Math.PI / 2;
    sign.position.set(...world(134, 158, 0.6));
    f.group.add(sign);
    return f;
  }

  const floors = [records(), student(), coach(), hod(), vice(), roof()];
  const N = floors.length;

  // ---------- the lift, on the near corner ----------

  const lift = new THREE.Group();
  spin.add(lift);
  const shaftLines = new LineMaterial({ color: INK, linewidth: 1.1, transparent: true, opacity: 0, depthWrite: false });
  const shaft = new Sketch(shaftLines, fill);
  const top = (N - 1) * RISE - 14;
  for (const [x, y] of [[193, 193], [219, 193], [193, 219], [219, 219]]) shaft.line([x, y, 0], [x, y, top]);
  for (let z = 0; z <= top + 1; z += top / 10) {
    shaft.line([193, 193, z], [219, 193, z]).line([219, 193, z], [219, 219, z]).line([219, 219, z], [193, 219, z]).line([193, 219, z], [193, 193, z]);
  }
  const shaftGroup = shaft.build();
  lift.add(shaftGroup);
  const cabin = sketch(world(206, 206, 0)).box(195, 195, 2, 22, 22, 34, LIT).build();
  cabin.position.set(...world(206, 206, 0));
  lift.add(cabin);

  // ---------- state, and drawing it ----------

  const view = { yaw: 0, elev: ISO, scale: 1, ox: 0, oy: 0 };
  const ride = { desk: 0, show: 0 };
  const size = { w: 1, h: 1 };
  let mode: TowerMode = "closed";
  let hovered: number | null = null;
  let aim: number | null = null; // the floor a dragged ticket would land on
  let speed = 0; // spin left over from a drag, in radians per frame
  let touched = false;
  let running = false;
  let frame = 0;
  const began = performance.now();
  const cabinY = () => {
    const low = floors[1 + Math.floor(ride.desk)];
    const high = floors[Math.min(N - 1, 1 + Math.ceil(ride.desk))];
    return low.at.y + (high.at.y - low.at.y) * (ride.desk % 1);
  };

  const v = new THREE.Vector3();
  const spot = (at: string): { x: number; y: number; wall?: Side; floor: number } => {
    if (at === "cabin") {
      v.set(...world(206, 206, 20));
      v.y += cabinY();
    } else {
      if (at.startsWith("beside")) {
        // to the right of a floor on screen, however the building is turned
        const f = floors[Number(at.slice(7))];
        const up = (f.at.y + 26) * Math.cos(view.elev) * view.scale;
        return { x: size.w / 2 + view.ox + (136 + f.at.out * 34) * view.scale, y: size.h / 2 + view.oy - up, floor: 0 };
      }
      const [f, x, y, z] = at.split(",").map(Number);
      v.set(...world(x, y, z));
      v.add(floors[f].group.position);
    }
    v.applyAxisAngle(THREE.Object3D.DEFAULT_UP, view.yaw).project(camera);
    return { x: ((v.x + 1) / 2) * size.w, y: ((1 - v.y) / 2) * size.h, floor: Number(at.split(",")[0]) };
  };

  function draw() {
    const t = (performance.now() - began) / 1000;
    if (!still) {
      if (Math.abs(speed) > 0.0001) {
        view.yaw += speed;
        speed *= 0.94;
      }
      // before anyone touches it, it turns a little to show it can
      if (!touched && mode === "apart") view.yaw = Math.sin(t * 0.55) * 0.16;
    }
    spin.rotation.y = view.yaw;

    const { scale: s, ox, oy } = view;
    camera.left = (-size.w / 2 - ox) / s;
    camera.right = (size.w / 2 - ox) / s;
    camera.top = (size.h / 2 + oy) / s;
    camera.bottom = (-size.h / 2 + oy) / s;
    const flat = Math.cos(view.elev) * Math.SQRT1_2;
    camera.position.set(flat, Math.sin(view.elev), flat).multiplyScalar(2600);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();

    // "out" always means towards the right of the screen, however it is turned
    const right = new THREE.Vector3(1, 0, -1).normalize().applyAxisAngle(THREE.Object3D.DEFAULT_UP, -view.yaw);
    const cx = Math.sin(Math.PI / 4 - view.yaw);
    const cz = Math.cos(Math.PI / 4 - view.yaw);
    floors.forEach((f) => {
      f.group.position.set(right.x * f.at.out * 34, f.at.y, right.z * f.at.out * 34);
      f.pane.opacity = 0.09 + f.at.lit * 0.42 + f.at.out * 0.12;
      for (const w of Object.values(f.walls)) {
        const behind = w.nx * cx + w.nz * cz > 0.02;
        w.solid.visible = behind;
        w.glass.visible = !behind;
      }
      if (still) return;
      for (const p of f.people) if (!p.userData.busy) p.position.y = p.userData.home.y + Math.abs(Math.sin(t * 1.5 + p.userData.phase)) * 1.1;
    });
    if (!still) {
      lamps.forEach((lamp, i) => (lamp.visible = Math.sin(t * (2 + (i % 5) * 0.7) + i * 1.9) > -0.35));
      const flag = floors[5].parts.flag[0];
      flag.rotation.y = Math.sin(t * 2.2) * 0.22;
    }
    // the dial keeps facing whoever is looking
    floors[5].parts.dial[0].rotation.y = Math.PI / 4 - view.yaw;

    shaftLines.opacity = ride.show * 0.7;
    lift.visible = ride.show > 0.01;
    lift.position.y = floors[0].at.y;
    cabin.position.y = cabinY() - lift.position.y;
    cabin.scale.setScalar(Math.max(0.001, ride.show));

    renderer.render(scene, camera);

    overlay.querySelectorAll<HTMLElement>("[data-at]").forEach((el) => {
      const p = spot(el.dataset.at!);
      el.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)`;
      const w = el.dataset.wall as Side | undefined;
      if (w) el.style.visibility = floors[p.floor].walls[w]?.solid.visible ? "visible" : "hidden";
    });
  }
  const loop = () => {
    if (!running) return;
    draw();
    frame = requestAnimationFrame(loop);
  };

  const time = (seconds: number) => (still ? 0 : seconds);
  const isTall = () => size.w < 860 || size.w < size.h * 1.2;

  /** The nearest full turn, so it never unwinds several times. */
  const home = () => Math.round(view.yaw / (Math.PI * 2)) * Math.PI * 2;

  function setMode(to: TowerMode, then?: () => void) {
    mode = to;
    speed = 0;
    const tall = isTall();
    const inside = typeof to === "number";
    const gap = to === "apart" ? 142 : RISE;
    let k: number;
    let ox = 0;
    let oy = 0;
    if (inside) {
      k = Math.min((size.w - (tall ? 26 : 480)) / 332, (size.h - (tall ? 380 : 170)) / 272, 1.9);
      oy = 30 * k * UNIT * Math.cos(ISO) + (tall ? -52 : 4);
    } else {
      const full = 272 + gap * (N - 1);
      const foot = size.w > 700 ? 176 : 134;
      const slip = tall ? Math.min((size.w - 36) / 340, 0.86) * 312 : 0;
      const room = tall ? (to === "use" ? size.h - foot - slip - 132 : size.h - 250) : size.h - (to === "use" ? (size.w < 1150 ? 210 : 90) : 48);
      k = Math.min(room / full, 1.05, (size.w - 30) / 332);
      ox = tall ? (to === "apart" ? -size.w * 0.08 : 0) : -size.w * (to === "use" ? 0.1 : 0.07);
      oy = tall ? (to === "use" ? -size.h / 2 + 124 + room / 2 : -4) : to === "use" && size.w < 1150 ? -28 : 14;
    }
    gsap.killTweensOf(view);
    gsap.to(view, { scale: k * UNIT, ox, oy, elev: ISO, duration: time(inside ? 1.2 : 1), ease: "power3.inOut" });
    if (to !== "apart") {
      touched = true;
      gsap.to(view, { yaw: home(), duration: time(1), ease: "power3.inOut" });
    }
    floors.forEach((f, i) => {
      const y = inside ? (i - (to as number)) * RISE + Math.sign(i - (to as number)) * 560 : (i - (N - 1) / 2) * gap - (inside ? 0 : 0);
      gsap.killTweensOf(f.at);
      gsap.to(f.at, { out: 0, lit: 0, duration: time(0.4) });
      gsap.to(f.at, {
        y,
        duration: time(inside ? 0.9 : 0.95),
        delay: time(inside ? 0 : to === "apart" ? Math.abs(i - 2.5) * 0.06 : i * 0.07),
        ease: inside ? "power2.inOut" : to === "apart" ? "back.out(1.3)" : "power3.in",
      });
    });
    if (to !== "use") gsap.to(ride, { show: 0, duration: time(0.3) });
    hovered = null;
    gsap.delayedCall(time(inside ? 1.15 : 1.4), () => mode === to && then?.());
  }

  // ---------- pointer: drag to spin, point at a floor, click it ----------

  const ray = new THREE.Raycaster();
  const under = (e: PointerEvent) => {
    const r = renderer.domElement.getBoundingClientRect();
    // the panel may be shown scaled, so go through fractions
    ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2), camera);
    const hits = ray.intersectObjects(floors.map((f) => f.hit));
    return hits.length ? floors.findIndex((f) => f.hit === hits[0].object) : null;
  };
  function hover(i: number | null) {
    if (i === hovered || mode !== "apart") return;
    hovered = i;
    floors.forEach((f, k) => gsap.to(f.at, { out: k === i ? 1 : 0, duration: time(0.45), ease: "back.out(1.6)", overwrite: "auto" }));
    on.hover(i);
  }
  let grab: { x: number; y: number; lastX: number; moved: boolean; id: number } | null = null;
  const down = (e: PointerEvent) => {
    grab = { x: e.clientX, y: e.clientY, lastX: e.clientX, moved: false, id: e.pointerId };
    speed = 0;
  };
  const move = (e: PointerEvent) => {
    if (!grab) {
      if (e.pointerType === "mouse") {
        hover(under(e));
        renderer.domElement.style.cursor = mode === "apart" && hovered !== null ? "pointer" : "grab";
      }
      return;
    }
    const dx = e.clientX - grab.lastX;
    if (!grab.moved && Math.hypot(e.clientX - grab.x, e.clientY - grab.y) < 6) return;
    if (!grab.moved) {
      grab.moved = true;
      touched = true;
      gsap.killTweensOf(view, "yaw,elev");
      renderer.domElement.setPointerCapture(grab.id);
      renderer.domElement.style.cursor = "grabbing";
      hover(null);
    }
    grab.lastX = e.clientX;
    view.yaw += dx * 0.0095;
    speed = dx * 0.0095;
    if (e.pointerType === "mouse") view.elev = THREE.MathUtils.clamp(view.elev + e.movementY * 0.004, 0.2, 1.15);
  };
  const up = (e: PointerEvent) => {
    const g = grab;
    grab = null;
    if (!g) return;
    renderer.domElement.style.cursor = "grab";
    if (g.moved || mode !== "apart") return;
    const i = under(e);
    if (i !== null) on.pick(i);
  };
  const cancel = () => (grab = null);
  const leave = () => !grab && hover(null);
  const canvas = renderer.domElement;
  canvas.style.touchAction = "pan-y";
  canvas.style.cursor = "grab";
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", cancel);
  canvas.addEventListener("pointerleave", leave);

  // ---------- what the + points do ----------

  const jump = (p?: THREE.Object3D) => {
    if (!p) return;
    p.userData.busy = true;
    gsap.fromTo(p.position, { y: p.userData.home.y }, { y: p.userData.home.y + 11, duration: 0.18, yoyo: true, repeat: 3, ease: "power1.out", onComplete: () => void (p.userData.busy = false) });
  };
  const drop = (things: THREE.Object3D[], from: number, each = 0.12) =>
    things.forEach((g, i) => {
      gsap.fromTo(g.position, { y: g.userData.home.y + from }, { y: g.userData.home.y, duration: 0.6, delay: i * each, ease: "bounce.out" });
      gsap.fromTo(g.scale, { x: 0.01, y: 0.01, z: 0.01 }, { x: 1, y: 1, z: 1, duration: 0.3, delay: i * each });
    });

  /** Bring a point in a room to life. Returns what people say, if anything. */
  function act(name: string): Bubble[] {
    const f = floors;
    if (still) return name === "talk" ? [{ at: "2,73,113,58", text: "Still down today.", after: 0 }, { at: "2,64,42,52", text: "IT is on your floor now.", after: 0 }] : [];
    switch (name) {
      case "racks":
        f[0].parts.racks.forEach((g, i) => gsap.fromTo(g.position, { y: 0 }, { y: 9, duration: 0.22, delay: i * 0.1, yoyo: true, repeat: 1, ease: "power1.out" }));
        return [];
      case "lock": {
        const [bow] = f[0].parts.shackle;
        const y = bow.userData.home.y;
        gsap.timeline().fromTo(bow.position, { y }, { y: y + 13, duration: 0.35, ease: "power2.out" }).to(bow.rotation, { y: 1.2, duration: 0.3 }).to(bow.rotation, { y: 0, duration: 0.3, delay: 0.35 }).to(bow.position, { y, duration: 0.18, ease: "power3.in" });
        return [{ at: "0,140,140,66", text: "Not your ticket? You can't open it.", after: 1.4 }];
      }
      case "papers":
        drop(f[1].parts.papers, 30, 0.16);
        return [];
      case "raise": {
        const [slip] = f[1].parts.slip;
        const h = slip.userData.home;
        slip.visible = true;
        jump(f[1].host);
        gsap.timeline({ onComplete: () => void (slip.visible = false) }).set(slip.position, { x: h.x, y: h.y, z: h.z }).fromTo(slip.scale, { x: 0.01, y: 0.01, z: 0.01 }, { x: 1.5, y: 1.5, z: 1.5, duration: 0.35, ease: "back.out(2)" }).to(slip.rotation, { y: Math.PI * 2, duration: 1 }, 0.1).to(slip.position, { y: h.y + 170, duration: 0.9, ease: "power2.in" }, 0.75).set(slip.rotation, { y: 0 });
        return [{ at: "1,142,156,52", text: "Wi-Fi is down in Block C.", after: 0.2 }];
      }
      case "cards":
        drop(f[2].parts.cards, 34, 0.14);
        return [];
      case "talk":
        jump(f[2].people[1]);
        return [{ at: "2,73,113,72", text: "Still down today.", after: 0.1, side: "left" }, { at: "2,64,42,66", text: "IT is on your floor now.", after: 1.3, side: "right" }];
      case "books":
        f[3].parts.books.forEach((g, i) => gsap.fromTo(g.position, { z: g.userData.home.z }, { z: g.userData.home.z + 9, duration: 0.16, delay: i * 0.05, yoyo: true, repeat: 1 }));
        return [];
      case "decide": {
        const [ruling] = f[3].parts.ruling;
        const y = ruling.userData.home.y;
        gsap.timeline().to(ruling.position, { y: y + 26, duration: 0.4, ease: "power2.out" }).to(ruling.rotation, { y: Math.PI * 2, duration: 0.6 }, 0.1).to(ruling.position, { y, duration: 0.25, ease: "power3.in" }, 0.85).set(ruling.rotation, { y: 0 });
        gsap.delayedCall(1.05, () => jump(f[3].people[1]));
        return [{ at: "3,76,42,52", text: "Approved. Move the class.", after: 1 }];
      }
      case "bars":
        f[4].parts.bars.forEach((g, i) => gsap.fromTo(g.scale, { y: 0.03 }, { y: 1, duration: 0.7, delay: i * 0.09, ease: "back.out(1.7)" }));
        return [];
      case "final":
        jump(f[4].host);
        return [{ at: "4,62,34,52", text: "Why is this happening in every section?", after: 0.2 }];
      case "dial": {
        const [needle] = f[5].parts.needle;
        gsap.timeline().to(needle.rotation, { z: 1.35, duration: 0.4, ease: "power2.in" }).to(needle.rotation, { z: -0.6, duration: 1.5, ease: "elastic.out(1, 0.4)" });
        return [];
      }
    }
    return [];
  }

  // ---------- the ticket ----------

  const light = (i: number | null) => floors.forEach((f, k) => gsap.to(f.at, { lit: k === i ? 1 : 0, duration: time(0.5), overwrite: "auto" }));

  /** Someone from the floor comes to the lift for it, then goes back. */
  function meet(desk: number) {
    const f = floors[desk + 1];
    const p = f.host;
    if (!p || still) return;
    const from = p.userData.home as THREE.Vector3;
    const [x, , z] = world(172, 172, 0);
    p.userData.busy = true;
    gsap.killTweensOf(p.position);
    const steps = { t: 0 };
    gsap.timeline({ onComplete: () => void (p.userData.busy = false) })
      .to(p.position, { x, z, duration: 0.7, ease: "power1.inOut" })
      .to(p.position, { x: from.x, z: from.z, duration: 0.8, ease: "power1.inOut" }, 1);
    gsap.to(steps, { t: 1, duration: 1.8, ease: "none", onUpdate: () => void (p.position.y = from.y + Math.abs(Math.sin(steps.t * 30)) * 2.4) });
  }

  return {
    setMode,
    act,
    hover,
    /** Take the ticket to a desk: 0 is the student, 3 the Vice Chancellor. */
    send(desk: number) {
      if (ride.show < 0.5) ride.desk = desk;
      gsap.killTweensOf(ride);
      gsap.to(ride, { show: 1, duration: time(0.35), ease: "back.out(1.7)" });
      gsap.to(ride, { desk, duration: time(0.6 + Math.abs(ride.desk - desk) * 0.35), ease: "power2.inOut", onComplete: () => meet(desk) });
      light(desk + 1);
    },
    /** Follow a finger: `y` in panel pixels. Returns the floor it is over. */
    drag(y: number) {
      gsap.killTweensOf(ride, "desk");
      const ys = [0, 1, 2, 3].map((d) => {
        v.set(...world(206, 206, 20));
        v.y += floors[d + 1].at.y;
        v.applyAxisAngle(THREE.Object3D.DEFAULT_UP, view.yaw).project(camera);
        return ((1 - v.y) / 2) * size.h;
      });
      ride.desk = THREE.MathUtils.clamp((ys[0] - y) / ((ys[0] - ys[3]) / 3), 0, 3);
      const over = Math.round(ride.desk);
      if (over !== aim) {
        aim = over;
        light(over + 1);
      }
      return over;
    },
    /** Let go without permission: back it goes, with a shake. */
    refuse(desk: number) {
      aim = null;
      light(desk + 1);
      gsap.to(ride, { desk, duration: time(0.7), ease: "bounce.out" });
      if (!still) gsap.fromTo(view, { ox: view.ox - 7 }, { ox: view.ox, duration: 0.5, ease: "elastic.out(1.4, 0.25)" });
    },
    turn(by: number) {
      touched = true;
      gsap.to(view, { yaw: view.yaw + by, duration: time(0.5), ease: "power2.out", overwrite: "auto" });
    },
    resize(w: number, h: number) {
      size.w = w;
      size.h = h;
      renderer.setSize(w, h, false);
    },
    run(yes: boolean) {
      if (yes === running) return;
      running = yes;
      cancelAnimationFrame(frame);
      if (yes) loop();
    },
    draw,
    dispose() {
      running = false;
      cancelAnimationFrame(frame);
      const loose: object[] = [view, ride, ...floors.map((f) => f.at)];
      scene.traverse((o) => {
        loose.push(o.position, o.rotation, o.scale);
        const mesh = o as THREE.Mesh;
        mesh.geometry?.dispose();
        const m = mesh.material as THREE.Material | undefined;
        if (m && "map" in m) (m.map as THREE.Texture | null)?.dispose();
        m?.dispose?.();
      });
      gsap.killTweensOf(loose);
      renderer.dispose();
      canvas.remove();
    },
  };
}

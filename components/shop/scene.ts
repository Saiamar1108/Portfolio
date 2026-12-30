import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { gsap } from "gsap";
import { ball, block, cone, drum, figure, foldingBill, join, makes, SHEET, type Shape } from "./goods";
import { board, drawBill, drawCode, drawSign, drawTag, ORANGE, type BillView } from "./paper";

/**
 * ShopPilot as the thing it runs: a small grocery, lit like a model on a
 * table. Loaded only when it is nearly on screen (Shop.tsx). It knows how
 * things move, not why; what was said and what the bill holds come from
 * lib/voice-bill.ts.
 *
 * The room is 8 wide (x), 6 deep (z, towards the viewer) and open on the
 * right and the front. One unit is roughly a metre.
 */
export type Good = { id: string; name: string; stock: number };
export type Look = "all" | "shelf" | "bill" | "pay" | "fly" | "book" | "net";
export type ShopScene = ReturnType<typeof createShop>;

const LOW = 10;
const SLOT = { w: 1.84, first: -2.76, z: -2.42 };
const BOARDS = [0.5, 1.36, 2.22];
const PRINTER = new THREE.Vector3(2.35, 1.16, 0.86);
const PEOPLE = [
  { shirt: 0x3f6db0, hair: 0x2a2320, skin: 0xa9714e, plait: true },
  { shirt: 0x6b4a6e, hair: 0x1f1c1c, skin: 0x8f5b3d, plait: false },
  { shirt: 0x2f6b5a, hair: 0x2a2320, skin: 0xb67f5a, plait: true },
];

export function createShop(
  host: HTMLElement,
  overlay: HTMLElement,
  goods: Good[],
  on: { pick: (id: string) => void; hover: (id: string | null) => void },
  still: boolean,
) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.localClippingEnabled = true;
  const canvas = renderer.domElement;
  canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:pan-y;cursor:grab";
  host.append(canvas);

  const scene = new THREE.Scene();
  const studio = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  scene.environment = studio.fromScene(room, 0.04).texture;
  scene.environmentIntensity = 0.36;
  studio.dispose();
  const camera = new THREE.PerspectiveCamera(24, 1, 1, 80);

  const sun = new THREE.DirectionalLight(0xfff1e2, 2.05);
  sun.position.set(5.5, 9, 7.5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -6, near: 2, far: 24 });
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.025;
  sun.shadow.radius = 5;
  scene.add(sun, new THREE.HemisphereLight(0xffffff, 0x8a7f78, 0.6));

  const matte = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.78 });
  const loose: THREE.Texture[] = [];
  const mesh = (g: Shape, m: THREE.Material = matte, parent: THREE.Object3D = scene) => {
    const o = new THREE.Mesh(g, m);
    o.castShadow = o.receiveShadow = true;
    parent.add(o);
    return o;
  };
  const written = (b: ReturnType<typeof board>, w: number, h: number, parent: THREE.Object3D = scene) => {
    loose.push(b.map);
    const o = mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: b.map, roughness: 0.85 }), parent);
    o.castShadow = false;
    return o;
  };

  // ---------- the room ----------

  const WALL = 0xece6dc;
  const WOOD = 0xb98a62;
  const PALE = 0xdcc3a3;
  const shell: Shape[] = [
    block(8.7, 0.3, 6.9, 0x2b2b30, 0, -0.3, 0.2, 0.12),
    block(8.3, 0.04, 6.4, 0xcfc6b8, 0, 0, 0.15, 0.02),
    block(8.3, 3.7, 0.14, WALL, 0, 0, -3.05, 0.03),
    block(0.14, 3.7, 6.2, WALL, -4.08, 0, 0.04, 0.03),
    // shelves
    block(7.5, 0.09, 0.86, WOOD, 0, 0.32, -2.5),
    ...BOARDS.slice(1).map((y) => block(7.5, 0.07, 0.8, PALE, 0, y - 0.07, -2.5)),
    block(7.5, 0.07, 0.8, PALE, 0, 0.43, -2.5),
    block(7.5, 0.07, 0.8, PALE, 0, 3.02, -2.5),
    block(7.5, 0.32, 0.7, WOOD, 0, 0.02, -2.5),
    ...[-3.75, -1.84, 0, 1.84, 3.75].map((x) => block(0.07, 3.06, 0.8, PALE, x, 0.02, -2.5)),
    // counter
    block(3.9, 0.94, 0.78, 0xe8622a, 1.6, 0.03, 0.9, 0.05),
    block(4.1, 0.09, 1.0, PALE, 1.6, 0.97, 0.9, 0.04),
    ...[0.25, 1.15, 2.05, 2.95].map((x) => block(0.72, 0.62, 0.05, 0xd4531f, x, 0.19, 1.28, 0.03)),
    // a table by the wall for the book of dues
    block(1.0, 0.07, 0.9, PALE, -3.3, 0.72, 0.35, 0.03),
    ...[[-3.72, 0], [-2.88, 0], [-3.72, 0.7], [-2.88, 0.7]].map(([x, z]) => block(0.07, 0.72, 0.07, WOOD, x, 0, z)),
    // sacks, a crate of onions, a stool
    block(0.8, 0.62, 0.62, 0xd8c3a0, -3.4, 0.02, 2.3, 0.2),
    block(0.72, 0.5, 0.58, 0xc9b18b, -2.72, 0.02, 2.55, 0.18),
    drum(0.24, 0.06, WOOD, 3.4, 0.6, 2.25),
    ...[0, 2.1, 4.2].map((a) => drum(0.03, 0.62, WOOD, 3.4 + Math.cos(a) * 0.15, 0, 2.25 + Math.sin(a) * 0.15)),
    // scales and a jar on the counter
    block(0.5, 0.12, 0.4, 0x55585f, 3.2, 1.06, 0.78, 0.03),
    drum(0.2, 0.03, 0xd3d6da, 3.2, 1.2, 0.78),
    drum(0.02, 0.05, 0x55585f, 3.2, 1.17, 0.78),
  ];
  mesh(join(...shell));

  // striped awning over the shelves
  const stripes: Shape[] = [];
  for (let i = 0; i < 15; i++) {
    const x = -3.78 + i * 0.54;
    const c = i % 2 ? 0xfbf8f2 : 0xe8622a;
    stripes.push(block(0.54, 0.05, 1.05, c, x, 0, 0.5, 0.01), ball(0.27, c, x, 0, 1.0, 0.42));
  }
  const awning = mesh(join(...stripes));
  awning.position.set(0, 3.62, -2.98);
  awning.rotation.x = 0.36;
  const sign = board(1024, 176);
  drawSign(sign);
  const plate = written(sign, 3.2, 0.55);
  plate.position.set(-4.0, 3.02, 1.35);
  plate.rotation.y = Math.PI / 2;

  // two lamps, a router, a cat
  for (const x of [-1.4, 1.9]) mesh(join(drum(0.012, 1.0, 0x2b2b30, 0, 0.18), cone(0.3, 0.24, 0x2b2b30), ball(0.09, 0xfff3dc, 0, 0.02))).position.set(x, 3.3, 0.35);
  const router = mesh(join(block(0.16, 0.2, 0.62, 0x2b2b30, 0, 0, 0, 0.04), drum(0.016, 0.42, 0x2b2b30, 0, 0.2, -0.22), drum(0.016, 0.42, 0x2b2b30, 0, 0.2, 0.22)));
  router.position.set(-3.92, 2.05, -0.95);
  const lamps = [0, 1, 2].map((i) => {
    const m = new THREE.MeshBasicMaterial({ color: 0x3ccf82 });
    const o = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 8), m);
    o.position.set(-3.83, 2.15, -1.1 + i * 0.14);
    scene.add(o);
    return m;
  });
  const cat = new THREE.Group();
  mesh(join(ball(0.25, 0x8d8a86, 0, 0.15, 0, 0.72).scale(1.35, 1, 1), ball(0.15, 0x8d8a86, 0.3, 0.24, 0.05), cone(0.05, 0.1, 0x8d8a86, 0.24, 0.35, 0.03), cone(0.05, 0.1, 0x8d8a86, 0.36, 0.35, 0.03), ball(0.012, 0x23242a, 0.33, 0.27, 0.19), ball(0.012, 0x23242a, 0.41, 0.26, 0.17)), matte, cat);
  const tail = mesh(new THREE.CapsuleGeometry(0.035, 0.36, 5, 10).translate(0, 0.2, 0), new THREE.MeshStandardMaterial({ color: 0x8d8a86, roughness: 0.9 }), cat);
  tail.position.set(-0.3, 0.12, 0.05);
  cat.position.set(-3.4, 0.62, 2.3);
  cat.rotation.y = -0.5;
  scene.add(cat);

  // the book of dues opens by itself
  const book = new THREE.Group();
  mesh(join(block(0.42, 0.05, 0.56, 0x7a2f22, 0.21, 0, 0), block(0.39, 0.03, 0.52, 0xfbf8f2, 0.21, 0.045, 0)), matte, book);
  const cover = new THREE.Group();
  mesh(join(block(0.42, 0.02, 0.56, 0x7a2f22, 0.21, 0.08, 0), block(0.39, 0.012, 0.52, 0xfbf8f2, 0.21, 0.066, 0)), matte, cover);
  book.add(cover);
  book.position.set(-3.32, 0.79, 0.35);
  book.rotation.y = 0.25;
  scene.add(book);

  // ---------- the shelves ----------

  type Unit = THREE.Mesh & { userData: { home: THREE.Vector3; out: boolean } };
  const shapes = new Map<string, Shape>();
  const slots = goods.map((good, i) => {
    const { shape, across } = makes[good.id];
    const g = shape();
    shapes.set(good.id, g);
    const x = SLOT.first + (i % 4) * SLOT.w;
    const y = BOARDS[Math.floor(i / 4)];
    const gap = 1.56 / across;
    const units: Unit[] = [];
    // back row first, so the front one is taken first
    for (const z of [SLOT.z - 0.12, SLOT.z + 0.17]) {
      for (let k = 0; k < across; k++) {
        const u = mesh(g) as unknown as Unit;
        u.userData = { home: new THREE.Vector3(x + (k - (across - 1) / 2) * gap, y, z), out: false };
        u.position.copy(u.userData.home);
        u.rotation.y = Math.sin(i * 9 + k * 5) * 0.06;
        units.push(u);
      }
    }
    const tag = board(1024, 116);
    const label = written(tag, 1.7, 0.193);
    label.position.set(x, y - 0.035, -2.075);
    const hit = new THREE.Mesh(new THREE.BoxGeometry(SLOT.w, 0.86, 0.9), new THREE.MeshBasicMaterial({ visible: false }));
    hit.position.set(x, y + 0.32, -2.4);
    scene.add(hit);
    return { ...good, x, y, units, tag, hit, shown: good.stock, taken: 0, hot: false };
  });
  const slotOf = (id: string) => slots.find((s) => s.id === id)!;
  const relabel = (s: (typeof slots)[number]) => drawTag(s.tag, s.name, Math.round(s.shown), s.shown <= LOW, s.hot);
  /** Only as many as there are, up to what fits. */
  const fillShelf = (s: (typeof slots)[number]) => {
    const there = Math.min(s.units.length, Math.max(0, s.stock - s.taken));
    s.units.forEach((u, k) => {
      u.userData.out = k >= there;
      gsap.killTweensOf([u.position, u.scale]);
      u.position.copy(u.userData.home);
      u.scale.setScalar(k < there ? 1 : 0.0001);
    });
  };
  slots.forEach((s) => (relabel(s), fillShelf(s)));

  // ---------- people ----------

  type Person = THREE.Mesh & { userData: { hop: number; phase: number } };
  const person = (g: Shape, x: number, z: number, turn: number) => {
    const p = mesh(g) as unknown as Person;
    p.position.set(x, 0.02, z);
    p.rotation.y = turn;
    p.userData = { hop: 0, phase: x };
    return p;
  };
  const keeper = person(figure({ shirt: 0xf4f1ea, hair: 0x2a2320, skin: 0x9a6242, apron: 0xe8622a }), 0.36, 0.05, -0.15);
  const STEP = 0.3; // stands on a step behind the counter
  mesh(block(1.2, STEP, 0.7, 0xb98a62, 0.36, 0.02, 0.0));
  const buyers = PEOPLE.map((look) => {
    const p = person(figure(look), -1.05, 1.55, 1.05);
    p.visible = false;
    return p;
  });
  let buyer = buyers[0];
  buyer.visible = true;
  keeper.position.y = STEP + 0.02;
  const hop = (p: Person, times = 2) => {
    if (still) return;
    gsap.fromTo(p.userData, { hop: 0 }, { hop: 0.16, duration: 0.16, yoyo: true, repeat: times * 2 - 1, ease: "power1.out", overwrite: true });
  };
  const bag = mesh(join(block(0.5, 0.52, 0.3, 0xf4efe4, 0, 0, 0, 0.03), block(0.505, 0.16, 0.305, 0xe8622a, 0, 0.18, 0, 0.03), block(0.22, 0.12, 0.02, 0xcbb896, 0, 0.5, 0.1), block(0.22, 0.12, 0.02, 0xcbb896, 0, 0.5, -0.1)));
  bag.position.set(-0.75, 0.02, 2.25);
  bag.rotation.y = 0.4;

  // ---------- the counter: printer, bill, payment code ----------

  mesh(join(block(1.72, 0.2, 0.42, 0x2b2b30, 0, 0, 0, 0.06), block(1.58, 0.02, 0.06, 0x111114, 0, 0.195, 0))).position.set(PRINTER.x, 1.06, PRINTER.z);
  const slotTop = 1.25;
  const paper = board(768, 1075);
  loose.push(paper.map);
  const sheet = foldingBill();
  const cut = [new THREE.Plane(new THREE.Vector3(0, 1, 0), -slotTop)];
  const front = new THREE.MeshStandardMaterial({ map: paper.map, alphaTest: 0.5, roughness: 0.9, clippingPlanes: cut, clipShadows: true, emissive: 0xffffff, emissiveMap: paper.map, emissiveIntensity: 0.16 });
  const back = new THREE.MeshStandardMaterial({ color: 0xe8622a, side: THREE.BackSide, roughness: 0.8, clippingPlanes: cut });
  const bill = new THREE.Group();
  for (const m of [front, back]) {
    const o = new THREE.Mesh(sheet.geometry, m);
    o.castShadow = m === front;
    o.frustumCulled = false;
    bill.add(o);
  }
  front.shadowSide = THREE.DoubleSide;
  scene.add(bill);
  const feed = { up: 0 };
  let flying = false;
  const setPaper = () => {
    if (flying) return;
    bill.position.set(PRINTER.x, slotTop - SHEET.h / 2 + feed.up, PRINTER.z);
    bill.rotation.set(-0.06, 0, 0);
    bill.scale.setScalar(1);
    bill.visible = feed.up > 0.01;
  };

  const code = board(512, 640);
  const stand = new THREE.Group();
  mesh(join(block(0.86, 1.08, 0.05, 0x2b2b30, 0, 0.03, 0, 0.03), block(0.5, 0.04, 0.3, 0x2b2b30, 0, 0, 0)), matte, stand);
  written(code, 0.8, 1.0, stand).position.set(0, 0.57, 0.029);
  stand.position.set(1.02, 1.06, 1.05);
  stand.rotation.set(-0.1, 0.05, 0);
  stand.scale.setScalar(0.0001);
  scene.add(stand);

  const trail = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineDashedMaterial({ color: ORANGE, dashSize: 0.12, gapSize: 0.1, transparent: true, opacity: 0 }));
  trail.frustumCulled = false;
  scene.add(trail);

  // ---------- where the camera stands ----------

  const size = { w: 1, h: 1 };
  /** the middle of the view, how much of the shop fits across and up, and a lean */
  const looks: Record<Look, { at: [number, number, number]; w: number; h: number; yaw: number; elev: number }> = {
    all: { at: [0.05, 1.6, 0], w: 10.6, h: 5.6, yaw: 0.36, elev: 0.3 },
    shelf: { at: [0.1, 1.75, -0.8], w: 8.2, h: 4.6, yaw: 0.14, elev: 0.16 },
    bill: { at: [1.0, 2.0, 0.5], w: 5.7, h: 3.6, yaw: 0.16, elev: 0.16 },
    pay: { at: [1.0, 1.95, 0.8], w: 5.6, h: 3.6, yaw: 0.05, elev: 0.18 },
    fly: { at: [0.1, 2.0, 0.4], w: 10, h: 6, yaw: 0.42, elev: 0.22 },
    book: { at: [-2.5, 1.35, 0.6], w: 4.6, h: 3.2, yaw: 0.62, elev: 0.42 },
    net: { at: [-0.7, 1.95, 0.0], w: 7.4, h: 4.4, yaw: 0.5, elev: 0.2 },
  };
  const eye = { x: 0, y: 1.55, z: 0, w: 13, h: 8.5, yaw: 0.9, elev: 0.5, swing: 0, tilt: 0 };
  const time = (s: number) => (still ? 0 : s);
  function look(to: Look, seconds = 1.5) {
    const l = looks[to];
    gsap.to(eye, { x: l.at[0], y: l.at[1], z: l.at[2], w: l.w, h: l.h, yaw: l.yaw, elev: l.elev, swing: 0, tilt: 0, duration: time(seconds), ease: "power3.inOut", overwrite: true });
  }
  const target = new THREE.Vector3();
  const aim = () => {
    const t = Math.tan((camera.fov * Math.PI) / 360) * 2;
    const far = Math.max(eye.h / t, eye.w / (t * camera.aspect));
    const yaw = THREE.MathUtils.clamp(eye.yaw + eye.swing, -0.22, 1.32);
    const elev = THREE.MathUtils.clamp(eye.elev + eye.tilt, 0.06, 1.1);
    target.set(eye.x, eye.y, eye.z);
    camera.position.set(target.x + Math.sin(yaw) * Math.cos(elev) * far, target.y + Math.sin(elev) * far, target.z + Math.cos(yaw) * Math.cos(elev) * far);
    camera.lookAt(target);
    camera.near = Math.max(1, far - 14);
    camera.far = far + 16;
    camera.updateProjectionMatrix();
  };

  // ---------- drawing ----------

  const v = new THREE.Vector3();
  const anchors: Record<string, () => THREE.Vector3> = {
    buyer: () => v.set(buyer.position.x, 1.95, buyer.position.z),
    keeper: () => v.set(keeper.position.x, 2.25, keeper.position.z),
    net: () => v.set(-3.8, 2.75, -0.95),
    book: () => v.set(-3.2, 1.2, 0.4),
    cat: () => v.set(-3.3, 1.25, 2.3),
    printer: () => v.set(PRINTER.x, 1.5, PRINTER.z + 0.3),
  };
  let running = false;
  let frame = 0;
  const draw = (now = performance.now()) => {
    const t = now / 1000;
    if (!still) {
      for (const p of [keeper, buyer]) {
        p.position.y = (p === keeper ? STEP : 0) + 0.02 + p.userData.hop;
        p.scale.y = 1 + Math.sin(t * 2 + p.userData.phase) * 0.007 + p.userData.hop * 0.25;
      }
      tail.rotation.z = 0.9 + Math.sin(t * 1.4) * 0.35 + Math.sin(t * 5) * 0.05;
      cat.scale.y = 1 + Math.sin(t * 1.7) * 0.02;
    }
    setPaper();
    aim();
    renderer.render(scene, camera);
    overlay.querySelectorAll<HTMLElement>("[data-at]").forEach((el) => {
      const p = anchors[el.dataset.at!]?.();
      if (!p) return;
      p.project(camera);
      let x = ((p.x + 1) / 2) * size.w;
      if (el.dataset.keep) x = Math.max(52, Math.min(size.w - 196, x));
      el.style.transform = `translate(${x.toFixed(1)}px, ${(((1 - p.y) / 2) * size.h).toFixed(1)}px)`;
      // a button half out of the picture is no use
      if (el.dataset.whole) el.style.visibility = x < 80 || x > size.w - 80 ? "hidden" : "";
    });
  };
  const loop = (now: number) => {
    if (!running) return;
    draw(now);
    frame = requestAnimationFrame(loop);
  };

  // ---------- things that happen ----------

  /** On the counter, in rows, then in layers. */
  const counter: { mesh: THREE.Mesh; id: string }[] = [];
  const restAt = (n: number) => new THREE.Vector3(-0.12 + (n % 3) * 0.33, 1.06 + Math.floor(n / 9) * 0.32, 0.62 + (Math.floor(n / 3) % 3) * 0.27);

  function toss(o: THREE.Object3D, to: THREE.Vector3, { delay = 0, lift = 0.9, seconds = 0.72, end = 1, then }: { delay?: number; lift?: number; seconds?: number; end?: number; then?: () => void } = {}) {
    const from = o.position.clone();
    const spin = o.rotation.y;
    const s = { t: 0 };
    const begin = o.scale.x;
    gsap.to(s, {
      t: 1,
      delay: time(delay),
      duration: time(seconds),
      ease: "sine.inOut",
      onStart: () => void from.copy(o.position),
      onUpdate: () => {
        o.position.lerpVectors(from, to, s.t);
        o.position.y += Math.sin(s.t * Math.PI) * lift;
        o.rotation.y = spin + s.t * Math.PI * 2;
        o.scale.setScalar(Math.max(0.0001, begin + (end - begin) * s.t ** 3));
      },
      onComplete: then,
    });
  }

  /** Goods leave the shelf for the counter. The label does not change yet: nothing is sold. */
  function take(id: string, n: number, wait = 0) {
    const s = slotOf(id);
    light(id);
    for (let i = 0; i < n; i++) {
      s.taken++;
      const spare = s.units.filter((u) => !u.userData.out);
      const inStock = s.stock - s.taken;
      // more in the back than on show: the shelf stays full
      const u = inStock >= s.units.length ? null : spare.at(-1);
      const from = (u ?? spare.at(-1) ?? s.units[0]).userData.home;
      if (u) {
        u.userData.out = true;
        gsap.to(u.scale, { x: 0.0001, y: 0.0001, z: 0.0001, duration: 0.01, delay: time(wait + i * 0.13) });
      }
      const at = counter.length;
      if (at >= 27) continue;
      const m = mesh(shapes.get(id)!);
      m.position.copy(from);
      m.visible = false;
      counter.push({ mesh: m, id });
      gsap.delayedCall(time(wait + i * 0.13), () => void (m.visible = true));
      toss(m, restAt(at), { delay: wait + i * 0.13, lift: 1.1 });
    }
    gsap.delayedCall(time(wait + 0.2), () => hop(keeper, 1));
    gsap.delayedCall(time(wait + n * 0.13 + 1.2), () => light(null));
  }

  function light(id: string | null) {
    slots.forEach((s) => {
      if (s.hot === (s.id === id)) return;
      s.hot = s.id === id;
      relabel(s);
    });
  }

  const print = (view: BillView) => {
    const up = view.customer || view.lines.length ? drawBill(paper, view) : 0;
    gsap.to(feed, { up, duration: time(up > feed.up ? 0.7 : 0.35), ease: "steps(14)", overwrite: true });
  };

  /** The app counts the shelf down. */
  const count = (id: string, to: number, delay = 0) => {
    const s = slotOf(id);
    s.stock = to;
    s.taken = 0;
    gsap.to(s, { shown: to, duration: time(0.7), delay: time(delay), ease: "none", overwrite: true, onUpdate: () => relabel(s), onComplete: () => relabel(s) });
  };

  const showCode = (amount: number, paid: boolean) => {
    drawCode(code, amount, paid);
    gsap.to(stand.scale, { x: 1, y: 1, z: 1, duration: time(0.6), ease: "back.out(1.7)" });
  };
  const hideCode = () => gsap.to(stand.scale, { x: 0.0001, y: 0.0001, z: 0.0001, duration: time(0.3) });

  function pay(amount: number) {
    hop(buyer, 2);
    gsap.timeline()
      .to(stand.rotation, { y: Math.PI + 0.05, duration: time(0.35), ease: "power2.in", onComplete: () => drawCode(code, amount, true) })
      .to(stand.rotation, { y: Math.PI * 2 + 0.05, duration: time(0.5), ease: "back.out(1.4)" })
      .set(stand.rotation, { y: 0.05 });
  }

  /** The bill folds into a plane, crease by crease, and flies to the customer. */
  function send(view: BillView, landed: () => void) {
    if (still) {
      feed.up = 0;
      return landed();
    }
    drawBill(paper, view, true);
    flying = true;
    for (const m of [front, back]) {
      m.clippingPlanes = null;
      m.needsUpdate = true;
    }
    const start = new THREE.Vector3(PRINTER.x - 0.35, 3.0, 1.6);
    const path = new THREE.CatmullRomCurve3([start, new THREE.Vector3(3.6, 3.3, 3.4), new THREE.Vector3(2.4, 3.5, 6.0), new THREE.Vector3(-0.9, 3.7, 5.2), new THREE.Vector3(-3.0, 3.7, 1.4), new THREE.Vector3(-2.4, 3.1, -0.4), new THREE.Vector3(-0.6, 2.6, 0.2), new THREE.Vector3(buyer.position.x + 0.15, 1.35, buyer.position.z + 0.2)], false, "centripetal");
    const points = path.getSpacedPoints(160);
    trail.geometry.setFromPoints(points);
    trail.computeLineDistances();
    trail.geometry.setDrawRange(0, 0);
    const f = { a: 0, b: 0, c: 0, t: 0, turn: 0 };
    const crease = () => sheet.fold(f.a, f.b, f.c);
    const [dir, up, side] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
    const basis = new THREE.Matrix4();
    const heading = new THREE.Quaternion();
    const before = new THREE.Quaternion();
    const steer = () => {
      const t = f.t;
      bill.position.copy(path.getPointAt(t));
      path.getTangentAt(t, dir);
      // bank into the turn
      const ahead = path.getTangentAt(Math.min(1, t + 0.03));
      up.set(0, 1, 0).addScaledVector(ahead.sub(dir), 5);
      const z = up.clone().addScaledVector(dir, -up.dot(dir)).normalize().negate();
      side.crossVectors(dir, z);
      heading.setFromRotationMatrix(basis.makeBasis(side, dir, z));
      bill.quaternion.slerpQuaternions(before, heading, Math.min(1, t * 7));
      trail.geometry.setDrawRange(0, Math.floor(t * 160));
      bill.scale.setScalar(t > 0.9 ? Math.max(0.05, 0.72 * (1 - (t - 0.9) / 0.11)) : 0.72 + 0.28 * Math.max(0, 1 - t * 12));
    };
    gsap.timeline()
      .to(bill.position, { x: start.x, y: start.y, z: start.z, duration: 0.7, ease: "power2.out" })
      .to(bill.rotation, { x: 0, y: 0.18, duration: 0.7, ease: "power2.out" }, 0)
      .to(f, { a: 1, duration: 0.65, ease: "power2.inOut", onUpdate: crease }, 0.65)
      .to(f, { b: 1, duration: 0.55, ease: "power2.inOut", onUpdate: crease }, 1.32)
      .to(f, { c: 1, duration: 0.5, ease: "back.out(1.5)", onUpdate: crease }, 1.82)
      .to(bill.rotation, { y: 0.9, x: -0.5, duration: 0.9, ease: "power1.inOut" }, 1.4)
      .add(() => void before.copy(bill.quaternion))
      .set(trail.material, { opacity: 0.9 })
      .to(f, { t: 1, duration: 3.1, ease: "sine.inOut", onUpdate: steer })
      .add(() => {
        flying = false;
        feed.up = 0;
        sheet.fold(0, 0, 0);
        for (const m of [front, back]) {
          m.clippingPlanes = cut;
          m.needsUpdate = true;
        }
        hop(buyer, 2);
        landed();
      })
      .to(trail.material, { opacity: 0, duration: 1 });
    // meanwhile the shopping goes into the bag
    counter.splice(0).forEach(({ mesh: m }, i) =>
      toss(m, new THREE.Vector3(bag.position.x, 0.35, bag.position.z), { delay: 0.5 + i * 0.09, lift: 0.7, end: 0.25, then: () => void m.removeFromParent() }),
    );
  }

  /** Whatever was not sold goes back where it came from. */
  function putBack() {
    counter.splice(0).forEach(({ mesh: m, id }, i) => {
      const s = slotOf(id);
      toss(m, new THREE.Vector3(s.x, s.y, SLOT.z), { delay: i * 0.05, then: () => (m.removeFromParent(), fillShelf(s)) });
    });
    slots.forEach((s) => (s.taken = 0));
  }

  function welcome(n: number) {
    const [old, next] = [buyer, buyers[n % buyers.length]];
    hideCode();
    if (old === next) return;
    const out = still ? 0 : 0.5;
    gsap.to(old.position, { x: -1.9, z: 3.0, duration: out, ease: "power1.in" });
    gsap.to(old.scale, { x: 0.0001, z: 0.0001, y: 0.0001, duration: out, ease: "power2.in", onComplete: () => void (old.visible = false) });
    buyer = next;
    next.visible = true;
    next.position.set(-1.9, 0.02, 3.0);
    next.scale.setScalar(0.0001);
    gsap.to(next.scale, { x: 1, y: 1, z: 1, duration: time(0.5), delay: time(0.45), ease: "back.out(1.6)" });
    gsap.to(next.position, { x: -1.05, z: 1.55, duration: time(0.9), delay: time(0.45), ease: "power2.out", onComplete: () => hop(next, 1) });
  }

  /** A crate comes in, and the shelf fills from it. */
  function restock(orders: { id: string; to: number }[]) {
    const crate = mesh(join(block(1.1, 0.08, 0.8, WOOD), ...[-0.37, 0.37].map((z) => block(1.1, 0.42, 0.06, 0xc79a70, 0, 0.05, z)), ...[-0.52, 0.52].map((x) => block(0.06, 0.42, 0.8, 0xc79a70, x, 0.05, 0))));
    crate.position.set(-1.7, 6, -0.8);
    gsap.to(crate.position, { y: 0.02, duration: time(0.9), ease: "bounce.out" });
    gsap.delayedCall(time(0.45), () => hop(keeper, 2));
    orders.forEach(({ id, to }, o) => {
      const s = slotOf(id);
      const missing = s.units.filter((u) => u.userData.out);
      count(id, to, 1.1 + o * 0.5);
      missing.forEach((u, i) => {
        const delay = 1.0 + o * 0.5 + i * 0.09;
        gsap.delayedCall(time(delay), () => {
          u.userData.out = false;
          u.position.set(-1.7, 0.4, -0.8);
          u.scale.setScalar(1);
          toss(u, u.userData.home, { lift: 1.2, seconds: 0.7 });
        });
      });
    });
    gsap.to(crate.scale, { x: 0.0001, y: 0.0001, z: 0.0001, duration: time(0.35), delay: time(2.6 + orders.length * 0.5), ease: "power2.in", onComplete: () => void crate.removeFromParent() });
  }

  const net = (up: boolean) => lamps.forEach((m, i) => gsap.delayedCall(time(i * 0.09), () => void m.color.setHex(up ? 0x3ccf82 : 0xe0402a)));

  function openBook(open: boolean) {
    gsap.to(cover.rotation, { z: open ? Math.PI * 0.97 : 0, duration: time(0.9), ease: "power2.inOut" });
  }

  // ---------- pointer ----------

  const ray = new THREE.Raycaster();
  const under = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2), camera);
    return slots.find((s) => ray.intersectObject(s.hit).length) ?? null;
  };
  let over: string | null = null;
  const point = (id: string | null) => {
    if (id === over) return;
    over = id;
    light(id);
    on.hover(id);
    slots.forEach((s) => s.units.forEach((u) => {
      if (!u.userData.out) gsap.to(u.position, { y: u.userData.home.y + (s.id === id ? 0.07 : 0), duration: time(0.25), ease: "back.out(2)" });
    }));
  };
  let grab: { x: number; y: number; lastX: number; lastY: number; moved: boolean } | null = null;
  const down = (e: PointerEvent) => void (grab = { x: e.clientX, y: e.clientY, lastX: e.clientX, lastY: e.clientY, moved: false });
  const move = (e: PointerEvent) => {
    if (!grab) {
      if (e.pointerType !== "mouse") return;
      point(under(e)?.id ?? null);
      canvas.style.cursor = over ? "pointer" : "grab";
      return;
    }
    if (!grab.moved && Math.hypot(e.clientX - grab.x, e.clientY - grab.y) < 6) return;
    if (!grab.moved) {
      grab.moved = true;
      canvas.setPointerCapture(e.pointerId);
      canvas.style.cursor = "grabbing";
      point(null);
      gsap.killTweensOf(eye, "swing,tilt");
    }
    eye.swing = THREE.MathUtils.clamp(eye.swing - (e.clientX - grab.lastX) * 0.005, -0.22 - eye.yaw, 1.32 - eye.yaw);
    if (e.pointerType === "mouse") eye.tilt = THREE.MathUtils.clamp(eye.tilt + (e.clientY - grab.lastY) * 0.004, 0.06 - eye.elev, 1.1 - eye.elev);
    grab.lastX = e.clientX;
    grab.lastY = e.clientY;
    if (!running) draw();
  };
  const up = (e: PointerEvent) => {
    const g = grab;
    grab = null;
    canvas.style.cursor = "grab";
    if (!g || g.moved) return;
    const s = under(e);
    if (s) on.pick(s.id);
  };
  const leave = () => {
    grab = null;
    point(null);
  };
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", leave);
  canvas.addEventListener("pointerleave", leave);

  return {
    look,
    take,
    print,
    count,
    showCode,
    pay,
    send,
    putBack,
    welcome,
    restock,
    net,
    openBook,
    hop: (who: "keeper" | "buyer") => hop(who === "keeper" ? keeper : buyer, 1),
    turn: (by: number) => void gsap.to(eye, { swing: THREE.MathUtils.clamp(eye.swing + by, -0.22 - eye.yaw, 1.32 - eye.yaw), duration: time(0.4) }),
    resize(w: number, h: number) {
      size.w = w;
      size.h = h;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      draw();
    },
    run(yes: boolean) {
      if (yes === running) return;
      running = yes;
      cancelAnimationFrame(frame);
      if (yes) frame = requestAnimationFrame(loop);
    },
    dispose() {
      running = false;
      cancelAnimationFrame(frame);
      gsap.killTweensOf([eye, feed, ...slots, stand.scale, stand.rotation, bill.position, bill.rotation, trail.material, cover.rotation]);
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        gsap.killTweensOf([o.position, o.rotation, o.scale, o.userData]);
        m.geometry?.dispose();
        for (const x of [m.material].flat()) x?.dispose?.();
      });
      loose.forEach((t) => t.dispose());
      scene.environment?.dispose();
      room.dispose();
      renderer.dispose();
      canvas.remove();
    },
  };
}

import * as THREE from "three";

/** Everything in the shop that has writing on it is drawn here, on canvases. */

const INK = "#18181b";
const GREY = "#6b6b73";
export const ORANGE = "#e8622a";

export function board(w: number, h: number) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const pen = canvas.getContext("2d")!;
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  const family = getComputedStyle(document.body).fontFamily;
  const type = (size: number, weight = 500) => void (pen.font = `${weight} ${size}px ${family}`);
  return { canvas, pen, map, type, done: () => void (map.needsUpdate = true) };
}

export type BillView = {
  customer: string | null;
  lines: { name: string; qty: number; price: number }[];
  total: number;
  made: boolean;
  paid: boolean;
  number: string;
};
const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;

const PX = 512; // per unit of the shop
const HEAD = 262;
const ROW = 84;
const SHOWN = 5;

/** The bill. Returns how much of it has been printed, in units of the shop. */
export function drawBill(b: ReturnType<typeof board>, bill: BillView, whole = false) {
  const { pen, canvas, type } = b;
  const [w, h] = [canvas.width, canvas.height];
  pen.clearRect(0, 0, w, h);
  pen.fillStyle = "#ffffff";
  pen.beginPath();
  pen.moveTo(0, 0);
  pen.lineTo(w, 0);
  pen.lineTo(w, h - (whole ? 0 : 26));
  if (!whole) for (let i = 1; i <= 16; i++) pen.lineTo(w - (i * w) / 16, h - (i % 2 ? 0 : 26));
  else pen.lineTo(0, h);
  pen.fill();

  const [l, r] = [54, w - 54];
  pen.textBaseline = "alphabetic";
  pen.textAlign = "left";
  pen.fillStyle = INK;
  type(50, 600);
  pen.fillText("FreshMart Grocery", l, 92);
  type(36);
  pen.fillStyle = GREY;
  pen.fillText(bill.made ? bill.number : "New bill", l, 142);
  pen.fillStyle = INK;
  type(46, 600);
  pen.fillText(bill.customer ?? "Walk-in customer", l, 214);
  pen.fillStyle = "#d9d9de";
  pen.fillRect(l, 240, r - l, 3);

  const rows = bill.lines.length > SHOWN ? bill.lines.slice(0, SHOWN - 1) : bill.lines;
  let y = HEAD + 58;
  for (const line of rows) {
    pen.fillStyle = INK;
    type(41);
    pen.textAlign = "left";
    pen.fillText(`${line.qty} × ${line.name}`, l, y);
    pen.textAlign = "right";
    pen.fillText(rupees(line.qty * line.price), r, y);
    y += ROW;
  }
  if (rows.length < bill.lines.length) {
    pen.fillStyle = GREY;
    pen.textAlign = "left";
    pen.fillText(`and ${bill.lines.length - rows.length} more`, l, y);
    y += ROW;
  }
  const printed = Math.min(h, y - 26);
  if (bill.made) {
    const at = h - 270;
    pen.fillStyle = "#d9d9de";
    pen.fillRect(l, at, r - l, 3);
    pen.fillStyle = INK;
    pen.textAlign = "left";
    type(44);
    pen.fillText("Total", l, at + 88);
    pen.textAlign = "right";
    type(84, 600);
    pen.fillText(rupees(bill.total), r, at + 100);
    type(38, 600);
    pen.fillStyle = bill.paid ? "#1c7a4d" : GREY;
    pen.fillText(bill.paid ? "Paid by UPI" : "To pay", r, at + 166);
  }
  b.done();
  return (bill.made ? h : printed) / PX;
}

/** What the shelf says: the name, and how many the app thinks are left. */
export function drawTag(b: ReturnType<typeof board>, name: string, left: number, low: boolean, hot: boolean) {
  const { pen, canvas, type } = b;
  pen.fillStyle = low ? ORANGE : hot ? INK : "#ffffff";
  pen.fillRect(0, 0, canvas.width, canvas.height);
  pen.fillStyle = low || hot ? "#ffffff" : INK;
  pen.textBaseline = "middle";
  const y = canvas.height / 2 + 4;
  pen.textAlign = "left";
  type(54, 600);
  pen.fillText(name, 26, y);
  pen.textAlign = "right";
  type(50);
  pen.fillText(left ? `${left} left` : "Sold out", canvas.width - 26, y);
  b.done();
}

/** Looks like a payment code but is only a picture: it leads nowhere. */
export function drawCode(b: ReturnType<typeof board>, amount: number, paid: boolean) {
  const { pen, canvas, type } = b;
  const w = canvas.width;
  pen.fillStyle = "#ffffff";
  pen.fillRect(0, 0, w, canvas.height);
  pen.textAlign = "center";
  pen.textBaseline = "alphabetic";
  if (paid) {
    pen.fillStyle = "#1c7a4d";
    pen.beginPath();
    pen.arc(w / 2, 210, 120, 0, 7);
    pen.fill();
    pen.strokeStyle = "#fff";
    pen.lineWidth = 26;
    pen.lineCap = pen.lineJoin = "round";
    pen.beginPath();
    pen.moveTo(w / 2 - 54, 214);
    pen.lineTo(w / 2 - 12, 256);
    pen.lineTo(w / 2 + 60, 168);
    pen.stroke();
  } else {
    const n = 25;
    const s = Math.floor((w - 96) / n);
    const o = (w - n * s) / 2;
    const eye = (x: number, y: number) => {
      const near = [[0, 0], [n - 7, 0], [0, n - 7]].find(([ex, ey]) => x >= ex - 1 && x < ex + 8 && y >= ey - 1 && y < ey + 8);
      if (!near) return null;
      const [dx, dy] = [x - near[0], y - near[1]];
      const ring = Math.max(Math.abs(dx - 3), Math.abs(dy - 3));
      return ring === 3 || ring < 2;
    };
    pen.fillStyle = INK;
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        const v = Math.sin(x * 12.99 + y * 78.23) * 43758.55;
        if (eye(x, y) ?? v - Math.floor(v) > 0.52) pen.fillRect(o + x * s, 40 + y * s, s + 0.5, s + 0.5);
      }
  }
  pen.fillStyle = INK;
  type(72, 600);
  pen.fillText(paid ? "Paid" : rupees(amount), w / 2, canvas.height - 48);
  b.done();
}

export function drawSign(b: ReturnType<typeof board>) {
  const { pen, canvas, type } = b;
  pen.fillStyle = INK;
  pen.fillRect(0, 0, canvas.width, canvas.height);
  pen.fillStyle = "#ffffff";
  pen.textAlign = "center";
  pen.textBaseline = "middle";
  type(96, 600);
  pen.fillText("FreshMart Grocery", canvas.width / 2, canvas.height / 2 + 6);
  b.done();
}

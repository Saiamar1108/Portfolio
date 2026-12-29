/**
 * A small version of ShopPilot's voice billing (src/lib/voice-invoice.ts and
 * src/routes/billing.tsx there): the same two commands, number words, units,
 * separators and stock limit, on a sample shop with made-up customers.
 */
export type Product = { id: string; name: string; price: number; stock: number; says: string[] };

export const products: Product[] = [
  { id: "dal", name: "Toor dal 1kg", price: 165, stock: 12, says: ["toor dal", "tur dal", "tuvar dal", "toordal", "dal", "daal"] },
  { id: "salt", name: "Salt 1kg", price: 28, stock: 40, says: ["salt"] },
  { id: "rice", name: "Rice 1kg", price: 60, stock: 35, says: ["rice"] },
  { id: "sugar", name: "Sugar 1kg", price: 48, stock: 22, says: ["sugar"] },
  { id: "oil", name: "Sunflower oil 1L", price: 165, stock: 24, says: ["sunflower oil", "oil"] },
  { id: "milk", name: "Milk 1L", price: 62, stock: 18, says: ["milk"] },
  { id: "egg", name: "Eggs", price: 7, stock: 90, says: ["egg"] },
  { id: "onion", name: "Onions 1kg", price: 35, stock: 30, says: ["onion"] },
  { id: "bread", name: "Bread", price: 45, stock: 14, says: ["bread"] },
  { id: "soap", name: "Soap", price: 40, stock: 26, says: ["soap"] },
];
export const customers = ["Ramesh Kumar", "Meera Reddy", "Asha Rao"];

const NUMBERS: Record<string, number> = {
  a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, dozen: 12,
};
const UNITS = new Set(["kilo", "kg", "packet", "pkt", "piece", "pack", "bottle", "litre", "liter", "of"]);

const plain = (w: string) => w.toLowerCase().replace(/[^a-z0-9.]/g, "").replace(/\.$/, "");
const single = (w: string) => (w.length > 3 && w.endsWith("s") && !w.endsWith("ss") ? w.slice(0, -1) : w);
export const wordsOf = (text: string) => text.trim().split(/\s+/).filter(Boolean);

export type Heard = {
  action: "generate" | "send" | null;
  customer: { name: string; at: number } | null;
  items: { id: string; qty: number; from: number; to: number }[];
};

/** What one spoken sentence means, and which words said it. */
export function understand(words: string[]): Heard {
  const w = words.map((x) => single(plain(x)));
  const all = w.join(" ");
  // the app listens for "invoice"; "bill" is accepted here as well
  if (/\b(generate|make|create) (the |an |a )?(invoice|bill)\b/.test(all)) return { action: "generate", customer: null, items: [] };
  if (/\bsend (the |an |a )?(invoice|bill)\b/.test(all)) return { action: "send", customer: null, items: [] };

  const heard: Heard = { action: null, customer: null, items: [] };
  let qty: number | null = null;
  let from = -1;
  for (let i = 0; i < w.length; i++) {
    const name = customers.find((c) => plain(c.split(" ")[0]) === plain(words[i]));
    if (name && !heard.customer) {
      heard.customer = { name, at: i };
      continue;
    }
    const n = /^\d+$/.test(w[i]) ? Number(w[i]) : NUMBERS[w[i]];
    if (n) {
      // "two dozen" multiplies, any other number starts again
      if (w[i] === "dozen" && qty) qty *= 12;
      else {
        qty = n;
        from = i;
      }
      continue;
    }
    if (UNITS.has(w[i])) continue;
    const hit = products
      .flatMap((p) => p.says.map((s) => ({ p, len: s.split(" ").length, s })))
      .sort((a, b) => b.len - a.len)
      .find(({ s, len }) => w.slice(i, i + len).join(" ") === s);
    if (hit) {
      heard.items.push({ id: hit.p.id, qty: qty ?? 1, from: from < 0 ? i : from, to: i + hit.len - 1 });
      i += hit.len - 1;
    }
    qty = null;
    from = -1;
  }
  return heard;
}

export type Bill = {
  customer: string | null;
  lines: { product: Product; qty: number }[];
  made: boolean;
  sent: boolean;
  /** something to tell the speaker */
  note: string;
};

/** The bill after everything said so far. */
export function billFrom(said: string[][]): Bill {
  const bill: Bill = { customer: null, lines: [], made: false, sent: false, note: "" };
  for (const words of said) {
    const h = understand(words);
    bill.note = "";
    if (h.action) {
      if (!bill.customer || !bill.lines.length) bill.note = "First say who bought what.";
      else {
        bill.made = true;
        bill.sent ||= h.action === "send";
      }
      continue;
    }
    if (h.customer) bill.customer = h.customer.name;
    for (const item of h.items) {
      const product = products.find((p) => p.id === item.id)!;
      const line = bill.lines.find((l) => l.product === product);
      const want = (line?.qty ?? 0) + item.qty;
      const qty = Math.min(want, product.stock);
      if (want > qty) bill.note = `Only ${product.stock} of ${product.name} in stock, so the bill stops there.`;
      if (line) line.qty = qty;
      else bill.lines.push({ product, qty });
    }
    if (!bill.note) {
      if (!h.customer && !h.items.length) bill.note = "I didn't catch a customer or an item in that.";
      else if (!bill.customer) bill.note = "Who is it for? Say “for Meera”.";
      else if (!bill.lines.length) bill.note = `What did ${bill.customer.split(" ")[0]} buy?`;
    }
  }
  return bill;
}

export const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;
export const totalOf = (bill: Bill) => bill.lines.reduce((t, l) => t + l.qty * l.product.price, 0);

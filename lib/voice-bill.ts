/**
 * A small version of ShopPilot's voice billing (src/lib/voice-invoice.ts and
 * src/routes/billing.tsx there): the same commands, English and Hindi number
 * words, counter names, word order and stock limit, on a sample shop with
 * made-up customers.
 */
export type Product = { id: string; name: string; price: number; stock: number; says: string[] };

export const products: Product[] = [
  { id: "atta", name: "Atta 5kg", price: 320, stock: 14, says: ["atta", "aata", "flour"] },
  { id: "maggi", name: "Maggi noodles", price: 120, stock: 11, says: ["maggi", "noodle", "maggi noodle"] },
  { id: "dal", name: "Toor dal 1kg", price: 170, stock: 52, says: ["toor dal", "tur dal", "toordal", "dal", "daal"] },
  { id: "salt", name: "Salt 1kg", price: 28, stock: 40, says: ["salt", "namak"] },
  { id: "rice", name: "Rice 1kg", price: 60, stock: 35, says: ["rice", "chawal"] },
  { id: "sugar", name: "Sugar 1kg", price: 52, stock: 22, says: ["sugar", "cheeni", "chini", "shakkar"] },
  { id: "oil", name: "Sunflower oil 1L", price: 165, stock: 24, says: ["sunflower oil", "oil", "tel"] },
  { id: "milk", name: "Milk 1L", price: 74, stock: 18, says: ["milk", "doodh", "dudh"] },
  { id: "egg", name: "Eggs", price: 7, stock: 90, says: ["egg", "anda", "ande"] },
  { id: "onion", name: "Onions 1kg", price: 35, stock: 30, says: ["onion", "pyaz", "pyaaz"] },
  { id: "tea", name: "Tea 250g", price: 110, stock: 16, says: ["tea", "chai"] },
  { id: "soap", name: "Soap", price: 42, stock: 26, says: ["soap", "sabun"] },
];
export const customers = ["Ramesh Kumar", "Meera Reddy", "Asha Rao"];

const NUMBERS: Record<string, number> = {
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, fifteen: 15, twenty: 20, dozen: 12,
  // Hindi, as speech recognition writes it in Latin letters
  ek: 1, do: 2, teen: 3, char: 4, chaar: 4, panch: 5, paanch: 5, chhe: 6, che: 6, saat: 7, aath: 8, nau: 9, das: 10, darjan: 12,
};
const UNITS = new Set(["kilo", "kg", "packet", "pkt", "piece", "pack", "bottle", "litre", "liter", "l", "of"]);

const plain = (w: string) => w.toLowerCase().replace(/[^a-z0-9.]/g, "").replace(/\.$/, "");
const single = (w: string) => (w.length > 3 && w.endsWith("s") && !w.endsWith("ss") ? w.slice(0, -1) : w);
export const wordsOf = (text: string) => text.trim().split(/\s+/).filter(Boolean);

export type Heard = {
  action: "generate" | "paid" | "send" | "clear" | null;
  customer: { name: string; at: number } | null;
  items: { id: string; qty: number; from: number; to: number }[];
};

const COMMANDS: [Exclude<Heard["action"], null>, RegExp][] = [
  ["send", /\bsend (the )?(invoice|bill)\b/],
  ["generate", /\b(generate|create|make|print|tear) (the |a )?(invoice|bill)\b/],
  ["paid", /\bmark (as )?paid\b/],
  ["clear", /\bnext customer\b|\bclear (the )?(invoice|bill)\b/],
];

/** What one spoken sentence means, and which words said it. */
export function understand(words: string[]): Heard {
  const w = words.map((x) => single(plain(x)));
  const heard: Heard = { action: null, customer: null, items: [] };
  const all = w.join(" ");
  heard.action = COMMANDS.find(([, said]) => said.test(all))?.[0] ?? null;
  if (heard.action) return heard;

  const numberAt = (i: number) => {
    const digits = w[i]?.match(/^(\d+)(kg|l)?$/);
    return digits ? Number(digits[1]) : (NUMBERS[w[i]] ?? null);
  };
  const itemAt = (i: number) =>
    products
      .flatMap((p) => p.says.map((s) => ({ p, len: s.split(" ").length, s })))
      .sort((a, b) => b.len - a.len)
      .find(({ s, len }) => w.slice(i, i + len).join(" ") === s);

  // "atta two, salt one" is as common at a counter as "two atta, one salt"
  const first = w.findIndex((_, i) => numberAt(i) !== null || itemAt(i));
  const last = w.findLastIndex((x) => !UNITS.has(x));
  const numberLast = first >= 0 && numberAt(first) === null && numberAt(last) !== null;

  let qty: number | null = null;
  let from = -1;
  for (let i = 0; i < w.length; i++) {
    const name = customers.find((c) => plain(c.split(" ")[0]) === plain(words[i]));
    if (name && !heard.customer) {
      heard.customer = { name, at: i };
      continue;
    }
    const n = numberAt(i);
    if (n) {
      const before = heard.items.at(-1);
      // "atta 5 kg" names the pack, not how many
      const size = products.find((p) => p.id === before?.id)?.name.includes(`${n}kg`);
      if (size && /kg$|^kilo$/.test(w[i] + (w[i + 1] ?? ""))) continue;
      if (numberLast && before) {
        before.qty = n;
        before.to = i;
      } else if (/^(dozen|darjan)$/.test(w[i]) && qty) qty *= 12; // "two dozen"
      else {
        qty = n;
        from = i;
      }
      continue;
    }
    if (UNITS.has(w[i])) continue;
    const hit = itemAt(i);
    if (hit) {
      // "5 kg atta" is one 5kg pack
      const pack = qty !== null && hit.p.name.includes(`${qty}kg`) && /kg|kilo/.test(w.slice(from, i).join(" "));
      heard.items.push({ id: hit.p.id, qty: pack ? 1 : (qty ?? 1), from: from < 0 ? i : from, to: i + hit.len - 1 });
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
  paid: boolean;
  sent: boolean;
  /** something to tell the speaker */
  note: string;
};

/** The bill after everything said so far. `stock` is what is left, where it is not the usual. */
export function billFrom(said: string[][], stock: Record<string, number> = {}): Bill {
  const empty = (): Bill => ({ customer: null, lines: [], made: false, paid: false, sent: false, note: "" });
  let bill = empty();
  for (const words of said) {
    const h = understand(words);
    bill.note = "";
    if (h.action) {
      if (h.action === "clear") bill = empty();
      else if (!bill.customer || !bill.lines.length) bill.note = "First say who bought what.";
      else {
        // paying and sending need a bill, so they make it
        bill.made = true;
        bill.paid ||= h.action === "paid";
        bill.sent ||= h.action === "send";
      }
      continue;
    }
    if (h.customer) bill.customer = h.customer.name;
    for (const item of h.items) {
      const product = products.find((p) => p.id === item.id)!;
      const line = bill.lines.find((l) => l.product === product);
      const want = (line?.qty ?? 0) + item.qty;
      const left = stock[product.id] ?? product.stock;
      const qty = Math.min(want, left);
      if (want > qty) bill.note = left ? `Only ${left} of ${product.name} in stock, so the bill stops there.` : `${product.name} is sold out.`;
      if (!qty) continue;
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

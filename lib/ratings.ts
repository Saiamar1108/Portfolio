import { cacheLife } from "next/cache";

/**
 * Contest ratings, read live from the public CodeChef and Codeforces
 * profiles. The server refreshes them every half hour and never shows
 * anything older than six hours. If a site cannot be reached or changes its
 * page, the saved copy below is shown and labelled as saved.
 */

export type Contest = { name: string; date: string; rating: number; rank: number };
export type Level = { at: number; name: string };
export type Ratings = {
  contests: Contest[];
  levels: Level[];
  /** when this data was read, already formatted */
  checked: string;
  live: boolean;
};

const CODECHEF_USER = "sai_amar";
const CODEFORCES_USER = "A_SAI_AMAR_CHAITANYA";

const LIVE = { stale: 300, revalidate: 1800, expire: 21600 };
const RETRY = { stale: 300, revalidate: 300, expire: 3600 };

// where each site's next title starts
const codechefLevels: Level[] = [
  { at: 1400, name: "2★" },
  { at: 1600, name: "3★" },
  { at: 1800, name: "4★" },
  { at: 2000, name: "5★" },
  { at: 2200, name: "6★" },
  { at: 2500, name: "7★" },
];
const codeforcesLevels: Level[] = [
  { at: 1200, name: "Pupil" },
  { at: 1400, name: "Specialist" },
  { at: 1600, name: "Expert" },
  { at: 1900, name: "Candidate Master" },
  { at: 2100, name: "Master" },
  { at: 2300, name: "International Master" },
  { at: 2400, name: "Grandmaster" },
];

type Row = [name: string, date: string, rating: number, rank: number];
const SAVED_ON = "27 December 2026";
const saved: { codechef: Row[]; codeforces: Row[] } = {
  codechef: [
    ["Starters 236", "2026-04-29", 1130, 2518],
    ["Starters 237", "2026-05-06", 1178, 3903],
    ["Starters 238", "2026-05-13", 1362, 156],
    ["Starters 240", "2026-05-27", 1326, 4782],
    ["Starters 241", "2026-06-03", 1316, 5476],
    ["Starters 243", "2026-06-17", 1289, 8937],
    ["Starters 245", "2026-07-01", 1370, 481],
    ["Starters 253", "2026-08-26", 1378, 4895],
    ["Starters 258", "2026-09-30", 1441, 1903],
    ["Starters 261", "2026-10-21", 1385, 2515],
    ["Starters 267", "2026-12-02", 1452, 536],
    ["Starters 268", "2026-12-09", 1494, 700],
    ["Starters 269", "2026-12-16", 1506, 456],
    ["Starters 270", "2026-12-23", 1553, 431],
  ],
  codeforces: [
    ["Codeforces Round 1103 (Div. 3)", "2026-06-12", 363, 20211],
    ["Order Capital Round 2 (Codeforces Round 1104, Div. 1 + Div. 2)", "2026-06-18", 602, 13346],
    ["Codeforces Round 1139 (Div. 2)", "2026-12-05", 850, 4247],
    ["Codeforces Round 1140 (Div. 3)", "2026-12-11", 984, 5962],
    ["Educational Codeforces Round 197 (Rated for Div. 2)", "2026-12-14", 991, 9204],
    ["Codeforces Round 1141 (Div. 2)", "2026-12-15", 1127, 3331],
    ["Codeforces Round 1142 (Div. 3)", "2026-12-22", 1186, 3263],
  ],
};

const fromRows = (rows: Row[]): Contest[] => rows.map(([name, date, rating, rank]) => ({ name, date, rating, rank }));

const india = (options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", ...options });
const dayFormat = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }); // YYYY-MM-DD
const now = () => india({ day: "numeric", month: "long", hour: "numeric", minute: "2-digit" }).format(new Date());

async function get(url: string) {
  const res = await fetch(url, {
    headers: { "user-agent": "Mozilla/5.0 (compatible; rating-widget)" },
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`${new URL(url).host} answered ${res.status}`);
  return res;
}

/** Refuse anything that is not a clean list of contests. */
function check(contests: Contest[]) {
  const ok = contests.every(
    (c) => c.name && /^\d{4}-\d{2}-\d{2}$/.test(c.date) && Number.isFinite(c.rating) && Number.isFinite(c.rank),
  );
  if (!contests.length || !ok) throw new Error("unexpected rating data");
  return contests;
}

async function load(read: () => Promise<Contest[]>, backup: Row[], levels: Level[]): Promise<Ratings> {
  try {
    return { contests: check(await read()), levels, checked: now(), live: true };
  } catch (error) {
    console.warn("ratings: showing the saved copy.", error instanceof Error ? error.message : error);
    return { contests: fromRows(backup), levels, checked: SAVED_ON, live: false };
  }
}

/** CodeChef has no public API; its profile page carries the graph's data. */
export async function getCodeChef(): Promise<Ratings> {
  "use cache";
  const result = await load(
    async () => {
      const html = await (await get(`https://www.codechef.com/users/${CODECHEF_USER}`)).text();
      const json = html.match(/var all_rating = (\[[\s\S]*?\]);/)?.[1];
      if (!json) throw new Error("no rating data on the CodeChef page");
      const rows = JSON.parse(json) as { name: string; end_date: string; rating: string; rank: string }[];
      return rows.map((r) => ({
        name: String(r.name).replace(/\s*\(Rated\)/, "").trim(),
        date: String(r.end_date).slice(0, 10),
        rating: Number(r.rating),
        rank: Number(r.rank),
      }));
    },
    saved.codechef,
    codechefLevels,
  );
  cacheLife(result.live ? LIVE : RETRY);
  return result;
}

export async function getCodeforces(): Promise<Ratings> {
  "use cache";
  const result = await load(
    async () => {
      const body = (await (await get(`https://codeforces.com/api/user.rating?handle=${CODEFORCES_USER}`)).json()) as {
        result: { contestName: string; ratingUpdateTimeSeconds: number; newRating: number; rank: number }[];
      };
      return body.result.map((r) => ({
        name: String(r.contestName),
        date: dayFormat.format(new Date(r.ratingUpdateTimeSeconds * 1000)),
        rating: Number(r.newRating),
        rank: Number(r.rank),
      }));
    },
    saved.codeforces,
    codeforcesLevels,
  );
  cacheLife(result.live ? LIVE : RETRY);
  return result;
}

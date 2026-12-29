/**
 * Single source of truth for personal details and links.
 *
 * Any link left as `null` is hidden everywhere on the site (navigation,
 * hero, contact, footer). Fill one in and it appears automatically.
 */

/**
 * Public URL, used for canonical links, the sitemap and Open Graph tags.
 * Set NEXT_PUBLIC_SITE_URL once a custom domain is attached; on Vercel the
 * production URL is picked up automatically.
 */
const url =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

export const site = {
  name: "Sai Amar Chaitanya",
  role: "AI & Software Engineer",
  location: "Hyderabad, India",
  url,
  description:
    "Sai Amar Chaitanya is an AI & software engineer from Hyderabad building full-stack applications and AI-powered products.",
  /** What the owner does, in one sentence. Shown in the link preview. */
  intro:
    "I build full-stack web apps that replace paperwork, from a shop's billing to a university's grievances.",

  /** The short version under the name in the hero. */
  tagline: "I build web apps that replace paperwork, and AI that shows its sources.",

  /** Three short facts under the hero text. */
  facts: [
    { label: "Working at", value: "Mage Data, as a software developer student intern" },
    { label: "Studying", value: "B.Tech in Artificial Intelligence, Hyderabad" },
    { label: "Finalist", value: "Adobe University Hackathon 2026, with ShopPilot" },
  ],

  links: {
    github: "https://github.com/Saiamar1108",
    leetcode: "https://leetcode.com/u/Saiamar1108/",
    codeforces: "https://codeforces.com/profile/A_SAI_AMAR_CHAITANYA",
    codechef: "https://www.codechef.com/users/sai_amar",
    linkedin: "https://www.linkedin.com/in/saiamarchaitanya/" as string | null,
    /** plain address, e.g. "you@example.com" (rendered as mailto:) */
    email: "saiamar110869@gmail.com" as string | null,
    /** path under /public, e.g. "/resume/sai-amar-chaitanya.pdf" */
    resume: null as string | null,
  },
} as const;

export type LinkKey = "github" | "linkedin" | "leetcode" | "codeforces" | "codechef" | "email" | "resume";

export type SiteLink = {
  key: LinkKey;
  label: string;
  href: string;
  external: boolean;
  /** handle or short descriptor shown next to the label */
  detail: string;
};

/** Every configured link, in display order. Unset links are omitted. */
export function getLinks(keys?: LinkKey[]): SiteLink[] {
  const l = site.links;
  const all: (SiteLink | null)[] = [
    l.github ? {
      key: "github",
      label: "GitHub",
      href: l.github,
      external: true,
      detail: "Saiamar1108",
    } : null,
    l.linkedin ? {
      key: "linkedin",
      label: "LinkedIn",
      href: l.linkedin,
      external: true,
      detail: "in/saiamarchaitanya",
    } : null,
    l.leetcode ? {
      key: "leetcode",
      label: "LeetCode",
      href: l.leetcode,
      external: true,
      detail: "Saiamar1108",
    } : null,
    l.codeforces ? {
      key: "codeforces",
      label: "Codeforces",
      href: l.codeforces,
      external: true,
      detail: "A_SAI_AMAR_CHAITANYA",
    } : null,
    l.codechef ? {
      key: "codechef",
      label: "CodeChef",
      href: l.codechef,
      external: true,
      detail: "sai_amar",
    } : null,
    l.email ? {
      key: "email",
      label: "Email",
      href: `mailto:${l.email}`,
      external: false,
      detail: l.email,
    } : null,
    l.resume ? {
      key: "resume",
      label: "Resume",
      href: l.resume,
      external: true,
      detail: "PDF",
    } : null,
  ];
  const links = all.filter((x): x is SiteLink => Boolean(x));
  return keys ? links.filter((x) => keys.includes(x.key)) : links;
}

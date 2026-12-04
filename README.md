# saiamarchaitanya.dev

Personal portfolio of Sai Amar Chaitanya, AI & Software Engineer.

Next.js 16 (App Router, Cache Components) · TypeScript · Tailwind CSS v4 · GSAP + ScrollTrigger + SplitText.

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build (all routes prerender as static)
npm run start      # serve the production build
npm run lint
```

Node 20+ is required. There are **no environment variables**.

## Updating content

Everything personal lives in `lib/`, separate from components:

| File | What it holds |
|---|---|
| `lib/config.ts` | Name, role, intro, status line and **all links** (GitHub, LinkedIn, LeetCode, email, resume) |
| `lib/projects.ts` | Project case studies: problem, what was built, architecture stages, decisions, features, limitations |
| `lib/experience.ts` | Experience timeline, education, grouped skills |

Links set to `null` in `lib/config.ts` are hidden everywhere (nav, hero, contact, footer, structured data). Still to do:

1. **Resume**: put the PDF in `public/resume/` and set `links.resume` to e.g. `"/resume/sai-amar-chaitanya.pdf"`. The hero "Download resume" button and the contact link appear automatically.
2. **Repositories**: set `links.repo` on a project in `lib/projects.ts` to show a "Source" link.
3. **Experience dates**: set `period` in `lib/experience.ts` (Belvo and Freelance currently show none).

Adding a project: add an entry to `lib/projects.ts`, then create `app/projects/<slug>/page.tsx` with the same three lines as the existing project pages.

## Portraits

`public/images/portrait-cutout.png` is generated from the source photo. Every fully opaque pixel is the original photo, byte for byte; only the outline (hair, ears, blazer edge) gets a soft alpha:

```bash
python3 scripts/make-portraits.py assets/portrait-source.png public/images
```

The photo keeps its natural colour: the script only removes the background, using a mask from Apple's on-device Vision framework (`scripts/portrait-mask.swift`, macOS 14+ with the Swift toolchain); no generative retouching. Requires Python 3 with Pillow, numpy and scipy. `next/image` serves it as AVIF/WebP at the right size. `assets/og-portrait.jpg` is a small copy used by the Open Graph image.

**Resolution.** The current source is 1086 × 1448, which covers phones, tablets and standard desktop screens at full sharpness but is stretched about 1.2× on high-DPI (Retina) desktops. For a sharper hero there, replace `assets/portrait-source.png` with a higher-resolution original of the same shot (ideally 2000px+ wide) and rerun the script; if its proportions differ, update the `aspect-[…]` class in `components/hero/Portrait.tsx`. Don't use an AI upscaler: it repaints facial detail. The hero is served as AVIF (WebP fallback) at quality 90 (`images.qualities` in `next.config.ts`); `next/image` never enlarges past the source.

## Structure

```
app/
  layout.tsx              fonts, metadata, JSON-LD, header/footer
  page.tsx                home: hero → zoom transition → about → work → experience → skills → contact
  projects/<slug>/        one static route per case study
  opengraph-image.tsx     generated 1200×630 social card
  sitemap.ts, robots.ts
components/
  hero/                   hero section
  projects/               work list, case-study template, architecture diagrams
  experience/, skills/, contact/, layout/, ui/
  motion/Motion.tsx       all GSAP choreography, driven by data-* attributes
  motion/ZoomTransition   reusable scroll-linked typography transition
hooks/                    useMediaQuery, useReducedMotion
lib/                      content + config
scripts/make-portraits.py, portrait-mask.swift
```

## Motion and accessibility

- The site is complete without JavaScript. Motion only adds entrance states.
- `prefers-reduced-motion: reduce` disables every GSAP animation.
- Scroll effects: page progress bar, section rules drawing in, hero name lines parting, the accent marquee band sliding, word-by-word text, image wipes and parallax, the timeline line drawing, staggered skills and a character-by-character footer wordmark.
- Typography transitions: `<ZoomTransition text="About" focus={2} accent="me." from="ink" to="paper" />` places a full-height heading between two sections. On desktop it pins for 1.3 screens while the heading zooms through the counter of the letter at `focus` (pick one with an enclosed counter: o, a, e, d, b, p, q); the `to` colour opens inside that counter and fills the screen, so the next section continues without a jump. Below 1024px there is no pin: the heading eases up and the colour rises from below. With reduced motion or no JS it is a static heading.
- That transition is the only pin. There is no horizontal scroll-jacking.
- `<Motion />` is rendered at the end of each page, not in the root layout, so it runs only after the page has hydrated.

## Deploying to Vercel

1. Push this repository to GitHub.
2. In Vercel, **Add New → Project**, import the repository. The framework is detected as Next.js. Keep the default build command (`next build`) and output settings.
3. No environment variables are needed.
4. After the first deploy, add `saiamarchaitanya.dev` under **Settings → Domains** and set the DNS records Vercel shows at your registrar.
5. `site.url` in `lib/config.ts` drives canonical URLs, the sitemap and Open Graph tags. Change it if you deploy to a different domain.

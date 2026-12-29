# Sai Amar Chaitanya — portfolio

Personal portfolio of Sai Amar Chaitanya, AI & Software Engineer.

Next.js 16 (App Router, Cache Components) · TypeScript · Tailwind CSS v4 · GSAP + ScrollTrigger.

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
| `lib/projects.ts` | Project case studies: problem, what was built, scroll-story steps, architecture stages, decisions, features, limitations |
| `lib/experience.ts` | Experience, education, and skills grouped by where they were used |

Links set to `null` in `lib/config.ts` are hidden everywhere (nav, hero, contact, footer, structured data). Still to do:

1. **Resume**: put the PDF in `public/resume/` and set `links.resume` to e.g. `"/resume/sai-amar-chaitanya.pdf"`. The resume buttons in the hero and Contact appear automatically.
2. **Repositories**: set `links.repo` on a project in `lib/projects.ts` to show a "Code" link.
3. **Experience dates**: set `period` in `lib/experience.ts` (Belvo and Freelance currently show none).

Adding a project: add an entry to `lib/projects.ts`, then create `app/projects/<slug>/page.tsx` with the same three lines as the existing project pages, and add its scene to `components/projects/scenes.tsx` and `Work.tsx`.

## Portrait

`public/images/portrait.jpg` is the original photo (`assets/portrait-source.png`, 1086 × 1448) saved as a high-quality JPEG: not cut out, retouched or upscaled. The hero uses the photo's backdrop colour and a CSS mask (`.portrait-fade` in `app/globals.css`) fades the photo into it. `assets/og-portrait.jpg` is a small copy for the Open Graph image.

To change the photo, replace these files and set the `.hero` colours in `app/globals.css` (plus `themeColor` in `app/layout.tsx` and `GROUND` in `app/opengraph-image.tsx`) to the new backdrop.

## Structure

```
app/
  layout.tsx              fonts, metadata, JSON-LD, header/footer
  page.tsx                home: hero → projects → experience → about → contact
  projects/<slug>/        one static route per case study
  opengraph-image.tsx     generated 1200×630 social card
  sitemap.ts, robots.ts
components/
  hero/                   hero section
  projects/               project scenes, case-study template, architecture diagrams
  experience/, contact/, layout/, ui/
  motion/Motion.tsx       all GSAP choreography, driven by data-* attributes
hooks/                    useMediaQuery, useReducedMotion
lib/                      content + config
```

## Motion and accessibility

- The site is complete without JavaScript. Motion only adds entrance states.
- `prefers-reduced-motion: reduce` disables every GSAP animation.
- What moves: one hero entrance, the project stories played by scrolling, the architecture diagram drawing itself, and the project picture growing into its case study. Nothing else.
- On large screens a project stage is held with CSS `position: sticky` while its story plays. On phones it plays as it passes, without holding.
- `<Motion />` is rendered at the end of each page, not in the root layout, so it runs only after the page has hydrated.

## Deploying to Vercel

1. Push this repository to GitHub.
2. In Vercel, **Add New → Project**, import the repository. The framework is detected as Next.js. Keep the default build command (`next build`) and output settings.
3. No environment variables are needed.
4. The site uses its `vercel.app` address automatically. If you buy a domain, add it under **Settings → Domains**, set the DNS records Vercel shows, and set `NEXT_PUBLIC_SITE_URL` to it.

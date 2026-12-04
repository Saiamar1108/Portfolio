@AGENTS.md

# Portfolio: working notes

- Next.js 16.5 with Cache Components and Partial Prefetching. Check `node_modules/next/dist/docs/` before using a Next API from memory.
- Do not read `params` or `searchParams` in pages. Case studies are static routes (`app/projects/<slug>/page.tsx`) that render `CaseStudy` from `components/projects/CaseStudy.tsx`.
- Do not call `new Date()` or other request-time APIs in server components. They break static prerendering.
- Content lives in `lib/`. Only state facts that can be traced to the owner or their project repositories. Never invent metrics, dates, client names or links. Unknown links stay `null` and are hidden.
- Do not name or describe confidential Mage Data / Mentis Data product details, URLs or data.
- Motion: add `data-*` attributes (see the comment in `components/motion/Motion.tsx`) instead of writing per-component GSAP. Keep it restrained: the only pin is the short desktop `ZoomTransition` (reuse that component for any new section transition); no horizontal scroll-jacking. Every page must look finished with animations disabled.
- Design: dark charcoal base with one light section (About, `bg-paper`) and a single accent, vermilion `accent` #FF5A2C (`accent-deep` on light backgrounds). Use the accent for emphasis only: italic heading words, indices, buttons, timeline, progress bar and the marquee band. Tokens live in `app/globals.css`. Instrument Serif for display type, Geist for body, Geist Mono for labels. No gradients, glow or glass.
- The hero portrait is the original full-colour photo cut out by `scripts/make-portraits.py` (no grading, no mix-blend-mode); it fades into the page with CSS masks in `components/hero/Portrait.tsx`. No interactive overlays on the portrait.
- Checks: `npx tsc --noEmit`, `npm run lint`, `npm run build`.

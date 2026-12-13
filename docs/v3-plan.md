# Portfolio v3: the final site

A rebuild from scratch. The current v2 site is scrapped (it stays only in git history).

## Pages

### 1. Home (`/`)
In this order:

1. **Hero**: name, role, one line. Layout, ASCII-character animation, particles and loader from andreas.vision.
2. **Summary**: a few lines about me. Layout from ryanritzenthaler.com's "What you'll find below" section.
3. **Emerson, now**: what I'm doing there and what I've learnt, as a short summary. Links to Industry.
4. **Projects**: three flagship builds as 3D books on a shelf (stripe.press). Picking a book opens that project with a stripe.press-style transition. Links to Work.
5. **MacBook Air M4**: a detailed 3D model that moves with the scroll (the lid opens, and so on). Placement to be confirmed.
6. **Skills**: what I've learnt.
7. **Questions + Ask me anything**: the FAQ and the RAG assistant in one section.
8. **Ask your AI agent about me**: buttons for Claude, ChatGPT and Gemini. Each opens that assistant with a prompt that carries my context (from the résumé and the site).
9. **Footer**

### 2. Work (`/work`)
- Hero: petrillo.studio's layout and clock, the cursor-driven movement and the parallax, drawn in the ASCII style.
- Every project, each readable in full detail.

### 3. About (`/about`)
- Everything about me: college, background, interests, in detail.
- Uses the ryanritzenthaler.com "What you'll find below" layout.

### 4. Industry (`/industry`)
- Hero: same petrillo.studio treatment as Work.
- My industry experience in detail.

## References and what each gives

| Reference | Used for |
|---|---|
| andreas.vision (primary) | Hero, overall layout, ASCII animation, particles, scroll animations and transitions, smoothness, hover effects, loader |
| ryanritzenthaler.com | Display typeface and heading style (only for headings that deserve it); the "What you'll find below" about layout |
| petrillo.studio | Hero of the secondary pages (Work, Industry): layout, clock, cursor-move parallax, restyled in ASCII |
| stripe.press | Only the 3D book shelf, for the projects section and its transitions |

Rules:
- Rebuild the effects around my own content. Do not copy any site end to end.
- No copied assets, text or paid font files. Where a reference uses a commercial typeface, use the closest free one.

## Carried over
- The `/api/ask` RAG assistant: Gemini, with the key as `GEMINI_API_KEY` server-side only.
- Stack: React, Vite, GSAP and ScrollTrigger, Lenis, three.js. Vercel deploys.
- Keep off the site: the phone number. Don't commit `.env`.

## Process
1. Recon each reference in the browser (clone-app-pat-pro workflow): every view, computed styles, timings, interactions.
2. Write one design spec that merges them around my content.
3. Build section by section, checking in after each.
4. QA against the references, then deploy when asked.

## Decisions (2026-12-13)
- Flagship books on Home: **Swarm, FinMCP, Trailhead**.
- Colours: **andreas.vision's palette**. Violet and lime are retired.
- Industry page: **Emerson, SimpleSight Solutions, TCS**. TCS details still needed: role, dates, what I did.
- MacBook Air M4: **right after Projects**. The lid opens on scroll to show a flagship build on screen.

# v3 design spec

Merged from the recon in `clone-workspace/v3-refs` (gitignored). The measured values come from the reference sites' computed styles. The content is Ajinkya's own.

## Tokens

### Colour (andreas.vision palette)
| Token | Value | Use |
|---|---|---|
| `--b0` | #FFFFFF | cards, sky cells |
| `--b10` | #F8F8F8 | page background |
| `--b20` | #CACACA | hairlines |
| `--b40` | #9B9B9B | muted meta |
| `--b60` | #646464 | secondary text |
| `--b80` | #333333 | body on light |
| `--b100` | #000000 | ink |
| `--blue` | #00AAFF | the one accent, sky cells, links on hover |
| `--blue-l` | #77CCFF | light sky cells |
| `--paper` | #E8E7E0 | book shelf room only (stripe.press) |

The extra accents (green #44CC88, orange #FF9900, pink #FF44AA) are used only inside pixel art, never on UI.

### Type (free stand-ins)
| Role | Font | Size at 1440 |
|---|---|---|
| Hero / display italic | Instrument Serif italic | 132px, lh 1.12, ls −0.04em |
| Blackletter (headings that deserve it) | Grenze Gotisch 800 | 80px / 1.0 |
| Body / UI | Geist Variable | 14/21 body, 20/29 lead, 16/600 nav |
| Labels | Geist Mono | 12px uppercase, ls .04em |
| Clock digits | Clash Grotesk 700 | 33.5vh, lh 1, ls −0.01em |

### Shape and motion
- Radii: card 16, surface 12, control 8, work tile 28, pill 999.
- `--ease-move: cubic-bezier(.22,1,.36,1)`. Hover in 90ms, out 140ms. quick 160, standard 220, calm 320, slow 420.
- Card hover: card `scale(1.01)`, media `scale 1.06` over .6s `cubic-bezier(.77,0,.175,1)`. Press `scale(.98)`.
- Arrow: nudge 4px at 40% over 400ms, or rotate −45° over 200ms.
- Entrance `flow-in`: from `translateY(300px) scale(1.5)`, opacity reaches 1 at 5%, then settles.

## The pixel system (andreas.vision)
- 22px cells, five tones: white, a white/#7CF 1px checker, #7CF, a #7CF/#0AF checker, and #0AF.
- A smooth noise field is quantised to cells, and each cell's value picks a tone. It drifts slowly.
- Masks: an elliptical white hole behind the hero headline, and a vertical fade at section edges.
- Loader: cells bloom from a few seeds to the full field in about 0.85s. The nav and headline sit underneath from the start.
- Headline swap: on scroll, the words of sentence B pop in as pixel blocks (`word-mark`/`word-text`/`word-drift` keyframes).
- Seam: a ragged pixel edge between a white section and a blue one.
- Page transition: cells flood the screen (tones stepping up to #0AF), then recede on the new page.

## Pages

### Home
1. **Hero**: pill nav. Centred italic headline in the pixel sky's white hole: "AI engineer who ships agents". On scroll it swaps to "Engineer who makes AI make sense". Lead line plus a pill CTA and a round arrow button.
2. **Summary** (Ryan's "What you'll find below"): image tile on the left (675×550 pixel portrait card). Blackletter h2 on the right, two paragraphs, a black dot.
3. **Emerson, now**: a white-on-blue section, closed off by a pixel seam. Short lead, two system cards (PMO Command Centre, S&OP Agent), three "what I learnt" lines, and a link to Industry.
4. **Shelf** (stripe.press): paper-grey room with a title marquee across the top, three 3D books (Swarm, FinMCP, Trailhead) and a soft floor shadow. Click or the arrow keys pick a book, which turns face-on. "Open book" swings the cover open onto the project summary. "View details" goes to `/work/:id`.
5. **MacBook Air M4**: pinned scroll. The closed laptop rotates in, the lid opens to about 110°, and the screen lights up with a flagship build (FinMCP). The chassis follows the published dimensions (30.41 × 21.5 × 1.13 cm, 13.6" display, 0.5 cm notch). The materials are Sky Blue/Midnight aluminium.
6. **Skills**: groups as rows of chips, plus badge seals.
7. **Small talk**: FAQ accordion, with "Ask anything else" as the last row opening the RAG assistant (`/api/ask`).
8. **Ask your AI about me**: three buttons (Claude, ChatGPT, Gemini). Each opens the assistant with a prompt that carries my context. Gemini has no prefill URL, so its button copies the prompt and opens Gemini.
9. **Footer**: italic serif name, social chips, nav, three clocks (Pune, plus two others), and a big hatched "AC" mark.

### Work / Industry hero (petrillo.studio, in the pixel style)
- Four corner digit reels (HH, MM, MON, DD) in Clash Grotesk at 33.5vh, each rolling with translateY.
- A centre analog clock: the disc is a pixel-dithered blue circle (not petrillo's red glow). Hands are 0.176/0.235/0.293 vh, stroke 3.8, with dot tips.
- The grid is made of pixel cells, not dots, spaced at vw/9.6.
- Cursor parallax, moving against the cursor: disc 0.005, grid 0.013, digits 0.03, chrome 0.04.
- Page label at top centre ("WORK" / "INDUSTRY"), with a down arrow.

### Work
- Index rows of every project: number, title, kind, tech, and a hover tile.
- `/work/:id` opens a reading view: lead, details, tech, links.

### About
- Ryan layout at the top, then long-form sections: background, college (VIIT, 9.55), research (IEEE), club, principles, badges.

### Industry
- Petrillo hero, then three roles: Emerson (two systems in depth), SimpleSight (billing platform), TCS (details pending).

## Not copied
No assets, text, fonts or source from the references. The pixel art, books, laptop and clocks are drawn in code.

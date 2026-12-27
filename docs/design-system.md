# Design system, v4

The source of truth for the site. Change this file in the same commit as any change to a token, a shared component or a motion rule.

Look and motion follow loopsii.com. The work page follows quynh.moe, re-themed to match. We rebuild ideas and behaviour. We never copy their code, images, logos, fonts or characters.

## Rules
1. Light only. Paper background, black type, flat colour. No gradients, no soft grey shadows.
2. No mascots, robots, faces or cartoon characters. (Ajinkya rejected one on 26 Dec 2026.)
3. Nothing rests at a tilt, apart from the oval in the button.
4. Colour means something: a place, a room or a state. It never fills space.
5. One big moment per screen. Everything around it stays quiet.
6. All copy comes from `src/content/site.js`. Never invent facts, numbers, dates or quotes. Never show the phone number.

## Colour (`src/styles/base.css`)
| Token | Hex | Use |
|---|---|---|
| `--bg` | #f0f0f0 | page |
| `--white` | #fff | cards |
| `--ink` | #000 | type, buttons, corner squares |
| `--ink-2` | #6b6b6b | secondary type |
| `--line` | #d0d0d0 | 1px grid lines |
| `--lime` | #c4f041 | Home, main accent, button hover |
| `--lime-l` | #e0f661 | lime's partner |
| `--coral` | #fa8e66 | Work |
| `--sky` | #bce6fa | Industry |
| `--apricot` | #f3bd77 | About |
| `--steel` | #9ec3d5 | support |
| `--sage` | #aac2aa | support, 404 |

Type on any of these colours is black.

## Type
Instrument Sans Variable (400 to 700) stands in for Saans, which is commercial. It was picked by setting the reference headline in ten free fonts side by side. Caveat Variable is for short handwritten notes, never for anything essential.

| Role | Size at 1440 | Weight | Tracking |
|---|---|---|---|
| `.h1` | 75px / 1 | 600 | -.045em |
| `.h2` | 55px / 1 | 500 | -.035em |
| Statement | 40px / 1.1 | 500 | -.03em |
| `.lead` | 21.5px / 1.36 | 500 | -.03em |
| Body | 16px / 1.4 | 500 | 0 |
| `.hand` | 25px / 1.1 | 700 | 0 |

Sentence case everywhere.

## Layout
- 1rem is 16px at 1440 and scales with the window. Below 900px it is fixed at 16px.
- Side margin `--gut`. Radii: `--r` 15px for cards, `--r-l` 45px for large panels, full for pills.
- Hairlines cross the page, with 6px black squares where they meet. The content sits on them.

## Motion
| Name | Curve | Use |
|---|---|---|
| `loop` / `--ease` | .84,0,.16,1 | big things that travel: curtain, panels, wipes |
| `land` / `--out` | .22,1,.36,1 | small things that arrive: letters, dots |

- Smooth scroll: Lenis, set up in `lib/scroll.js`. Freeze the page with `lockScroll(key)`.
- Entrances wait for `stage.onOpen`, so nothing plays behind the curtain.
- Text enters by rising out of a mask, in headings only.
- Animate transform, opacity and clip-path. Target 60fps.
- Reduced motion: no smooth scroll, the final state shows at once, page changes are instant.
- Don't put a CSS transform on something GSAP moves by percent. They add up.

## Shared parts
| Part | File | Notes |
|---|---|---|
| Button | `components/Btn.jsx` | tilted oval and pill, colour wipe, letters swell |
| Nav | `components/Nav.jsx` | full width at the top, small pill after 80px |
| Curtain | `lib/curtain.js` | seven tall panels that rise in order, coloured by the page you are going to; every wait has a time limit |
| Contact | `components/Contact.jsx` | open with `openContact()` |
| Heading | `components/Title.jsx` | rises when the curtain opens |
| Building | `three/building.js` | the name as seven rooms, one per item in `ROOMS`; floor tiles move on a 2.7s beat, quieter around the room being read |
| Loader | `components/Loader.jsx` | draws the name's plan with one line, then hands over to the hero; `blender/plan.mjs` makes the drawing |
| Mosaic | `mosaic/` | flat tiles on a hairline grid, moving one slot per beat; used by Skills and the footer |
| Rules stage | `mosaic/Stage.jsx`, `mosaic/poses.js` | How I work: one square stage, one colour tile, one machine per rule. All machines share the same nine blocks and seven lines, so one turns into the next without a fade. Drawn on a canvas, only while on screen. Every machine stays inside the square. The lime of the approved headline closes in to become the first tile |

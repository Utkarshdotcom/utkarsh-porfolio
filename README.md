# utkarshshukla — field notes on a hand

Personal site for Utkarsh Shukla. An ink-on-paper field notebook (#EEEAE0 paper, one red pen).
The hero is a bionic hand built live in three.js from simple parts. Scrolling sweeps a scan plane across it,
so it goes from a drawn wireframe to a built object in halftone. Press and hold to make it grip; hover a
callout, or a finger itself, and it moves. Left alone it rests like a real hand: a natural curl,
slow drift and breathing, and every few seconds a small gesture (a finger roll, a tap, a pinch, a stretch).

- Concept and references: [`research/CONCEPTS.md`](research/CONCEPTS.md), [`research/REFERENCES.md`](research/REFERENCES.md)
- **All copy lives in [`content/profile.ts`](content/profile.ts).** Edit text there; components only lay it out.
- Facts come only from `Utkarsh Shukla Master Profile.md`. Search the code for `TODO` to find what's missing.

## Run

```bash
npm install
npm run dev          # http://localhost:3000
```

## Build and deploy

The site is a fully static export (`output: "export"`). `npm run build` writes it to `out/`.

```bash
npm run build
npm start            # serves out/ locally to check the build
```

- **Vercel:** import the repo. The framework preset is Next.js and needs no settings.
- **Netlify:** build command `npm run build`, publish directory `out`.
- **Before going live:** set the real domain in `site.url` in `content/profile.ts`. Canonical, Open Graph and JSON-LD all use it.

## How it's put together

| Piece | Where |
| --- | --- |
| Hero hand (three.js: halftone pass + grid wireframe, scan plane, springs, idle gestures, finger picking) | `components/hand/handScene.ts` |
| Hero: pinned scroll stage, callouts, readout, grip / point | `components/Hero.tsx` |
| Case studies, bench, loves, explorations, about, contact | `components/Sections.tsx` |
| Hand-built SVG drawings | `components/Visuals.tsx` |
| Triage mini-game (Deployment Day taste) | `components/Triage.tsx` |
| Flex: hold to contract, sEMG trace, hand closes | `components/Flex.tsx` |
| Sheet counter (desktop margin) | `components/SheetCounter.tsx` |
| Marquee and the big scroll-lit question | `components/Motion.tsx` |
| Orbit rings, halftone seam, TODO slots | `components/Bits.tsx` |
| Styles (tokens at the top) | `app/globals.css` |

**Performance.** The still drawing `public/hand-still.webp` paints first. The three.js code is fetched in idle time
after load and the hand is built on the visitor's first interaction (pointer move, touch, scroll or key), so it never competes with page load. Low-power devices
(Save-Data, ≤2 cores or ≤2 GB RAM, no WebGL) keep the still. `prefers-reduced-motion` stops the idle motion,
cursor follow and REC blink, unpins the hero and leaves the hand half built. The grip and Flex toy still respond,
because the user starts them.

**Motion.** The hero is driven by one CSS variable, `--p` (scroll progress, set in `Hero.tsx`). Everything else
that moves with scroll (plate numbers, drawings, orbit rings, section titles, the word-by-word question) uses CSS
scroll-driven animations (`animation-timeline: view()`), which run off the main thread. Browsers without them get a
still page.

**Regenerating images** (after changing the hand): run `npm run dev`, then
`npm run assets -- http://localhost:3000/`. That rewrites `hand-still.webp`, `og.png` and `apple-touch-icon.png`.
`npm run shots -- http://localhost:3000/` takes screenshots at 1440, 1024, 768 and 390 into `shots/`.

## TODO (content the profile doesn't have)

- 2–3 of your own sketches or artworks (Loves, Art)
- Portrait (About)
- Three notes for the Notes appendix
- The real domain for `site.url`

Fonts: Archivo (self-hosted variable font), IBM Plex Mono and Caveat (via `next/font`). All are under the SIL Open Font License.

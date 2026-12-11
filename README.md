# utkarshshukla — field notes on a hand

Personal site for Utkarsh Shukla. An ink-on-paper field notebook whose hero is a bionic hand,
built live in three.js from simple parts. Press and hold to make it grip; hover a callout and it points.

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
| Hero hand (three.js, lines on paper, springs) | `components/hand/handScene.ts` |
| Hero layout, callouts and leader lines, grip / point | `components/Hero.tsx` |
| Case studies, bench, loves, explorations, about, contact | `components/Sections.tsx` |
| Hand-built SVG drawings | `components/Visuals.tsx` |
| Triage mini-game (Deployment Day taste) | `components/Triage.tsx` |
| Flex: hold to contract, sEMG trace, hand closes | `components/Flex.tsx` |
| Sheet counter (desktop margin) | `components/SheetCounter.tsx` |
| Styles (tokens at the top) | `app/globals.css` |

**Performance.** The still drawing `public/hand-still.webp` paints first. three.js loads only on the visitor's first
interaction (pointer move, touch, scroll or key), so it never competes with page load. Low-power devices
(Save-Data, ≤2 cores or ≤2 GB RAM, no WebGL) keep the still. `prefers-reduced-motion` stops the idle motion,
cursor follow and REC blink. The grip and Flex toy still respond, because the user starts them.

**Regenerating images** (after changing the hand): run `npm run dev`, then
`npm run assets -- http://localhost:3000/`. That rewrites `hand-still.webp`, `og.png` and `apple-touch-icon.png`.
`npm run shots -- http://localhost:3000/` takes screenshots at 1440, 1024, 768 and 390 into `shots/`.

## TODO (content the profile doesn't have)

- 2–3 of your own sketches or artworks (Loves, Art)
- Portrait (About)
- Three notes for the Notes appendix
- The real domain for `site.url`

Fonts: Archivo and Newsreader (self-hosted subsets), IBM Plex Mono and Caveat (via `next/font`). All are under the SIL Open Font License.

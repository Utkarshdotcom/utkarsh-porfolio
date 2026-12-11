# Three concepts

## A. "Field Notes on a Hand"  ← chosen

**Big idea.** The site is a field notebook. The hero is a robotic hand drawn in ink, built live in 3D from simple parts. It's an engineering plate with Utkarsh's handwriting in the margins. The hand is the thesis: robotics and prosthetics (the body), a sketchbook (art), a thing that responds to you (the mind), something built (the work).

**Hero moment.** On a warm paper page, an ink-line bionic hand slowly turns toward your cursor. Each finger carries a numbered callout: 01 Software, 02 Business, 03 Community, 04 Hardware, 05 The body; the palm reads 06 The mind. Press and hold anywhere and the hand closes into a grip; let go and it opens. Click a callout and that finger points while the rest curl, then the page moves to that part of the notebook.

**Sections.** Numbered plates, like a technical manual crossed with a sketchbook:
- Plate 01–05 case studies (Problem → What I did → Result), each with a drawing built in SVG.
- *Playable 1:* "Triage", a 30-second taste of Deployment Day inside the FDE Collective plate.
- *Playable 2:* "Flex", in the prosthetics plate. Hold to contract a muscle, watch the EMG trace rise past the threshold, and a small hand closes.
- Psychology: "Why do people…?" questions from the profile, each answered by a project.
- The bench (smaller builds), explorations, about, notes, contact.

**Type.** Archivo (variable width: condensed for plate titles, wide for the name), Newsreader for reading text, IBM Plex Mono for callouts, Caveat for margin notes.
**Colour.** Paper #EEEAE0, ink #15171C, one vermilion #D63F26 used like a red pen, graphite #6E6B64 for pencil.
**Motion.** The hand gets springs; everything else is still. Lines draw once on load in the hero. No scroll fades.
**Tech.** Next.js static export, vanilla three.js lazy-loaded (only the hero), SVG for every other drawing, no animation library.

## B. "The Bench"

**Big idea.** A top-down photo-real workbench. Every project is an object: smart glasses, a Pi camera, a phone running Dots, a call waveform on a scope.
**Hero moment.** The bench is a desk lamp's pool of light; move the cursor and the light moves, revealing objects.
**Sections.** Click an object → it lifts and opens its case study.
**Type/colour.** Plywood, dark, with masking-tape labels.
**Why not:** it needs real photography or heavy 3D assets we don't have. Without them it turns into a generic dark 3D portfolio, and content hides behind clicks.

## C. "Signal"

**Big idea.** Everything Utkarsh has done is one live system diagram: six clusters (software, business, community, hardware, body, mind) wired together, with pulses running between projects.
**Hero moment.** A neural-net-like map that fires when you hover, zooming into a cluster to open it.
**Type/colour.** Black ground, white nodes.
**Why not:** node graphs are the most common "creative dev portfolio" trope, they read badly on phones, and they say "network" instead of "person". It keeps one good idea: the six systems. Concept A borrows them as the six callouts on the hand.

## Why A
- It has one image no one else's portfolio has: a hand you can make grip, which is exactly the thing he loves (prosthetics).
- It holds every part of him in one object: body (prosthetics), mind (it responds to you), art (ink and sketchbook), engineering (plates, callouts).
- It's light: primitives plus lines, about 150 KB of three.js loaded after the text, and a still drawing as the fallback.
- Content stays first. The toys are beside the reading, not in front of it.

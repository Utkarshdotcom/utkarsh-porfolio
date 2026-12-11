"use client";

import { useEffect, useRef, useState } from "react";
import { hero, site } from "@/content/profile";
import { Orbits } from "./Bits";
import type { HandApi, Part } from "./hand/handScene";

// Where each callout label sits relative to its anchor on the hand (desktop).
const OFFSETS: Record<Part, [number, number]> = {
  thumb: [-120, 70],
  index: [-130, 20],
  middle: [-50, -58],
  ring: [70, -66],
  pinky: [96, -6],
  palm: [210, 120],
};
const PARTS = hero.callouts.map((c) => c.part as Part);

const loadScene = () => import("./hand/handScene");

function lowPowerDevice() {
  const n = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  if (n.connection?.saveData) return true;
  if ((n.hardwareConcurrency ?? 8) <= 2) return true;
  if ((n.deviceMemory ?? 8) <= 2) return true;
  try {
    const c = document.createElement("canvas");
    return !(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return true;
  }
}

const token = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const visualRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const scanRef = useRef<HTMLDivElement>(null);
  const emgRef = useRef<HTMLCanvasElement>(null);
  const readRefs = useRef<Record<"state" | "built" | "grip", HTMLElement | null>>({ state: null, built: null, grip: null });
  const labelRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const pathRefs = useRef<(SVGPathElement | null)[]>([]);
  const dotRefs = useRef<(SVGCircleElement | null)[]>([]);
  const api = useRef<HandApi | null>(null);
  const progress = useRef(0);
  const held = useRef<Part | null>(null); // the label under the cursor/focus stays put
  const [live, setLive] = useState(false);
  const [gripping, setGripping] = useState(false);
  const [pointing, setPointing] = useState<Part | null>(null); // from a callout
  const [hovered, setHovered] = useState<Part | null>(null); // from the 3D hand
  const active = pointing ?? hovered;

  const point = (part: Part | null) => {
    held.current = part;
    setPointing(part);
    api.current?.point(part);
  };

  // Scroll progress through the pinned hero: 0 at the top, 1 when the stage lets go.
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;
    let built = false;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const span = Math.max(1, r.height - window.innerHeight);
      // reduced motion: no pinned scrub, the hand sits half drawn, half built
      const p = reduced.matches ? 0.4 : Math.max(0, Math.min(1, -r.top / span));
      progress.current = p;
      el.style.setProperty("--p", p.toFixed(4));
      if (p > 0.62 !== built) el.toggleAttribute("data-built", (built = p > 0.62));
      api.current?.setProgress(p);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  // The 3D hand. Its code is fetched in idle time after load and built on the
  // visitor's first sign of life, so the first touch doesn't wait on the network.
  useEffect(() => {
    if (lowPowerDevice()) return;
    let disposed = false;
    let cleanup = () => {};
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const wide = window.matchMedia("(min-width: 900px)");

    const start = async () => {
      const { createHand } = await loadScene();
      if (disposed || !canvasRef.current) return;
      const canvas = canvasRef.current;
      const ink = token("--ink"), red = token("--red");
      const h = createHand(canvas, { reducedMotion: reduced, compact: !wide.matches, ink, accent: red });
      api.current = h;
      (window as unknown as { __hand?: HandApi }).__hand = h;
      h.setProgress(progress.current);
      h.onHover(setHovered);

      // label widths are fixed: measure once (and on resize), never per frame
      let widths: number[] = [];
      const placed = PARTS.map(() => ({ x: 0, y: 0 }));
      const measure = () => (widths = labelRefs.current.map((el) => el?.offsetWidth ?? 0));
      measure();

      // muscle-signal trace in the readout: quiet at rest, bursts while gripping
      const emg = emgRef.current?.getContext("2d") ?? null;
      const trace = new Float32Array(120);
      let head = 0;
      const r = readRefs.current;
      let lastBuilt = -1, lastGrip = -1, lastState = "";

      h.onFrame(() => {
        const s = h.scan();
        const g = h.grip();
        if (scanRef.current) scanRef.current.style.transform = `translateX(${s.x.toFixed(1)}px)`;
        const b = Math.round(s.built * 100), gp = Math.round(g * 100), st = s.built > 0.62 ? "built" : "drawn";
        if (b !== lastBuilt && r.built) r.built.textContent = String((lastBuilt = b)).padStart(3, "0");
        if (gp !== lastGrip && r.grip) r.grip.textContent = String((lastGrip = gp)).padStart(3, "0");
        if (st !== lastState && r.state) r.state.textContent = lastState = st;

        if (emg) {
          const c = emg.canvas;
          const amp = 0.06 + g * 0.9;
          trace[head] = (Math.random() * 2 - 1) * amp * (0.6 + Math.random() * 0.4);
          head = (head + 1) % trace.length;
          emg.clearRect(0, 0, c.width, c.height);
          emg.strokeStyle = g > 0.55 ? red : ink;
          emg.lineWidth = 1.5;
          emg.beginPath();
          for (let i = 0; i < trace.length; i++) {
            const y = c.height / 2 - trace[(head + i) % trace.length] * (c.height / 2 - 2);
            const x = (i / (trace.length - 1)) * c.width;
            if (i) emg.lineTo(x, y);
            else emg.moveTo(x, y);
          }
          emg.stroke();
        }

        if (!wide.matches || !visualRef.current) return;
        const a = h.anchors();
        const W = visualRef.current.clientWidth;
        const H = visualRef.current.clientHeight;
        for (let i = 0; i < PARTS.length; i++) {
          const p = PARTS[i];
          const el = labelRefs.current[i], path = pathRefs.current[i], dot = dotRefs.current[i];
          if (!el || !path || !dot) continue;
          const [ox, oy] = OFFSETS[p];
          const left = ox < 0;
          const lw = widths[i];
          // a held label doesn't chase its finger (that would slide it out from under the cursor)
          if (held.current !== p) {
            placed[i].x = Math.max(left ? lw + 4 : 4, Math.min(W - (left ? 4 : lw + 4), a[p].x + ox));
            placed[i].y = Math.max(14, Math.min(H - 14, a[p].y + oy));
          }
          const lx = placed[i].x, ly = placed[i].y;
          el.style.transform = `translate(${(left ? lx - lw : lx).toFixed(1)}px, ${(ly - 13).toFixed(1)}px)`;
          const ex = lx + (left ? 6 : -6);
          const kx = ex + (left ? 26 : -26);
          path.setAttribute("d", `M${a[p].x.toFixed(1)},${a[p].y.toFixed(1)} L${kx.toFixed(1)},${ly.toFixed(1)} L${ex.toFixed(1)},${ly.toFixed(1)}`);
          dot.setAttribute("cx", a[p].x.toFixed(1));
          dot.setAttribute("cy", a[p].y.toFixed(1));
        }
      });

      // hover the real fingers (fine pointers): the one under the cursor answers
      const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
      const onMove = (e: PointerEvent) => {
        const rc = canvas.getBoundingClientRect();
        h.hover(e.clientX - rc.left, e.clientY - rc.top);
      };
      const onLeave = () => h.hover(null);
      if (fine) {
        canvas.addEventListener("pointermove", onMove, { passive: true });
        canvas.addEventListener("pointerleave", onLeave);
      }

      const onResize = () => {
        h.resize();
        measure();
      };
      window.addEventListener("resize", onResize);
      const ro = new ResizeObserver(onResize);
      ro.observe(canvas);
      const io = new IntersectionObserver(([e]) => h.setActive(e.isIntersecting && !document.hidden));
      if (sectionRef.current) io.observe(sectionRef.current);
      const onVis = () => h.setActive(!document.hidden);
      document.addEventListener("visibilitychange", onVis);

      cleanup = () => {
        canvas.removeEventListener("pointermove", onMove);
        canvas.removeEventListener("pointerleave", onLeave);
        window.removeEventListener("resize", onResize);
        ro.disconnect();
        io.disconnect();
        document.removeEventListener("visibilitychange", onVis);
        h.dispose();
      };

      await h.ready;
      if (!disposed) setLive(true);
    };

    // Build on the first sign of life; `?hand` forces it (screenshots, asset generation).
    const events = ["pointermove", "pointerdown", "touchstart", "wheel", "scroll", "keydown"] as const;
    let started = false;
    const kick = () => {
      if (started) return;
      started = true;
      events.forEach((ev) => window.removeEventListener(ev, kick));
      start();
    };
    if (new URLSearchParams(location.search).has("hand")) kick();
    else events.forEach((ev) => window.addEventListener(ev, kick, { passive: true, once: true }));

    // Fetch the 3D code while the page is idle.
    type Idle = (cb: () => void, o?: { timeout: number }) => number;
    const w = window as unknown as { requestIdleCallback?: Idle; cancelIdleCallback?: (id: number) => void };
    const ric: Idle = w.requestIdleCallback ?? ((cb) => window.setTimeout(cb, 1));
    let idleId = 0;
    const prefetchTimer = window.setTimeout(() => (idleId = ric(() => void loadScene(), { timeout: 4000 })), 1500);

    return () => {
      disposed = true;
      window.clearTimeout(prefetchTimer);
      w.cancelIdleCallback?.(idleId);
      events.forEach((ev) => window.removeEventListener(ev, kick));
      cleanup();
    };
  }, []);

  // The hand turns to follow the pointer (fine pointers only).
  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const onMove = (e: PointerEvent) => api.current?.setPointer((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  const grip = (on: boolean) => {
    setGripping(on);
    api.current?.setGrip(on);
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest("a,button") || e.button !== 0) return;
    grip(true);
  };

  return (
    <>
      <section ref={sectionRef} className="hero" aria-labelledby="hero-title" data-live={live || undefined} data-gripping={gripping || undefined} data-pointing={active || undefined}>
        <div className="hero-stage" onPointerDown={onPointerDown} onPointerUp={() => grip(false)} onPointerCancel={() => grip(false)} onPointerLeave={() => gripping && grip(false)}>
          <Orbits className="hero-orbits" />
          <div className="hero-halftone" aria-hidden="true" />

          <div className="hero-hud wrap" aria-hidden="true">
            <span>{hero.plate}</span>
            <span className="hud-mid">{site.place} · rev. 2026</span>
            <span className="hud-scribble">+ drawn, then built</span>
          </div>

          <div className="wrap hero-grid">
            <div className="hero-copy">
              <h1 id="hero-title" className="hero-title">
                <span className="sr-only">{site.name}: </span>
                {hero.headline.map((line) => (
                  <span className="hero-line" key={line}>
                    {line.split(" ").map((w, i, arr) => (
                      <span key={i}>
                        {w.replace(/[,.]/g, "") === hero.accent ? <em>{w}</em> : w}
                        {i < arr.length - 1 ? " " : ""}
                      </span>
                    ))}{" "}
                  </span>
                ))}
              </h1>
              <p className="hero-lede">{hero.lede}</p>
              <div className="hero-actions">
                <a className="btn btn--ink" href="#work">
                  See the work <span aria-hidden="true">↓</span>
                </a>
                <button
                  type="button"
                  className="btn btn--line hold-btn"
                  aria-pressed={gripping}
                  onKeyDown={(e) => {
                    if ((e.key === " " || e.key === "Enter") && !e.repeat) {
                      e.preventDefault();
                      grip(true);
                    }
                  }}
                  onKeyUp={(e) => {
                    if (e.key === " " || e.key === "Enter") grip(false);
                  }}
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    grip(true);
                  }}
                  onPointerUp={() => grip(false)}
                  onPointerLeave={() => grip(false)}
                  onBlur={() => grip(false)}
                >
                  <span className="hold-dot" aria-hidden="true" /> {hero.holdLabel}
                </button>
              </div>
            </div>

            <div className="hero-visual" id="hand" ref={visualRef}>
              <img className="hand-still" src="/hand-still.webp" alt="" width={900} height={1000} decoding="async" onError={(e) => (e.currentTarget.style.display = "none")} />
              <canvas ref={canvasRef} className="hand-canvas" aria-hidden="true" />
              <div className="scan-line" ref={scanRef} aria-hidden="true">
                <span className="scan-tag">scan</span>
              </div>
              <svg className="leaders" aria-hidden="true">
                {hero.callouts.map((c, i) => (
                  <g key={c.n} data-active={active === c.part || undefined}>
                    <path ref={(el) => void (pathRefs.current[i] = el)} />
                    <circle r="3" ref={(el) => void (dotRefs.current[i] = el)} />
                  </g>
                ))}
              </svg>
              <p className="sr-only">
                A bionic hand, half drawn as a wireframe and half built, in halftone. Scrolling builds it. Each finger is labelled with one of the six systems I work in. Press and hold to make it grip.
              </p>
              <ul className="callouts" aria-label="Six systems I build in">
                {hero.callouts.map((c, i) => (
                  <li key={c.n} className={`callout callout--${c.part}`} data-active={active === c.part || undefined}>
                    <a
                      ref={(el) => void (labelRefs.current[i] = el)}
                      href={c.href}
                      onPointerEnter={() => point(c.part as Part)}
                      onPointerLeave={() => point(null)}
                      onFocus={() => point(c.part as Part)}
                      onBlur={() => point(null)}
                    >
                      <span className="callout-head">
                        <span className="callout-n">{c.n}</span>
                        <span className="callout-label">{c.label}</span>
                      </span>
                      <span className="callout-note">{c.note}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <p className="hero-built" aria-hidden="true">
            <span className="mono-label">fig. 2 — built</span>
            {hero.builtLine}
          </p>

          <div className="hero-readout" aria-hidden="true">
            <div className="ro-row">
              <span className="ro-k">state</span>
              <span className="ro-v ro-state" ref={(el) => void (readRefs.current.state = el)}>
                drawn
              </span>
            </div>
            <div className="ro-row">
              <span className="ro-k">built</span>
              <span className="ro-v">
                <b ref={(el) => void (readRefs.current.built = el)}>000</b>%
              </span>
            </div>
            <div className="ro-row">
              <span className="ro-k">grip</span>
              <span className="ro-v">
                <b ref={(el) => void (readRefs.current.grip = el)}>000</b>%
              </span>
            </div>
            <canvas ref={emgRef} className="ro-emg" width={240} height={56} />
            <span className="ro-k ro-foot">EMG ch.1 · simulated</span>
          </div>

          <p className="margin-note hero-hint" aria-hidden="true">
            <span className="note-fine">{hero.marginNote}</span>
            <span className="note-touch">{hero.marginNoteTouch}</span>
          </p>
          <div className="hero-scrollcue" aria-hidden="true">
            <span>scroll to build</span>
            <i />
          </div>
        </div>
      </section>

      {/* phones: the six systems as a list under the stage */}
      <nav className="hero-systems wrap" aria-label="Six systems I build in">
        <ol>
          {hero.callouts.map((c) => (
            <li key={c.n}>
              <a href={c.href}>
                <span className="callout-n">{c.n}</span>
                <span className="hs-label">{c.label}</span>
                <span className="hs-note">{c.note}</span>
              </a>
            </li>
          ))}
        </ol>
      </nav>
    </>
  );
}

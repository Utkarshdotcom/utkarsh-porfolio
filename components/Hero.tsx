"use client";

import { useEffect, useRef, useState } from "react";
import { hero, site } from "@/content/profile";
import type { HandApi, Part } from "./hand/handScene";

// Where each callout label sits relative to its anchor on the hand (desktop).
const OFFSETS: Record<Part, [number, number]> = {
  thumb: [-130, 64],
  index: [-140, 34],
  middle: [-56, -62],
  ring: [84, -70],
  pinky: [104, 0],
  palm: [230, 120],
};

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

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const visualRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const labelRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const pathRefs = useRef<(SVGPathElement | null)[]>([]);
  const dotRefs = useRef<(SVGCircleElement | null)[]>([]);
  const api = useRef<HandApi | null>(null);
  const [live, setLive] = useState(false);
  const [gripping, setGripping] = useState(false);
  const [near, setNear] = useState(false);
  const [pointing, setPointing] = useState<Part | null>(null);
  const point = (part: Part | null) => {
    setPointing(part);
    api.current?.point(part);
  };

  // Phones: the hand lives on screen two, so its still drawing waits until it's in view.
  useEffect(() => {
    if (!visualRef.current) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        setNear(true);
        io.disconnect();
      }
    });
    io.observe(visualRef.current);
    return () => io.disconnect();
  }, []);

  // Load the 3D hand on first interaction, unless the device is low-power.
  useEffect(() => {
    if (lowPowerDevice()) return;
    let disposed = false;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const wide = window.matchMedia("(min-width: 900px)");

    const start = async () => {
      const { createHand } = await import("./hand/handScene");
      if (disposed || !canvasRef.current) return;
      const h = createHand(canvasRef.current, { reducedMotion: reduced, compact: !wide.matches });
      api.current = h;
      (window as unknown as { __hand?: HandApi }).__hand = h;
      setLive(true);

      const parts = hero.callouts.map((c) => c.part as Part);
      h.onFrame(() => {
        if (!wide.matches || !visualRef.current) return;
        const a = h.anchors();
        const W = visualRef.current.clientWidth;
        const H = visualRef.current.clientHeight;
        parts.forEach((p, i) => {
          const el = labelRefs.current[i];
          const path = pathRefs.current[i];
          const dot = dotRefs.current[i];
          if (!el || !path || !dot) return;
          const [ox, oy] = OFFSETS[p];
          const left = ox < 0;
          const lw = el.offsetWidth;
          let lx = a[p].x + ox;
          let ly = a[p].y + oy;
          lx = Math.max(left ? lw + 4 : 4, Math.min(W - (left ? 4 : lw + 4), lx));
          ly = Math.max(14, Math.min(H - 14, ly));
          el.style.transform = `translate(${left ? lx - lw : lx}px, ${ly - 13}px)`;
          // leader: anchor -> short diagonal -> horizontal into the label
          const ex = lx + (left ? 6 : -6);
          const kx = ex + (left ? 26 : -26);
          path.setAttribute("d", `M${a[p].x.toFixed(1)},${a[p].y.toFixed(1)} L${kx.toFixed(1)},${ly.toFixed(1)} L${ex.toFixed(1)},${ly.toFixed(1)}`);
          dot.setAttribute("cx", a[p].x.toFixed(1));
          dot.setAttribute("cy", a[p].y.toFixed(1));
        });
      });

      const onResize = () => {
        h.resize();
      };
      window.addEventListener("resize", onResize);
      const ro = new ResizeObserver(onResize);
      ro.observe(canvasRef.current);

      const io = new IntersectionObserver(([e]) => h.setActive(e.isIntersecting && !document.hidden));
      if (sectionRef.current) io.observe(sectionRef.current);
      const onVis = () => h.setActive(!document.hidden);
      document.addEventListener("visibilitychange", onVis);

      cleanup = () => {
        window.removeEventListener("resize", onResize);
        ro.disconnect();
        document.removeEventListener("visibilitychange", onVis);
        io.disconnect();
        h.dispose();
      };
    };

    let cleanup = () => {};
    // The still drawing is on screen from the first paint. The 3D hand (three.js)
    // loads on the visitor's first sign of life, so it never competes with the
    // page load. `?hand` forces it (screenshots, asset generation).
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
    return () => {
      disposed = true;
      events.forEach((ev) => window.removeEventListener(ev, kick));
      cleanup();
    };
  }, []);

  // Pointer follow (fine pointers only)
  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    if (!fine.matches) return;
    const onMove = (e: PointerEvent) => {
      api.current?.setPointer((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  const grip = (on: boolean) => {
    setGripping(on);
    api.current?.setGrip(on);
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest("a,button")) return;
    if (e.button !== 0) return;
    grip(true);
  };

  return (
    <section
      ref={sectionRef}
      className="hero"
      aria-labelledby="hero-title"
      data-live={live || undefined}
      data-gripping={gripping || undefined}
      data-near={near || undefined}
      data-pointing={pointing || undefined}
      onPointerDown={onPointerDown}
      onPointerUp={() => grip(false)}
      onPointerCancel={() => grip(false)}
      onPointerLeave={() => gripping && grip(false)}
    >
      <div className="sheet" aria-hidden="true">
        <div className="sheet-zones sheet-zones--top">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
            <span key={n}>{n}</span>
          ))}
        </div>
        <div className="sheet-zones sheet-zones--side">
          {["A", "B", "C", "D"].map((n) => (
            <span key={n}>{n}</span>
          ))}
        </div>
      </div>

      <div className="wrap hero-grid">
        <div className="hero-copy">
          <p className="mono-label hero-plate" data-enter="1">
            <span className="tick" aria-hidden="true" /> {hero.plate}
          </p>
          <h1 id="hero-title" className="hero-title" data-enter="2">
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
          <p className="hero-lede" data-enter="3">
            {hero.lede}
          </p>
          <div className="hero-actions" data-enter="4">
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
          <a className="margin-note scroll-note" href="#hand" aria-hidden="true" tabIndex={-1}>
            ↓ there’s a hand down here. hold it.
          </a>
        </div>

        <div className="hero-visual" id="hand" ref={visualRef}>
          <img
            className="hand-still"
            src="/hand-still.webp"
            alt=""
            width={900}
            height={1000}
            loading="lazy"
            decoding="async"
            onError={(e) => ((e.currentTarget as HTMLImageElement).style.display = "none")}
          />
          <canvas ref={canvasRef} className="hand-canvas" aria-hidden="true" />
          <svg className="leaders" aria-hidden="true">
            {hero.callouts.map((c, i) => (
              <g key={c.n} data-active={pointing === c.part || undefined}>
                <path ref={(el) => void (pathRefs.current[i] = el)} />
                <circle r="3" ref={(el) => void (dotRefs.current[i] = el)} />
              </g>
            ))}
          </svg>
          <p className="sr-only">
            A drawing of a robotic hand. Each finger is labelled with one of the six systems I work in. Press and hold to make it grip.
          </p>
          <ul className="callouts" aria-label="Six systems I build in">
            {hero.callouts.map((c, i) => (
              <li key={c.n} className={`callout callout--${c.part}`} data-active={pointing === c.part || undefined}>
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
          <p className="margin-note hero-note" aria-hidden="true">
            <span className="note-fine">{hero.marginNote}</span>
            <span className="note-touch">{hero.marginNoteTouch}</span>
            <br />
            <small>{hero.marginNoteSub}</small>
          </p>
        </div>
      </div>

      <dl className="title-block" aria-label="Drawing title block">
        {hero.titleBlock.map((r) => (
          <div key={r.k}>
            <dt>{r.k}</dt>
            <dd>{r.v}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

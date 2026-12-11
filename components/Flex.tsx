"use client";

import { useEffect, useRef, useState } from "react";
import { loves } from "@/content/profile";

const THRESHOLD = 0.55;

/**
 * Flex: hold to contract a muscle. The trace is a simulated surface-EMG signal
 * (band-limited noise whose amplitude follows the contraction). Cross the
 * threshold and the hand closes, like a myoelectric prosthesis.
 */
export default function Flex() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const holding = useRef(false);
  const [closed, setClosed] = useState(false);
  const [active, setActive] = useState(false);
  const [grips, setGrips] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const N = 220;
    const raw = new Float32Array(N);
    const env = new Float32Array(N);
    let head = 0;
    let level = 0; // muscle activation 0..1
    let envelope = 0;
    let isClosed = false;
    let raf = 0;
    let visible = false;
    let lp = 0;
    // colours come from the page tokens, so the toy follows the palette
    const css = getComputedStyle(canvas);
    const INK = css.getPropertyValue("--ink").trim() || "#15171c";
    const RED = css.getPropertyValue("--red").trim() || "#c8381f";

    const size = () => {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(r.width * dpr);
      canvas.height = Math.round(r.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    size();

    const draw = () => {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);
      const mid = h * 0.5;
      // threshold lines (rectified envelope crosses these)
      const ty = mid - THRESHOLD * mid * 0.92;
      ctx.strokeStyle = RED;
      ctx.setLineDash([6, 5]);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, ty);
      ctx.lineTo(w, ty);
      ctx.stroke();
      ctx.setLineDash([]);
      // raw signal
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (let k = 0; k < N; k++) {
        const v = raw[(head + k) % N];
        const x = (k / (N - 1)) * w;
        const y = mid - v * mid * 0.92;
        k ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.stroke();
      // envelope
      ctx.strokeStyle = RED;
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let k = 0; k < N; k++) {
        const v = env[(head + k) % N];
        const x = (k / (N - 1)) * w;
        const y = mid - v * mid * 0.92;
        k ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.stroke();
    };

    const tick = () => {
      const target = holding.current ? 1 : 0;
      // muscles ramp up a little slower than they relax
      level += (target - level) * (holding.current ? 0.06 : 0.12);
      for (let s = 0; s < 2; s++) {
        const noise = (Math.random() * 2 - 1) * (0.04 + level * 0.9);
        lp = lp * 0.35 + noise * 0.65;
        raw[head] = Math.max(-1, Math.min(1, lp));
        envelope += (Math.abs(lp) * 2.5 - envelope) * 0.08;
        env[head] = Math.min(1, envelope);
        head = (head + 1) % N;
      }
      const nowClosed = isClosed ? envelope > THRESHOLD * 0.8 : envelope > THRESHOLD;
      if (nowClosed !== isClosed) {
        isClosed = nowClosed;
        setClosed(nowClosed);
        if (nowClosed) setGrips((g) => g + 1);
      }
      draw();
      const settled = !holding.current && level < 0.01 && envelope < 0.02;
      if (visible && (!settled || !reduced)) raf = requestAnimationFrame(tick);
      else {
        raf = 0;
        setActive(false);
      }
    };

    const start = () => {
      if (!raf && visible) {
        setActive(true);
        raf = requestAnimationFrame(tick);
      }
    };
    (wrapRef.current as HTMLDivElement & { __start?: () => void }).__start = start;

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) start();
      else if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    });
    io.observe(canvas);
    draw();
    window.addEventListener("resize", size);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", size);
    };
  }, []);

  const press = (on: boolean) => {
    holding.current = on;
    (wrapRef.current as (HTMLDivElement & { __start?: () => void }) | null)?.__start?.();
  };

  const t = loves.prosthetics.toy;

  return (
    <div className="flex-toy" ref={wrapRef} data-closed={closed || undefined} data-active={active || undefined}>
      <div className="flex-scope">
        <div className="flex-scope-head">
          <span className="mono-label">sEMG · forearm flexors</span>
          <span className="mono-label flex-state" aria-live="polite">
            {closed ? "Grip: closed" : "Grip: open"}
          </span>
        </div>
        <canvas ref={canvasRef} className="flex-canvas" aria-hidden="true" />
        <span className="flex-thresh mono-label" aria-hidden="true">
          {t.threshold}
        </span>
      </div>
      <div className="flex-side">
        <svg className="mini-hand" viewBox="0 0 120 150" aria-hidden="true">
          <g fill="none" stroke="var(--ink)" strokeWidth="1.6" strokeLinejoin="round">
            <rect x="26" y="66" width="68" height="62" rx="4" fill="var(--paper)" />
            <rect x="40" y="128" width="40" height="18" fill="var(--paper)" />
            {[30, 47, 64, 81].map((x, i) => (
              <g key={x} className="mini-finger" style={{ ["--i" as string]: i }}>
                <rect x={x} y={14 + (i === 0 || i === 3 ? 10 : 0)} width="13" height={52 - (i === 0 || i === 3 ? 10 : 0)} rx="5" fill="var(--paper)" />
                <rect x={x + 3} y={17 + (i === 0 || i === 3 ? 10 : 0)} width="7" height="9" rx="2" stroke="var(--red)" strokeWidth="1.2" />
              </g>
            ))}
            <g className="mini-thumb">
              <rect x="6" y="80" width="13" height="40" rx="5" transform="rotate(-24 19 120)" fill="var(--paper)" />
            </g>
          </g>
          <g fill="var(--red)">
            <rect x="44" y="134" width="8" height="8" />
            <rect x="56" y="134" width="8" height="8" />
            <rect x="68" y="134" width="8" height="8" />
          </g>
        </svg>
        <button
          type="button"
          className="btn btn--ink flex-btn"
          aria-pressed={closed}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture?.(e.pointerId);
            press(true);
          }}
          onPointerUp={() => press(false)}
          onPointerCancel={() => press(false)}
          onKeyDown={(e) => {
            if ((e.key === " " || e.key === "Enter") && !e.repeat) {
              e.preventDefault();
              press(true);
            }
          }}
          onKeyUp={(e) => {
            if (e.key === " " || e.key === "Enter") press(false);
          }}
          onBlur={() => press(false)}
          onContextMenu={(e) => e.preventDefault()}
        >
          {t.button}
        </button>
        <p className="mono-label flex-count" aria-live="polite">
          Grips: {grips}
        </p>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useRef } from "react";
import { FaceDrawing } from "./Visuals";

/** A live-feeling Pi camera viewfinder: running timecode, REC light, a face box. */
export default function Viewfinder() {
  const tc = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !tc.current) return;
    let id = 0;
    let visible = false;
    const t0 = performance.now();
    const tick = () => {
      const t = (performance.now() - t0) / 1000;
      const f = Math.floor((t % 1) * 30);
      const s = Math.floor(t) % 60;
      const m = Math.floor(t / 60) % 60;
      if (tc.current) tc.current.textContent = `00:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}:${String(f).padStart(2, "0")}`;
      if (visible) id = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      cancelAnimationFrame(id);
      if (visible) id = requestAnimationFrame(tick);
    });
    io.observe(tc.current);
    return () => {
      io.disconnect();
      cancelAnimationFrame(id);
    };
  }, []);

  return (
    <div className="viewfinder" role="img" aria-label="A camera viewfinder drawing: a face with a red detection box, a REC light and a running timecode.">
      <span className="vf-corner vf-tl" />
      <span className="vf-corner vf-tr" />
      <span className="vf-corner vf-bl" />
      <span className="vf-corner vf-br" />
      <div className="vf-top">
        <span className="vf-rec">
          <span className="vf-dot" /> REC
        </span>
        <span ref={tc}>00:00:00:00</span>
      </div>
      <FaceDrawing />
      <div className="vf-box">
        <span>face</span>
      </div>
      <div className="vf-bottom">
        <span>IMX219 · MJPEG · LAN</span>
        <span>Wi-Fi → phone</span>
      </div>
    </div>
  );
}

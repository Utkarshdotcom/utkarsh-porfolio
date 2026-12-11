"use client";

import { useEffect, useState } from "react";
import { sheets } from "@/content/profile";

/** A drawing-sheet counter in the corner: "Sheet 03 / 09 · FDE Collective". */
export default function SheetCounter() {
  const [i, setI] = useState(0);
  const [on, setOn] = useState(false);

  useEffect(() => {
    const els = sheets.map((s) => document.getElementById(s.id)).filter(Boolean) as HTMLElement[];
    const contact = document.getElementById("contact");
    let raf = 0;
    const update = () => {
      raf = 0;
      const line = window.innerHeight * 0.35;
      let cur = 0;
      els.forEach((el, k) => {
        if (el.getBoundingClientRect().top <= line) cur = k;
      });
      setI(cur);
      const pastHero = window.scrollY > window.innerHeight * 0.8;
      const atEnd = contact ? contact.getBoundingClientRect().top < window.innerHeight * 0.9 : false;
      setOn(pastHero && !atEnd);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  const s = sheets[i];
  return (
    <div className="sheet-counter" data-on={on || undefined} aria-hidden="true">
      <span className="sc-n">
        Sheet {s.n} / 09
      </span>
      <span className="sc-name">{s.name}</span>
    </div>
  );
}

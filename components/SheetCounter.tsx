"use client";

import { useEffect, useState } from "react";
import { sheets } from "@/content/profile";

/**
 * A drawing-sheet counter in the margin: "Sheet 03 / 09 · FDE Collective".
 * Desktop only (it's hidden below 1200px, so it doesn't run there either).
 * Uses IntersectionObservers, so it does no work while scrolling between sections.
 */
export default function SheetCounter() {
  const [i, setI] = useState(0);
  const [on, setOn] = useState(false);

  useEffect(() => {
    const wide = window.matchMedia("(min-width: 1200px)");
    let observers: IntersectionObserver[] = [];

    const start = () => {
      observers.forEach((o) => o.disconnect());
      observers = [];
      if (!wide.matches) return;

      // the current sheet is whichever one crosses a line 35% down the screen
      const line = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (!e.isIntersecting) continue;
            const k = sheets.findIndex((s) => s.id === e.target.id);
            if (k >= 0) setI(k);
          }
        },
        { rootMargin: "-35% 0px -64% 0px" }
      );
      sheets.forEach((s) => {
        const el = document.getElementById(s.id);
        if (el) line.observe(el);
      });

      // shown between the end of the hero and the start of the contact sheet
      let inHero = true, atEnd = false;
      const vis = new IntersectionObserver((entries) => {
        for (const e of entries) {
          if (e.target.classList.contains("hero")) inHero = e.isIntersecting;
          else atEnd = e.isIntersecting;
        }
        setOn(!inHero && !atEnd);
      });
      const hero = document.querySelector(".hero");
      const contact = document.getElementById("contact");
      if (hero) vis.observe(hero);
      if (contact) vis.observe(contact);
      observers = [line, vis];
    };

    start();
    wide.addEventListener("change", start);
    return () => {
      wide.removeEventListener("change", start);
      observers.forEach((o) => o.disconnect());
    };
  }, []);

  const s = sheets[i];
  return (
    <div className="sheet-counter" data-on={on || undefined} aria-hidden="true">
      <span className="sc-n">Sheet {s.n} / 09</span>
      <span className="sc-name">{s.name}</span>
    </div>
  );
}

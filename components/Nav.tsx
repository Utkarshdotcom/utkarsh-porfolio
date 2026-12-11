"use client";

import { useEffect, useState } from "react";
import { nav, site } from "@/content/profile";

export default function Nav() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("menu-open", open);
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="nav" data-scrolled={scrolled || undefined} data-open={open || undefined}>
      <div className="wrap nav-inner">
        <a className="nav-mark" href="#top" aria-label={`${site.name}, back to top`}>
          <svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true">
            <circle cx="16" cy="16" r="14.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <path d="M10 9v9a6 6 0 0 0 12 0V9" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            <circle cx="22" cy="9" r="2.2" fill="var(--red)" />
          </svg>
          <span>{site.name}</span>
        </a>
        <nav aria-label="Sections">
          <ul className="nav-links">
            {nav.map((n, i) => (
              <li key={n.href}>
                <a href={n.href} onClick={() => setOpen(false)}>
                  <span className="nav-n" aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <button
          type="button"
          className="nav-toggle"
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? "Close" : "Index"}
        </button>
      </div>
      <div id="mobile-menu" className="nav-sheet" hidden={!open}>
        <ul>
          {nav.map((n, i) => (
            <li key={n.href}>
              <a href={n.href} onClick={() => setOpen(false)}>
                <span className="nav-n">{String(i + 1).padStart(2, "0")}</span>
                {n.label}
              </a>
            </li>
          ))}
        </ul>
        <p className="margin-note">pick a plate. any plate.</p>
      </div>
    </header>
  );
}

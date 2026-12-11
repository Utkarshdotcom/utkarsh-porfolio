import { about, hero } from "@/content/profile";
import { Orbits } from "./Bits";

/** A band of the six systems, sliding past. Decorative: the same list is a real nav in the hero. */
export function Marquee() {
  const items = hero.callouts.map((c) => c.label);
  const run = (key: string) => (
    <span className="marquee-run" key={key}>
      {items.map((t) => (
        <span key={t} className="marquee-item">
          {t}
          <i aria-hidden="true" />
        </span>
      ))}
    </span>
  );
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee-track">{[run("a"), run("b")]}</div>
    </div>
  );
}

/**
 * One of his questions, set huge. Each word lights up as it scrolls through the
 * middle of the screen (CSS scroll-driven animation; static where unsupported).
 */
export function Manifesto() {
  const q = about.questions[about.questions.length - 1];
  const words = q.split(" ");
  const n = words.length;
  return (
    <section className="manifesto" aria-labelledby="manifesto-q">
      <Orbits className="manifesto-orbits" rings={[90, 170, 250, 330]} labels={false} />
      <div className="wrap">
        <p className="mono-label manifesto-label">
          <span aria-hidden="true">Q.{String(about.questions.length).padStart(2, "0")}</span> One of my open questions
        </p>
        <h2 id="manifesto-q" className="manifesto-text">
          {words.map((w, i) => (
            <span key={i} className="mw" style={{ "--a": `${(i / n) * 36 + 14}%`, "--b": `${((i + 1) / n) * 36 + 16}%` } as React.CSSProperties}>
              {w}
              {i < n - 1 ? " " : ""}
            </span>
          ))}
        </h2>
      </div>
    </section>
  );
}

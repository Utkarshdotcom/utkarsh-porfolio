import { about, bench, contact, explorations, loves, notes, principles, site, work, type CaseStudy } from "@/content/profile";
import { HalftoneRule, Orbits, PlateHead, SectionHead, Todo } from "./Bits";
import { ArmDrawing, DotsVisual, FirebirdVisual, GlassesVisual, VaaniVisual } from "./Visuals";
import Triage from "./Triage";
import Flex from "./Flex";
import Viewfinder from "./Viewfinder";

/* ============================== Work ============================== */

function CaseVisual({ kind }: { kind: CaseStudy["visual"] }) {
  switch (kind) {
    case "dots":
      return <DotsVisual />;
    case "vaani":
      return <VaaniVisual />;
    case "fde":
      return <Triage />;
    case "glasses":
      return <GlassesVisual />;
    case "firebird":
      return <FirebirdVisual />;
  }
}

function Case({ c, index }: { c: CaseStudy; index: number }) {
  const flip = index % 2 === 1;
  return (
    <article id={c.id} className="case" data-flip={flip || undefined} aria-labelledby={`${c.id}-t`}>
      <span className="case-num" aria-hidden="true">
        {c.plate.replace(/\D/g, "")}
      </span>
      <PlateHead plate={c.plate} meta={c.meta} />
      <div className="case-grid">
        <div className="case-text">
          <h3 id={`${c.id}-t`} className="case-title display">
            {c.title}
          </h3>
          <p className="case-dek">{c.dek}</p>

          <div className="case-block">
            <p className="mono-label case-label">
              <span aria-hidden="true">A.</span> The problem
            </p>
            <p>{c.problem}</p>
          </div>

          <div className="case-block">
            <p className="mono-label case-label">
              <span aria-hidden="true">B.</span> What I did
            </p>
            {c.did.map((g, gi) => (
              <div key={gi} className="did-group">
                {g.heading ? <h4 className="did-head">{g.heading}</h4> : null}
                <ul className="did-list">
                  {g.items.map((it) => (
                    <li key={it}>{it}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {c.links?.length ? (
            <p className="case-links">
              {c.links.map((l) => (
                <a key={l.href} className="text-link" href={l.href} target="_blank" rel="noopener noreferrer">
                  {l.label} <span aria-hidden="true">↗</span>
                </a>
              ))}
            </p>
          ) : null}
        </div>

        <div className="case-visual">
          {c.note ? (
            <p className="margin-note case-note" aria-hidden="true">
              {c.note}
            </p>
          ) : null}
          <CaseVisual kind={c.visual} />
        </div>
      </div>

      <div className="case-block case-result">
        <p className="mono-label case-label">
          <span aria-hidden="true">C.</span> What happened
        </p>
        {c.stats.length ? (
          <dl className="stats">
            {c.stats.map((s) => (
              <div key={s.label} className="stat">
                <dt>{s.label}</dt>
                <dd className="display">{s.value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
        {c.outcome ? <p className="outcome">{c.outcome}</p> : null}
      </div>

      {c.id === "fde" ? (
        <div className="principles">
          <p className="mono-label case-label">The six principles</p>
          <ol>
            {principles.map((p) => (
              <li key={p.t}>
                <strong>{p.t}</strong> <span>{p.d}</span>
              </li>
            ))}
          </ol>
        </div>
      ) : null}
    </article>
  );
}

export function Work() {
  return (
    <section id="work" className="section" aria-labelledby="work-h">
      <Orbits className="work-orbits" rings={[110, 200, 290, 380]} />
      <div className="wrap">
        <SectionHead id="work-h" plate="Plates 01–05" title="Work" dek="Five things I built, start to finish. Each one is the problem, what I did, and what happened." />
        {work.map((c, i) => (
          <Case key={c.id} c={c} index={i} />
        ))}
      </div>
    </section>
  );
}

/* ============================== Bench ============================== */

export function Bench() {
  const [pi, ...rest] = bench.items;
  return (
    <section id="bench" className="section section--tint" aria-labelledby="bench-h">
      <div className="wrap">
        <SectionHead id="bench-h" plate="Plate 06" title={bench.title} dek={bench.dek} />
        <div className="bench-grid">
          <article className="bench-card bench-card--feature">
            <Viewfinder />
            <div>
              <h3 className="bench-name">{pi.name}</h3>
              <p>{pi.line}</p>
              <p className="bench-next">{pi.next}</p>
              <ul className="tags">
                {pi.tags.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
          </article>
          {rest.map((b) => (
            <article key={b.id} className="bench-card">
              <h3 className="bench-name">{b.name}</h3>
              <p>{b.line}</p>
              <ul className="tags">
                {b.tags.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ============================== Loves ============================== */

export function Loves() {
  return (
    <section id="loves" className="section" aria-labelledby="loves-h">
      <div className="wrap">
        <SectionHead id="loves-h" plate="Plate 07" title={loves.title} dek={loves.dek} />

        <div className="loves-grid">
          <article className="love love--robotics" aria-labelledby="rob-t">
            <p className="mono-label love-no">i.</p>
            <h3 id="rob-t" className="love-title">
              {loves.robotics.title}
            </h3>
            <p>{loves.robotics.body}</p>
            <ArmDrawing />
          </article>

          <article id="prosthetics" className="love love--prosthetics" aria-labelledby="pro-t">
            <p className="mono-label love-no">ii.</p>
            <h3 id="pro-t" className="love-title">
              {loves.prosthetics.title}
            </h3>
            <p>{loves.prosthetics.body}</p>
            <div className="toy-intro">
              <p className="mono-label">Try it · {loves.prosthetics.toy.title}</p>
              <p>{loves.prosthetics.toy.how}</p>
            </div>
            <Flex />
          </article>

          <article className="love love--art" aria-labelledby="art-t">
            <p className="mono-label love-no">iii.</p>
            <h3 id="art-t" className="love-title">
              {loves.art.title}
            </h3>
            <p>{loves.art.body}</p>
            <ul className="mediums">
              {loves.art.mediums.map((m, i) => (
                <li key={m.k}>
                  <MediumGlyph i={i} />
                  <span className="mono-label">{m.k}</span>
                  <span>{m.v}</span>
                </li>
              ))}
            </ul>
            <Todo ratio="16 / 7" className="todo-small">
              {loves.art.todo.replace(/^TODO:\s*/, "")}
            </Todo>
          </article>

          <article id="psychology" className="love love--psych" aria-labelledby="psy-t">
            <p className="mono-label love-no">iv.</p>
            <h3 id="psy-t" className="love-title">
              {loves.psychology.title}
            </h3>
            <p>{loves.psychology.body}</p>
            <ul className="whys">
              {loves.psychology.questions.map((q, i) => (
                <li key={q.q}>
                  <details>
                    <summary>
                      <span className="why-n mono-label">Q{i + 1}</span>
                      <span className="why-q">{q.q}</span>
                      <span className="why-plus" aria-hidden="true" />
                    </summary>
                    <p className="why-a">
                      {q.a}{" "}
                      <a className="text-link" href={q.href}>
                        See it <span aria-hidden="true">→</span>
                      </a>
                    </p>
                  </details>
                </li>
              ))}
            </ul>
          </article>
        </div>

        <p className="loves-connect">{loves.connect}</p>
      </div>
    </section>
  );
}

/** Small ink marks for the three mediums: a written line, a waveform, a viewfinder. */
function MediumGlyph({ i }: { i: number }) {
  return (
    <svg className="medium-glyph" viewBox="0 0 40 24" aria-hidden="true">
      {i === 0 && <path d="M2 16c4-6 6 4 10-2s5 3 9-1 5 2 8-1 5 1 9-2" />}
      {i === 1 && <path d="M2 12h4l2-6 3 12 3-16 3 20 3-14 3 8 2-4h13" />}
      {i === 2 && (
        <>
          <path d="M3 8V3h6M31 3h6v5M37 16v5h-6M9 21H3v-5" />
          <circle cx="20" cy="12" r="1.6" className="medium-dot" />
        </>
      )}
    </svg>
  );
}

/* ============================== Explorations ============================== */

export function Explorations() {
  const g = explorations.getFunded;
  const k = explorations.kitchen;
  return (
    <section id="explorations" className="section section--tint" aria-labelledby="exp-h">
      <div className="wrap">
        <SectionHead id="exp-h" plate="Plate 08" title={explorations.title} dek={explorations.dek} />

        <div className="exp-grid">
          <article id={g.id} className="exp" aria-labelledby="gf-t">
            <PlateHead plate="08.1" meta={g.meta} />
            <h3 id="gf-t" className="exp-title">
              {g.title}
            </h3>
            <p>{g.problem}</p>
            <p>{g.concept}</p>
            <div className="big-count">
              <span className="display">{g.count}</span>
              <span className="mono-label">{g.countLabel}</span>
            </div>
            <ul className="tags">
              {g.areas.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ul>
            <div className="table-scroll" role="region" aria-label="Three of the assumptions" tabIndex={0}>
              <table className="assume">
                <caption className="mono-label">Three of the 36</caption>
                <thead>
                  <tr>
                    <th scope="col">Must be true</th>
                    <th scope="col">Cheapest test</th>
                    <th scope="col">Pass mark</th>
                  </tr>
                </thead>
                <tbody>
                  {g.rows.map((r) => (
                    <tr key={r.a}>
                      <td>{r.a}</td>
                      <td>{r.t}</td>
                      <td>{r.p}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>

          <article id={k.id} className="exp" aria-labelledby="kt-t">
            <PlateHead plate="08.2" meta={k.meta} />
            <h3 id="kt-t" className="exp-title">
              {k.title}
            </h3>
            <p>{k.problem}</p>
            <p>{k.concept}</p>
            <p className="exp-edge">
              <span className="mono-label">The hidden advantage</span>
              {k.edge}
            </p>
            <ol className="funnel" aria-label="Who it is for">
              {k.funnel.map((f) => (
                <li key={f.n}>
                  <span className="display">{f.n}</span>
                  <span className="mono-label">{f.l}</span>
                </li>
              ))}
            </ol>
            <p className="funnel-flow">{k.flow}</p>
            <dl className="exp-notes">
              {k.notes.map((n) => (
                <div key={n.k}>
                  <dt className="mono-label">{n.k}</dt>
                  <dd>{n.v}</dd>
                </div>
              ))}
            </dl>
            <div className="pilot">
              <p>{k.pilot.what}</p>
              <ul>
                {k.pilot.checks.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </div>
          </article>
        </div>

        <aside className="exp-aside">
          <p className="mono-label">08.3 · {explorations.wearable.title}</p>
          <p>{explorations.wearable.body}</p>
        </aside>
      </div>
    </section>
  );
}

/* ============================== About ============================== */

export function About() {
  return (
    <section id="about" className="section" aria-labelledby="about-h">
      <div className="wrap">
        <SectionHead id="about-h" plate="Plate 09" title={about.title} />
        <div className="about-grid">
          <div className="about-portrait">
            <figure className="portrait">
              <img src={about.portrait.src} alt={about.portrait.alt} width={648} height={810} loading="lazy" decoding="async" />
              <figcaption className="mono-label">
                <span aria-hidden="true">fig.</span> {about.portrait.caption}
              </figcaption>
            </figure>
            <dl className="edu">
              <div>
                <dt className="mono-label">Studied</dt>
                <dd>
                  {about.education.degree}
                  <br />
                  {about.education.school}
                </dd>
              </div>
              <div>
                <dt className="mono-label">Years</dt>
                <dd>{about.education.years}</dd>
              </div>
              <div>
                <dt className="mono-label">Grade</dt>
                <dd>{about.education.grade}</dd>
              </div>
              <div>
                <dt className="mono-label">Based in</dt>
                <dd>{site.place}</dd>
              </div>
            </dl>
          </div>
          <div className="about-text">
            {about.bio.map((p, i) => (
              <p key={i} className={i === 0 ? "about-lead" : undefined}>
                {p}
              </p>
            ))}
            <blockquote className="philosophy">
              <p>{about.philosophy}</p>
            </blockquote>
            <h3 className="mono-label about-sub">Questions I keep asking</h3>
            <ol className="questions">
              {about.questions.map((q) => (
                <li key={q}>{q}</li>
              ))}
            </ol>
          </div>
        </div>

        <div className="timeline-wrap">
          <h3 className="mono-label about-sub">Timeline</h3>
          <ol className="timeline">
            {about.timeline.map((t) => (
              <li key={t.when + t.what}>
                <span className="tl-when mono-label">{t.when}</span>
                <span className="tl-what">{t.what}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

/* ============================== Notes ============================== */

export function Notes() {
  return (
    <section id="notes" className="section section--tight" aria-labelledby="notes-h">
      <div className="wrap">
        <div className="notes-row">
          <div>
            <PlateHead plate="Appendix" />
            <h2 id="notes-h" className="display notes-title">
              {notes.title}
            </h2>
            <p className="section-dek">{notes.dek}</p>
          </div>
          <ul className="notes-list">
            {notes.items.map((n) => (
              <li key={n.title}>
                <Todo>
                  <strong>{n.title.replace(/^TODO:\s*/, "")}</strong> — {n.hint}
                </Todo>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ============================== Contact ============================== */

export function Contact() {
  return (
    <footer id="contact" className="contact" aria-labelledby="contact-h">
      <HalftoneRule />
      <Orbits className="contact-orbits" />
      <div className="wrap">
        <PlateHead plate="End of sheet" meta={`${site.place} · 2026`} />
        <h2 id="contact-h" className="display contact-title">
          {contact.title.split(" ").slice(0, -1).join(" ")} <em>{contact.title.split(" ").slice(-1)[0].replace(".", "")}</em>.
        </h2>
        <p className="contact-sub">{contact.sub}</p>
        <ul className="contact-links">
          {contact.links.map((l) => (
            <li key={l.label}>
              <a href={l.href} target={l.href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer">
                <span className="mono-label">{l.label}</span>
                <span className="contact-v">{l.value}</span>
                <span className="contact-arrow" aria-hidden="true">
                  ↗
                </span>
              </a>
            </li>
          ))}
        </ul>
        <div className="colophon">
          <p className="margin-note">{contact.footer}</p>
          <p className="mono-label">
            © 2026 {site.name} · Drawn in code · Archivo, IBM Plex Mono, Caveat
          </p>
        </div>
      </div>
    </footer>
  );
}

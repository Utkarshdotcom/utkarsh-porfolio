"use client";

import { useState } from "react";
import { triage } from "@/content/profile";

type Lane = (typeof triage.lanes)[number]["id"];

export default function Triage() {
  const [i, setI] = useState(0);
  const [trust, setTrust] = useState(3);
  const [right, setRight] = useState(0);
  const [last, setLast] = useState<null | { ok: boolean; why: string; lane: Lane }>(null);

  const total = triage.tickets.length;
  const done = i >= total || (trust <= 0 && !last);
  const ticket = triage.tickets[Math.min(i, total - 1)];

  const choose = (lane: Lane) => {
    if (last || done) return;
    const ok = lane === ticket.answer;
    setLast({ ok, why: ticket.why, lane });
    if (ok) setRight((r) => r + 1);
    else setTrust((t) => t - 1);
  };
  const next = () => {
    setLast(null);
    if (trust > 0) setI((n) => n + 1);
  };
  const reset = () => {
    setI(0);
    setTrust(3);
    setRight(0);
    setLast(null);
  };

  const level = right >= 6 ? "Expert" : right >= 4 ? "Builder" : "Curious";

  return (
    <div className="triage" aria-labelledby="triage-t">
      <div className="triage-top">
        <p id="triage-t" className="mono-label">
          Triage · a taste of Deployment Day
        </p>
        <p className="triage-meter" aria-label={`Customer trust ${trust} of 3`}>
          <span className="mono-label">Trust</span>
          {[0, 1, 2].map((k) => (
            <span key={k} className="trust-pip" data-on={k < trust || undefined} aria-hidden="true" />
          ))}
        </p>
      </div>

      {!done ? (
        <>
          <p className="triage-count mono-label">
            Ticket {String(i + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
          </p>
          <div className="ticket" data-state={last ? (last.ok ? "ok" : "bad") : undefined} key={i}>
            <span className="ticket-id mono-label">LGX-{140 + i * 7}</span>
            <p className="ticket-text">{ticket.text}</p>
          </div>
          <div className="lanes" role="group" aria-label="Sort this ticket">
            {triage.lanes.map((l) => (
              <button
                key={l.id}
                type="button"
                className="lane"
                data-picked={last?.lane === l.id || undefined}
                data-answer={last && ticket.answer === l.id ? true : undefined}
                onClick={() => choose(l.id)}
                disabled={!!last}
              >
                <span className="lane-label">{l.label}</span>
                <span className="lane-hint">{l.hint}</span>
              </button>
            ))}
          </div>
          <div className="triage-feedback" aria-live="polite">
            {last ? (
              <>
                <p>
                  <strong>{last.ok ? "Good call." : "Hmm. Not quite."}</strong> {last.why}
                </p>
                <button type="button" className="btn btn--ink" onClick={next} autoFocus>
                  {trust <= 0 ? "Uh oh" : i + 1 >= total ? "See my level" : "Next ticket"} <span aria-hidden="true">→</span>
                </button>
              </>
            ) : (
              <p className="triage-hint">{triage.intro}</p>
            )}
          </div>
        </>
      ) : (
        <div className="triage-end" aria-live="polite">
          {trust <= 0 ? (
            <>
              <p className="display triage-level">Churned.</p>
              <p>The customer stopped trusting you. In the real game, that ends it too.</p>
            </>
          ) : (
            <>
              <p className="mono-label">
                {right} / {total} right · your level
              </p>
              <p className="display triage-level">{level}</p>
              <p>{triage.outro}</p>
            </>
          )}
          <button type="button" className="btn btn--line" onClick={reset}>
            Play again
          </button>
        </div>
      )}
    </div>
  );
}

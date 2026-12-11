import type { ReactNode } from "react";

/** A dashed slot for an asset that doesn't exist yet. Clearly marked so nobody ships it by mistake. */
export function Todo({ children, ratio, className = "" }: { children: ReactNode; ratio?: string; className?: string }) {
  return (
    <div className={`todo ${className}`} style={ratio ? { aspectRatio: ratio } : undefined} role="note">
      <span className="todo-tag">TODO</span>
      <span className="todo-text">{children}</span>
    </div>
  );
}

export function PlateHead({ plate, meta }: { plate: string; meta?: string }) {
  return (
    <div className="plate-head">
      <span className="mono-label plate-no">{plate}</span>
      <span className="plate-rule" aria-hidden="true" />
      {meta ? <span className="mono-label plate-meta">{meta}</span> : null}
    </div>
  );
}

export function SectionHead({ id, plate, title, dek }: { id: string; plate: string; title: string; dek?: string }) {
  return (
    <header className="section-head">
      <PlateHead plate={plate} />
      <h2 id={id} className="display section-title">
        {title}
      </h2>
      {dek ? <p className="section-dek">{dek}</p> : null}
    </header>
  );
}

/**
 * Concentric orbit rings with a crosshair: the technical-drawing backdrop.
 * Pure decoration; the parent decides where it sits and how it moves.
 */
export function Orbits({ className = "", rings = [120, 210, 300, 390, 480], labels = true }: { className?: string; rings?: number[]; labels?: boolean }) {
  const R = rings[rings.length - 1];
  return (
    <svg className={`orbits ${className}`} viewBox={`${-R - 20} ${-R - 20} ${(R + 20) * 2} ${(R + 20) * 2}`} aria-hidden="true" focusable="false">
      <g className="orbits-rings">
        {rings.map((r) => (
          <circle key={r} r={r} />
        ))}
      </g>
      <g className="orbits-axes">
        <line x1={-R - 20} x2={R + 20} y1={0} y2={0} />
        <line y1={-R - 20} y2={R + 20} x1={0} x2={0} />
        <line x1={-R * 0.7} y1={-R * 0.7} x2={R * 0.7} y2={R * 0.7} strokeDasharray="2 8" />
      </g>
      {labels ? (
        <g className="orbits-labels">
          {rings.slice(1).map((r, i) => (
            <text key={r} x={r + 6} y={-6}>
              ({String((i + 1) * 90).padStart(3, "0")}°)
            </text>
          ))}
        </g>
      ) : null}
      <circle className="orbits-dot" cx={Math.round(rings[1] * Math.cos(2.3))} cy={Math.round(rings[1] * Math.sin(2.3))} r={7} />
    </svg>
  );
}

/** A band of halftone dots that fades out: the seam between two sections. */
export function HalftoneRule({ flip = false }: { flip?: boolean }) {
  return <div className={`halftone-rule${flip ? " halftone-rule--flip" : ""}`} aria-hidden="true" />;
}

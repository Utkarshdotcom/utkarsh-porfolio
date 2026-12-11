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

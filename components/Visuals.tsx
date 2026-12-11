
/* Every drawing here is hand-built SVG: ink strokes, one red. */

const INK = "var(--ink)";
const RED = "var(--red)";

/* ---------------- Plate 01: Dots + Sketch Walk ---------------- */
export function DotsVisual() {
  return (
    <div className="vis vis-dots">
      <div className="phone">
        <div className="phone-notch" aria-hidden="true" />
        <img
          className="phone-screen"
          src="/work/dots-map.webp"
          width={903}
          height={2000}
          loading="lazy"
          decoding="async"
          alt="The Dots home screen: a map of Pune with vibe cards for trekking, soccer and volleyball pinned near Vetal Tekdi, a search bar for vibes, and a plus button to start one."
        />
      </div>
      <figure className="route-card">
        <svg viewBox="0 0 320 380" role="img" aria-labelledby="route-t">
          <title id="route-t">A sketched city map with a dotted walking route and four day markers: Sketch Walk.</title>
          {/* city blocks, loosely drawn */}
          <g fill="none" stroke={INK} strokeWidth="1.2" strokeLinejoin="round">
            <path d="M22 30 L118 26 L121 102 L25 106 Z" />
            <path d="M140 24 L224 22 L226 96 L143 99 Z" />
            <path d="M246 22 L300 24 L298 140 L248 138 Z" />
            <path d="M24 128 L96 126 L98 214 L26 216 Z" />
            <path d="M118 124 L226 120 L224 200 L120 204 Z" />
            <path d="M26 238 L132 234 L134 354 L28 356 Z" />
            <path d="M154 226 L224 224 L226 290 L156 292 Z" />
            <path d="M246 162 L298 160 L300 356 L250 358 Z" />
            <path d="M156 314 L226 312 L228 356 L158 358 Z" />
          </g>
          {/* hatching in two blocks, like pencil shade */}
          <g stroke={INK} strokeWidth="0.6" opacity="0.5">
            {Array.from({ length: 9 }, (_, i) => (
              <line key={i} x1={124 + i * 11} y1={128} x2={124 + i * 11 - 8} y2={198} />
            ))}
            {Array.from({ length: 6 }, (_, i) => (
              <line key={"b" + i} x1={252 + i * 8} y1={166} x2={252 + i * 8 - 6} y2={350} />
            ))}
          </g>
          {/* route */}
          <path
            className="route-path"
            d="M40 118 C 80 116, 104 112, 108 160 S 112 222, 140 222 S 232 214, 236 160 S 236 112, 236 110 S 240 300, 238 300 S 150 306, 142 330"
            fill="none"
            stroke={RED}
            strokeWidth="2.2"
            strokeDasharray="1 7"
            strokeLinecap="round"
          />
          {[
            [40, 118, "1"],
            [140, 222, "2"],
            [236, 128, "3"],
            [142, 330, "4"],
          ].map(([x, y, n]) => (
            <g key={n as string}>
              <circle cx={x as number} cy={y as number} r="11" fill="var(--paper)" stroke={RED} strokeWidth="1.6" />
              <text x={x as number} y={(y as number) + 4} textAnchor="middle" className="svg-mono" fill={RED}>
                {n}
              </text>
            </g>
          ))}
        </svg>
        <figcaption className="route-legend">
          <span className="mono-label">Sketch Walk</span>
          <span className="margin-note">4 days · 500 sketchers · I was there for all of it</span>
        </figcaption>
      </figure>
    </div>
  );
}

/* ---------------- Plate 02: Vaani voice agent ---------------- */
function seeded(n: number) {
  // deterministic pseudo-random so server and client agree
  let s = 7;
  return Array.from({ length: n }, () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  });
}

export function VaaniVisual() {
  const r = seeded(120);
  // two speakers alternate: agent (ink) and caller (red); a gap = silence
  const turns = [
    { from: 0, to: 26, who: "agent" },
    { from: 30, to: 52, who: "caller" },
    { from: 54, to: 70, who: "agent" },
    { from: 66, to: 78, who: "caller" }, // overlap: an interruption
    { from: 82, to: 118, who: "agent" },
  ];
  const whoAt = (i: number) => {
    const t = [...turns].reverse().find((t) => i >= t.from && i <= t.to);
    return t?.who;
  };
  return (
    <div className="vis vis-vaani">
      <figure className="call-sheet">
        <div className="call-sheet-head">
          <span className="mono-label">Anatomy of a call</span>
          <span className="mono-label">Hinglish · WebRTC via LiveKit</span>
        </div>
        <svg viewBox="0 0 480 120" role="img" aria-labelledby="wave-t">
          <title id="wave-t">A call waveform: agent and caller take turns, with one interruption where both speak at once.</title>
          <line x1="0" y1="60" x2="480" y2="60" stroke={INK} strokeWidth="0.6" opacity="0.4" />
          {(["agent", "caller"] as const).map((who) => (
            <path
              key={who}
              fill={who === "caller" ? RED : INK}
              d={r
                .map((v, i) => {
                  if (whoAt(i) !== who) return "";
                  const h = 6 + v * 44 * (who === "caller" ? 0.85 : 1);
                  return `M${i * 4} ${(60 - h / 2).toFixed(1)}h2v${h.toFixed(1)}h-2z`;
                })
                .join("")}
            />
          ))}
          <g className="svg-mono" fill={INK}>
            <text x="0" y="114">agent</text>
            <text x="120" y="114" fill={RED}>caller</text>
            <text x="262" y="12">interrupt ↓</text>
          </g>
        </svg>
      </figure>

      <figure className="pipeline">
        <svg viewBox="0 0 480 230" role="img" aria-labelledby="pipe-t">
          <title id="pipe-t">
            System diagram: the caller talks to the Vaani agent, which calls three tools on a FastAPI service; call events go through an HMAC-verified,
            de-duplicated webhook into the lender’s systems.
          </title>
          <defs>
            <marker id="arr" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto">
              <path d="M0 0 L8 4 L0 8 z" fill={INK} />
            </marker>
          </defs>
          <g fill="none" stroke={INK} strokeWidth="1.3">
            <rect x="8" y="20" width="96" height="56" />
            <rect x="150" y="10" width="176" height="76" />
            <rect x="372" y="20" width="100" height="56" />
            <rect x="150" y="150" width="176" height="62" strokeDasharray="0" />
            <rect x="372" y="150" width="100" height="62" />
            <line x1="104" y1="48" x2="146" y2="48" markerEnd="url(#arr)" />
            <line x1="326" y1="48" x2="368" y2="48" markerEnd="url(#arr)" />
            <line x1="238" y1="86" x2="238" y2="146" markerEnd="url(#arr)" />
            <line x1="326" y1="181" x2="368" y2="181" markerEnd="url(#arr)" />
          </g>
          <g stroke={INK} strokeWidth="0.8" fill="none" opacity="0.7">
            <rect x="160" y="44" width="46" height="30" />
            <rect x="215" y="44" width="46" height="30" />
            <rect x="270" y="44" width="46" height="30" />
          </g>
          <g className="svg-mono" fill={INK}>
            <text x="56" y="52" textAnchor="middle">caller</text>
            <text x="238" y="32" textAnchor="middle">Vaani agent</text>
            <text x="183" y="63" textAnchor="middle">ASR</text>
            <text x="238" y="63" textAnchor="middle">LLM</text>
            <text x="293" y="63" textAnchor="middle">TTS</text>
            <text x="422" y="44" textAnchor="middle">FastAPI</text>
            <text x="422" y="60" textAnchor="middle">3 tools</text>
            <text x="238" y="176" textAnchor="middle">webhook receiver</text>
            <text x="238" y="194" textAnchor="middle" fill={RED}>HMAC · de-dup</text>
            <text x="422" y="176" textAnchor="middle">lender</text>
            <text x="422" y="194" textAnchor="middle">systems</text>
          </g>
          <g className="svg-mono" fill={RED}>
            <text x="334" y="102">promise ≤ 7 days,</text>
            <text x="334" y="116">enforced in code</text>
          </g>
        </svg>
      </figure>
    </div>
  );
}

/* ---------------- Plate 04: AR smart glasses, exploded ---------------- */
export function GlassesVisual() {
  const parts = [
    { n: 1, label: "Frame", y: 0 },
    { n: 2, label: "Birdbath / waveguide optics", y: 1 },
    { n: 3, label: "Micro-display", y: 2 },
    { n: 4, label: "ARM Cortex-A53 compute", y: 3 },
    { n: 5, label: "Camera · LiDAR · sensors", y: 4 },
  ];
  return (
    <div className="vis vis-glasses">
      <figure className="exploded">
        <svg viewBox="0 0 480 440" role="img" aria-labelledby="ex-t">
          <title id="ex-t">
            Exploded view of the AR smart glasses prototype: frame, optics, display, compute board, and camera, LiDAR and sensors, stacked with numbered callouts.
          </title>
          {/* axis line through the stack */}
          <line x1="190" y1="20" x2="190" y2="420" stroke={INK} strokeWidth="0.7" strokeDasharray="10 4 2 4" opacity="0.6" />
          <g className="ex-layer" style={{ ["--i" as string]: 0 }}>
            {/* frame: two rims and a bridge in light perspective */}
            <g fill="none" stroke={INK} strokeWidth="1.5">
              <path d="M60 64 q0 -30 50 -30 h50 q22 0 22 24 v8 q0 30 -42 30 h-42 q-38 0 -38 -32z" />
              <path d="M198 58 q0 -24 22 -24 h50 q50 0 50 30 q0 32 -38 32 h-42 q-42 0 -42 -30z" />
              <path d="M182 52 q8 -8 16 0" />
              <path d="M60 52 L22 44 M320 52 L358 44" />
            </g>
          </g>
          <g className="ex-layer" style={{ ["--i" as string]: 1 }}>
            <g fill="none" stroke={INK} strokeWidth="1.2">
              <path d="M96 128 l40 -16 l40 16 l-40 16z" />
              <path d="M96 128 v14 l40 16 v-14" />
              <path d="M176 128 v14 l-40 16" />
              <path d="M124 122 q12 -10 24 0" stroke={RED} />
            </g>
          </g>
          <g className="ex-layer" style={{ ["--i" as string]: 2 }}>
            <g fill="none" stroke={INK} strokeWidth="1.2">
              <path d="M110 206 l46 -14 l46 14 l-46 14z" />
              <path d="M110 206 v6 l46 14 l46 -14 v-6" />
            </g>
            <path d="M128 204 l28 -8 l28 8 l-28 8z" fill={RED} opacity="0.18" />
          </g>
          <g className="ex-layer" style={{ ["--i" as string]: 3 }}>
            <g fill="none" stroke={INK} strokeWidth="1.2">
              <path d="M96 282 l94 -24 l94 24 l-94 24z" />
              <path d="M96 282 v8 l94 24 l94 -24 v-8" />
              <path d="M170 280 l20 -6 l20 6 l-20 6z" stroke={RED} />
            </g>
            <g stroke={INK} strokeWidth="0.6" opacity="0.6">
              <path d="M120 284 l30 -8 M128 288 l22 -6 M232 276 l26 7 M226 280 l26 7" />
            </g>
          </g>
          <g className="ex-layer" style={{ ["--i" as string]: 4 }}>
            <g fill="none" stroke={INK} strokeWidth="1.2">
              <circle cx="150" cy="366" r="14" />
              <circle cx="150" cy="366" r="6" />
              <rect x="186" y="354" width="40" height="24" />
              <path d="M196 366 h20" stroke={RED} />
              <rect x="244" y="358" width="18" height="16" />
            </g>
          </g>
          {/* numbered leaders */}
          <g stroke={INK} strokeWidth="0.9" fill="none">
            {parts.map((p) => {
              const y = [50, 130, 206, 282, 366][p.y];
              return <path key={p.n} d={`M${[330, 186, 210, 290, 270][p.y]} ${y} L380 ${y}`} />;
            })}
          </g>
          {parts.map((p) => {
            const y = [50, 130, 206, 282, 366][p.y];
            return (
              <g key={p.n}>
                <circle cx="392" cy={y} r="10" fill="var(--paper)" stroke={RED} strokeWidth="1.4" />
                <text x="392" y={y + 4} textAnchor="middle" className="svg-mono" fill={RED}>
                  {p.n}
                </text>
              </g>
            );
          })}
        </svg>
        <figcaption>
          <ol className="ex-legend">
            {parts.map((p) => (
              <li key={p.n}>
                <span className="mono-label">{String(p.n).padStart(2, "0")}</span> {p.label}
              </li>
            ))}
          </ol>
        </figcaption>
      </figure>
      <figure className="cad-card">
        <div className="cad-head">
          <span className="mono-label">CAD model · the frame</span>
          <span className="mono-label">from the build</span>
        </div>
        <img
          src="/work/ar-glasses-cad.jpg"
          width={637}
          height={631}
          loading="lazy"
          decoding="async"
          alt="CAD model of the AR glasses frame: a grey frame with two lens openings and a box-shaped housing built into one temple near the hinge."
        />
      </figure>
    </div>
  );
}

/* ---------------- Plate 05: FirebirdVR ---------------- */
export function FirebirdVisual() {
  return (
    <div className="vis vis-firebird">
      <figure className="dotfield">
        <div className="dotfield-head">
          <span className="mono-label">Creators on the platform</span>
          <span className="mono-label">200 shown · 1 dot each</span>
        </div>
        <svg viewBox="0 0 400 200" role="img" aria-labelledby="df-t">
          <title id="df-t">A grid of 200 dots, one per creator, grown from zero.</title>
          <defs>
            <pattern id="dotpat" width="20" height="20" patternUnits="userSpaceOnUse">
              <circle cx="10" cy="10" r="5.2" fill={INK} />
            </pattern>
          </defs>
          <rect x="0" y="0" width="400" height="200" fill="url(#dotpat)" />
          <circle cx="10" cy="10" r="5.2" fill={RED} />
        </svg>
        <div className="dotfield-head">
          <span className="mono-label">College MOUs</span>
          <span className="mono-label">30</span>
        </div>
        <svg viewBox="0 0 400 22" role="img" aria-label="30 squares, one per college partnership.">
          <path
            fill="none"
            stroke={INK}
            strokeWidth="1.3"
            d={Array.from({ length: 30 }, (_, i) => `M${(1 + i * 13.3).toFixed(1)} 4h9v14h-9z`).join("")}
          />
        </svg>
      </figure>
      <figure className="role-line">
        <svg viewBox="0 0 400 70" role="img" aria-labelledby="rl-t">
          <title id="rl-t">2025 timeline: Unity Developer Intern from January to March, Product Owner from April to December.</title>
          <line x1="10" y1="34" x2="390" y2="34" stroke={INK} strokeWidth="1" />
          {Array.from({ length: 12 }, (_, i) => (
            <line key={i} x1={10 + i * 34.5} y1="28" x2={10 + i * 34.5} y2="40" stroke={INK} strokeWidth="1" />
          ))}
          <rect x="10" y="28" width="103.5" height="12" fill="none" stroke={INK} strokeWidth="1.6" />
          <rect x="113.5" y="28" width="276.5" height="12" fill={RED} />
          <g className="svg-mono" fill={INK}>
            <text x="10" y="18">Intern · Jan–Mar</text>
            <text x="116" y="62" fill={RED}>Product Owner · Apr–Dec 2025</text>
          </g>
        </svg>
      </figure>
    </div>
  );
}

/* ---------------- Loves: a robot arm, drafted ---------------- */
export function ArmDrawing() {
  return (
    <svg className="arm" viewBox="0 0 360 300" role="img" aria-labelledby="arm-t">
      <title id="arm-t">A technical drawing of a three-joint robot arm with angle and length dimensions.</title>
      <g fill="none" stroke={INK} strokeWidth="1.4" strokeLinejoin="round">
        <path d="M40 270 h120 M60 270 v-22 h80 v22" />
        <circle cx="100" cy="236" r="14" />
        <path d="M92 224 L170 120 L186 132 L108 236" />
        <circle cx="178" cy="126" r="12" />
        <path d="M180 114 L282 90 L286 108 L184 138" />
        <circle cx="284" cy="99" r="9" />
        <path d="M292 92 l22 -16 M292 106 l22 16" />
        <path d="M314 76 l10 6 M314 122 l10 -6" />
      </g>
      <g fill={RED}>
        <circle cx="100" cy="236" r="3.5" />
        <circle cx="178" cy="126" r="3.5" />
        <circle cx="284" cy="99" r="3" />
      </g>
      {/* dimension lines */}
      <g stroke={INK} strokeWidth="0.7" fill="none" opacity="0.8">
        <path d="M140 236 A40 40 0 0 0 124 206" stroke={RED} />
        <path d="M218 126 A40 40 0 0 0 212 106" stroke={RED} />
        <path d="M40 286 h120 M40 280 v12 M160 280 v12" />
        <path d="M64 196 L142 92 M60 192 l8 8 M138 88 l8 8" strokeDasharray="3 3" />
      </g>
      <g className="svg-mono" fill={INK}>
        <text x="146" y="236" fill={RED}>θ₁</text>
        <text x="222" y="114" fill={RED}>θ₂</text>
        <text x="88" y="300">base</text>
        <text x="74" y="140">L₁</text>
        <text x="298" y="70">end effector</text>
      </g>
    </svg>
  );
}

/* ---------------- Loves: art, a loose sketch ---------------- */
export function SketchDrawing() {
  return (
    <svg className="sketch" viewBox="0 0 360 220" role="img" aria-labelledby="sk-t">
      <title id="sk-t">A loose ink sketch of a street: rooflines, a tree and a lamppost, the kind of drawing urban sketchers make on location.</title>
      <g fill="none" stroke={INK} strokeLinecap="round" strokeLinejoin="round">
        <path strokeWidth="1.6" d="M6 196 C 90 192, 250 200, 354 194" />
        <path strokeWidth="1.3" d="M20 196 V92 L58 64 L98 92 V196" />
        <path strokeWidth="1" d="M18 94 L60 62 L100 94" />
        <path strokeWidth="1.3" d="M98 196 V110 H170 V196" />
        <path strokeWidth="1.3" d="M170 196 V70 Q 200 48 232 70 V196" />
        <path strokeWidth="1" d="M186 196 V150 Q 201 136 216 150 V196" />
        <path strokeWidth="1" d="M36 120 h20 v24 h-20z M68 120 h18 v24 h-18z M110 128 h18 v18 h-18z M140 128 h18 v18 h-18z M182 92 h14 v20 h-14z M206 92 h14 v20 h-14z" />
        <path strokeWidth="1.2" d="M276 196 V128 M276 128 C 240 126, 244 84, 270 82 C 266 58, 312 52, 312 80 C 338 80, 336 124, 302 126 C 296 132, 284 130, 276 128" />
        <path strokeWidth="1.2" d="M330 196 V100 M322 100 h16 M324 100 l6 -10 l6 10" />
        <path strokeWidth="0.6" opacity="0.6" d="M24 170 l12 -14 M30 176 l14 -16 M104 176 l12 -12 M112 182 l14 -14 M174 172 l10 -10 M178 180 l12 -12" />
      </g>
      <path d="M190 40 q30 -20 60 -4 q20 -16 40 2" fill="none" stroke={RED} strokeWidth="1.2" strokeLinecap="round" />
      <text x="250" y="24" className="svg-hand" fill={RED}>
        drawn on location
      </text>
    </svg>
  );
}

/* ---------------- Bench: Pi camera viewfinder ---------------- */
export function FaceDrawing() {
  return (
    <svg viewBox="0 0 200 150" aria-hidden="true" className="vf-face">
      <g fill="none" stroke="var(--paper)" strokeWidth="1.4" strokeLinecap="round" opacity="0.85">
        <path d="M100 26 C 70 26, 62 54, 64 78 C 66 104, 82 120, 100 120 C 118 120, 134 104, 136 78 C 138 54, 130 26, 100 26 Z" />
        <path d="M82 70 q6 -4 12 0 M106 70 q6 -4 12 0" />
        <path d="M100 76 v16 l-5 4" />
        <path d="M88 104 q12 7 24 0" />
        <path d="M60 150 C 64 128, 84 124, 100 124 C 116 124, 136 128, 140 150" />
      </g>
    </svg>
  );
}

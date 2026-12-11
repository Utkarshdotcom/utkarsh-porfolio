/**
 * The builder's hand: one bionic hand, two states, on paper.
 *
 *  - "Built" : a lit solid model, printed as halftone ink dots by a screen-space shader.
 *  - "Drawn" : a grid wireframe in ink, hidden lines removed.
 *
 * A scan plane divides the two; scroll moves it. Between interactions the hand
 * behaves like a hand: a natural resting curl, slow drift, breathing, and the odd
 * small gesture. Everything is made from primitives in code (no model file).
 * Loaded lazily; nothing here runs on the server.
 */
import {
  AmbientLight,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  Color,
  CylinderGeometry,
  DirectionalLight,
  Euler,
  Group,
  Light,
  Line,
  LineBasicMaterial,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  OrthographicCamera,
  PerspectiveCamera,
  Plane,
  PlaneGeometry,
  Raycaster,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  WebGLRenderTarget,
  WebGLRenderer,
} from "three";
import { LineSegments2 } from "three/examples/jsm/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/examples/jsm/lines/LineSegmentsGeometry.js";
import { LineMaterial } from "three/examples/jsm/lines/LineMaterial.js";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";

export type Part = "thumb" | "index" | "middle" | "ring" | "pinky" | "palm";
type FingerName = Exclude<Part, "palm">;
const FINGERS: FingerName[] = ["thumb", "index", "middle", "ring", "pinky"];

const L_SOLID = 1; // rendered into the halftone target
const L_WIRE = 2; // drawn straight to screen

export type HandOptions = {
  reducedMotion: boolean;
  compact: boolean; // small screens: re-frame the camera, lighter render
  ink: string; // CSS colours, read from the page's tokens
  accent: string;
};

export type Point2 = { x: number; y: number };

export type HandApi = {
  /** Resolves once shaders are compiled and the first frame is drawn. */
  ready: Promise<void>;
  setGrip(on: boolean): void;
  point(part: Part | null): void;
  setPointer(x: number, y: number): void; // -1..1, whole window (hand turns to follow)
  /** Pointer over the canvas, CSS px, or null when it leaves. Hovering a finger makes it move. */
  hover(x: number | null, y?: number): void;
  onHover(cb: (part: Part | null) => void): void;
  /** 0 = drawn, 1 = built. Usually scroll progress through the hero. */
  setProgress(p: number): void;
  /** Screen positions of the fingertips and palm chip, CSS px within the canvas. Reused object. */
  anchors(): Readonly<Record<Part, Point2>>;
  /** Where the scan plane crosses the canvas (CSS px) and how built the hand is (0..1). */
  scan(): { x: number; built: number };
  grip(): number; // average finger curl, 0..1
  resize(): void;
  setActive(on: boolean): void;
  onFrame(cb: () => void): void;
  snapshot(): string;
  dispose(): void;
};

type Finger = {
  name: FingerName;
  base: Group;
  rz: number; // base splay
  joints: Group[]; // 3 pivots: knuckle, middle, tip
  tip: Object3D;
  rest: number; // natural resting curl
  splay: number; // how far it fans out when open
  curl: number;
  vel: number;
  target: number;
  tendon: Line;
};

/* ------------------------------------------------------------------ geometry */

/**
 * Grid wireframe: every triangle edge except quad diagonals and flat cap spokes.
 * An edge goes if all faces sharing it lie in one plane and it is the longest
 * side of one of them. Results are cached by geometry key.
 */
const wireCache = new Map<string, Float32Array>();
function quadWire(src: BufferGeometry, key: string): Float32Array {
  const hit = wireCache.get(key);
  if (hit) return hit;
  const g = new BufferGeometry();
  g.setAttribute("position", src.getAttribute("position"));
  if (src.index) g.setIndex(src.index);
  const m = mergeVertices(g, 1e-4);
  const pos = m.getAttribute("position") as BufferAttribute;
  const idx = m.index!;
  const P = pos.array as Float32Array;
  const edges = new Map<number, { a: number; b: number; nx: number; ny: number; nz: number; flat: boolean; faces: number; longest: boolean }>();
  const n = pos.count;
  for (let t = 0; t < idx.count; t += 3) {
    const v0 = idx.getX(t), v1 = idx.getX(t + 1), v2 = idx.getX(t + 2);
    const ax = P[v1 * 3] - P[v0 * 3], ay = P[v1 * 3 + 1] - P[v0 * 3 + 1], az = P[v1 * 3 + 2] - P[v0 * 3 + 2];
    const bx = P[v2 * 3] - P[v0 * 3], by = P[v2 * 3 + 1] - P[v0 * 3 + 1], bz = P[v2 * 3 + 2] - P[v0 * 3 + 2];
    let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
    const nl = Math.hypot(nx, ny, nz);
    if (nl < 1e-9) continue;
    nx /= nl; ny /= nl; nz /= nl;
    const vs = [v0, v1, v2];
    const len = (i: number, j: number) => Math.hypot(P[i * 3] - P[j * 3], P[i * 3 + 1] - P[j * 3 + 1], P[i * 3 + 2] - P[j * 3 + 2]);
    const lens = [len(v0, v1), len(v1, v2), len(v2, v0)];
    const max = Math.max(lens[0], lens[1], lens[2]);
    for (let k = 0; k < 3; k++) {
      const a = Math.min(vs[k], vs[(k + 1) % 3]), b = Math.max(vs[k], vs[(k + 1) % 3]);
      const key2 = a * n + b;
      const e = edges.get(key2);
      if (!e) edges.set(key2, { a, b, nx, ny, nz, flat: true, faces: 1, longest: lens[k] >= max - 1e-5 });
      else {
        e.faces++;
        if (e.nx * nx + e.ny * ny + e.nz * nz < 0.9995) e.flat = false;
        if (lens[k] >= max - 1e-5) e.longest = true;
      }
    }
  }
  const out: number[] = [];
  edges.forEach((e) => {
    if (e.faces > 1 && e.flat && e.longest) return;
    out.push(P[e.a * 3], P[e.a * 3 + 1], P[e.a * 3 + 2], P[e.b * 3], P[e.b * 3 + 1], P[e.b * 3 + 2]);
  });
  m.dispose();
  const arr = new Float32Array(out);
  wireCache.set(key, arr);
  return arr;
}

/* ------------------------------------------------------------------ halftone */

const halftoneVert = /* glsl */ `
  void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }
`;
// Print logic: shadows get big dots, highlights small ones. Accent parts print in red.
const halftoneFrag = /* glsl */ `
  uniform sampler2D tSrc;
  uniform vec2 res;
  uniform float cell;
  uniform vec3 ink;
  uniform vec3 accent;
  const float A = 0.7853982; // 45deg screen angle
  mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
  void main() {
    vec2 r = rot(A) * gl_FragCoord.xy;
    vec2 center = (floor(r / cell) + 0.5) * cell;
    vec4 c = texture2D(tSrc, (rot(-A) * center) / res);
    if (c.a < 0.02) discard;
    float lum = dot(c.rgb, vec3(0.299, 0.587, 0.114));
    float acc = clamp((c.r - c.b) * 2.6 - 0.25, 0.0, 1.0);
    float tone = mix(clamp(1.0 - lum, 0.0, 1.0), 0.8, acc);
    float rad = (0.09 + 0.38 * pow(tone, 0.85)) * cell; // paper always shows between dots
    float d = length(r - center);
    float a = 1.0 - smoothstep(rad - 0.8, rad + 0.5, d);
    gl_FragColor = vec4(mix(ink, accent, acc) * a, a); // premultiplied
  }
`;

/* ------------------------------------------------------------------ gestures */

// Small things a resting hand does. Each returns per-finger curl offsets
// (thumb, index, middle, ring, pinky) for t in 0..1, plus extra splay.
type Gesture = { dur: number; at: (t: number, out: number[]) => number };
const bump = (t: number, a: number, b: number) => (t <= a || t >= b ? 0 : Math.sin(((t - a) / (b - a)) * Math.PI));
const GESTURES: Gesture[] = [
  // finger roll: pinky to index, like drumming on a table
  {
    dur: 1.7,
    at: (t, o) => {
      o[0] = 0.1 * bump(t, 0.1, 0.9);
      for (let i = 1; i < 5; i++) o[i] = 0.62 * bump(t, 0.42 - i * 0.09, 0.78 - i * 0.09 + 0.12);
      return 0;
    },
  },
  // index tap, twice
  {
    dur: 1.3,
    at: (t, o) => {
      o.fill(0);
      o[1] = -0.12 * bump(t, 0, 0.2) + 0.45 * (bump(t, 0.2, 0.45) + bump(t, 0.5, 0.75)) - 0.08 * bump(t, 0.75, 1);
      return 0;
    },
  },
  // thumb meets index
  {
    dur: 1.8,
    at: (t, o) => {
      o.fill(0);
      const k = Math.min(1, bump(t, 0, 1) * 1.6);
      o[0] = 0.62 * k;
      o[1] = 0.5 * k;
      o[2] = 0.14 * k;
      return -0.5 * k;
    },
  },
  // stretch: open wide, fingers fan out
  {
    dur: 1.6,
    at: (t, o) => {
      const k = bump(t, 0, 1);
      o[0] = -0.1 * k;
      for (let i = 1; i < 5; i++) o[i] = -0.2 * k;
      return 1.1 * k;
    },
  },
];

/* ------------------------------------------------------------------ scene */

export function createHand(canvas: HTMLCanvasElement, opts: HandOptions): HandApi {
  const renderer = new WebGLRenderer({ canvas, antialias: !opts.compact, alpha: true, premultipliedAlpha: true, powerPreference: "high-performance" });
  renderer.setClearColor(0x000000, 0);
  renderer.localClippingEnabled = true;
  renderer.autoClear = false;
  const dpr = Math.min(window.devicePixelRatio || 1, opts.compact ? 1.75 : 2);
  renderer.setPixelRatio(dpr);

  const INK = new Color(opts.ink);
  const ACCENT = new Color(opts.accent);

  const scene = new Scene();
  const camera = new PerspectiveCamera(28, 1, 0.1, 100);

  // light rig: key from upper-left, rim from behind, low fill — real tone for the halftone
  const light = (intensity: number, x: number, y: number, z: number) => {
    const l = new DirectionalLight(0xffffff, intensity);
    l.position.set(x, y, z);
    return l;
  };
  const lights: Light[] = [light(2.4, -6, 8, 9), light(1.2, 7, 3, -6), light(0.3, 4, -6, 6), new AmbientLight(0xffffff, 0.18)];
  lights.forEach((l) => {
    l.layers.set(L_SOLID);
    scene.add(l);
  });

  // the scan plane: solid keeps x <= s, wire keeps x >= s (world space)
  const solidClip = new Plane(new Vector3(-1, 0, 0), 0);
  const wireClip = new Plane(new Vector3(1, 0, 0), 0);

  const solidMat = new MeshStandardMaterial({ color: 0xd8d8d8, roughness: 0.45, metalness: 0.2, flatShading: true, clippingPlanes: [solidClip] });
  const solidDark = new MeshStandardMaterial({ color: 0x7a7a7a, roughness: 0.6, metalness: 0.1, flatShading: true, clippingPlanes: [solidClip] });
  const solidAccent = new MeshBasicMaterial({ color: 0xff2000, clippingPlanes: [solidClip] });
  const depthMat = new MeshBasicMaterial({ colorWrite: false, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 2, clippingPlanes: [wireClip] });

  const lineMats: LineMaterial[] = [];
  const line = (w: number, color: Color, opacity = 1) => {
    const m = new LineMaterial({ color, linewidth: w, worldUnits: false, transparent: opacity < 1, opacity, clippingPlanes: [wireClip] });
    lineMats.push(m);
    return m;
  };
  const wHeavy = line(1.15, INK, 0.9);
  const wLight = line(0.85, INK, 0.5);
  const wAccent = line(1.25, ACCENT);

  type Look = "main" | "light" | "accent";
  const solidFor = { main: solidMat, light: solidDark, accent: solidAccent };
  const wireFor = { main: wHeavy, light: wLight, accent: wAccent };
  const pickables: Mesh[] = [];

  /** One part, both states: solid (halftone), depth-only (hides wire behind it), and grid wire. */
  const part = (geo: BufferGeometry, key: string, look: Look = "main", tag?: Part) => {
    const g = new Group();
    const solid = new Mesh(geo, solidFor[look]);
    solid.layers.set(L_SOLID);
    if (tag) {
      solid.userData.part = tag;
      pickables.push(solid);
    }
    const depth = new Mesh(geo, depthMat);
    depth.layers.set(L_WIRE);
    depth.renderOrder = -1;
    const wire = new LineSegments2(new LineSegmentsGeometry().setPositions(quadWire(geo, key)), wireFor[look]);
    wire.layers.set(L_WIRE);
    g.add(solid, depth, wire);
    return g;
  };
  const box = (w: number, h: number, d: number, sw: number, sh: number, sd: number) => new BoxGeometry(w, h, d, sw, sh, sd);
  const cyl = (rt: number, rb: number, h: number, rs: number, hs: number) => new CylinderGeometry(rt, rb, h, rs, hs);

  const root = new Group();
  scene.add(root);
  const hand = new Group();
  root.add(hand);

  // --- Palm -----------------------------------------------------------------
  const palmW = 4.4, palmH = 4.4, palmD = 1.05;
  const palmGeo = box(palmW, palmH, palmD, 6, 6, 2);
  {
    // taper toward the wrist, like a real palm
    const pos = palmGeo.getAttribute("position") as BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const t = (palmH / 2 - pos.getY(i)) / palmH; // 0 top .. 1 bottom
      pos.setX(i, pos.getX(i) * (1 - t * 0.16));
      pos.setZ(i, pos.getZ(i) * (1 - t * 0.1));
    }
    palmGeo.computeVertexNormals();
  }
  hand.add(part(palmGeo, "palm", "main", "palm"));
  const shell = part(box(palmW * 0.82, palmH * 0.72, 0.18, 4, 4, 1), "shell", "light", "palm");
  shell.position.set(0, 0.25, -palmD / 2 - 0.09);
  const board = part(box(2.2, 1.7, 0.12, 4, 3, 1), "board", "light", "palm");
  board.position.set(0.15, -0.2, palmD / 2 + 0.07);
  const chip = part(box(0.7, 0.7, 0.14, 2, 2, 1), "chip", "accent", "palm");
  chip.position.set(0.15, -0.2, palmD / 2 + 0.17);
  const knuckle = part(cyl(0.3, 0.3, palmW * 0.96, 16, 6).rotateZ(Math.PI / 2), "knuckle", "light", "palm");
  knuckle.position.set(0, palmH / 2, 0);
  hand.add(shell, board, chip, knuckle);

  // --- Wrist socket with electrode band ----------------------------------------
  const wrist = part(cyl(1.7, 1.55, 2.1, 28, 4), "wrist");
  wrist.position.set(0, -palmH / 2 - 1.15, 0);
  const cuff = part(cyl(1.82, 1.82, 0.32, 28, 1), "cuff", "light");
  cuff.position.set(0, -palmH / 2 - 0.35, 0);
  hand.add(wrist, cuff);
  const padGeo = box(0.55, 0.8, 0.14, 1, 2, 1);
  for (let i = 0; i < 3; i++) {
    const a = -0.6 + i * 0.6;
    const pad = part(padGeo, "epad", "accent");
    pad.position.set(Math.sin(a) * 1.72, -palmH / 2 - 1.3, Math.cos(a) * 1.72);
    pad.rotation.y = a;
    hand.add(pad);
  }

  // --- Fingers -----------------------------------------------------------------
  // rest: a relaxed hand curls a little more from index to pinky. splay: fan-out when open.
  const spec: Record<FingerName, { x: number; y: number; z: number; len: number[]; r: number; rz: number; ry: number; rest: number; splay: number }> = {
    index: { x: -1.6, y: palmH / 2, z: 0, len: [1.75, 1.12, 0.85], r: 0.31, rz: 0.07, ry: 0, rest: 0.08, splay: 0.07 },
    middle: { x: -0.54, y: palmH / 2 + 0.06, z: 0, len: [1.95, 1.22, 0.9], r: 0.32, rz: 0.01, ry: 0, rest: 0.13, splay: 0.01 },
    ring: { x: 0.54, y: palmH / 2, z: 0, len: [1.8, 1.14, 0.86], r: 0.31, rz: -0.05, ry: 0, rest: 0.19, splay: -0.05 },
    pinky: { x: 1.6, y: palmH / 2 - 0.3, z: 0, len: [1.4, 0.88, 0.72], r: 0.27, rz: -0.13, ry: 0, rest: 0.26, splay: -0.11 },
    thumb: { x: -palmW / 2 + 0.05, y: -0.7, z: 0.3, len: [1.6, 1.15, 0.9], r: 0.35, rz: 0.78, ry: -0.85, rest: 0.12, splay: 0.08 },
  };

  const tendonMat = new LineBasicMaterial({ color: ACCENT, transparent: true, opacity: 0.9, clippingPlanes: [wireClip] });

  const fingers: Finger[] = FINGERS.map((name) => {
    const s = spec[name];
    const base = new Group();
    base.position.set(s.x, s.y, s.z);
    base.rotation.set(0, s.ry, s.rz);
    hand.add(base);

    const joints: Group[] = [];
    let parent: Object3D = base;
    s.len.forEach((len, k) => {
      const pivot = new Group();
      parent.add(pivot);
      pivot.add(part(cyl(s.r * 0.62, s.r * 0.62, s.r * 2.4, 14, 1).rotateZ(Math.PI / 2), `pin-${name}`, "light", name));
      const taper = k === 2 ? 0.78 : 0.94;
      const seg = part(cyl(s.r * taper, s.r, len, 6, 3), `seg-${name}-${k}`, "main", name);
      seg.position.y = len / 2 + s.r * 0.25;
      pivot.add(seg);
      if (k === 2) {
        // tactile sensor pad: the hand that gives back touch
        const padG = part(box(s.r * 1.1, len * 0.55, 0.1, 1, 2, 1), `tpad-${name}`, "accent", name);
        padG.position.set(0, len * 0.55, s.r * 0.85);
        pivot.add(padG);
      }
      const next = new Group();
      next.position.y = len + s.r * 0.5;
      pivot.add(next);
      joints.push(pivot);
      parent = next;
    });

    const tendonGeo = new BufferGeometry();
    tendonGeo.setAttribute("position", new BufferAttribute(new Float32Array(6 * 3), 3));
    const tendon = new Line(tendonGeo, tendonMat);
    tendon.frustumCulled = false;
    tendon.layers.set(L_WIRE);
    scene.add(tendon);

    return { name, base, rz: s.rz, joints, tip: parent, rest: s.rest, splay: s.splay, curl: s.rest, vel: 0, target: s.rest, tendon };
  });

  // --- Halftone pass -----------------------------------------------------------
  const rt = new WebGLRenderTarget(1, 1, { samples: opts.compact ? 0 : 4 });
  const htMat = new ShaderMaterial({
    uniforms: {
      tSrc: { value: rt.texture },
      res: { value: new Vector2(1, 1) },
      cell: { value: 5 },
      ink: { value: INK },
      accent: { value: ACCENT },
    },
    vertexShader: halftoneVert,
    fragmentShader: halftoneFrag,
    transparent: true,
    premultipliedAlpha: true,
    depthTest: false,
    depthWrite: false,
  });
  const quadScene = new Scene();
  const quad = new Mesh(new PlaneGeometry(2, 2), htMat);
  quad.frustumCulled = false;
  quadScene.add(quad);
  const quadCam = new OrthographicCamera(-1, 1, 1, -1, 0, 1);

  // --- Framing -------------------------------------------------------------------
  const baseRot = new Euler(0.22, -0.62, 0.08);
  root.rotation.copy(baseRot);
  hand.position.set(0, -0.6, 0);

  function frame() {
    const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const needH = opts.compact ? 12.6 : 13.4;
    const needW = 11;
    const fov = MathUtils.degToRad(camera.fov);
    const distH = needH / 2 / Math.tan(fov / 2);
    const distW = needW / 2 / Math.tan(fov / 2) / camera.aspect;
    camera.position.set(0, 0.6, Math.max(distH, distW));
    camera.lookAt(0, 0.6, 0);
    camera.updateProjectionMatrix();
    const bw = Math.round(w * dpr), bh = Math.round(h * dpr);
    rt.setSize(bw, bh);
    htMat.uniforms.res.value.set(bw, bh);
    htMat.uniforms.cell.value = Math.max(3.5, (opts.compact ? 3.5 : 4.6) * dpr);
    lineMats.forEach((m) => m.resolution.set(bw, bh));
  }
  frame();

  // --- Behaviour -------------------------------------------------------------------
  let grip = false;
  let pointing: Part | null = null;
  let hovered: Part | null = null;
  let hoverCb: ((p: Part | null) => void) | null = null;
  const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  const hoverPx = { x: 0, y: 0, on: false, dirty: false };
  let hoverMiss = 0; // when the pointer last missed; a finger that moves away keeps its hover briefly
  let progress = 0;
  let prog = 0;
  let scanX = 0;
  let lastInput = performance.now();

  // idle gestures
  const gOff = [0, 0, 0, 0, 0];
  let gesture: Gesture | null = null;
  let gStart = 0;
  let nextGesture = performance.now() + 2500;
  let gIndex = Math.floor(Math.random() * GESTURES.length);

  const busy = () => grip || pointing !== null || hovered !== null;

  function retarget() {
    fingers.forEach((f) => {
      if (pointing && pointing !== "palm") f.target = f.name === pointing ? -0.05 : f.name === "thumb" ? 0.75 : 1;
      else if (pointing === "palm") f.target = -0.04; // open, a "here"
      else if (grip) f.target = f.name === "thumb" ? 0.82 : 1;
      else f.target = f.rest;
    });
  }

  // --- Picking (hover a finger, it answers) --------------------------------------
  const raycaster = new Raycaster();
  raycaster.layers.set(L_SOLID);
  const ndc = new Vector2();
  function pick() {
    hoverPx.dirty = false;
    let found: Part | null = null;
    if (hoverPx.on) {
      ndc.set((hoverPx.x / canvas.clientWidth) * 2 - 1, -(hoverPx.y / canvas.clientHeight) * 2 + 1);
      raycaster.setFromCamera(ndc, camera);
      const hit = raycaster.intersectObjects(pickables, false)[0];
      found = (hit?.object.userData.part as Part) ?? null;
    }
    const now = performance.now();
    if (found) hoverMiss = 0;
    else if (hovered && hoverPx.on) {
      if (!hoverMiss) hoverMiss = now;
      if (now - hoverMiss < 350) {
        hoverPx.dirty = true; // look again next frame
        return;
      }
    }
    if (found !== hovered) {
      hovered = found;
      lastInput = performance.now();
      hoverCb?.(found);
    }
  }

  // --- Tendons (preallocated) -----------------------------------------------------
  const pts = Array.from({ length: 6 }, () => new Vector3());
  function updateTendons() {
    hand.updateWorldMatrix(true, true);
    fingers.forEach((f, i) => {
      f.tip.getWorldPosition(pts[0]);
      for (let k = 2; k >= 0; k--) f.joints[k].getWorldPosition(pts[3 - k]);
      const off = (i - 2) * 0.32;
      hand.localToWorld(pts[4].set(off, -palmH / 2 + 0.2, palmD / 2 + 0.02));
      hand.localToWorld(pts[5].set(off * 0.6, -palmH / 2 - 1.6, 1.62));
      const attr = f.tendon.geometry.getAttribute("position") as BufferAttribute;
      for (let k = 0; k < 6; k++) attr.setXYZ(k, pts[k].x, pts[k].y, pts[k].z + (k < 4 ? 0.02 : 0));
      attr.needsUpdate = true;
    });
  }

  function render() {
    solidClip.constant = scanX;
    wireClip.constant = -scanX;
    renderer.setRenderTarget(rt);
    renderer.clear();
    camera.layers.set(L_SOLID);
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    renderer.clear();
    renderer.render(quadScene, quadCam);
    camera.layers.set(L_WIRE);
    renderer.render(scene, camera);
  }

  // smooth 1D value noise for drift
  const noise = (x: number) => {
    const i = Math.floor(x), f = x - i;
    const h = (n: number) => {
      const s = Math.sin(n * 127.1) * 43758.5453;
      return s - Math.floor(s);
    };
    const u = f * f * (3 - 2 * f);
    return h(i) * (1 - u) + h(i + 1) * u - 0.5;
  };

  let t0 = performance.now();
  let raf = 0;
  let active = true;
  let frameCb: (() => void) | null = null;

  function step(now: number) {
    const dt = Math.min(0.05, (now - t0) / 1000);
    t0 = now;
    const time = now / 1000;
    if (hoverPx.dirty) pick();

    // idle life: gestures only when nobody is touching it
    let gSplay = 0;
    const alive = !opts.reducedMotion;
    if (alive && !busy() && now - lastInput > 1800) {
      if (!gesture && now > nextGesture) {
        gesture = GESTURES[gIndex];
        gIndex = (gIndex + 1 + Math.floor(Math.random() * (GESTURES.length - 1))) % GESTURES.length;
        gStart = now;
      }
    } else if (gesture && busy()) gesture = null;
    if (gesture) {
      const t = (now - gStart) / 1000 / gesture.dur;
      if (t >= 1) {
        gesture = null;
        gOff.fill(0);
        nextGesture = now + 3800 + Math.random() * 3500;
      } else gSplay = gesture.at(t, gOff);
    } else gOff.fill(0);

    // springs on curl: stiff enough to feel mechanical, a touch of overshoot
    const k = 70, c = 12;
    fingers.forEach((f, i) => {
      let target = f.target;
      if (alive && !busy()) target += noise(time * 0.35 + i * 7.3) * 0.08 + gOff[i];
      if (hovered === f.name) target = -0.06 + Math.sin(time * 9) * 0.07; // the finger you point at lifts and wiggles
      else if (hovered === "palm") target = Math.min(target, 0.02);
      const a = k * (target - f.curl) - c * f.vel;
      f.vel += a * dt;
      f.curl += f.vel * dt;
      const cv = Math.max(-0.12, f.curl);
      const open = 1 - Math.min(1, Math.max(0, cv) * 1.4);
      const isThumb = f.name === "thumb";
      // knuckle leads, the tip follows the middle joint (~2/3), as in a real finger
      f.joints[0].rotation.x = cv * (isThumb ? 0.9 : 1.3);
      f.joints[1].rotation.x = cv * (isThumb ? 1.0 : 1.6);
      f.joints[2].rotation.x = cv * (isThumb ? 0.8 : 1.07);
      if (isThumb) f.joints[0].rotation.z = -cv * 0.55; // opposition: the thumb swings across
      // open fingers fan out, closing fingers come together
      f.base.rotation.z = f.rz + f.splay * open * (1 + gSplay);
    });

    // scroll builds the hand: scan plane sweeps left -> right, the hand turns to camera
    prog += (progress - prog) * Math.min(1, dt * (opts.reducedMotion ? 30 : 6));
    const sweep = alive ? Math.sin(time * 0.6) * 0.35 * (1 - prog) : 0;
    scanX = MathUtils.lerp(-2.4, 7.5, prog) + sweep;

    if (alive) {
      pointer.sx += (pointer.x - pointer.sx) * Math.min(1, dt * 4);
      pointer.sy += (pointer.y - pointer.sy) * Math.min(1, dt * 4);
      // breathing: a slow sway of the wrist, never quite still
      const breathe = Math.sin(time * 1.05);
      root.rotation.y = baseRot.y + prog * 0.55 + pointer.sx * 0.4 + noise(time * 0.2) * 0.12;
      root.rotation.x = baseRot.x - pointer.sy * 0.22 + breathe * 0.025;
      root.rotation.z = baseRot.z + noise(time * 0.17 + 40) * 0.06;
      root.position.y = breathe * 0.07;
    } else root.rotation.y = baseRot.y + prog * 0.55;

    updateTendons();
    render();
    frameCb?.();
    if (active) raf = requestAnimationFrame(step);
  }

  // --- Projection helpers (no per-frame allocation) ------------------------------
  const proj = new Vector3();
  const toScreen = (v: Vector3, out: Point2) => {
    proj.copy(v).project(camera);
    out.x = (proj.x * 0.5 + 0.5) * canvas.clientWidth;
    out.y = (-proj.y * 0.5 + 0.5) * canvas.clientHeight;
    return out;
  };
  const tmp = new Vector3();
  const anchorOut = { thumb: { x: 0, y: 0 }, index: { x: 0, y: 0 }, middle: { x: 0, y: 0 }, ring: { x: 0, y: 0 }, pinky: { x: 0, y: 0 }, palm: { x: 0, y: 0 } } as Record<Part, Point2>;
  const scanOut = { x: 0, built: 0 };
  const scanPt = { x: 0, y: 0 };

  // compile every shader off the main thread where supported, then start
  const ready = (async () => {
    camera.layers.enableAll();
    try {
      await renderer.compileAsync(scene, camera);
      await renderer.compileAsync(quadScene, quadCam);
    } catch {
      /* older drivers: compile happens on first render */
    }
    t0 = performance.now();
    if (active) raf = requestAnimationFrame(step);
  })();

  return {
    ready,
    setGrip(on) {
      grip = on;
      lastInput = performance.now();
      retarget();
    },
    point(p) {
      pointing = p;
      lastInput = performance.now();
      retarget();
    },
    setPointer(x, y) {
      pointer.x = x;
      pointer.y = y;
    },
    hover(x, y = 0) {
      hoverPx.on = x !== null;
      if (x !== null) {
        hoverPx.x = x;
        hoverPx.y = y;
      }
      hoverPx.dirty = true;
    },
    onHover(cb) {
      hoverCb = cb;
    },
    setProgress(p) {
      progress = Math.max(0, Math.min(1, p));
    },
    anchors() {
      for (const f of fingers) toScreen(f.tip.getWorldPosition(tmp), anchorOut[f.name]);
      toScreen(chip.getWorldPosition(tmp), anchorOut.palm);
      return anchorOut;
    },
    scan() {
      scanOut.x = toScreen(tmp.set(scanX, 0.6, 0), scanPt).x;
      scanOut.built = prog;
      return scanOut;
    },
    grip() {
      let s = 0;
      for (const f of fingers) s += Math.max(0, Math.min(1, f.curl));
      return s / fingers.length;
    },
    resize: frame,
    setActive(on) {
      if (on === active) return;
      active = on;
      if (on) {
        t0 = performance.now();
        raf = requestAnimationFrame(step);
      } else cancelAnimationFrame(raf);
    },
    onFrame(cb) {
      frameCb = cb;
    },
    snapshot() {
      render();
      return canvas.toDataURL("image/png");
    },
    dispose() {
      active = false;
      cancelAnimationFrame(raf);
      scene.traverse((o) => (o as Mesh).geometry?.dispose?.());
      lineMats.forEach((m) => m.dispose());
      [solidMat, solidDark, solidAccent, depthMat, htMat, tendonMat].forEach((m) => m.dispose());
      rt.dispose();
      renderer.dispose();
    },
  };
}

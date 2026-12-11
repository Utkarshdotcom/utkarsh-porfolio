/**
 * The builder's hand: a bionic hand drawn as ink lines on paper.
 * Built from primitives (no model file), so it's light and fully code-driven.
 * Loaded lazily by HandCanvas; nothing here runs on the server.
 */
import * as THREE from "three";
import { LineSegments2 } from "three/examples/jsm/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/examples/jsm/lines/LineSegmentsGeometry.js";
import { LineMaterial } from "three/examples/jsm/lines/LineMaterial.js";

export type Part = "thumb" | "index" | "middle" | "ring" | "pinky" | "palm";
const FINGERS: Exclude<Part, "palm">[] = ["thumb", "index", "middle", "ring", "pinky"];

const PAPER = 0xeeeae0;
const INK = 0x15171c;
const RED = 0xc8381f;

export type HandOptions = {
  reducedMotion: boolean;
  compact: boolean; // small screens: re-frame the camera
};

export type HandApi = {
  setGrip(on: boolean): void;
  point(part: Part | null): void;
  setPointer(x: number, y: number): void; // -1..1
  anchors(): Record<Part, { x: number; y: number }>; // CSS px within canvas
  resize(): void;
  setActive(on: boolean): void;
  onFrame(cb: () => void): void;
  snapshot(): string;
  dispose(): void;
};

type Finger = {
  name: Exclude<Part, "palm">;
  joints: THREE.Group[]; // 3 pivots
  tip: THREE.Object3D;
  curl: number;
  vel: number;
  target: number;
  tendon: THREE.Line;
};

export function createHand(canvas: HTMLCanvasElement, opts: HandOptions): HandApi {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: false });
  renderer.setClearColor(0x000000, 0);
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(dpr);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);

  const fill = new THREE.MeshBasicMaterial({
    color: PAPER,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
  });
  const lineMats: LineMaterial[] = [];
  const inkLine = (width: number, color = INK) => {
    const m = new LineMaterial({ color, linewidth: width, worldUnits: false });
    lineMats.push(m);
    return m;
  };
  const inkHeavy = inkLine(1.6);
  const inkLight = inkLine(1);
  const redLine = inkLine(1.4, RED);

  /** Paper-filled mesh with ink edges. */
  const drawn = (geo: THREE.BufferGeometry, mat = inkHeavy, threshold = 24) => {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(geo, fill));
    const edges = new THREE.EdgesGeometry(geo, threshold);
    const lg = new LineSegmentsGeometry().fromEdgesGeometry(edges);
    g.add(new LineSegments2(lg, mat));
    edges.dispose();
    return g;
  };

  const root = new THREE.Group();
  scene.add(root);
  const hand = new THREE.Group();
  root.add(hand);

  // --- Palm -----------------------------------------------------------------
  const palmW = 4.4, palmH = 4.4, palmD = 1.05;
  const palmGeo = new THREE.BoxGeometry(palmW, palmH, palmD);
  {
    // taper toward the wrist, like a real palm
    const pos = palmGeo.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      const t = (palmH / 2 - y) / palmH; // 0 top .. 1 bottom
      pos.setX(i, pos.getX(i) * (1 - t * 0.16));
      pos.setZ(i, pos.getZ(i) * (1 - t * 0.1));
    }
    palmGeo.computeVertexNormals();
  }
  const palm = drawn(palmGeo);
  hand.add(palm);
  // back shell plate
  const shell = drawn(new THREE.BoxGeometry(palmW * 0.82, palmH * 0.72, 0.18), inkLight);
  shell.position.set(0, 0.25, -palmD / 2 - 0.09);
  hand.add(shell);
  // control board on the palm face (the "mind" of the hand)
  const board = drawn(new THREE.BoxGeometry(2.2, 1.7, 0.12), inkLight);
  board.position.set(0.15, -0.2, palmD / 2 + 0.07);
  hand.add(board);
  const chip = drawn(new THREE.BoxGeometry(0.7, 0.7, 0.14), redLine);
  chip.position.set(0.15, -0.2, palmD / 2 + 0.17);
  hand.add(chip);
  // knuckle bar
  const knuckle = drawn(new THREE.CylinderGeometry(0.3, 0.3, palmW * 0.96, 20).rotateZ(Math.PI / 2), inkLight);
  knuckle.position.set(0, palmH / 2, 0);
  hand.add(knuckle);

  // --- Wrist socket with electrode band ----------------------------------------
  const wrist = drawn(new THREE.CylinderGeometry(1.7, 1.55, 2.1, 28), inkHeavy, 20);
  wrist.position.set(0, -palmH / 2 - 1.15, 0);
  hand.add(wrist);
  const cuff = drawn(new THREE.CylinderGeometry(1.82, 1.82, 0.32, 28), inkLight, 20);
  cuff.position.set(0, -palmH / 2 - 0.35, 0);
  hand.add(cuff);
  for (let i = 0; i < 3; i++) {
    const a = -0.6 + i * 0.6;
    const pad = drawn(new THREE.BoxGeometry(0.55, 0.8, 0.14), redLine);
    pad.position.set(Math.sin(a) * 1.72, -palmH / 2 - 1.3, Math.cos(a) * 1.72);
    pad.rotation.y = a;
    hand.add(pad);
  }

  // --- Fingers -----------------------------------------------------------------
  const spec: Record<Exclude<Part, "palm">, { x: number; y: number; z: number; len: number[]; r: number; rz: number; ry: number }> = {
    index: { x: -1.6, y: palmH / 2, z: 0, len: [1.75, 1.12, 0.85], r: 0.31, rz: 0.07, ry: 0 },
    middle: { x: -0.54, y: palmH / 2 + 0.06, z: 0, len: [1.95, 1.22, 0.9], r: 0.32, rz: 0.01, ry: 0 },
    ring: { x: 0.54, y: palmH / 2, z: 0, len: [1.8, 1.14, 0.86], r: 0.31, rz: -0.05, ry: 0 },
    pinky: { x: 1.6, y: palmH / 2 - 0.3, z: 0, len: [1.4, 0.88, 0.72], r: 0.27, rz: -0.13, ry: 0 },
    thumb: { x: -palmW / 2 + 0.05, y: -0.7, z: 0.3, len: [1.6, 1.15, 0.9], r: 0.35, rz: 0.78, ry: -0.85 },
  };

  const fingers: Finger[] = FINGERS.map((name) => {
    const s = spec[name];
    const base = new THREE.Group();
    base.position.set(s.x, s.y, s.z);
    base.rotation.set(0, s.ry, s.rz);
    hand.add(base);

    const joints: THREE.Group[] = [];
    let parent: THREE.Object3D = base;
    s.len.forEach((len, k) => {
      const pivot = new THREE.Group();
      parent.add(pivot);
      // joint pin
      const pin = drawn(
        new THREE.CylinderGeometry(s.r * 0.62, s.r * 0.62, s.r * 2.4, 20).rotateZ(Math.PI / 2),
        k === 0 ? inkHeavy : inkLight
      );
      pivot.add(pin);
      // phalanx: octagonal prism, slightly tapered
      const taper = k === 2 ? 0.78 : 0.94;
      const seg = drawn(new THREE.CylinderGeometry(s.r * taper, s.r, len, 6));
      seg.position.y = len / 2 + s.r * 0.25;
      pivot.add(seg);
      if (k === 2) {
        // tactile sensor pad: the hand that gives back touch
        const padG = drawn(new THREE.BoxGeometry(s.r * 1.1, len * 0.55, 0.1), redLine);
        padG.position.set(0, len * 0.55, s.r * 0.85);
        pivot.add(padG);
      }
      const next = new THREE.Group();
      next.position.y = len + s.r * 0.5;
      pivot.add(next);
      joints.push(pivot);
      parent = next;
    });
    const tip = parent;

    // tendon cable: drawn from fingertip down through each joint to the wrist
    const tendonGeo = new THREE.BufferGeometry();
    tendonGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(6 * 3), 3));
    const tendon = new THREE.Line(tendonGeo, new THREE.LineBasicMaterial({ color: RED, transparent: true, opacity: 0.85 }));
    tendon.frustumCulled = false;
    scene.add(tendon);

    return { name, joints, tip, curl: 0, vel: 0, target: 0, tendon };
  });

  // --- Framing -------------------------------------------------------------------
  const baseRot = new THREE.Euler(0.22, -0.62, 0.08);
  root.rotation.copy(baseRot);
  hand.position.set(0, -0.6, 0);

  function frame() {
    const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // fit ~13.5 units tall (or width-limited on narrow canvases)
    const needH = opts.compact ? 13 : 13.8;
    const needW = 11.5;
    const fov = THREE.MathUtils.degToRad(camera.fov);
    const distH = needH / 2 / Math.tan(fov / 2);
    const distW = needW / 2 / Math.tan(fov / 2) / camera.aspect;
    camera.position.set(0, 0.6, Math.max(distH, distW));
    camera.lookAt(0, 0.6, 0);
    camera.updateProjectionMatrix();
    lineMats.forEach((m) => m.resolution.set(w * dpr, h * dpr));
    lineMats.forEach((m) => (m.linewidth = m === inkLight ? 1 : m === redLine ? 1.4 : 1.6));
  }
  frame();

  // --- Behaviour -------------------------------------------------------------------
  let grip = false;
  let pointing: Part | null = null;
  const pointer = { x: 0, y: 0, sx: 0, sy: 0 };

  function retarget() {
    fingers.forEach((f) => {
      if (pointing && pointing !== "palm") {
        f.target = f.name === pointing ? 0 : f.name === "thumb" ? 0.75 : 1;
      } else if (pointing === "palm") {
        f.target = 0.22; // a soft, open "here"
      } else {
        f.target = grip ? (f.name === "thumb" ? 0.8 : 1) : 0;
      }
    });
  }

  const pts = Array.from({ length: 6 }, () => new THREE.Vector3());

  function updateTendons() {
    hand.updateWorldMatrix(true, true);
    const wristPt = new THREE.Vector3();
    fingers.forEach((f, i) => {
      // fingertip -> joints -> palm -> wrist
      f.tip.getWorldPosition(pts[0]);
      for (let k = 2; k >= 0; k--) f.joints[k].getWorldPosition(pts[3 - k]);
      // palm entry & wrist anchor in hand space
      const off = (i - 2) * 0.32;
      pts[4].set(off, -palmH / 2 + 0.2, palmD / 2 + 0.02);
      hand.localToWorld(pts[4]);
      wristPt.set(off * 0.6, -palmH / 2 - 1.6, 1.62);
      hand.localToWorld(wristPt);
      pts[5].copy(wristPt);
      // nudge the cable to the palm side of each joint
      const attr = f.tendon.geometry.getAttribute("position") as THREE.BufferAttribute;
      pts.forEach((p, k) => attr.setXYZ(k, p.x, p.y, p.z + (k < 4 ? 0.02 : 0)));
      attr.needsUpdate = true;
    });
  }

  let t0 = performance.now();
  let raf = 0;
  let active = true;
  let frameCb: (() => void) | null = null;

  function step(now: number) {
    const dt = Math.min(0.05, (now - t0) / 1000);
    t0 = now;
    const time = now / 1000;

    // springs on curl: stiff enough to feel mechanical, a touch of overshoot
    const k = 70, c = 12;
    fingers.forEach((f, i) => {
      const idle = opts.reducedMotion || grip || pointing ? 0 : (Math.sin(time * 1.3 + i * 0.9) * 0.5 + 0.5) * 0.05;
      const target = f.target + idle;
      const a = k * (target - f.curl) - c * f.vel;
      f.vel += a * dt;
      f.curl += f.vel * dt;
      const cv = Math.max(-0.08, f.curl);
      const isThumb = f.name === "thumb";
      f.joints[0].rotation.x = cv * (isThumb ? 0.9 : 1.35);
      f.joints[1].rotation.x = cv * (isThumb ? 1.0 : 1.55);
      f.joints[2].rotation.x = cv * (isThumb ? 0.8 : 1.1);
      if (isThumb) f.joints[0].rotation.z = -cv * 0.5;
    });

    // follow the pointer, gently
    if (!opts.reducedMotion) {
      pointer.sx += (pointer.x - pointer.sx) * Math.min(1, dt * 4);
      pointer.sy += (pointer.y - pointer.sy) * Math.min(1, dt * 4);
      root.rotation.y = baseRot.y + pointer.sx * 0.45;
      root.rotation.x = baseRot.x - pointer.sy * 0.25;
      root.position.y = Math.sin(time * 0.8) * 0.08;
    }

    updateTendons();
    renderer.render(scene, camera);
    frameCb?.();
    if (active) raf = requestAnimationFrame(step);
  }
  raf = requestAnimationFrame(step);

  const proj = new THREE.Vector3();
  function toScreen(obj: THREE.Object3D, local?: THREE.Vector3) {
    if (local) {
      proj.copy(local);
      obj.localToWorld(proj);
    } else obj.getWorldPosition(proj);
    proj.project(camera);
    return {
      x: (proj.x * 0.5 + 0.5) * canvas.clientWidth,
      y: (-proj.y * 0.5 + 0.5) * canvas.clientHeight,
    };
  }

  return {
    setGrip(on) {
      grip = on;
      retarget();
    },
    point(part) {
      pointing = part;
      retarget();
    },
    setPointer(x, y) {
      pointer.x = x;
      pointer.y = y;
    },
    anchors() {
      const out = {} as Record<Part, { x: number; y: number }>;
      fingers.forEach((f) => (out[f.name] = toScreen(f.tip)));
      out.palm = toScreen(chip);
      return out;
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
      renderer.render(scene, camera);
      return canvas.toDataURL("image/png");
    },
    dispose() {
      cancelAnimationFrame(raf);
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose?.();
      });
      lineMats.forEach((m) => m.dispose());
      fill.dispose();
      renderer.dispose();
    },
  };
}

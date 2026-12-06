import React, { useState, useEffect, useRef } from 'react';
import {
  StoryStage, ModePills, Readout, useTween, useSceneState, TaskBanner,
  AMBER, SKY, GREEN, PINK, PURPLE, RED,
} from '../engine/storyKit';

// Class 10 · Surface Areas and Volumes — scene-driven story widgets.
// A tiny SVG 3D engine (rotation, painter's sort, back-face culling, Lambert shading) draws the solids,
// so they rotate by drag on desktop and phone without WebGL.

const W = 600;
const H = 360;
const PI = Math.PI;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const lerp = (a, b, t) => a + (b - a) * t;
const num = (v, lo, hi, d) => {
  const n = Number(v);
  return Number.isFinite(n) ? clamp(n, lo, hi) : d;
};
const f2 = (v) => (Math.round(v * 100) / 100).toLocaleString('en-IN', { maximumFractionDigits: 2 });
const P = 22 / 7;

// ─── colour + geometry helpers ───
function hexRgb(hex) {
  const h = hex.replace('#', '');
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}
function shade(hex, k) {
  const [r, g, b] = hexRgb(hex);
  const f = (c) => Math.round(clamp(c * k, 0, 255));
  return `rgb(${f(r)},${f(g)},${f(b)})`;
}
const norm = ([x, y, z]) => {
  const l = Math.hypot(x, y, z) || 1;
  return [x / l, y / l, z / l];
};
const LIGHT = norm([-0.45, 0.75, 0.6]);

// face = { p: [[x,y,z]...], n: [x,y,z] outward normal, c: colour, o: opacity, cull: bool, stroke? }
function face(p, n, c, extra = {}) {
  return { p, n, c, o: 1, cull: true, ...extra };
}

function cylinderFaces({ r, h, y0 = 0, c, seg = 28, top = true, bottom = true, topTag, bottomTag, side = {}, capStyle = {} }) {
  const out = [];
  for (let i = 0; i < seg; i++) {
    const a1 = (i / seg) * 2 * PI;
    const a2 = ((i + 1) / seg) * 2 * PI;
    const am = (a1 + a2) / 2;
    out.push(face([
      [r * Math.cos(a1), y0, r * Math.sin(a1)], [r * Math.cos(a2), y0, r * Math.sin(a2)],
      [r * Math.cos(a2), y0 + h, r * Math.sin(a2)], [r * Math.cos(a1), y0 + h, r * Math.sin(a1)],
    ], [Math.cos(am), 0, Math.sin(am)], c, { tag: 'side', ...side }));
  }
  const ring = (y) => Array.from({ length: seg }, (_, i) => [r * Math.cos((i / seg) * 2 * PI), y, r * Math.sin((i / seg) * 2 * PI)]);
  if (top) out.push(face(ring(y0 + h), [0, 1, 0], c, { tag: topTag || 'cap', ...capStyle }));
  if (bottom) out.push(face(ring(y0), [0, -1, 0], c, { tag: bottomTag || 'cap', ...capStyle }));
  return out;
}

function coneFaces({ r, h, y0 = 0, c, seg = 28, base = true, baseTag, side = {}, down = false }) {
  // apex at y0 + h (or y0 - h when down)
  const s = down ? -1 : 1;
  const out = [];
  const ay = y0 + s * h;
  for (let i = 0; i < seg; i++) {
    const a1 = (i / seg) * 2 * PI;
    const a2 = ((i + 1) / seg) * 2 * PI;
    const am = (a1 + a2) / 2;
    out.push(face([
      [r * Math.cos(a1), y0, r * Math.sin(a1)], [r * Math.cos(a2), y0, r * Math.sin(a2)], [0, ay, 0],
    ], norm([h * Math.cos(am), s * r, h * Math.sin(am)]), c, { tag: 'side', ...side }));
  }
  if (base) {
    out.push(face(Array.from({ length: seg }, (_, i) => [r * Math.cos((i / seg) * 2 * PI), y0, r * Math.sin((i / seg) * 2 * PI)]),
      [0, -s, 0], c, { tag: baseTag || 'cap' }));
  }
  return out;
}

// dir = 1: dome upwards; dir = -1: bowl downwards. inward: normals point to the centre (a hollow bowl).
function hemiFaces({ r, cy = 0, dir = 1, c, seg = 28, rings = 8, disc = true, discTag, inward = false, side = {} }) {
  const out = [];
  const pt = (t, a) => [r * Math.cos(t) * Math.cos(a), cy + dir * r * Math.sin(t), r * Math.cos(t) * Math.sin(a)];
  for (let j = 0; j < rings; j++) {
    const t1 = (j / rings) * (PI / 2);
    const t2 = ((j + 1) / rings) * (PI / 2);
    for (let i = 0; i < seg; i++) {
      const a1 = (i / seg) * 2 * PI;
      const a2 = ((i + 1) / seg) * 2 * PI;
      const m = pt((t1 + t2) / 2, (a1 + a2) / 2);
      let n = norm([m[0], m[1] - cy, m[2]]);
      if (inward) n = n.map((v) => -v);
      const quad = j === rings - 1
        ? [pt(t1, a1), pt(t1, a2), pt(t2, a1)]
        : [pt(t1, a1), pt(t1, a2), pt(t2, a2), pt(t2, a1)];
      out.push(face(quad, n, c, { tag: 'side', ...side }));
    }
  }
  if (disc) {
    out.push(face(Array.from({ length: seg }, (_, i) => [r * Math.cos((i / seg) * 2 * PI), cy, r * Math.sin((i / seg) * 2 * PI)]),
      [0, -dir, 0], c, { tag: discTag || 'disc' }));
  }
  return out;
}

function sphereFaces({ r, cy = 0, c, seg = 28, rings = 8 }) {
  return [...hemiFaces({ r, cy, dir: 1, c, seg, rings, disc: false }), ...hemiFaces({ r, cy, dir: -1, c, seg, rings, disc: false })];
}

function boxFaces({ a, b, h, y0 = 0, c, topTag, tags = {} }) {
  const x = a / 2;
  const z = b / 2;
  const y1 = y0 + h;
  return [
    face([[-x, y1, -z], [x, y1, -z], [x, y1, z], [-x, y1, z]], [0, 1, 0], c, { tag: topTag || 'top' }),
    face([[-x, y0, -z], [x, y0, -z], [x, y0, z], [-x, y0, z]], [0, -1, 0], c, { tag: tags.bottom || 'bottom' }),
    face([[-x, y0, z], [x, y0, z], [x, y1, z], [-x, y1, z]], [0, 0, 1], c, { tag: 'side' }),
    face([[-x, y0, -z], [x, y0, -z], [x, y1, -z], [-x, y1, -z]], [0, 0, -1], c, { tag: 'side' }),
    face([[x, y0, -z], [x, y0, z], [x, y1, z], [x, y1, -z]], [1, 0, 0], c, { tag: 'side' }),
    face([[-x, y0, -z], [-x, y0, z], [-x, y1, z], [-x, y1, -z]], [-1, 0, 0], c, { tag: 'side' }),
  ];
}

// Half cylinder lying along z (a shed roof) sitting on y = y0
function halfCylFaces({ r, len, y0, c, seg = 16 }) {
  const out = [];
  const z = len / 2;
  for (let i = 0; i < seg; i++) {
    const a1 = (i / seg) * PI;
    const a2 = ((i + 1) / seg) * PI;
    const am = (a1 + a2) / 2;
    out.push(face([
      [r * Math.cos(a1), y0 + r * Math.sin(a1), -z], [r * Math.cos(a2), y0 + r * Math.sin(a2), -z],
      [r * Math.cos(a2), y0 + r * Math.sin(a2), z], [r * Math.cos(a1), y0 + r * Math.sin(a1), z],
    ], [Math.cos(am), Math.sin(am), 0], c, { tag: 'side' }));
  }
  const half = (zz) => Array.from({ length: seg + 1 }, (_, i) => [r * Math.cos((i / seg) * PI), y0 + r * Math.sin((i / seg) * PI), zz]);
  out.push(face(half(z), [0, 0, 1], c, { tag: 'end' }));
  out.push(face(half(-z), [0, 0, -1], c, { tag: 'end' }));
  return out;
}

const moveY = (faces, dy) => faces.map((f) => ({ ...f, p: f.p.map(([x, y, z]) => [x, y + dy, z]) }));
const moveXZ = (faces, dx, dz) => faces.map((f) => ({ ...f, p: f.p.map(([x, y, z]) => [x + dx, y, z + dz]) }));

// Rotate (yaw about y, then pitch about x), shade, cull, sort and draw
function Solid({ faces, yaw, pitch, scale, cx = W / 2, cy = 190, strokeWidth = 0.6 }) {
  const cyw = Math.cos(yaw);
  const syw = Math.sin(yaw);
  const cp = Math.cos(pitch);
  const sp = Math.sin(pitch);
  const rot = ([x, y, z]) => {
    const x1 = x * cyw - z * syw;
    const z1 = x * syw + z * cyw;
    return [x1, y * cp - z1 * sp, y * sp + z1 * cp];
  };
  const drawn = [];
  faces.forEach((f, i) => {
    if (f.o <= 0.01) return;
    const n = rot(f.n);
    if (f.cull && n[2] < -0.02) return;
    const pts = f.p.map(rot);
    const depth = pts.reduce((s, q) => s + q[2], 0) / pts.length + (f.bias || 0);
    const lam = Math.abs(n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]);
    const k = f.flat ? 1 : 0.38 + 0.78 * (f.cull ? Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]) : lam);
    const d = pts.map(([x, y]) => `${(cx + x * scale).toFixed(1)},${(cy - y * scale).toFixed(1)}`).join(' ');
    drawn.push({ i, depth, d, fill: shade(f.c, k), o: f.o, stroke: f.stroke, glow: f.glow });
  });
  drawn.sort((a, b) => a.depth - b.depth);
  return (
    <g>
      {drawn.map((q) => (
        <polygon key={q.i} points={q.d} fill={q.fill} fillOpacity={q.o} stroke={q.stroke || q.fill} strokeOpacity={q.stroke ? 0.9 : q.o}
          strokeWidth={q.stroke ? 1.2 : strokeWidth} strokeLinejoin="round" />
      ))}
    </g>
  );
}

// Drag-to-rotate camera with a slow idle spin. Works with mouse and touch.
function useOrbit(yaw0 = 0.6, pitch0 = 0.42, spinSpeed = 0.18) {
  const [cam, setCam] = useState({ yaw: yaw0, pitch: pitch0 });
  const [spin, setSpin] = useState(true);
  const drag = useRef(null);
  useEffect(() => {
    if (!spin) return undefined;
    let frame;
    let last = performance.now();
    const tick = (now) => {
      const dt = clamp((now - last) / 1000, 0, 0.1);
      last = now;
      setCam((c) => ({ ...c, yaw: c.yaw + dt * spinSpeed }));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [spin, spinSpeed]);
  const handlers = {
    onPointerDown: (e) => {
      drag.current = { x: e.clientX, y: e.clientY };
      setSpin(false);
      e.currentTarget.setPointerCapture?.(e.pointerId);
    },
    onPointerMove: (e) => {
      if (!drag.current) return;
      const dx = e.clientX - drag.current.x;
      const dy = e.clientY - drag.current.y;
      drag.current = { x: e.clientX, y: e.clientY };
      setCam((c) => ({ yaw: c.yaw + dx * 0.012, pitch: clamp(c.pitch + dy * 0.01, -0.3, 1.45) }));
    },
    onPointerUp: () => { drag.current = null; },
    onPointerCancel: () => { drag.current = null; },
  };
  return { ...cam, handlers, spin, setSpin, setCam };
}

function useDone(done, onInteract) {
  useEffect(() => {
    if (done) onInteract?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done]);
}

function Slider({ label, value, min, max, step = 1, onChange, tone = 'text-amber-300' }) {
  return (
    <label className="block text-xs text-slate-400 min-w-[120px] flex-1">
      {label}: <span className={`${tone} font-mono font-bold`}>{value}</span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(+e.target.value)} className="w-full accent-amber-400" />
    </label>
  );
}

function SpinButton({ orbit }) {
  return (
    <button onClick={() => orbit.setSpin(!orbit.spin)} className="px-3 py-1.5 rounded-full text-xs font-bold border border-slate-700 text-slate-300 hover:border-slate-500">
      {orbit.spin ? 'Pause spin' : 'Spin'}
    </button>
  );
}

const STAGE_SVG = 'w-full h-auto select-none cursor-grab active:cursor-grabbing';
const svgStyle = { touchAction: 'none' };

function Hint({ text }) {
  return <text x={W - 12} y={H - 12} textAnchor="end" fill="#64748b" fontSize="13" fontFamily="sans-serif">{text}</text>;
}

// A small legend card drawn inside the SVG (top-left)
function Legend({ rows, title }) {
  const h = 30 + rows.length * 22;
  return (
    <g>
      <rect x="12" y="12" width="210" height={h} rx="10" fill="#0f172a" fillOpacity="0.85" stroke="#334155" />
      {title && <text x="24" y="34" fill="#e2e8f0" fontSize="15" fontWeight="800" fontFamily="sans-serif">{title}</text>}
      {rows.map((r, i) => (
        <g key={r.label} style={{ opacity: r.dim ? 0.35 : 1, transition: 'opacity 400ms' }}>
          <rect x="24" y={46 + i * 22} width="12" height="12" rx="3" fill={r.color} />
          <text x="44" y={57 + i * 22} fill="#cbd5e1" fontSize="13" fontWeight="700" fontFamily="sans-serif">{r.label}</text>
        </g>
      ))}
    </g>
  );
}

// ════════════════════════════════════════════════════════════════════
// 1. Unfold: cuboid net, cylinder unrolls, cone opens to a sector, sphere peel covers 4 circles
// ════════════════════════════════════════════════════════════════════
const UNFOLD_MODES = [
  { value: 'cuboid', label: 'Cuboid' },
  { value: 'cylinder', label: 'Cylinder' },
  { value: 'cone', label: 'Cone' },
  { value: 'sphere', label: 'Sphere' },
  { value: 'hemisphere', label: 'Hemisphere' },
];

function unfoldCuboid(a, b, c, u) {
  const al = u * (PI / 2);
  const x = a / 2;
  const z = b / 2;
  const out = [];
  const ds = { cull: false };
  out.push(face([[-x, 0, -z], [x, 0, -z], [x, 0, z], [-x, 0, z]], [0, -1, 0], SKY, { ...ds, bias: -50 }));
  const grid = (fn) => [fn(0, 0), fn(1, 0), fn(1, 1), fn(0, 1)];
  // front (z = +z) and back (z = -z): offsets along height t in [0, c]
  out.push(face(grid((s, t) => [-x + s * a, t * c * Math.cos(al), z + t * c * Math.sin(al)]), [0, Math.sin(al), Math.cos(al)], AMBER, ds));
  out.push(face(grid((s, t) => [-x + s * a, t * c * Math.cos(al), -z - t * c * Math.sin(al)]), [0, Math.sin(al), -Math.cos(al)], AMBER, ds));
  out.push(face(grid((s, t) => [x + t * c * Math.sin(al), t * c * Math.cos(al), -z + s * b]), [Math.cos(al), Math.sin(al), 0], PINK, ds));
  out.push(face(grid((s, t) => [-x - t * c * Math.sin(al), t * c * Math.cos(al), -z + s * b]), [-Math.cos(al), Math.sin(al), 0], PINK, ds));
  // top hinged on the back face's top edge
  const ex = (s) => [-x + s * a, c * Math.cos(al), -z - c * Math.sin(al)];
  const dir = [0, Math.sin(2 * al), Math.cos(2 * al)];
  const topPt = (s, w) => {
    const e = ex(s);
    return [e[0], e[1] + w * b * dir[1], e[2] + w * b * dir[2]];
  };
  out.push(face([topPt(0, 0), topPt(1, 0), topPt(1, 1), topPt(0, 1)], [0, Math.cos(2 * al), -Math.sin(2 * al)], SKY, ds));
  return out;
}

function unfoldCylinder(r, h, u, seg = 32) {
  const out = [];
  const ds = { cull: false };
  const R = r / Math.max(1e-3, 1 - u);
  const pos = (s, y) => {
    const ph = s / R;
    return [R * Math.sin(ph), y, R * Math.cos(ph) - R + r];
  };
  for (let i = 0; i < seg; i++) {
    const s1 = -PI * r + (i / seg) * 2 * PI * r;
    const s2 = -PI * r + ((i + 1) / seg) * 2 * PI * r;
    const ph = (s1 + s2) / 2 / R;
    out.push(face([pos(s1, 0), pos(s2, 0), pos(s2, h), pos(s1, h)], [Math.sin(ph), 0, Math.cos(ph)], AMBER, ds));
  }
  const al = u * (PI / 2);
  const capTop = Array.from({ length: seg }, (_, i) => {
    const a = (i / seg) * 2 * PI;
    const px = r * Math.sin(a);
    const dz = r * Math.cos(a) - r;
    return [px, h - dz * Math.sin(al), dz * Math.cos(al) + r];
  });
  const capBot = Array.from({ length: seg }, (_, i) => {
    const a = (i / seg) * 2 * PI;
    const px = r * Math.sin(a);
    const dz = r * Math.cos(a) - r;
    return [px, dz * Math.sin(al), dz * Math.cos(al) + r];
  });
  out.push(face(capTop, [0, Math.cos(al), Math.sin(al)], SKY, ds));
  out.push(face(capBot, [0, -Math.cos(al), Math.sin(al)], SKY, ds));
  return out;
}

function unfoldCone(r, h, u, seg = 32) {
  const out = [];
  const ds = { cull: false };
  const l = Math.hypot(r, h);
  const sweep = (2 * PI * r) / l;
  // rolled: base circle at y = 0, apex at y = h. flat: sector in the plane z = r, apex at (0, h, r)
  const rolled = (a, t) => [t * r * Math.sin(a), h - t * h, t * r * Math.cos(a)];
  const flat = (a, t) => {
    const ps = (a / (2 * PI)) * sweep; // angle in the sector
    return [t * l * Math.sin(ps), h - t * l * Math.cos(ps), r + 0.001];
  };
  const pos = (a, t) => {
    const p = rolled(a, t);
    const q = flat(a, t);
    return [lerp(p[0], q[0], u), lerp(p[1], q[1], u), lerp(p[2], q[2], u)];
  };
  for (let i = 0; i < seg; i++) {
    const a1 = -PI + (i / seg) * 2 * PI;
    const a2 = -PI + ((i + 1) / seg) * 2 * PI;
    const am = (a1 + a2) / 2;
    const n0 = norm([h * Math.sin(am), r, h * Math.cos(am)]);
    out.push(face([pos(a1, 1), pos(a2, 1), pos(a2, 0)], norm([lerp(n0[0], 0, u), lerp(n0[1], 0, u), lerp(n0[2], 1, u)]), AMBER, ds));
  }
  // base disc swings down below the front point of the base rim
  const al = u * (PI / 2);
  const base = Array.from({ length: seg }, (_, i) => {
    const a = (i / seg) * 2 * PI;
    const px = r * Math.sin(a);
    const dz = r * Math.cos(a) - r;
    return [px, -u * (l - h) + dz * Math.sin(al) * 1, dz * Math.cos(al) + r];
  });
  out.push(face(base, [0, -Math.cos(al), Math.sin(al)], SKY, ds));
  return out;
}

export function Class10SurfaceVolumesUnfoldWidget({ visual, onInteract }) {
  const [s, update] = useSceneState({ mode: 'cylinder', unfold: 0, task: null }, visual);
  const mode = UNFOLD_MODES.some((m) => m.value === s.mode) ? s.mode : 'cylinder';
  const u = clamp(useTween(num(s.unfold, 0, 1, 0), 1400), 0, 1);
  const orbit = useOrbit(0.5, 0.35, mode === 'sphere' || mode === 'hemisphere' ? 0.25 : 0.12);
  const flatView = mode !== 'sphere' && mode !== 'hemisphere';
  // as the solid opens, the camera eases towards a straight-on (cuboid: top-down) view of the net
  const targetPitch = mode === 'cuboid' ? 1.35 : 0.05;
  const yaw = flatView ? lerp(orbit.yaw, Math.round(orbit.yaw / (2 * PI)) * 2 * PI, u) : orbit.yaw;
  const pitch = flatView ? lerp(orbit.pitch, targetPitch, u) : orbit.pitch;

  let faces = [];
  let scale = 40;
  let cy = 200;
  let rows = [];
  let readouts = [];
  let caption = '';
  if (mode === 'cuboid') {
    faces = unfoldCuboid(3, 2, 1.5, u);
    scale = lerp(52, 38, u);
    cy = lerp(170, 175, u);
    rows = [{ label: 'top and bottom: 2 l b', color: SKY }, { label: 'front and back: 2 l h', color: AMBER }, { label: 'two sides: 2 b h', color: PINK }];
    readouts = [['l, b, h', '3, 2, 1.5'], ['TSA', '2(lb + bh + hl) = 27'], ['Lateral', '2h(l + b) = 15']];
    caption = 'A cuboid opens into 6 rectangles';
  } else if (mode === 'cylinder') {
    faces = unfoldCylinder(1.2, 2.4, u);
    scale = lerp(50, 33, u);
    cy = lerp(225, 215, u);
    rows = [{ label: 'curved: 2 pi r h', color: AMBER }, { label: 'two circles: 2 pi r²', color: SKY }];
    readouts = [['Rectangle', 'length 2πr, width h'], ['CSA', '2πrh'], ['TSA', '2πr(r + h)']];
    caption = u > 0.95 ? 'Curved surface = a rectangle 2πr long' : 'Unroll the curved surface';
  } else if (mode === 'cone') {
    faces = unfoldCone(1.2, 2.6, u);
    scale = lerp(52, 44, u);
    cy = lerp(240, 230, u);
    rows = [{ label: 'curved: pi r l', color: AMBER }, { label: 'base circle: pi r²', color: SKY }];
    readouts = [['Slant l', '√(r² + h²)'], ['CSA', 'πrl'], ['TSA', 'πr(l + r)']];
    caption = u > 0.95 ? 'Curved surface = a sector of radius l' : 'Open the cone along a slant line';
  } else {
    const hemi = mode === 'hemisphere';
    const k = hemi ? 3 : 4;
    const shown = u * k;
    faces = hemi
      ? moveXZ(hemiFaces({ r: 1.3, cy: -0.3, dir: 1, c: AMBER, discTag: 'disc' }).map((f) => (f.tag === 'disc' ? { ...f, c: SKY } : f)), -2.4, 0)
      : moveXZ(sphereFaces({ r: 1.3, c: AMBER }), -2.4, 0);
    scale = 48;
    cy = 190;
    rows = hemi
      ? [{ label: 'curved: 2 pi r²', color: AMBER }, { label: 'flat circle: pi r²', color: SKY }]
      : [{ label: 'peel covers 4 circles', color: AMBER }];
    readouts = hemi ? [['CSA', '2πr²'], ['TSA', '3πr²'], ['Circles', `${Math.min(k, Math.floor(shown + 0.001))} of 3`]]
      : [['Surface', '4πr²'], ['Circles filled', `${Math.min(4, Math.floor(shown + 0.001))} of 4`]];
    caption = hemi ? 'Curved part = 2 circles, flat part = 1 more' : 'The orange peel fills exactly 4 circles';
    // flat circles (drawn in screen space, not rotated)
    const circles = Array.from({ length: k }, (_, i) => {
      const fill = clamp(shown - i, 0, 1);
      return { i, fill, cx: 330 + (i % 2) * 120, cy: 120 + Math.floor(i / 2) * 120, isFlat: hemi && i === 2 };
    });
    return (
      <UnfoldStage s={s} update={update} mode={mode} orbit={orbit} onInteract={onInteract} readouts={readouts} rows={rows} caption={caption}>
        <Solid faces={faces} yaw={orbit.yaw} pitch={orbit.pitch} scale={scale} cx={W / 2 - 40} cy={cy} />
        {circles.map((c) => (
          <g key={c.i}>
            <circle cx={c.cx} cy={c.cy} r="48" fill="none" stroke="#475569" strokeWidth="2" strokeDasharray="5 4" />
            <path d={`M ${c.cx} ${c.cy} L ${c.cx} ${c.cy - 48} A 48 48 0 ${c.fill > 0.5 ? 1 : 0} 1 ${c.cx + 48 * Math.sin(c.fill * 2 * PI - 1e-4)} ${c.cy - 48 * Math.cos(c.fill * 2 * PI - 1e-4)} Z`}
              fill={c.isFlat ? SKY : AMBER} opacity={c.fill > 0.01 ? 0.85 : 0} />
            <text x={c.cx} y={c.cy + 6} textAnchor="middle" fill="#0f172a" fontSize="16" fontWeight="900" fontFamily="sans-serif" opacity={c.fill > 0.5 ? 1 : 0}>πr²</text>
          </g>
        ))}
      </UnfoldStage>
    );
  }
  return (
    <UnfoldStage s={s} update={update} mode={mode} orbit={orbit} onInteract={onInteract} readouts={readouts} rows={rows} caption={caption}>
      <Solid faces={faces} yaw={yaw} pitch={pitch} scale={scale} cy={cy} cx={W / 2 + 60} strokeWidth={0.8} />
    </UnfoldStage>
  );
}

function UnfoldStage({ s, update, mode, orbit, onInteract, readouts, rows, caption, children }) {
  const task = s.task;
  const done = !!task && mode === (task.mode || mode) && num(s.unfold, 0, 1, 0) >= 0.99;
  useDone(done, onInteract);
  return (
    <StoryStage eyebrow="Visualizer · Opening up the surfaces" title="Unfold a solid"
      footer={(
        <div className="space-y-3">
          {task && <TaskBanner text={task.text || 'Open the solid out completely.'} done={done} />}
          <ModePills options={UNFOLD_MODES} value={mode} onChange={(v) => update({ mode: v, unfold: 0 })} />
          <div className="flex flex-wrap gap-3 items-end">
            <Slider label={mode === 'sphere' || mode === 'hemisphere' ? 'Peel' : 'Unfold'} value={Math.round(num(s.unfold, 0, 1, 0) * 100)} min={0} max={100} onChange={(v) => update({ unfold: v / 100 })} />
            <button onClick={() => update({ unfold: num(s.unfold, 0, 1, 0) > 0.5 ? 0 : 1 })} className="px-3 py-1.5 rounded-full text-xs font-bold bg-amber-500/20 border border-amber-400 text-amber-200">
              {num(s.unfold, 0, 1, 0) > 0.5 ? 'Fold back' : 'Open it out'}
            </button>
            <SpinButton orbit={orbit} />
          </div>
          <div className="flex flex-wrap gap-2">
            {readouts.map(([l, v]) => <Readout key={l} label={l} value={v} tone="text-emerald-300" />)}
          </div>
        </div>
      )}>
      <svg viewBox={`0 0 ${W} ${H}`} className={STAGE_SVG} style={svgStyle} {...orbit.handlers}>
        <rect width={W} height={H} fill="#020617" />
        {children}
        <Legend rows={rows} title={caption.length > 26 ? null : caption} />
        {caption.length > 26 && <text x={W / 2} y={H - 34} textAnchor="middle" fill="#e2e8f0" fontSize="16" fontWeight="800" fontFamily="sans-serif">{caption}</text>}
        <Hint text="Drag to rotate" />
      </svg>
    </StoryStage>
  );
}

// ════════════════════════════════════════════════════════════════════
// 2. The six basic solids: sliders, live CSA / TSA / volume, cone and hemisphere "pours"
// ════════════════════════════════════════════════════════════════════
const SOLIDS = [
  { value: 'cuboid', label: 'Cuboid' },
  { value: 'cube', label: 'Cube' },
  { value: 'cylinder', label: 'Cylinder' },
  { value: 'cone', label: 'Cone' },
  { value: 'sphere', label: 'Sphere' },
  { value: 'hemisphere', label: 'Hemisphere' },
];

function solidStats(solid, r, h, l, b) {
  if (solid === 'cuboid') return { csa: 2 * h * (l + b), tsa: 2 * (l * b + b * h + h * l), v: l * b * h, f: ['V = l b h', 'TSA = 2(lb + bh + hl)'] };
  if (solid === 'cube') return { csa: 4 * l * l, tsa: 6 * l * l, v: l * l * l, f: ['V = a³', 'TSA = 6a²'] };
  if (solid === 'cylinder') return { csa: 2 * P * r * h, tsa: 2 * P * r * (r + h), v: P * r * r * h, f: ['V = πr²h', 'CSA = 2πrh'] };
  if (solid === 'cone') {
    const sl = Math.hypot(r, h);
    return { csa: P * r * sl, tsa: P * r * (sl + r), v: (P * r * r * h) / 3, f: ['V = ⅓πr²h', `CSA = πrl, l = ${f2(sl)}`] };
  }
  if (solid === 'sphere') return { csa: 4 * P * r * r, tsa: 4 * P * r * r, v: (4 / 3) * P * r ** 3, f: ['V = 4/3 πr³', 'S = 4πr²'] };
  return { csa: 2 * P * r * r, tsa: 3 * P * r * r, v: (2 / 3) * P * r ** 3, f: ['V = 2/3 πr³', 'CSA = 2πr², TSA = 3πr²'] };
}

export function Class10SurfaceVolumesSolidsWidget({ visual, onInteract }) {
  const [s, update] = useSceneState({ solid: 'cylinder', r: 7, h: 10, l: 6, b: 4, pour: 0, task: null }, visual);
  const solid = SOLIDS.some((m) => m.value === s.solid) ? s.solid : 'cylinder';
  const r = num(s.r, 1, 14, 7);
  const h = num(s.h, 1, 20, 10);
  const l = num(s.l, 1, 14, 6);
  const b = num(s.b, 1, 14, 4);
  const pourT = useTween(num(s.pour, 0, 3, 0), 1200);
  const tr = useTween(r, 600);
  const th = useTween(h, 600);
  const tl = useTween(l, 600);
  const tb = useTween(b, 600);
  const orbit = useOrbit(0.6, 0.42, 0.2);
  const st = solidStats(solid, r, h, l, b);
  const pourMode = (solid === 'cone' || solid === 'hemisphere') && num(s.pour, 0, 3, 0) > 0;

  let faces = [];
  const fit = (size) => 150 / Math.max(1, size);
  let scale = 20;
  let cy = 200;
  if (solid === 'cuboid' || solid === 'cube') {
    const L = tl;
    const B = solid === 'cube' ? tl : tb;
    const Hh = solid === 'cube' ? tl : th;
    faces = boxFaces({ a: L, b: B, h: Hh, y0: -Hh / 2, c: SKY });
    scale = fit(Math.max(L, B, Hh) * 1.15);
  } else if (solid === 'cylinder') {
    faces = cylinderFaces({ r: tr, h: th, y0: -th / 2, c: AMBER });
    scale = fit(Math.max(2 * tr, th) * 1.05);
  } else if (solid === 'cone' && !pourMode) {
    faces = coneFaces({ r: tr, h: th, y0: -th / 2, c: PINK });
    scale = fit(Math.max(2 * tr, th) * 1.05);
  } else if (solid === 'sphere') {
    faces = sphereFaces({ r: tr, c: GREEN });
    scale = fit(2 * tr * 1.05);
  } else if (solid === 'hemisphere' && !pourMode) {
    faces = hemiFaces({ r: tr, cy: -tr / 2, dir: 1, c: PURPLE });
    scale = fit(2 * tr * 1.05);
  } else {
    // pour: a glass cylinder of the same radius (cone: same height; hemisphere: height r) fills up
    const hh = solid === 'cone' ? th : tr;
    const frac = pourT / 3; // each cone pour fills one third of the cylinder
    const level = solid === 'cone' ? frac * hh : clamp(pourT, 0, 1.5) * (2 / 3) * hh;
    const glass = cylinderFaces({ r: tr, h: hh, y0: -hh / 2, c: '#94a3b8', top: false }).map((f) => ({ ...f, o: 0.22, cull: false, bias: f.tag === 'side' ? 0 : -5 }));
    const water = level > 0.01 ? cylinderFaces({ r: tr * 0.97, h: Math.min(level, hh), y0: -hh / 2, c: SKY }).map((f) => ({ ...f, o: 0.75 })) : [];
    const ghostCone = solid === 'cone'
      ? moveXZ(coneFaces({ r: tr, h: th, y0: -th / 2, c: PINK }), -2.6 * tr, 0)
      : moveXZ(hemiFaces({ r: tr, cy: -tr / 2, dir: 1, c: PURPLE }), -2.6 * tr, 0);
    faces = [...ghostCone, ...water, ...glass];
    scale = fit(Math.max(4.4 * tr, hh) * 1.0);
    cy = 205;
  }
  const pourCount = Math.round(num(s.pour, 0, 3, 0));
  const pourMax = solid === 'cone' ? 3 : 1;
  const task = s.task;
  const done = !!task && solid === task.solid
    && (task.r == null || r === task.r) && (task.h == null || h === task.h)
    && (task.pour == null || pourCount >= task.pour);
  useDone(done, onInteract);
  const pourNote = solid === 'cone'
    ? `${Math.min(pourCount, 3)} cone${pourCount === 1 ? '' : 's'} poured: cylinder ${pourCount >= 3 ? 'full!' : `${pourCount}/3 full`}`
    : (pourCount >= 1 ? 'One hemisphere fills 2/3 of the cylinder (height r)' : '');

  return (
    <StoryStage eyebrow="Visualizer · The six basic solids" title="Measure a solid"
      footer={(
        <div className="space-y-3">
          {task && <TaskBanner text={task.text || 'Build the solid asked for.'} done={done} />}
          <ModePills options={SOLIDS} value={solid} onChange={(v) => update({ solid: v, pour: 0 })} />
          <div className="flex flex-wrap gap-3">
            {(solid === 'cuboid' || solid === 'cube') && <Slider label={solid === 'cube' ? 'Edge a' : 'Length l'} value={l} min={1} max={14} onChange={(v) => update({ l: v })} />}
            {solid === 'cuboid' && <Slider label="Breadth b" value={b} min={1} max={14} onChange={(v) => update({ b: v })} />}
            {solid !== 'cuboid' && solid !== 'cube' && <Slider label="Radius r" value={r} min={1} max={14} onChange={(v) => update({ r: v })} />}
            {(solid === 'cylinder' || solid === 'cone' || solid === 'cuboid') && <Slider label="Height h" value={h} min={1} max={20} onChange={(v) => update({ h: v })} />}
          </div>
          <div className="flex flex-wrap gap-2 items-center">
            {(solid === 'cone' || solid === 'hemisphere') && (
              <button onClick={() => update({ pour: pourCount >= pourMax ? 0 : pourCount + 1 })} className="px-3 py-1.5 rounded-full text-xs font-bold bg-sky-500/20 border border-sky-400 text-sky-200">
                {pourCount >= pourMax ? 'Empty the glass' : `Pour ${solid === 'cone' ? 'a cone' : 'the hemisphere'} into a cylinder`}
              </button>
            )}
            <SpinButton orbit={orbit} />
          </div>
          <div className="flex flex-wrap gap-2">
            {solid !== 'cube' && solid !== 'sphere' && <Readout label={solid === 'cuboid' ? 'Lateral SA' : 'Curved SA'} value={f2(st.csa)} tone="text-amber-300" />}
            <Readout label={solid === 'sphere' ? 'Surface area' : 'Total SA'} value={f2(st.tsa)} tone="text-pink-300" />
            <Readout label="Volume" value={f2(st.v)} tone="text-emerald-300" />
          </div>
        </div>
      )}>
      <svg viewBox={`0 0 ${W} ${H}`} className={STAGE_SVG} style={svgStyle} {...orbit.handlers}>
        <rect width={W} height={H} fill="#020617" />
        <Solid faces={faces} yaw={orbit.yaw} pitch={orbit.pitch} scale={scale} cx={W / 2 + 70} cy={cy} />
        <g>
          <rect x="12" y="12" width="200" height="74" rx="10" fill="#0f172a" fillOpacity="0.85" stroke="#334155" />
          <text x="24" y="40" fill={GREEN} fontSize="17" fontWeight="900" fontFamily="monospace">{st.f[0]}</text>
          <text x="24" y="68" fill={AMBER} fontSize={st.f[1].length > 18 ? 12 : 15} fontWeight="800" fontFamily="monospace">{st.f[1]}</text>
        </g>
        {pourMode && <text x={W / 2} y={H - 34} textAnchor="middle" fill={SKY} fontSize="16" fontWeight="800" fontFamily="sans-serif">{pourNote}</text>}
        <text x="24" y={H - 14} fill="#64748b" fontSize="13" fontFamily="sans-serif">π = 22/7, units in cm</text>
        <Hint text="Drag to rotate" />
      </svg>
    </StoryStage>
  );
}

// ════════════════════════════════════════════════════════════════════
// 3. Joining solids: hidden faces disappear, only the outer surface counts
// ════════════════════════════════════════════════════════════════════
const JOIN_MODES = [
  { value: 'toy', label: 'Toy top' },
  { value: 'capsule', label: 'Capsule' },
  { value: 'tent', label: 'Tent' },
  { value: 'block', label: 'Cube block' },
  { value: 'birdbath', label: 'Bird-bath' },
];

const JOIN_INFO = {
  toy: {
    title: 'Cone on a hemisphere', unit: 'cm²', scale: 34, cy: 175,
    parts: [['Hemisphere 2πr²', 19.25], ['Cone πrl', 20.35]], total: '39.6 cm²', note: 'r = 1.75, cone height 3.25, l ≈ 3.7',
  },
  capsule: {
    title: 'Cylinder with two hemispheres', unit: 'mm²', scale: 16, cy: 185,
    parts: [['Cylinder 2πrh', 141.43], ['2 hemispheres 4πr²', 78.57]], total: '220 mm²', note: 'r = 2.5, cylinder 9, length 14',
  },
  tent: {
    title: 'Cone on a cylinder', unit: 'm²', scale: 36, cy: 205,
    parts: [['Cylinder 2πrh', 26.4], ['Cone πrl', 17.6]], total: '44 m² of canvas', note: 'r = 2, h = 2.1, l = 2.8 (no floor)',
  },
  block: {
    title: 'Hemisphere on a cube', unit: 'cm²', scale: 22, cy: 210,
    parts: [['Cube 6a²', 150], ['minus base πr²', -13.86], ['Hemisphere 2πr²', 27.72]], total: '163.86 cm²', note: 'a = 5, r = 2.1',
  },
  birdbath: {
    title: 'Cylinder with a bowl scooped out', unit: 'm²', scale: 95, cy: 250,
    parts: [['Outside 2πrh', 2.73], ['Bowl 2πr²', 0.57]], total: '3.3 m²', note: 'r = 0.3, h = 1.45 (base not counted)',
  },
};

function joinFaces(mode, j, view) {
  // j: 0 = parts apart, 1 = joined. view: 'parts' | 'xray' | 'outer'
  const gap = (1 - j);
  const hidden = { c: RED, cull: false, bias: 0 };
  const showHidden = view !== 'outer';
  const outerGlow = view === 'outer' && j > 0.98;
  const A = outerGlow ? GREEN : AMBER;
  const B = outerGlow ? GREEN : SKY;
  const alpha = view === 'xray' && j > 0.98 ? 0.4 : 1;
  const paint = (faces, col, isHidden) => faces.map((f) => (isHidden(f)
    ? { ...f, ...hidden, o: showHidden ? (j > 0.98 ? 0.85 : 0.75) : 0, bias: j > 0.98 ? 0 : 0 }
    : { ...f, c: col, o: alpha }));
  if (mode === 'toy') {
    const r = 1.75;
    const hemi = paint(hemiFaces({ r, cy: 0, dir: -1, c: A, discTag: 'hid' }), B, (f) => f.tag === 'hid');
    const cone = paint(moveY(coneFaces({ r, h: 3.25, y0: 0, c: A, baseTag: 'hid' }), gap * 2.2), A, (f) => f.tag === 'hid');
    return [...moveY(hemi, -gap * 0.6), ...cone];
  }
  if (mode === 'capsule') {
    const r = 2.5;
    const cyl = paint(cylinderFaces({ r, h: 9, y0: -4.5, c: A, topTag: 'hid', bottomTag: 'hid' }), A, (f) => f.tag === 'hid');
    const top = paint(moveY(hemiFaces({ r, cy: 4.5, dir: 1, c: B, discTag: 'hid' }), gap * 3.5), B, (f) => f.tag === 'hid');
    const bot = paint(moveY(hemiFaces({ r, cy: -4.5, dir: -1, c: B, discTag: 'hid' }), -gap * 3.5), B, (f) => f.tag === 'hid');
    return [...cyl, ...top, ...bot];
  }
  if (mode === 'tent') {
    const r = 2;
    const cyl = paint(cylinderFaces({ r, h: 2.1, y0: -2, c: A, topTag: 'hid', bottomTag: 'floor' }), A, (f) => f.tag === 'hid')
      .map((f) => (f.tag === 'floor' ? { ...f, c: '#475569', o: 0.9 } : f));
    const cone = paint(moveY(coneFaces({ r, h: Math.sqrt(2.8 * 2.8 - 4), y0: 0.1, c: B, baseTag: 'hid' }), gap * 1.6), B, (f) => f.tag === 'hid');
    return [...cyl, ...cone];
  }
  if (mode === 'block') {
    const a = 5;
    const r = 2.1;
    const cube = boxFaces({ a, b: a, h: a, y0: -2.5, c: A }).map((f) => ({ ...f, c: A, o: alpha }));
    const patch = face(Array.from({ length: 28 }, (_, i) => [r * Math.cos((i / 28) * 2 * PI), 2.52, r * Math.sin((i / 28) * 2 * PI)]), [0, 1, 0], RED,
      { cull: true, o: showHidden ? 0.85 : 0, bias: 0.6 });
    const dome = paint(moveY(hemiFaces({ r, cy: 2.5, dir: 1, c: B, discTag: 'hid' }), gap * 2.4), B, (f) => f.tag === 'hid');
    return [...cube, patch, ...dome];
  }
  // birdbath: a cylinder whose top has a hemispherical bowl scooped out
  const r = 0.3;
  const h = 1.45;
  const y0 = -0.9;
  const cyl = cylinderFaces({ r, h, y0, c: A, topTag: 'lid', bottomTag: 'floor' }).map((f) => {
    if (f.tag === 'lid') return { ...f, c: RED, o: showHidden ? 1 - j * 0.85 : 1 - j, bias: -0.2 };
    if (f.tag === 'floor') return { ...f, c: '#475569' };
    return { ...f, c: A, o: alpha };
  });
  const bowl = hemiFaces({ r: r * 0.985, cy: y0 + h, dir: -1, c: B, inward: true, disc: false }).map((f) => ({ ...f, c: B, o: j }));
  const scoop = moveY(hemiFaces({ r, cy: y0 + h, dir: -1, c: RED, discTag: 'hid' }), j * 0.75).map((f) => ({ ...f, c: RED, o: j > 0.02 && showHidden ? 0.55 : 0, cull: true }));
  return [...cyl, ...bowl, ...scoop];
}

export function Class10SurfaceVolumesJoinWidget({ visual, onInteract }) {
  const [s, update] = useSceneState({ mode: 'toy', join: 0, view: 'parts', task: null }, visual);
  const mode = JOIN_INFO[s.mode] ? s.mode : 'toy';
  const view = ['parts', 'xray', 'outer'].includes(s.view) ? s.view : 'parts';
  const joinTarget = num(s.join, 0, 1, 0);
  const j = clamp(useTween(joinTarget, 1300), 0, 1);
  const orbit = useOrbit(0.5, 0.38, 0.22);
  const info = JOIN_INFO[mode];
  const faces = joinFaces(mode, j, view);
  const task = s.task;
  const done = !!task && mode === (task.mode || mode) && joinTarget >= 0.99 && view === (task.view || 'outer');
  useDone(done, onInteract);
  const sum = info.parts.reduce((a, [, v]) => a + v, 0);
  const rows = [
    { label: 'outer, painted surface', color: view === 'outer' && j > 0.98 ? GREEN : AMBER },
    { label: 'hidden joint (not counted)', color: RED, dim: view === 'outer' },
  ];
  return (
    <StoryStage eyebrow="Visualizer · Surface area of a combination" title={info.title}
      footer={(
        <div className="space-y-3">
          {task && <TaskBanner text={task.text || 'Join the solids and show only the outer surface.'} done={done} />}
          <ModePills options={JOIN_MODES} value={mode} onChange={(v) => update({ mode: v, join: 0, view: 'parts' })} />
          <div className="flex flex-wrap gap-3 items-end">
            <Slider label={mode === 'birdbath' ? 'Scoop' : 'Join'} value={Math.round(joinTarget * 100)} min={0} max={100} onChange={(v) => update({ join: v / 100 })} />
            <ModePills options={[{ value: 'parts', label: 'Solid' }, { value: 'xray', label: 'X-ray joint' }, { value: 'outer', label: 'Outer surface only' }]} value={view} onChange={(v) => update({ view: v })} />
            <SpinButton orbit={orbit} />
          </div>
          <div className="flex flex-wrap gap-2">
            {info.parts.map(([l, v]) => <Readout key={l} label={l} value={`${v < 0 ? '−' : ''}${f2(Math.abs(v))}`} tone={v < 0 ? 'text-red-300' : 'text-amber-300'} />)}
            <Readout label="Total surface" value={j > 0.98 && view === 'outer' ? info.total : '?'} tone="text-emerald-300" />
          </div>
        </div>
      )}>
      <svg viewBox={`0 0 ${W} ${H}`} className={STAGE_SVG} style={svgStyle} {...orbit.handlers}>
        <rect width={W} height={H} fill="#020617" />
        <Solid faces={faces} yaw={orbit.yaw} pitch={orbit.pitch} scale={info.scale} cx={W / 2 + 70} cy={info.cy} />
        <Legend rows={rows} />
        <text x="24" y={H - 40} fill="#94a3b8" fontSize="13" fontFamily="sans-serif">{info.note}</text>
        <text x="24" y={H - 18} fill={j > 0.98 && view === 'outer' ? GREEN : '#64748b'} fontSize="14" fontWeight="800" fontFamily="sans-serif"
          style={{ transition: 'fill 400ms' }}>
          {j > 0.98 && view === 'outer' ? `Add the parts: ${f2(sum)} ${info.unit}` : 'Count only what you can touch'}
        </text>
        <Hint text="Drag to rotate" />
      </svg>
    </StoryStage>
  );
}

// ════════════════════════════════════════════════════════════════════
// 4. Volume of a combination: add the parts (or take away the hollow)
// ════════════════════════════════════════════════════════════════════
const VOL_MODES = [
  { value: 'gulab', label: 'Gulab jamun' },
  { value: 'toy', label: 'Toy + cylinder' },
  { value: 'shed', label: 'Shed' },
  { value: 'penstand', label: 'Pen stand' },
  { value: 'glass', label: 'Juice glass' },
];

const VOL_INFO = {
  gulab: {
    title: 'Cylinder + two hemispheres', scale: 34, cy: 180, unit: 'cm³',
    steps: [['Cylinder πr²h', '13.55'], ['2 hemispheres ⁴⁄₃πr³', '11.50'], ['One gulab jamun', '25.05']],
    note: 'r = 1.4, length 5, so cylinder part = 2.2',
  },
  toy: {
    title: 'Cone on a hemisphere', scale: 36, cy: 185, unit: 'cm³',
    steps: [['Hemisphere 2/3 πr³', '16.75'], ['Cone 1/3 πr²h', '8.37'], ['Toy = 8π', '25.12']],
    note: 'r = 2, cone height 2, π = 3.14',
  },
  shed: {
    title: 'Cuboid + half cylinder', scale: 11, cy: 215, unit: 'm³',
    steps: [['Cuboid 7 × 15 × 8', '840'], ['Half cylinder ½πr²l', '288.75'], ['Shed', '1128.75']],
    note: 'base 7 m × 15 m, walls 8 m, roof radius 3.5 m',
  },
  penstand: {
    title: 'Cuboid minus 4 cones', scale: 17, cy: 205, unit: 'cm³',
    steps: [['Cuboid 15 × 10 × 3.5', '525'], ['4 cones 4 × ⅓πr²h', '− 1.47'], ['Wood left', '523.53']],
    note: 'each hole: r = 0.5, depth 1.4',
  },
  glass: {
    title: 'Cylinder minus a raised hemisphere', scale: 22, cy: 190, unit: 'cm³',
    steps: [['Looks like πr²h', '196.25'], ['Raised bottom 2/3 πr³', '− 32.71'], ['Really holds', '163.54']],
    note: 'r = 2.5, height 10, π = 3.14',
  },
};

function volumeFaces(mode, st, showCyl) {
  // st: animated step 0..3 (parts light up one by one)
  const lit = (k) => clamp(st - k + 1, 0, 1); // 0..1 as part k (1-based) lights up
  const tint = (base, k, col) => (lit(k) > 0.5 ? col : base);
  const grey = '#64748b';
  if (mode === 'gulab') {
    const r = 1.4;
    const c = tint(grey, 1, AMBER);
    const hcol = tint(grey, 2, PINK);
    const all = st >= 2.5;
    return [
      ...cylinderFaces({ r, h: 2.2, y0: -1.1, c: all ? '#b45309' : c, top: false, bottom: false }),
      ...hemiFaces({ r, cy: 1.1, dir: 1, c: all ? '#b45309' : hcol, disc: false }),
      ...hemiFaces({ r, cy: -1.1, dir: -1, c: all ? '#b45309' : hcol, disc: false }),
    ].map((f) => ({ ...f, p: f.p.map(([x, y, z]) => [y, -x, z]), n: [f.n[1], -f.n[0], f.n[2]] })); // lie it down
  }
  if (mode === 'toy') {
    const out = [
      ...hemiFaces({ r: 2, cy: 0, dir: -1, c: tint(grey, 1, PURPLE), disc: false }),
      ...coneFaces({ r: 2, h: 2, y0: 0, c: tint(grey, 2, PINK), base: false }),
    ];
    if (showCyl) out.push(...cylinderFaces({ r: 2.02, h: 4, y0: -2, c: SKY }).map((f) => ({ ...f, o: 0.18, cull: false, stroke: f.tag === 'side' ? undefined : SKY })));
    return out;
  }
  if (mode === 'shed') {
    return [
      ...boxFaces({ a: 7, b: 15, h: 8, y0: -8, c: tint(grey, 1, SKY) }),
      ...halfCylFaces({ r: 3.5, len: 15, y0: 0, c: tint(grey, 2, AMBER) }),
    ].map((f) => ({ ...f, p: f.p.map(([x, y, z]) => [x, y + 3, z]) }));
  }
  if (mode === 'penstand') {
    const out = boxFaces({ a: 15, b: 10, h: 3.5, y0: -1.75, c: tint(grey, 1, '#a16207') });
    const lift = clamp(st - 1, 0, 1) * 3.2;
    [[-4.5, -2.5], [4.5, -2.5], [-4.5, 2.5], [4.5, 2.5]].forEach(([x, z]) => {
      // dark hole on the top face and the cone of wood pulled out of it
      out.push({ ...face(Array.from({ length: 20 }, (_, i) => [x + 0.5 * Math.cos((i / 20) * 2 * PI), 1.76, z + 0.5 * Math.sin((i / 20) * 2 * PI)]), [0, 1, 0], '#0b0f19'), flat: true, o: lit(2) > 0 ? 1 : 0, bias: 1 });
      out.push(...moveXZ(moveY(coneFaces({ r: 0.5, h: 1.4, y0: 1.75, c: RED, down: true, seg: 16 }), lift), x, z)
        .map((f) => ({ ...f, o: lit(2) > 0 ? 1 : 0, bias: 2 })));
    });
    return out;
  }
  // glass: transparent cylinder, juice around a raised hemispherical bottom
  const r = 2.5;
  const out = cylinderFaces({ r, h: 10, y0: -5, c: '#cbd5e1', top: false }).map((f) => ({ ...f, o: 0.16, cull: false, stroke: f.tag === 'side' ? undefined : '#e2e8f0' }));
  const juiceLevel = clamp(st, 0, 1) * 9.4;
  if (juiceLevel > 0.05) out.push(...cylinderFaces({ r: r * 0.96, h: juiceLevel, y0: -5, c: '#f97316' }).map((f) => ({ ...f, o: 0.55 })));
  out.push(...hemiFaces({ r: r * 0.97, cy: -5, dir: 1, c: lit(2) > 0.5 ? RED : '#e2e8f0', disc: false }).map((f) => ({ ...f, bias: 3 })));
  return out;
}

export function Class10SurfaceVolumesVolumeWidget({ visual, onInteract }) {
  const [s, update] = useSceneState({ mode: 'gulab', step: 0, count: 1, showCyl: false, task: null }, visual);
  const mode = VOL_INFO[s.mode] ? s.mode : 'gulab';
  const step = Math.round(num(s.step, 0, 3, 0));
  const st = useTween(step, 900);
  const count = Math.round(num(s.count, 1, 60, 1));
  const orbit = useOrbit(0.55, 0.4, 0.2);
  const info = VOL_INFO[mode];
  const faces = volumeFaces(mode, st, !!s.showCyl);
  const task = s.task;
  const done = !!task && mode === (task.mode || mode) && step >= (task.step ?? 0)
    && (task.count == null || count === task.count) && (task.showCyl == null || !!s.showCyl === task.showCyl);
  useDone(done, onInteract);
  const one = 25.05;
  const total = one * count;
  return (
    <StoryStage eyebrow="Visualizer · Volume of a combination" title={info.title}
      footer={(
        <div className="space-y-3">
          {task && <TaskBanner text={task.text || 'Finish the calculation.'} done={done} />}
          <ModePills options={VOL_MODES} value={mode} onChange={(v) => update({ mode: v, step: 0, showCyl: false })} />
          <div className="flex flex-wrap gap-2 items-center">
            <button onClick={() => update({ step: step >= 3 ? 0 : step + 1 })} className="px-3 py-1.5 rounded-full text-xs font-bold bg-amber-500/20 border border-amber-400 text-amber-200">
              {step >= 3 ? 'Start again' : step === 0 ? 'Measure part 1' : step === 1 ? 'Measure part 2' : 'Combine'}
            </button>
            {mode === 'toy' && (
              <button onClick={() => update({ showCyl: !s.showCyl })} className="px-3 py-1.5 rounded-full text-xs font-bold border border-sky-400 text-sky-200">
                {s.showCyl ? 'Hide cylinder' : 'Wrap a cylinder around it'}
              </button>
            )}
            <SpinButton orbit={orbit} />
          </div>
          {mode === 'gulab' && <Slider label="Gulab jamuns" value={count} min={1} max={60} onChange={(v) => update({ count: v })} />}
          <div className="flex flex-wrap gap-2">
            {info.steps.map(([l, v], i) => (
              <div key={l} style={{ opacity: step > i ? 1 : 0.25, transition: 'opacity 500ms' }}>
                <Readout label={l} value={step > i ? `${v} ${i === 2 ? info.unit : ''}` : '?'} tone={i === 2 ? 'text-emerald-300' : v.startsWith('−') ? 'text-red-300' : 'text-amber-300'} />
              </div>
            ))}
            {mode === 'gulab' && step >= 3 && (
              <>
                <Readout label={`${count} jamuns`} value={`${f2(total)} cm³`} tone="text-sky-300" />
                <Readout label="Syrup 30%" value={`≈ ${f2(total * 0.3)} cm³`} tone="text-pink-300" />
              </>
            )}
            {mode === 'toy' && s.showCyl && <Readout label="Cylinder 16π − toy 8π" value="25.12 cm³" tone="text-sky-300" />}
          </div>
        </div>
      )}>
      <svg viewBox={`0 0 ${W} ${H}`} className={STAGE_SVG} style={svgStyle} {...orbit.handlers}>
        <rect width={W} height={H} fill="#020617" />
        <Solid faces={faces} yaw={orbit.yaw} pitch={orbit.pitch} scale={info.scale} cx={W / 2 + 60} cy={info.cy} />
        <g>
          <rect x="12" y="12" width="262" height={34 + 24 * Math.min(3, step)} rx="10" fill="#0f172a" fillOpacity="0.85" stroke="#334155" style={{ transition: 'height 400ms' }} />
          <text x="24" y="36" fill="#e2e8f0" fontSize="14" fontWeight="800" fontFamily="sans-serif">{mode === 'penstand' || mode === 'glass' ? 'Whole − hollow' : 'Part 1 + Part 2'}</text>
          {info.steps.slice(0, step).map(([l, v], i) => (
            <text key={l} x="24" y={60 + i * 24} fill={i === 2 ? GREEN : v.startsWith('−') ? RED : AMBER} fontSize="13" fontWeight="800" fontFamily="monospace">
              {`${l}: ${v}`}
            </text>
          ))}
        </g>
        <text x="24" y={H - 16} fill="#94a3b8" fontSize="13" fontFamily="sans-serif">{info.note}</text>
        <Hint text="Drag to rotate" />
      </svg>
    </StoryStage>
  );
}

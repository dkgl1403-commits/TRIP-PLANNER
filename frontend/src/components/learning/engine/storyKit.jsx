import React, { useState, useEffect, useRef, createContext, useContext } from 'react';
import { useKidMode, KID_FONT } from './kidKit';

// ─── Shared building blocks for scene-driven story widgets ───
// A story widget receives `visual` (the current scene's visual state from the lesson config)
// and `onInteract` (call it when the learner finishes a "your turn" task).

const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

// Smoothly animates a number towards `target`. Returns the current (in-between) value.
export function useTween(target, duration = 900) {
  const [value, setValue] = useState(target);
  const fromRef = useRef(target);
  const valueRef = useRef(target);

  useEffect(() => {
    fromRef.current = valueRef.current;
    if (fromRef.current === target) return;
    let frame;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, Math.max(0, (now - start) / duration)); // rAF time can be slightly before `start`
      const v = fromRef.current + (target - fromRef.current) * easeInOutCubic(t);
      valueRef.current = v;
      setValue(v);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, duration]);

  return value;
}

// Merges scene-driven state with learner-driven state. When a new scene arrives, the scene wins;
// when the learner drags/clicks, their change wins until the next scene.
export function useSceneState(defaults, visual) {
  const [state, setState] = useState({ ...defaults, ...(visual || {}) });
  const key = JSON.stringify(visual || {});
  useEffect(() => {
    setState({ ...defaults, ...(visual || {}) });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  const update = (patch) => setState((s) => ({ ...s, ...patch }));
  return [state, update];
}

// Geometry helpers (SVG y-axis points down, so maths angles are flipped)
export const toRad = (deg) => (deg * Math.PI) / 180;
export const polar = (cx, cy, r, deg) => [cx + r * Math.cos(toRad(deg)), cy - r * Math.sin(toRad(deg))];

export function arcPath(cx, cy, r, fromDeg, toDeg) {
  const sweep = toDeg - fromDeg;
  if (Math.abs(sweep) < 0.01) return '';
  if (Math.abs(sweep) >= 359.99) {
    const [x1, y1] = polar(cx, cy, r, fromDeg);
    const [x2, y2] = polar(cx, cy, r, fromDeg + 180);
    return `M ${x1} ${y1} A ${r} ${r} 0 1 0 ${x2} ${y2} A ${r} ${r} 0 1 0 ${x1} ${y1}`;
  }
  const [x1, y1] = polar(cx, cy, r, fromDeg);
  const [x2, y2] = polar(cx, cy, r, toDeg);
  const large = Math.abs(sweep) > 180 ? 1 : 0;
  const dir = sweep > 0 ? 0 : 1;
  return `M ${x1} ${y1} A ${r} ${r} 0 ${large} ${dir} ${x2} ${y2}`;
}

export function sectorPath(cx, cy, r, fromDeg, toDeg) {
  if (Math.abs(toDeg - fromDeg) < 0.01) return '';
  if (Math.abs(toDeg - fromDeg) >= 359.99) return `${arcPath(cx, cy, r, fromDeg, toDeg)} Z`;
  return `M ${cx} ${cy} L ${polar(cx, cy, r, fromDeg).join(' ')} ${arcPath(cx, cy, r, fromDeg, toDeg).replace(/^M [^A]+/, '')} Z`;
}

// Converts a pointer event to SVG viewBox coordinates
export function svgPoint(svg, evt) {
  const pt = svg.createSVGPoint();
  pt.x = evt.clientX;
  pt.y = evt.clientY;
  return pt.matrixTransform(svg.getScreenCTM().inverse());
}

// Drag helper: calls onMove(x, y) in SVG coordinates while the pointer is held down
export function useSvgDrag(svgRef, onMove) {
  const dragging = useRef(false);
  const start = (e) => {
    dragging.current = true;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    e.preventDefault();
  };
  const move = (e) => {
    if (!dragging.current || !svgRef.current) return;
    const p = svgPoint(svgRef.current, e);
    onMove(p.x, p.y);
  };
  const end = () => { dragging.current = false; };
  return { onPointerDown: start, onPointerMove: move, onPointerUp: end, onPointerCancel: end };
}

// Provided by LessonEngine: fullscreen then covers the whole lesson screen (story controls included)
export const StageFullscreenContext = createContext(null);

// Provided by LessonEngine: whether the 3D tilt/depth effect is on (learners can switch it off)
export const Stage3DContext = createContext({ enabled: true });

const FLAT = { rx: 0, ry: 0, gx: 50, gy: 50, active: false };

// Gives the stage a 3D feel: it tilts towards the mouse (or the phone's tilt on Android), shows a soft
// light glare, and presses in slightly when touched. While the learner drags inside it the stage lies
// flat, so drag positions stay exact.
function useStageTilt(enabled) {
  const ref = useRef(null);
  const [tilt, setTilt] = useState(FLAT);
  const [pressed, setPressed] = useState(false);
  const holding = useRef(false);
  const frame = useRef(0);

  useEffect(() => {
    if (!enabled) { setTilt(FLAT); return undefined; }
    const coarse = window.matchMedia?.('(pointer: coarse)').matches;
    if (!coarse || typeof window.DeviceOrientationEvent === 'undefined') return undefined;
    let base = null;
    const onTilt = (e) => {
      if (e.beta == null || e.gamma == null || holding.current) return;
      if (!base) base = { b: e.beta, g: e.gamma };
      cancelAnimationFrame(frame.current);
      frame.current = requestAnimationFrame(() => {
        const rx = Math.max(-6, Math.min(6, -(e.beta - base.b) / 3));
        const ry = Math.max(-7, Math.min(7, (e.gamma - base.g) / 3));
        setTilt({ rx, ry, gx: 50 + ry * 5, gy: 50 - rx * 5, active: true });
      });
    };
    window.addEventListener('deviceorientation', onTilt);
    return () => { window.removeEventListener('deviceorientation', onTilt); cancelAnimationFrame(frame.current); };
  }, [enabled]);

  useEffect(() => {
    const release = () => {
      if (!holding.current) return;
      holding.current = false;
      setTimeout(() => setPressed(false), 140);
    };
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', release);
    return () => { window.removeEventListener('pointerup', release); window.removeEventListener('pointercancel', release); };
  }, []);

  const handlers = enabled ? {
    onPointerMove: (e) => {
      if (holding.current || e.pointerType === 'touch' || !ref.current) return;
      const r = ref.current.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      cancelAnimationFrame(frame.current);
      frame.current = requestAnimationFrame(() => setTilt({ rx: (0.5 - py) * 7, ry: (px - 0.5) * 9, gx: px * 100, gy: py * 100, active: true }));
    },
    onPointerLeave: () => { cancelAnimationFrame(frame.current); setTilt(FLAT); },
    onPointerDownCapture: (e) => {
      holding.current = true;
      setPressed(true);
      setTilt(FLAT);
      if (e.pointerType === 'touch') navigator.vibrate?.(8);
    },
  } : {};

  const flat = !enabled || holding.current;
  const style = flat
    ? { transform: pressed && enabled ? 'scale(0.992)' : 'none', transition: 'transform 140ms ease-out' }
    : {
      transform: `perspective(1100px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateZ(0)${pressed ? ' scale(0.99)' : ''}`,
      transition: tilt.active ? 'transform 120ms ease-out' : 'transform 500ms ease',
      boxShadow: tilt.active ? `${-tilt.ry * 1.6}px ${tilt.rx * 1.6 + 14}px 40px rgba(0,0,0,0.55)` : undefined,
    };
  const glare = enabled && tilt.active && !holding.current
    ? { background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.10), transparent 55%)`, opacity: 1 }
    : { opacity: 0 };
  return { ref, handlers, style, glare };
}

// Standard frame for every story widget: title strip, fullscreen toggle, stage, optional footer
export function StoryStage({ eyebrow, title, children, footer, accent = 'text-amber-400' }) {
  const kid = useKidMode();
  const host = useContext(StageFullscreenContext);
  const { enabled: tiltOn } = useContext(Stage3DContext);
  const [localFullscreen, setLocalFullscreen] = useState(false);
  const isFullscreen = host ? host.fullscreen : localFullscreen;
  const setIsFullscreen = host ? () => host.toggle() : setLocalFullscreen;
  const selfFixed = isFullscreen && !host;
  const tilt = useStageTilt(tiltOn && !kid);
  if (kid) return <KidStage title={title} footer={footer}>{children}</KidStage>;
  return (
    <div className={`w-full flex flex-col p-2.5 sm:p-4 md:p-5 bg-slate-900 text-slate-100 font-sans border border-slate-800 ${selfFixed ? 'fixed inset-0 z-[200] rounded-none h-screen w-screen pb-24 overflow-y-auto' : 'rounded-2xl shadow-2xl'}`}>
      <div className="flex justify-between items-center mb-2 pb-2 sm:mb-3 sm:pb-3 border-b border-slate-800 gap-3">
        <div className="min-w-0">
          {eyebrow && <span className={`${accent} font-bold uppercase text-[11px] tracking-wider hidden sm:block font-mono`}>{eyebrow}</span>}
          <h3 className="text-base sm:text-lg md:text-xl font-bold text-white truncate">{title}</h3>
        </div>
        <button onClick={() => setIsFullscreen(!isFullscreen)} title={isFullscreen ? 'Exit fullscreen (Esc)' : 'Fullscreen (F)'} className="shrink-0 flex items-center gap-1 px-2 py-1 sm:px-3 sm:py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold transition">
          <span className="material-symbols-outlined text-base">{isFullscreen ? 'close_fullscreen' : 'open_in_full'}</span>
          <span className="hidden sm:inline">{isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}</span>
        </button>
      </div>
      <div
        ref={tilt.ref}
        {...tilt.handlers}
        style={tilt.style}
        className={`relative bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden will-change-transform ${selfFixed ? 'flex-grow flex items-center justify-center' : ''}`}
      >
        {children}
        <div aria-hidden className="pointer-events-none absolute inset-0 transition-opacity duration-300" style={tilt.glare} />
      </div>
      {footer && <div className="mt-2 sm:mt-3">{footer}</div>}
    </div>
  );
}

// Game-mode frame: a bright card with a ribbon title; the game screen is already fullscreen
function KidStage({ title, children, footer }) {
  return (
    <div className="w-full flex flex-col rounded-[28px] bg-white/95 border-4 border-white shadow-[0_10px_0_rgba(30,27,75,0.18)] p-2 sm:p-3" style={{ fontFamily: KID_FONT }}>
      {title && <h3 className="text-center text-lg sm:text-xl font-extrabold text-indigo-950 leading-tight px-2 pb-1 truncate">{title}</h3>}
      <div className="relative rounded-[22px] overflow-hidden bg-gradient-to-b from-sky-100 to-amber-50">{children}</div>
      {footer && <div className="mt-2 px-1 kid-footer">{footer}</div>}
    </div>
  );
}

// Pill-shaped segmented control used by widgets for modes
export function ModePills({ options, value, onChange }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button
          key={o.value}
          onClick={() => onChange(o.value)}
          className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all ${value === o.value ? 'bg-amber-500/20 border-amber-400 text-amber-300' : 'border-slate-700 text-slate-400 hover:text-white hover:border-slate-500'}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

// Big friendly readout used under diagrams ("∠AOB = 47°")
export function Readout({ label, value, tone = 'text-emerald-400' }) {
  return (
    <div className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-center min-w-[90px]">
      <div className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">{label}</div>
      <div className={`text-lg font-black font-mono ${tone}`}>{value}</div>
    </div>
  );
}

// Fades/zooms children in whenever `show` turns true
export function Reveal({ show, children, delay = 0 }) {
  return (
    <g style={{ opacity: show ? 1 : 0, transition: `opacity 600ms ease ${delay}ms`, pointerEvents: show ? 'auto' : 'none' }}>
      {children}
    </g>
  );
}

// ─── Shared drawing palette and SVG pieces for story diagrams ───
export const INK = '#e2e8f0';
export const AMBER = '#fbbf24';
export const SKY = '#38bdf8';
export const GREEN = '#34d399';
export const PINK = '#f472b6';
export const PURPLE = '#a78bfa';
export const RED = '#f87171';

export function Arrowhead({ x, y, deg, color = INK, size = 12 }) {
  const [x1, y1] = polar(x, y, size, deg + 150);
  const [x2, y2] = polar(x, y, size, deg - 150);
  return <polygon points={`${x},${y} ${x1},${y1} ${x2},${y2}`} fill={color} />;
}

export function Dot({ x, y, label, color = AMBER, dx = -6, dy = -14, r = 6, pulse }) {
  return (
    <g>
      {pulse && (
        <circle cx={x} cy={y} r={r} fill="none" stroke={color} strokeWidth="2">
          <animate attributeName="r" values={`${r};${r * 4}`} dur="1.6s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.8;0" dur="1.6s" repeatCount="indefinite" />
        </circle>
      )}
      <circle cx={x} cy={y} r={r} fill={color} />
      {label && <text x={x + dx} y={y + dy} fill={color} fontSize="18" fontWeight="800" fontFamily="sans-serif">{label}</text>}
    </g>
  );
}

export function RightAngleMark({ cx, cy, deg, size = 18, color = SKY }) {
  const [ax, ay] = polar(cx, cy, size, deg);
  const [bx, by] = polar(cx, cy, size, deg + 90);
  const [mx, my] = [ax + bx - cx, ay + by - cy];
  return <polyline points={`${ax},${ay} ${mx},${my} ${bx},${by}`} fill="none" stroke={color} strokeWidth="2.5" />;
}

export function TaskBanner({ text, done }) {
  if (!text) return null;
  return (
    <div className={`px-3 py-2 rounded-xl text-sm font-bold border transition-all ${done ? 'bg-emerald-500/15 border-emerald-400 text-emerald-300' : 'bg-amber-500/10 border-amber-400/60 text-amber-200'}`}>
      {done ? '✔ ' : '👉 '}{text}
    </div>
  );
}

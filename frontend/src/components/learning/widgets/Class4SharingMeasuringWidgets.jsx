import React, { useState, useEffect, useRef } from 'react';
import { StoryStage, useTween, useSceneState, sectorPath, polar } from '../engine/storyKit';
import { KID, KID_FONT, CHARACTER, Avatar, Celebration, KidButton, KidDefs, playSfx } from '../engine/kidKit';

// Class 4 · Sharing and Measuring — game-style story widgets for 9-year-olds.
// Cut a roti or chocolate and serve it onto the family's plates, fold and colour a paper strip, deal fruit
// into equal groups, pour / unroll / weigh / turn the clock in quarters, and compare pieces.
// Bright illustrated scenes, bouncy motion, sounds, kind hints and a "Shabash!" celebration.

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const int = (v, lo, hi, dflt) => clamp(Math.round(Number(v)) || dflt, lo, hi);
const lerp = (a, b, t) => a + (b - a) * t;
const F = KID_FONT;
const INK = KID.ink;
const PIECE_WORD = { 1: 'one whole', 2: 'one half', 3: 'one third', 4: 'one quarter' };

// ─── Shared game pieces ───
const CSS = `
@keyframes c4pop {0%{transform:scale(.3)}55%{transform:scale(1.18)}80%{transform:scale(.94)}100%{transform:scale(1)}}
@keyframes c4wiggle {0%,100%{transform:rotate(0) scale(1)}20%{transform:rotate(-5deg) scale(1.08)}45%{transform:rotate(4deg) scale(1.03)}70%{transform:rotate(-2deg)}}
@keyframes c4shake {0%,100%{transform:translateX(0)}20%{transform:translateX(-9px)}40%{transform:translateX(8px)}60%{transform:translateX(-5px)}80%{transform:translateX(3px)}}
@keyframes c4bob {0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}
@keyframes c4slosh {0%{transform:scaleY(1)}25%{transform:scaleY(3)}55%{transform:scaleY(.5)}80%{transform:scaleY(1.6)}100%{transform:scaleY(1)}}
@keyframes c4in {from{opacity:0;transform:translateY(6px) scale(.92)}to{opacity:1;transform:none}}
.c4-fb{transform-box:fill-box;transform-origin:center}
.c4-bob{animation:c4bob 2.4s ease-in-out infinite}
`;
const C4Styles = () => <style>{CSS}</style>;

function useDone(done, onInteract) {
  useEffect(() => {
    if (done) { playSfx('ding'); onInteract?.(); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done]);
}

// Plays the kind "oops" sound and returns a counter that restarts the shake animation
function useOops(wrongKey) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (wrongKey) { playSfx('oops'); setN((k) => k + 1); }
  }, [wrongKey]);
  return n;
}

// 0 → 1 progress that restarts whenever `dep` changes (clamped 0..1)
function useProgress(dep, duration) {
  const [p, setP] = useState(1);
  useEffect(() => {
    if (!dep) { setP(1); return undefined; }
    let frame;
    const start = performance.now();
    const tick = (now) => {
      const t = clamp((now - start) / duration, 0, 1);
      setP(t);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    setP(0);
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [dep, duration]);
  return p;
}

function T({ x, y, size = 24, fill = INK, anchor = 'middle', stroke = '#fff', sw = 6, children, ...rest }) {
  return (
    <text x={x} y={y} textAnchor={anchor} fontSize={size} fontWeight="800" fill={fill} fontFamily={F}
      stroke={stroke || undefined} strokeWidth={stroke ? sw : 0} strokeLinejoin="round" paintOrder="stroke" {...rest}>{children}</text>
  );
}

// Kind speech bubble from a family member
function Bubble({ text, who = 'Dadi', shake = 0 }) {
  if (!text) return null;
  return (
    <div key={shake} className="flex items-end gap-2" style={{ animation: shake ? 'c4shake 450ms ease' : 'c4in 300ms ease-out' }}>
      <div className="shrink-0"><Avatar who={who} size={42} /></div>
      <div className="relative flex-1 rounded-2xl bg-yellow-100 border-[3px] border-yellow-400 px-3 py-1 text-[16px] leading-snug font-bold text-indigo-950">
        <span aria-hidden className="absolute -left-[12px] bottom-2.5 w-0 h-0 border-y-[8px] border-y-transparent border-r-[10px] border-r-yellow-400" />
        {text}
      </div>
    </div>
  );
}

function TaskPill({ text, done }) {
  if (!text) return null;
  return (
    <div className={`rounded-2xl px-3 py-1.5 text-[16px] font-extrabold leading-snug text-white shadow-[0_4px_0_rgba(30,27,75,0.18)] ${done ? 'bg-green-500' : 'bg-gradient-to-r from-violet-500 to-pink-500'}`}>
      {done ? '🏆 Shabash! ' : '⭐ Your turn: '}{text}
    </div>
  );
}

function BigWord({ children }) {
  if (!children) return null;
  return <div key={String(children)} className="text-center text-[22px] leading-tight font-extrabold text-pink-600" style={{ animation: 'c4in 350ms ease-out' }}>{children}</div>;
}

function Footer({ children }) {
  return <div className="space-y-2"><C4Styles />{children}</div>;
}

// Local gradients and patterns (KidDefs adds kid-shadow / kid-shine / kid-sky / kid-table)
function C4Defs() {
  return (
    <defs>
      <linearGradient id="c4-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff1d6" /><stop offset="1" stopColor="#ffe4c4" /></linearGradient>
      <linearGradient id="c4-wall-pink" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fde2f0" /><stop offset="1" stopColor="#fbcfe8" /></linearGradient>
      <linearGradient id="c4-wall-lilac" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ede9fe" /><stop offset="1" stopColor="#ddd6fe" /></linearGradient>
      <linearGradient id="c4-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f6c27a" /><stop offset="1" stopColor="#d98b3a" /></linearGradient>
      <radialGradient id="c4-board" cx="0.4" cy="0.35" r="0.75"><stop offset="0" stopColor="#f9d398" /><stop offset="1" stopColor="#d48a3c" /></radialGradient>
      <pattern id="c4-check" width="40" height="40" patternUnits="userSpaceOnUse">
        <rect width="40" height="40" fill="#fff" />
        <rect width="20" height="40" fill="#ef4444" opacity="0.3" />
        <rect width="40" height="20" fill="#ef4444" opacity="0.3" />
      </pattern>
      <pattern id="c4-check-b" width="40" height="40" patternUnits="userSpaceOnUse">
        <rect width="40" height="40" fill="#fff" />
        <rect width="20" height="40" fill="#ec4899" opacity="0.25" />
        <rect width="40" height="20" fill="#ec4899" opacity="0.25" />
      </pattern>
      <pattern id="c4-tiles" width="44" height="44" patternUnits="userSpaceOnUse">
        <rect width="44" height="44" fill="none" stroke="#fff" strokeWidth="3" opacity="0.7" />
      </pattern>
      <pattern id="c4-mat" width="30" height="30" patternUnits="userSpaceOnUse">
        <rect width="30" height="30" fill="#4ade80" />
        <path d="M 30 0 L 0 0 0 30" fill="none" stroke="#bbf7d0" strokeWidth="1.5" />
      </pattern>
      <pattern id="c4-planks" width="600" height="40" patternUnits="userSpaceOnUse">
        <rect width="600" height="40" fill="url(#c4-wood)" />
        <line x1="0" y1="39" x2="600" y2="39" stroke="#b45309" strokeWidth="2" opacity="0.5" />
        <path d="M 80 14 q 30 -6 60 0 M 330 24 q 40 -6 80 0" stroke="#b45309" strokeWidth="2" fill="none" opacity="0.35" />
      </pattern>
      <pattern id="c4-crayon" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
        <rect width="10" height="10" fill="#ec4899" />
        <rect width="3" height="10" fill="#f9a8d4" opacity="0.6" />
      </pattern>
      <pattern id="c4-weave" width="24" height="16" patternUnits="userSpaceOnUse">
        <rect width="24" height="16" fill="#d97706" />
        <path d="M 0 8 q 6 -6 12 0 t 12 0" stroke="#fbbf24" strokeWidth="3" fill="none" />
        <path d="M 0 16 q 6 -6 12 0 t 12 0" stroke="#92400e" strokeWidth="2" fill="none" opacity="0.5" />
      </pattern>
      <pattern id="c4-awning" width="60" height="40" patternUnits="userSpaceOnUse">
        <rect width="30" height="40" fill="#ef4444" /><rect x="30" width="30" height="40" fill="#fff" />
      </pattern>
      <radialGradient id="c4-roti" gradientUnits="userSpaceOnUse" cx="-20" cy="-25" r="110">
        <stop offset="0" stopColor="#fdeab8" /><stop offset="0.7" stopColor="#f2c375" /><stop offset="1" stopColor="#d9963f" />
      </radialGradient>
      <linearGradient id="c4-choc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8b4a22" /><stop offset="1" stopColor="#4a220b" /></linearGradient>
      <linearGradient id="c4-seg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#a8622f" /><stop offset="1" stopColor="#6b3412" /></linearGradient>
      <radialGradient id="c4-plate" cx="0.45" cy="0.35" r="0.8"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#dbeafe" /></radialGradient>
      <linearGradient id="c4-paper" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fffef7" /><stop offset="1" stopColor="#fdf3d8" /></linearGradient>
      <radialGradient id="c4-banana" cx="0.4" cy="0.3" r="0.8"><stop offset="0" stopColor="#fff59d" /><stop offset="1" stopColor="#eab308" /></radialGradient>
      <radialGradient id="c4-mango" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stopColor="#fde047" /><stop offset="0.6" stopColor="#fb923c" /><stop offset="1" stopColor="#ea580c" /></radialGradient>
      <radialGradient id="c4-laddoo" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stopColor="#fed7aa" /><stop offset="0.6" stopColor="#fb923c" /><stop offset="1" stopColor="#c2410c" /></radialGradient>
      <radialGradient id="c4-tomato" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stopColor="#fca5a5" /><stop offset="0.5" stopColor="#ef4444" /><stop offset="1" stopColor="#b91c1c" /></radialGradient>
      <linearGradient id="c4-milk" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#ffffff" /><stop offset="0.6" stopColor="#fdfaf3" /><stop offset="1" stopColor="#e7dcc8" /></linearGradient>
      <linearGradient id="c4-ribbon" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f9a8d4" /><stop offset="0.45" stopColor="#ec4899" /><stop offset="1" stopColor="#be185d" /></linearGradient>
      <linearGradient id="c4-metal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f1f5f9" /><stop offset="1" stopColor="#94a3b8" /></linearGradient>
      <linearGradient id="c4-teal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5eead4" /><stop offset="1" stopColor="#0d9488" /></linearGradient>
      <radialGradient id="c4-papad" cx="0.4" cy="0.35" r="0.75"><stop offset="0" stopColor="#fffbeb" /><stop offset="1" stopColor="#fde68a" /></radialGradient>
      <linearGradient id="c4-gloss" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity="0.55" /><stop offset="0.5" stopColor="#fff" stopOpacity="0" /></linearGradient>
    </defs>
  );
}

function Pic({ children }) {
  return (
    <svg viewBox="0 0 600 360" className="w-full h-auto block select-none touch-manipulation" style={{ fontFamily: F }}>
      <KidDefs />
      <C4Defs />
      {children}
    </svg>
  );
}

// Avatar placed inside the SVG picture
function Face({ who, x, y, size = 56, bob }) {
  return (
    <g transform={`translate(${x - size / 2} ${y - size / 2})`}>
      <g className={bob ? 'c4-bob' : undefined}><Avatar who={who} size={size} /></g>
    </g>
  );
}

// White name chip with the family member's face
function NameChip({ x, y, who, w = 140 }) {
  const c = CHARACTER[who] || CHARACTER.Narrator;
  return (
    <g>
      <rect x={x - w / 2} y={y} width={w} height="46" rx="23" fill="#fff" stroke={c.colour} strokeWidth="3" />
      <g transform={`translate(${x - w / 2 + 1} ${y + 1})`}><Avatar who={who} size={44} /></g>
      <T x={x - w / 2 + 46 + (w - 50) / 2} y={y + 32} size={22} fill={c.colour} stroke="">{c.name}</T>
    </g>
  );
}

function Plate({ x, y, rx = 64, ry = 24, glow, bump = 0 }) {
  return (
    <g>
      <ellipse cx={x} cy={y + 7} rx={rx} ry={ry} fill={INK} opacity="0.14" />
      <g key={bump} className="c4-fb" style={{ animation: bump ? 'c4wiggle 550ms ease' : undefined }}>
        {glow && <ellipse cx={x} cy={y} rx={rx + 9} ry={ry + 8} fill="none" stroke={KID.sun} strokeWidth="6" />}
        <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="url(#c4-plate)" stroke="#60a5fa" strokeWidth="3" />
        <ellipse cx={x} cy={y} rx={rx * 0.86} ry={ry * 0.8} fill="none" stroke="#93c5fd" strokeWidth="2" strokeDasharray="3 7" />
        <ellipse cx={x} cy={y + 1} rx={rx * 0.66} ry={ry * 0.58} fill="#fff" stroke="#dbeafe" strokeWidth="2" />
      </g>
    </g>
  );
}

// Moves its children along an arc: x eases, y overshoots upward first
function Fly({ x, y, s = 1, delay = 0, dur = 650, children, onClick, cursor }) {
  return (
    <g style={{ transform: `translate(${x}px, 0px)`, transition: `transform ${dur}ms cubic-bezier(.4,0,.6,1) ${delay}ms` }}>
      <g onClick={onClick} style={{ cursor, transform: `translate(0px, ${y}px) scale(${s})`, transition: `transform ${dur}ms cubic-bezier(.35,-0.75,.6,1) ${delay}ms` }}>
        {children}
      </g>
    </g>
  );
}

function Sparkle({ x, y, r = 10, color = KID.sun }) {
  return (
    <path d={`M ${x} ${y - r} Q ${x} ${y} ${x + r} ${y} Q ${x} ${y} ${x} ${y + r} Q ${x} ${y} ${x - r} ${y} Q ${x} ${y} ${x} ${y - r} Z`} fill={color}>
      <animate attributeName="opacity" values="1;0.3;1" dur="1.4s" repeatCount="indefinite" />
    </path>
  );
}

// ─── Scenery ───
function Kitchen({ tableY = 150, bakery, shelf = true }) {
  return (
    <g>
      <rect width="600" height={tableY} fill={bakery ? 'url(#c4-wall-pink)' : 'url(#c4-wall)'} />
      <rect width="600" height={tableY} fill="url(#c4-tiles)" />
      {bakery ? (
        <g>
          {Array.from({ length: 11 }, (_, i) => (
            <path key={i} d={`M ${i * 60 - 10} 0 L ${i * 60 + 50} 0 L ${i * 60 + 20} 28 Z`} fill={[KID.sun, KID.sky, KID.grass, KID.orange][i % 4]} />
          ))}
          <path d="M -10 0 Q 300 10 610 0" stroke="#be185d" strokeWidth="3" fill="none" />
          {/* cupcake on a shelf */}
          <rect x="482" y="104" width="104" height="10" rx="5" fill="#d97706" />
          <path d="M 512 104 L 506 78 L 548 78 L 542 104 Z" fill="#60a5fa" />
          <path d="M 502 80 Q 504 54 527 56 Q 550 54 552 80 Z" fill="#f9a8d4" />
          <circle cx="527" cy="50" r="6" fill={KID.cherry} />
          <g transform="translate(16 46)">
            <rect width="104" height="40" rx="12" fill="#fff" stroke={KID.berry} strokeWidth="3" />
            <T x={52} y={28} size={22} fill={KID.berry} stroke="">Bakery</T>
          </g>
        </g>
      ) : (
        <g>
          {/* window */}
          <rect x="20" y="16" width="104" height="96" rx="12" fill="url(#kid-sky)" stroke="#fff" strokeWidth="6" />
          <circle cx="98" cy="42" r="12" fill={KID.sun} />
          <path d="M 26 100 Q 50 80 74 96 Q 92 84 118 100 L 118 106 L 26 106 Z" fill="#86efac" />
          <path d="M 14 12 Q 34 60 20 118 L 14 118 Z M 130 12 Q 110 60 124 118 L 130 118 Z" fill={KID.berry} opacity="0.85" />
          {shelf && (
          <g>
          <rect x="476" y="102" width="112" height="10" rx="5" fill="#b45309" />
          <rect x="486" y="66" width="28" height="36" rx="8" fill="#fde68a" stroke="#f59e0b" strokeWidth="3" />
          <rect x="522" y="58" width="28" height="44" rx="8" fill="#fecaca" stroke={KID.cherry} strokeWidth="3" />
          <rect x="558" y="72" width="24" height="30" rx="8" fill="#bbf7d0" stroke={KID.grass} strokeWidth="3" />
          <rect x="484" y="60" width="32" height="8" rx="4" fill={KID.cherry} />
          <rect x="520" y="52" width="32" height="8" rx="4" fill={KID.grape} />
          </g>
          )}
        </g>
      )}
      <rect y={tableY} width="600" height={360 - tableY} fill={bakery ? 'url(#c4-check-b)' : 'url(#c4-check)'} />
      <rect y={tableY} width="600" height="8" fill="#fff" opacity="0.7" />
      <rect y={tableY + 8} width="600" height="6" fill={INK} opacity="0.06" />
    </g>
  );
}

// ─── WIDGET 1: Cut and share (roti or chocolate onto plates; is it fair?) ───
const BX = 300;
const BY = 112;
const R = 84;
const CW = 270;
const CH = 100;
const SPOTS = [[0.25, 60, 7], [0.55, 20, 6], [0.7, 100, 8], [0.45, 150, 5], [0.8, -20, 6], [0.3, -80, 7], [0.62, -130, 6],
  [0.82, -200, 7], [0.5, -240, 5], [0.18, -170, 4], [0.74, 45, 4], [0.42, -30, 4], [0.78, -95, 5], [0.62, 175, 4], [0.85, 135, 5]];

function makePieces(food, n, unequal) {
  if (food === 'chocolate') {
    const cuts = unequal ? [0, 0.64, 1] : Array.from({ length: n + 1 }, (_, i) => i / n);
    return cuts.slice(0, -1).map((c, i) => {
      const x0 = -CW / 2 + c * CW;
      const x1 = -CW / 2 + cuts[i + 1] * CW;
      return { kind: 'bar', x0, x1, cx: (x0 + x1) / 2, cy: 0, dir: [n > 1 || unequal ? Math.sign((x0 + x1) / 2) : 0, 0] };
    });
  }
  const angles = unequal ? [90, -35, -270] : Array.from({ length: n + 1 }, (_, i) => 90 - (360 * i) / n);
  return angles.slice(0, -1).map((a0, i) => {
    const a1 = angles[i + 1];
    const mid = (((a0 + a1) / 2) * Math.PI) / 180;
    const whole = angles.length === 2;
    return { kind: 'sector', a0, a1, cx: whole ? 0 : Math.cos(mid) * R * 0.42, cy: whole ? 0 : -Math.sin(mid) * R * 0.42, dir: whole ? [0, 0] : [Math.cos(mid), -Math.sin(mid)] };
  });
}

function FoodPiece({ p }) {
  if (p.kind === 'bar') {
    const w = p.x1 - p.x0;
    const cols = Math.max(1, Math.round(w / 45));
    const sw = (w - 8) / cols;
    return (
      <g>
        <rect x={p.x0} y={-CH / 2} width={w} height={CH} rx="10" fill="url(#c4-choc)" stroke="#3b1a06" strokeWidth="3" />
        {Array.from({ length: cols }, (_, c) => [0, 1].map((r) => (
          <g key={`${c}-${r}`}>
            <rect x={p.x0 + 4 + c * sw + 3} y={-CH / 2 + 6 + r * 46} width={sw - 6} height="40" rx="6" fill="url(#c4-seg)" />
            <rect x={p.x0 + 4 + c * sw + 7} y={-CH / 2 + 9 + r * 46} width={Math.max(4, sw - 18)} height="7" rx="3.5" fill="#fff" opacity="0.28" />
          </g>
        )))}
      </g>
    );
  }
  const d = sectorPath(0, 0, R, p.a1, p.a0);
  return (
    <g>
      <path d={d} fill="url(#c4-roti)" stroke="#b7791f" strokeWidth="3.5" strokeLinejoin="round" />
      {SPOTS.filter(([, a]) => a < p.a0 - 6 && a > p.a1 + 6).map(([f, a, r]) => {
        const [x, y] = polar(0, 0, R * f, a);
        return <ellipse key={`${f}${a}`} cx={x} cy={y} rx={r} ry={r * 0.7} fill="#a85d1a" opacity="0.5" />;
      })}
    </g>
  );
}

const SHARE_NAMES = ['Disha', 'Harsh', 'Dadi', 'Deepak'];
const plateXs = (k, gap) => Array.from({ length: k }, (_, i) => 300 + (i - (k - 1) / 2) * gap);

export function Class4ShareCutWidget({ visual, onInteract }) {
  const [s, update] = useSceneState({ mode: 'share', food: 'roti', pieces: 1, kids: 2, served: 0, showWord: false, task: null, answer: null, reveal: false, tries: 0 }, visual);
  const food = s.food === 'chocolate' ? 'chocolate' : 'roti';
  const choc = food === 'chocolate';
  const fair = s.mode === 'fair';
  const n = fair ? 2 : int(s.pieces, 1, 8, 1);
  const kids = fair ? 2 : int(s.kids, 1, 4, 2);
  const served = clamp(Math.round(Number(s.served)) || 0, 0, fair ? 0 : n);
  const task = s.task && typeof s.task === 'object' ? s.task : null;
  const pieces = makePieces(food, n, fair);
  const per = n % kids === 0 ? n / kids : 0;
  const shareDone = !fair && served === n && n >= kids && per > 0 && n > 1;
  const fairDone = fair && (s.answer === 'not' || s.reveal);
  const done = !!task && (fair ? s.answer === 'not' : shareDone);
  useDone(done, onInteract);
  const wrongKey = fair
    ? (s.answer === 'fair' ? `f${s.tries}` : '')
    : (served === n && n > 1 && !shareDone ? `s${n}-${s.tries}` : '');
  const shake = useOops(wrongKey);

  const names = fair ? ['Harsh', 'Disha'] : SHARE_NAMES;
  const gap = kids >= 4 ? 146 : kids === 3 ? 190 : 260;
  const pxs = plateXs(kids, gap);
  const PY = fair ? 278 : 262;
  const prx = kids >= 4 ? 60 : kids === 3 ? 72 : 84;
  const scale = fair ? 0.62 : choc ? (kids >= 4 ? 0.6 : 0.56) : kids >= 4 ? 0.46 : 0.52;
  const chipW = kids >= 4 ? 134 : 150;

  const serveOne = () => {
    if (fair || served >= n || n === 1) return;
    playSfx('whoosh');
    update({ served: served + 1 });
  };
  const cut = (k) => update({ pieces: k, served: 0, showWord: false, tries: (s.tries || 0) + 1 });

  // how many pieces each plate has received (restarts the plate wiggle)
  const recv = pxs.map((_, i) => (fair ? 0 : Math.max(0, Math.ceil((served - i) / kids))));

  let hint = '';
  if (fair) {
    if (s.answer === 'fair') hint = 'Almost! Look at the two plates. Are the pieces the same size?';
    else if (!fairDone) hint = 'Is this fair sharing? Tap Fair or Not fair.';
  } else if (n === 1) hint = `Tap a knife button to cut the ${food} into equal pieces.`;
  else if (served < n) hint = 'Tap the pieces (or Serve) to put them on the plates.';
  else if (n < kids) hint = 'Almost! Some plates are empty. Cut more pieces.';
  else if (!per) hint = 'Almost! Does everyone have the same? Cut again.';

  const boardWord = shareDone && (s.showWord || task)
    ? (per === 1 ? `${PIECE_WORD[n]} each` : `${per} pieces each`)
    : '';

  return (
    <StoryStage
      eyebrow="Tap · Cut · Share"
      title={fair ? 'Is this fair?' : choc ? 'Share the chocolate' : 'Share the roti'}
      footer={
        <Footer>
          {task && <TaskPill text={fair ? 'Is it fair? Tap your answer.' : `Share fairly among ${kids} people.`} done={done} />}
          {fair ? (
            <div className="grid grid-cols-2 gap-2">
              <KidButton tone="grass" className="!text-lg" onClick={() => update({ answer: 'fair', tries: (s.tries || 0) + 1 })}>Fair 🙂</KidButton>
              <KidButton tone="berry" className="!text-lg" onClick={() => update({ answer: 'not' })}>Not fair 😟</KidButton>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-3 gap-2">
                {[2, 3, 4].map((k) => (
                  <KidButton key={k} sound="pop" tone={n === k ? 'sun' : 'white'} onClick={() => cut(k)} className="px-1 whitespace-nowrap !text-[15px]">🔪 {k} pieces</KidButton>
                ))}
              </div>
              <div className="grid grid-cols-[1fr_auto] gap-2">
                <KidButton tone="sky" sound="whoosh" onClick={serveOne} disabled={served >= n || n === 1}>🍽️ Serve a piece</KidButton>
                <KidButton tone="white" onClick={() => update({ pieces: 1, served: 0, showWord: false })}>↺ Again</KidButton>
              </div>
            </>
          )}
          <Bubble text={done || shareDone || fairDone ? '' : hint} who={choc ? 'Neha' : 'Dadi'} shake={shake} />
          {shareDone && <BigWord>{per === 1 ? `Everyone gets ${PIECE_WORD[n] || 'one piece'}!` : `Everyone gets ${per} pieces. Fair!`}</BigWord>}
          {fairDone && <BigWord>Not the same size, so not fair!</BigWord>}
        </Footer>
      }
    >
      <Pic>
        <Kitchen bakery={choc} tableY={150} />
        {/* chopping board */}
        {choc
          ? <rect x={BX - 166} y={BY - 76} width="332" height="152" rx="26" fill="url(#c4-board)" stroke="#a16207" strokeWidth="4" filter="url(#kid-shadow)" />
          : (
            <g filter="url(#kid-shadow)">
              <rect x={BX + 84} y={BY - 14} width="64" height="28" rx="14" fill="#d48a3c" stroke="#a16207" strokeWidth="4" />
              <circle cx={BX} cy={BY} r="102" fill="url(#c4-board)" stroke="#a16207" strokeWidth="4" />
              <circle cx={BX + 130} cy={BY} r="6" fill="#a16207" />
            </g>
          )}
        {!choc && <circle cx={BX} cy={BY} r="92" fill="none" stroke="#fff" strokeWidth="2" opacity="0.35" />}
        {boardWord && (
          <g key={boardWord} className="c4-fb" style={{ animation: 'c4pop 500ms ease-out' }}>
            <T x={BX} y={BY + 50} size={34} fill={KID.berry}>{boardWord}</T>
          </g>
        )}
        {fairDone && (
          <g>
            {(choc
              ? [-CW / 2 - 6, 6].map((x0) => <rect key={x0} x={BX + x0} y={BY - CH / 2} width={CW / 2} height={CH} rx="10" fill="#fff" opacity="0.55" stroke={KID.grass} strokeWidth="4" strokeDasharray="10 8" />)
              : [[90, 270, -8], [-90, 90, 8]].map(([a, b, dx]) => <path key={a} d={sectorPath(BX + dx, BY, R, a, b)} fill="#fff" opacity="0.6" stroke={KID.grass} strokeWidth="4" strokeDasharray="10 8" />))}
            <T x={BX} y={BY + 10} size={26} fill="#15803d">fair cut</T>
          </g>
        )}
        {pxs.map((x, i) => (
          <g key={`p${kids}-${i}`}>
            <Plate x={x} y={PY} rx={prx} glow={shareDone} bump={recv[i]} />
            <NameChip x={x} y={PY + 28} who={names[i]} w={chipW} />
          </g>
        ))}
        {pieces.map((p, i) => {
          let tx;
          let ty;
          let sc = 1;
          if (fair) {
            const plate = i === 1 ? 0 : 1;
            tx = pxs[plate] - p.cx * scale;
            ty = PY - 8 - p.cy * scale;
            sc = scale;
          } else if (i < served) {
            const plate = i % kids;
            const one = per === 1 || n < kids || !per;
            tx = pxs[plate] - (one ? p.cx * scale : 0);
            ty = PY - 8 - (one ? p.cy * scale : 0);
            sc = scale;
          } else {
            const e = n > 1 ? 9 : 0;
            tx = BX + p.dir[0] * e;
            ty = BY + p.dir[1] * e;
          }
          return (
            <Fly key={`${food}-${n}-${fair}-${i}`} x={tx} y={ty} s={sc} onClick={serveOne} cursor={!fair && i >= served && n > 1 ? 'pointer' : 'default'}>
              <g className="c4-fb" style={{ animation: n > 1 && !fair ? `c4pop 520ms ease-out ${i * 70}ms both` : undefined }}>
                <FoodPiece p={p} />
              </g>
            </Fly>
          );
        })}
        {choc && n === 1 && !fair && (
          <g pointerEvents="none">
            <path d={`M ${BX + 40} ${BY - CH / 2 - 6} L ${BX + CW / 2 + 8} ${BY - CH / 2 - 6} L ${BX + CW / 2 + 8} ${BY + CH / 2 + 6} L ${BX + 40} ${BY + CH / 2 + 6} L ${BX + 52} ${BY} Z`} fill={KID.cherry} stroke="#991b1b" strokeWidth="3" strokeLinejoin="round" />
            <path d={`M ${BX + 40} ${BY - CH / 2 - 6} L ${BX + 52} ${BY} L ${BX + 40} ${BY + CH / 2 + 6}`} stroke="#fcd34d" strokeWidth="6" fill="none" />
            <T x={BX + 98} y={BY + 9} size={26} fill="#fff" stroke="">CHOCO</T>
          </g>
        )}
        {!fair && n > 1 && served === 0 && pieces.slice(1).map((p, i) => {
          const pts = p.kind === 'bar'
            ? [BX + p.x0, BY - CH / 2 - 14, BX + p.x0, BY + CH / 2 + 14]
            : [BX, BY, ...polar(BX, BY, R + 14, p.a0)];
          return (
            <line key={`cut${n}-${i}`} x1={pts[0]} y1={pts[1]} x2={pts[2]} y2={pts[3]} stroke="#fff" strokeWidth="5" strokeDasharray="200" strokeDashoffset="200" strokeLinecap="round">
              <animate attributeName="stroke-dashoffset" from="200" to="0" dur="0.45s" begin={`${i * 0.12}s`} fill="freeze" />
              <animate attributeName="opacity" from="1" to="0" dur="0.5s" begin={`${0.6 + i * 0.12}s`} fill="freeze" />
            </line>
          );
        })}
        <Celebration show={(task && done) || (!task && shareDone && !!s.showWord) || (fair && s.answer === 'not')} cy={48} />
      </Pic>
    </StoryStage>
  );
}

// ─── WIDGET 2: Paper strip that folds in half (halves → quarters) and gets coloured ───
const SX = 60;
const SWD = 480;
const SY = 104;
const SHT = 100;
const FRONT = 'url(#c4-paper)';
const BACK = '#fde68a';

function fracWord(c, d) {
  if (d === 1) return c ? 'the whole strip' : 'one whole strip';
  if (c === 0) return 'nothing coloured yet';
  if (c === d) return `${d} out of ${d}: the whole strip!`;
  if (d === 2) return 'one half';
  if (d === 4) return ['', 'one quarter', 'two quarters', 'three quarters'][c];
  return `${c} out of ${d}`;
}

function FracCard({ x, y, n, d }) {
  return (
    <g key={`${n}/${d}`} className="c4-fb" style={{ animation: 'c4pop 500ms ease-out' }}>
      <rect x={x - 55} y={y - 62} width="110" height="128" rx="22" fill="#fff" stroke={KID.berry} strokeWidth="4" filter="url(#kid-shadow)" />
      <text x={x} y={y - 12} textAnchor="middle" fill={KID.berry} fontSize="46" fontWeight="800" fontFamily={F}>{n}</text>
      <line x1={x - 24} y1={y} x2={x + 24} y2={y} stroke={INK} strokeWidth="5" strokeLinecap="round" />
      <text x={x} y={y + 46} textAnchor="middle" fill={KID.skyDeep} fontSize="46" fontWeight="800" fontFamily={F}>{d}</text>
    </g>
  );
}

export function Class4PaperFoldWidget({ visual, onInteract }) {
  const [s, update] = useSceneState({ folds: 0, col: 0, colored: null, showFrac: false, task: null }, visual);
  const folds = int(s.folds, 0, 2, 0);
  const den = 2 ** folds;
  const colored = Array.isArray(s.colored) && s.colored.length === den
    ? s.colored
    : Array.from({ length: den }, (_, i) => i < (Number(s.col) || 0));
  const c = colored.filter(Boolean).length;
  const task = s.task && s.task.den ? s.task : null;
  const done = !!task && den === task.den && c === task.num;
  useDone(done, onInteract);
  const shake = useOops(task && (den > task.den || (den === task.den && c > task.num)) ? `${den}-${c}` : '');

  // fold animation: runs whenever the number of folds goes up
  const prev = useRef(0);
  const [anim, setAnim] = useState(null);
  useEffect(() => {
    if (folds > prev.current) setAnim({ from: prev.current, to: folds, key: Date.now() });
    prev.current = folds;
  }, [folds]);
  const steps = anim ? anim.to - anim.from : 0;
  const p = useProgress(anim?.key, 900 * (steps + 1));
  const animating = anim && p < 1;

  let strip;
  if (animating) {
    const stage = p * (steps + 1);
    if (stage < steps) {
      const k = anim.from + Math.floor(stage) + 1;
      const t = stage - Math.floor(stage);
      const half = SWD / 2 ** k;
      const axis = SX + half;
      const cs = Math.cos(Math.PI * t);
      strip = (
        <g>
          <rect x={SX} y={SY} width={half} height={SHT} rx="8" fill={k > 1 ? BACK : FRONT} stroke="#e0a85a" strokeWidth="3" />
          <rect x={SX + half} y={SY} width={half} height={SHT} rx="8" fill={cs >= 0 ? FRONT : BACK} stroke="#e0a85a" strokeWidth="3"
            transform={`translate(${axis} ${-Math.sin(Math.PI * t) * 18}) scale(${cs.toFixed(3)} 1) translate(${-axis} 0)`} />
          <T x={300} y={280} size={30} fill={KID.orange}>Folding in half…</T>
        </g>
      );
    } else {
      const t = stage - steps;
      const w = lerp(SWD / 2 ** anim.to, SWD, t);
      strip = (
        <g>
          <rect x={SX} y={SY} width={w} height={SHT} rx="8" fill={FRONT} stroke="#e0a85a" strokeWidth="3" />
          <T x={300} y={280} size={30} fill={KID.orange}>Opening it up…</T>
        </g>
      );
    }
  } else {
    const pw = SWD / den;
    const tx = s.showFrac ? 230 : 300;
    strip = (
      <g>
        {colored.map((on, i) => (
          <g key={`${den}-${i}-${on}`} onClick={() => { playSfx('pop'); update({ colored: colored.map((v, j) => (j === i ? !v : v)) }); }} style={{ cursor: 'pointer' }}>
            <rect x={SX + i * pw} y={SY} width={pw} height={SHT} rx={den === 1 ? 8 : 2} fill={on ? 'url(#c4-crayon)' : FRONT}
              stroke="#e0a85a" strokeWidth="3" className="c4-fb" style={{ animation: on ? 'c4pop 380ms ease-out' : undefined }} />
          </g>
        ))}
        {Array.from({ length: den - 1 }, (_, i) => (
          <g key={`cr${den}-${i}`} pointerEvents="none">
            <rect x={SX + (i + 1) * pw} y={SY + 2} width="10" height={SHT - 4} fill={INK} opacity="0.08" />
            <line x1={SX + (i + 1) * pw} y1={SY - 10} x2={SX + (i + 1) * pw} y2={SY + SHT + 10} stroke="#b45309" strokeWidth="3" strokeDasharray="8 6" />
          </g>
        ))}
        <rect x={SX} y={SY} width={SWD} height={SHT * 0.4} rx="8" fill="url(#c4-gloss)" pointerEvents="none" />
        {den > 1 && colored.map((on, i) => (
          <T key={`t${den}-${i}`} x={SX + (i + 0.5) * pw} y={SY + SHT / 2 + 11} size={30} fill={on ? '#fff' : '#d97706'} stroke={on ? KID.berry : '#fff'} sw={5} pointerEvents="none">{i + 1}</T>
        ))}
        <T x={tx} y={262} size={32} fill={c ? KID.berry : '#64748b'}>{fracWord(c, den)}</T>
        {den > 1 && c > 0 && c < den && (
          <T x={tx} y={302} size={24} fill={INK}>{c} out of {den} equal parts</T>
        )}
        {s.showFrac && den > 1 && c > 0 && c < den && <FracCard x={485} y={278} n={c} d={den} />}
      </g>
    );
  }

  let hint = '';
  if (task && !done && !animating) {
    if (den < task.den) hint = `Tap "Fold in half" until you have ${task.den} equal parts.`;
    else if (den > task.den) hint = 'Almost! Too many parts. Tap "New strip" and fold again.';
    else if (c > task.num) hint = 'Almost! Too many coloured. Tap a pink part to clear it.';
    else hint = 'Now tap a part of the strip to colour it.';
  }

  return (
    <StoryStage
      eyebrow="Fold · Colour"
      title="Paper strip folding"
      footer={
        <Footer>
          {task && <TaskPill text={`Fold the strip and colour ${fracWord(task.num, task.den)}.`} done={done} />}
          <div className="grid grid-cols-[1fr_auto] gap-2">
            <KidButton tone="sun" sound="whoosh" className="!text-lg" disabled={folds >= 2 || animating} onClick={() => update({ folds: folds + 1, colored: null, col: 0 })}>
              {folds >= 2 ? 'Folded twice!' : '📄 Fold in half'}
            </KidButton>
            <KidButton tone="white" onClick={() => { prev.current = 0; setAnim(null); update({ folds: 0, colored: null, col: 0 }); }}>↺ New strip</KidButton>
          </div>
          <Bubble text={hint} who="Disha" shake={shake} />
        </Footer>
      }
    >
      <Pic>
        <rect width="600" height="150" fill="url(#c4-wall-lilac)" />
        {/* pinned drawings */}
        <g transform="rotate(-6 60 50)">
          <rect x="22" y="14" width="78" height="66" rx="6" fill="#fff" stroke="#c4b5fd" strokeWidth="3" />
          <circle cx="61" cy="47" r="14" fill={KID.sun} />
          {[0, 60, 120, 180, 240, 300].map((a) => { const [x1, y1] = polar(61, 47, 18, a); const [x2, y2] = polar(61, 47, 25, a); return <line key={a} x1={x1} y1={y1} x2={x2} y2={y2} stroke={KID.orange} strokeWidth="3" strokeLinecap="round" />; })}
          <circle cx="61" cy="16" r="5" fill={KID.cherry} />
        </g>
        <g transform="rotate(5 540 50)">
          <rect x="500" y="14" width="82" height="66" rx="6" fill="#fff" stroke="#c4b5fd" strokeWidth="3" />
          {[KID.cherry, KID.orange, KID.sun, KID.grass, KID.sky].map((col, i) => (
            <path key={col} d={`M ${512 + i * 4} 70 A ${29 - i * 4} ${29 - i * 4} 0 0 1 ${570 - i * 4} 70`} stroke={col} strokeWidth="4" fill="none" />
          ))}
          <circle cx="541" cy="16" r="5" fill={KID.sky} />
        </g>
        <rect y="150" width="600" height="210" fill="url(#c4-planks)" />
        <rect x="24" y="164" width="552" height="186" rx="16" fill="url(#c4-mat)" stroke="#16a34a" strokeWidth="4" />
        {/* title tag */}
        <rect x="190" y="22" width="220" height="48" rx="24" fill="#fff" stroke={KID.grape} strokeWidth="3" filter="url(#kid-shadow)" />
        <T x={300} y={55} size={26} fill={KID.grape} stroke="">{den === 1 ? 'One paper strip' : `${den} equal parts`}</T>
        <Face who="Disha" x={150} y={46} size={60} bob />
        {!animating && <rect x={SX} y={SY + 8} width={SWD} height={SHT} rx="8" fill={INK} opacity="0.1" />}
        {strip}
        {!s.showFrac && (
          <g transform="translate(470 330) rotate(-12)">
            <rect x="0" y="-9" width="86" height="18" rx="5" fill={KID.berry} />
            <path d="M 86 -9 L 104 0 L 86 9 Z" fill="#f9a8d4" />
            <rect x="12" y="-9" width="10" height="18" fill="#fff" opacity="0.5" />
          </g>
        )}
        <Celebration show={done && !animating} cy={48} />
      </Pic>
    </StoryStage>
  );
}

// ─── WIDGET 3: A group of fruit shared into equal groups ───
function Fruit({ kind }) {
  if (kind === 'banana') {
    return (
      <g>
        <path d="M -26 -8 Q -2 30 28 -12 Q 26 0 20 6 Q 0 22 -20 4 Z" fill="url(#c4-banana)" stroke="#a16207" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M -16 2 Q 2 14 18 0" stroke="#fef9c3" strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M 26 -12 l 5 -6" stroke="#78350f" strokeWidth="4" strokeLinecap="round" />
        <circle cx="-25" cy="-7" r="2.5" fill="#78350f" />
      </g>
    );
  }
  if (kind === 'mango') {
    return (
      <g>
        <path d="M 0 -18 Q 22 -18 20 4 Q 18 20 -2 20 Q -20 20 -19 2 Q -18 -18 0 -18 Z" fill="url(#c4-mango)" stroke="#c2410c" strokeWidth="2.5" />
        <ellipse cx="-7" cy="-6" rx="6" ry="4" fill="#fff" opacity="0.5" />
        <path d="M 2 -17 Q 14 -30 26 -20 Q 14 -14 2 -17 Z" fill={KID.grass} stroke="#15803d" strokeWidth="1.5" />
      </g>
    );
  }
  return (
    <g>
      <circle r="18" fill="url(#c4-laddoo)" stroke="#c2410c" strokeWidth="2.5" />
      {[[-7, -6], [5, -3], [-2, 6], [8, 8], [-10, 5], [2, -11], [10, -4]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="2" fill="#fde68a" opacity="0.9" />)}
      <ellipse cx="-6" cy="-8" rx="5" ry="3.5" fill="#fff" opacity="0.55" />
    </g>
  );
}

const FRUIT_NAME = { banana: 'bananas', mango: 'mangoes', laddoo: 'laddoos' };
const GROUP_WORD = { 1: 'all', 2: 'one half', 3: 'one third', 4: 'one quarter' };
const GROUP_FACES = ['Disha', 'Harsh', 'Dadi', 'Deepak'];

export function Class4FruitGroupsWidget({ visual, onInteract }) {
  const [s, update] = useSceneState({ fruit: 'banana', total: 12, groups: 2, dealt: 0, pick: 0, task: null, picked: null, tries: 0 }, visual);
  const fruit = FRUIT_NAME[s.fruit] ? s.fruit : 'banana';
  const total = int(s.total, 1, 12, 12);
  const groups = int(s.groups, 1, 4, 2);
  const dealt = clamp(Math.round(Number(s.dealt)) || 0, 0, total);
  const per = Math.ceil(total / groups);
  const allDealt = dealt === total;
  const task = s.task && typeof s.task === 'object' ? s.task : null;
  const done = !!task && allDealt && (task.answer == null || s.picked === task.answer);
  useDone(done, onInteract);
  const shake = useOops(task && s.picked != null && s.picked !== task.answer ? `${s.picked}-${s.tries}` : '');
  const pick = allDealt ? int(s.pick, 0, groups, 0) : 0;

  const gap = groups >= 4 ? 146 : groups === 3 ? 190 : 250;
  const pxs = plateXs(groups, gap);
  const PY = 258;
  const prx = groups >= 4 ? 64 : groups === 3 ? 80 : 96;
  const cols = per <= 2 ? per : per <= 4 ? 2 : 3;

  const deal = () => {
    if (allDealt) return;
    playSfx('whoosh');
    update({ dealt: Math.min(total, dealt + groups), picked: null });
  };
  const recv = pxs.map((_, g) => Math.max(0, Math.ceil((dealt - g) / groups)));

  let hint = '';
  if (task && !done) {
    if (!allDealt) hint = 'Tap the basket to give one to each plate.';
    else if (s.picked != null) hint = `Almost! Count the ${FRUIT_NAME[fruit]} on one plate.`;
    else if (task.answer != null) hint = 'How many on each plate? Tap a number.';
  }

  return (
    <StoryStage
      eyebrow="Share into equal groups"
      title={`${total} ${FRUIT_NAME[fruit]}, ${groups} plates`}
      footer={
        <Footer>
          {task && <TaskPill text={`Share ${total} ${FRUIT_NAME[fruit]} on ${groups} plates. How many on each?`} done={done} />}
          <div className="grid grid-cols-[1fr_auto] gap-2">
            <KidButton tone="sky" sound="whoosh" className="!text-lg" disabled={allDealt} onClick={deal}>🧺 One to each plate</KidButton>
            <KidButton tone="white" onClick={() => update({ dealt: 0, picked: null, pick: 0 })}>↺ Again</KidButton>
          </div>
          {task?.choices && allDealt && (
            <div className="grid grid-cols-3 gap-2">
              {task.choices.map((v) => (
                <KidButton key={v} sound="tap" className="!text-3xl" tone={s.picked === v ? (v === task.answer ? 'grass' : 'berry') : 'sun'} onClick={() => update({ picked: v, tries: (s.tries || 0) + 1 })}>{v}</KidButton>
              ))}
            </div>
          )}
          <Bubble text={hint} who="Deepak" shake={shake} />
        </Footer>
      }
    >
      <Pic>
        <rect width="600" height="360" fill="url(#kid-sky)" />
        <circle cx="560" cy="70" r="22" fill={KID.sun} opacity="0.9" />
        {/* striped awning */}
        <rect x="0" y="0" width="600" height="26" fill="url(#c4-awning)" />
        {Array.from({ length: 20 }, (_, i) => <circle key={i} cx={15 + i * 30} cy="26" r="15" fill={i % 2 ? '#fff' : '#ef4444'} />)}
        {/* wooden counter */}
        <rect y="196" width="600" height="164" fill="url(#c4-planks)" />
        <rect y="196" width="600" height="8" fill="#fff" opacity="0.4" />
        {/* basket */}
        <g onClick={deal} style={{ cursor: allDealt ? 'default' : 'pointer', opacity: allDealt ? 0.45 : 1, transition: 'opacity 500ms' }}>
          <path d="M 66 52 L 534 52 L 506 176 Q 300 190 94 176 Z" fill="url(#c4-weave)" stroke="#92400e" strokeWidth="4" strokeLinejoin="round" />
          <rect x="56" y="44" width="488" height="18" rx="9" fill="#b45309" stroke="#92400e" strokeWidth="3" />
        </g>
        {allDealt && (
          <g key={`${pick}-${done}-${s.picked}`} className="c4-fb" style={{ animation: 'c4pop 450ms ease-out' }}>
            <rect x="110" y="84" width="380" height="54" rx="27" fill="#fff" stroke={KID.grass} strokeWidth="4" />
            <T x={300} y={121} size={28} fill="#15803d" stroke="">
              {task?.answer != null && !done ? 'How many on each plate?' : pick ? `${GROUP_WORD[groups]} of ${total} is ${per}` : `Each plate has ${per}!`}
            </T>
          </g>
        )}
        {pxs.map((x, g) => (
          <g key={`pl${groups}-${g}`}>
            <Plate x={x} y={PY} rx={prx} ry={40} glow={g < pick} bump={recv[g]} />
            <Face who={GROUP_FACES[g]} x={x} y={328} size={58} />
          </g>
        ))}
        {Array.from({ length: total }, (_, i) => {
          let tx;
          let ty;
          let sc = 1;
          if (i < dealt) {
            const g = i % groups;
            const slot = Math.floor(i / groups);
            const rows = Math.ceil(per / cols);
            const col = slot % cols;
            const row = Math.floor(slot / cols);
            tx = pxs[g] + (col - (cols - 1) / 2) * 46;
            ty = PY + (row - (rows - 1) / 2) * 34 - 8;
            sc = 1;
          } else {
            const cl = Math.min(total, 6);
            tx = 300 + ((i % 6) - (cl - 1) / 2) * 70;
            ty = 96 + Math.floor(i / 6) * 50;
            sc = 1.3;
          }
          return (
            <Fly key={`${fruit}-${total}-${i}`} x={tx} y={ty} s={sc} delay={(i % groups) * 90} dur={700} onClick={deal} cursor={allDealt ? 'default' : 'pointer'}>
              <Fruit kind={fruit} />
            </Fly>
          );
        })}
        <Celebration show={done} cy={48} />
      </Pic>
    </StoryStage>
  );
}

// ─── WIDGET 4: Measuring in halves and quarters (jug, ribbon, weighing scale, clock) ───
const MEASURE = {
  jug: { title: 'Measuring jug · 1 litre', add: '🥛 Pour ¼ litre', who: 'Neha', words: ['Empty jug', 'One quarter litre', 'Half a litre', 'Three quarters of a litre', 'One full litre'] },
  tape: { title: 'Ribbon · 1 metre', add: '🎀 Unroll ¼ metre', who: 'Deepak', words: ['No ribbon yet', 'A quarter metre = 25 cm', 'Half a metre = 50 cm', 'Three quarters of a metre = 75 cm', 'One metre = 100 cm'] },
  weight: { title: 'Weighing scale · 1 kilo', add: '🍅 Add ¼ kilo', who: 'Harsh', words: ['Empty pan', 'A quarter kilo = 250 g', 'Half a kilo = 500 g', 'Three quarters of a kilo = 750 g', 'One kilo = 1000 g'] },
  clock: { title: 'Clock · one hour', add: '🕓 Move ¼ hour', who: 'Dadi', words: ["4 o'clock", 'Quarter past 4 · 15 minutes', 'Half past 4 · 30 minutes', 'Quarter to 5 · 45 minutes', "5 o'clock · 60 minutes"] },
};
const QLABEL = ['0', '1/4', '1/2', '3/4', '1'];
const WAVE = `M 150 0 ${Array(8).fill('q 12.5 -7 25 0 t 25 0').join(' ')} L 550 40 L 150 40 Z`;

function JugPic({ q, qt }) {
  const top = 70;
  const bottom = 312;
  const h = bottom - top;
  const level = bottom - (qt / 4) * h;
  const pouring = Math.abs(qt - q) > 0.02;
  return (
    <g>
      <Kitchen tableY={300} shelf={false} />
      <Face who="Neha" x={100} y={210} size={104} bob />
      {/* milk bottle pouring (mouth at the origin, body upwards) */}
      <g style={{ transform: `translate(302px, 30px) rotate(${pouring ? 155 : 120}deg)`, opacity: pouring ? 1 : 0, transition: 'opacity 250ms, transform 300ms ease' }}>
        <rect x="-8" y="0" width="16" height="16" rx="4" fill={KID.sky} />
        <rect x="-20" y="14" width="40" height="70" rx="12" fill="#fff" stroke="#60a5fa" strokeWidth="3" />
        <rect x="-20" y="40" width="40" height="18" fill={KID.sky} opacity="0.7" />
      </g>
      {pouring && <rect x="296" y="30" width="12" height={Math.max(0, level - 30)} rx="6" fill="#fff" stroke="#93c5fd" strokeWidth="2" />}
      <path d="M 238 92 Q 196 92 196 140 L 196 220 Q 196 262 238 262" fill="none" stroke="#7dd3fc" strokeWidth="14" strokeLinecap="round" />
      <clipPath id="c4jug"><rect x="240" y={top} width="150" height={h} rx="16" /></clipPath>
      <rect x="240" y={top} width="150" height={h} rx="16" fill="#bae6fd" opacity="0.6" />
      <g clipPath="url(#c4jug)">
        <rect x="240" y={level} width="150" height={bottom - level + 2} fill="url(#c4-milk)" />
        <g transform={`translate(0 ${level - 4})`}>
          <g key={q} className="c4-fb" style={{ animation: 'c4slosh 900ms ease-out' }}>
            <path d={WAVE} fill="#fff" stroke="#7dd3fc" strokeWidth="3">
              <animateTransform attributeName="transform" type="translate" from="0 0" to="-50 0" dur="1.4s" repeatCount="indefinite" />
            </path>
          </g>
        </g>
      </g>
      <rect x="240" y={top} width="150" height={h} rx="16" fill="none" stroke="#38bdf8" strokeWidth="6" />
      <rect x="252" y={top + 14} width="14" height={h - 40} rx="7" fill="#fff" opacity="0.7" />
      <path d="M 240 78 L 224 64 L 252 70" fill="#e0f2fe" stroke="#38bdf8" strokeWidth="5" strokeLinejoin="round" />
      {[1, 2, 3, 4].map((k) => {
        const y = bottom - (k / 4) * h;
        const col = k === 2 ? KID.orange : KID.skyDeep;
        return (
          <g key={k}>
            <line x1="352" y1={y} x2="390" y2={y} stroke={col} strokeWidth="5" strokeLinecap="round" />
            <T x={402} y={y + 9} size={26} fill={col} anchor="start">{QLABEL[k]} litre</T>
          </g>
        );
      })}
    </g>
  );
}

function TapePic({ qt }) {
  const x0 = 70;
  const L = 470;
  const end = x0 + (qt / 4) * L;
  return (
    <g>
      <rect width="600" height="360" fill="url(#c4-planks)" />
      <rect x="14" y="88" width="572" height="262" rx="20" fill="#fff7ed" opacity="0.85" />
      <Face who="Deepak" x={548} y={44} size={72} bob />
      <rect x="122" y="14" width="350" height="46" rx="23" fill="#fff" stroke={KID.berry} strokeWidth="3" />
      <T x={297} y={46} size={24} fill={KID.berry} stroke="">1 metre = 100 centimetres</T>
      {/* spool */}
      <circle cx="44" cy="138" r="32" fill={KID.berry} stroke="#9d174d" strokeWidth="4" filter="url(#kid-shadow)" />
      <circle cx="44" cy="138" r="20" fill="#f9a8d4" />
      <circle cx="44" cy="138" r="7" fill="#fff" />
      <rect x={x0} y="110" width={L} height="56" rx="8" fill="none" stroke="#f9a8d4" strokeWidth="3" strokeDasharray="8 8" />
      <rect x={x0} y="110" width={Math.max(0, end - x0)} height="56" rx="6" fill="url(#c4-ribbon)" />
      <rect x={x0} y="114" width={Math.max(0, end - x0)} height="10" rx="5" fill="#fff" opacity="0.35" />
      {/* measuring tape */}
      <rect x={x0 - 8} y="190" width={L + 16} height="54" rx="8" fill="#fde047" stroke="#ca8a04" strokeWidth="3" filter="url(#kid-shadow)" />
      {Array.from({ length: 21 }, (_, i) => (
        <line key={i} x1={x0 + i * (L / 20)} y1="190" x2={x0 + i * (L / 20)} y2={i % 5 === 0 ? 224 : 207} stroke="#422006" strokeWidth={i % 5 === 0 ? 3.5 : 2} />
      ))}
      {[0, 1, 2, 3, 4].map((k) => (
        <g key={k}>
          <T x={x0 + k * (L / 4)} y={278} size={26} fill={INK}>{k * 25}</T>
          <T x={x0 + k * (L / 4)} y={316} size={24} fill={k === 2 ? KID.orange : KID.skyDeep}>{QLABEL[k]} m</T>
        </g>
      ))}
      <T x={24} y={278} size={22} fill="#64748b" anchor="start">cm</T>
      {/* scissors at the end of the ribbon */}
      <g transform={`translate(${end} 138)`}>
        <circle cx="-10" cy="-30" r="10" fill="none" stroke={KID.grape} strokeWidth="5" />
        <circle cx="10" cy="-30" r="10" fill="none" stroke={KID.grape} strokeWidth="5" />
        <path d="M -5 -21 L 7 32 M 5 -21 L -7 32" stroke="#94a3b8" strokeWidth="6" strokeLinecap="round" />
        <circle cx="0" cy="-2" r="3.5" fill={INK} />
      </g>
    </g>
  );
}

function WeightPic({ qt }) {
  const ang = -135 + (qt / 4) * 270; // degrees clockwise from 12
  const [nx, ny] = polar(300, 240, 78, 90 - ang);
  const tomatoes = Math.round(qt * 2);
  return (
    <g>
      <Kitchen tableY={300} />
      <Face who="Harsh" x={100} y={220} size={104} bob />
      {/* pan */}
      <rect x="284" y="98" width="32" height="40" fill="url(#c4-metal)" stroke="#64748b" strokeWidth="2" />
      <ellipse cx="300" cy="96" rx="152" ry="24" fill="url(#c4-metal)" stroke="#64748b" strokeWidth="3" />
      {Array.from({ length: tomatoes }, (_, i) => {
        const row = i < 5 ? 0 : 1;
        const x = 300 + ((i % 5) - 2) * 44 + row * 22;
        return (
          <g key={i} transform={`translate(${x} ${76 - row * 30})`}>
            <g className="c4-fb" style={{ animation: 'c4pop 420ms ease-out' }}>
              <circle r="21" fill="url(#c4-tomato)" stroke="#991b1b" strokeWidth="2" />
              <path d="M 0 -20 l -9 -5 7 1 2 -7 2 7 7 -1 z" fill={KID.grass} stroke="#15803d" strokeWidth="1.5" />
              <ellipse cx="-7" cy="-7" rx="6" ry="4" fill="#fff" opacity="0.55" />
            </g>
          </g>
        );
      })}
      {/* body */}
      <rect x="172" y="128" width="256" height="218" rx="40" fill="url(#c4-teal)" stroke="#0f766e" strokeWidth="4" filter="url(#kid-shadow)" />
      <circle cx="300" cy="240" r="98" fill="#fff" stroke="#99f6e4" strokeWidth="6" />
      {[0, 1, 2, 3, 4].map((k) => {
        const a = -135 + k * 67.5;
        const [x1, y1] = polar(300, 240, 92, 90 - a);
        const [x2, y2] = polar(300, 240, 78, 90 - a);
        const [tx, ty] = polar(300, 240, 58, 90 - a);
        return (
          <g key={k}>
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={INK} strokeWidth="4" strokeLinecap="round" />
            <T x={tx} y={ty + 8} size={24} fill={k === 2 ? KID.orange : KID.skyDeep} stroke="">{QLABEL[k]}</T>
          </g>
        );
      })}
      <T x={300} y={306} size={24} fill={INK} stroke="">kg</T>
      <line x1="300" y1="240" x2={nx} y2={ny} stroke={KID.cherry} strokeWidth="7" strokeLinecap="round" />
      <circle cx="300" cy="240" r="11" fill={KID.cherry} stroke="#fff" strokeWidth="3" />
    </g>
  );
}

function ClockPic({ q, qt }) {
  const cx = 300;
  const cy = 196;
  const r = 124;
  const minDeg = qt * 90;
  const hourDeg = (4 + qt / 4) * 30;
  const [mx, my] = polar(cx, cy, 98, 90 - minDeg);
  const [hx, hy] = polar(cx, cy, 62, 90 - hourDeg);
  return (
    <g>
      <rect width="600" height="360" fill="url(#c4-wall)" />
      <rect width="600" height="360" fill="url(#c4-tiles)" />
      <Face who="Dadi" x={92} y={220} size={110} bob />
      {/* alarm bells and feet */}
      {[-40, 40].map((a) => {
        const [bx, by] = polar(cx, cy, r + 16, 90 + a);
        return <circle key={a} cx={bx} cy={by} r="26" fill={KID.sun} stroke="#ca8a04" strokeWidth="4" />;
      })}
      <path d={`M ${cx - 70} ${cy + r - 4} l -22 30 M ${cx + 70} ${cy + r - 4} l 22 30`} stroke={KID.grape} strokeWidth="12" strokeLinecap="round" />
      <circle cx={cx} cy={cy} r={r + 14} fill={KID.grape} stroke="#6d28d9" strokeWidth="4" filter="url(#kid-shadow)" />
      <circle cx={cx} cy={cy} r={r} fill="#fff" />
      {qt > 0.01 && <path d={sectorPath(cx, cy, r - 4, 90 - minDeg, 90)} fill="#bae6fd" />}
      {Array.from({ length: 60 }, (_, i) => {
        if (i % 5 === 0) return null;
        const [x1, y1] = polar(cx, cy, r - 4, 90 - i * 6);
        const [x2, y2] = polar(cx, cy, r - 10, 90 - i * 6);
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#cbd5e1" strokeWidth="2" />;
      })}
      {Array.from({ length: 12 }, (_, i) => {
        const n = i + 1;
        const [tx, ty] = polar(cx, cy, r - 26, 90 - n * 30);
        const big = n % 3 === 0;
        return <text key={n} x={tx} y={ty + 9} textAnchor="middle" fill={big ? INK : '#64748b'} fontSize={big ? 30 : 23} fontWeight="800" fontFamily={F}>{n}</text>;
      })}
      <line x1={cx} y1={cy} x2={hx} y2={hy} stroke={INK} strokeWidth="11" strokeLinecap="round" />
      <line x1={cx} y1={cy} x2={mx} y2={my} stroke={KID.cherry} strokeWidth="7" strokeLinecap="round" />
      <circle cx={cx} cy={cy} r="11" fill={KID.sun} stroke={INK} strokeWidth="3" />
      {/* minutes sticker */}
      <g key={q} className="c4-fb" style={{ animation: 'c4pop 450ms ease-out' }}>
        <rect x="462" y="150" width="122" height="84" rx="22" fill="#fff" stroke={KID.sky} strokeWidth="4" filter="url(#kid-shadow)" />
        <text x="523" y="192" textAnchor="middle" fontSize="38" fontWeight="800" fill={KID.skyDeep} fontFamily={F}>{q * 15}</text>
        <text x="523" y="222" textAnchor="middle" fontSize="22" fontWeight="800" fill={INK} fontFamily={F}>minutes</text>
      </g>
    </g>
  );
}

export function Class4MeasureWidget({ visual, onInteract }) {
  const [s, update] = useSceneState({ mode: 'jug', q: 0, task: null }, visual);
  const mode = MEASURE[s.mode] ? s.mode : 'jug';
  const q = int(s.q, 0, 4, 0);
  const qt = useTween(q, 700);
  const task = s.task && s.task.q != null ? s.task : null;
  const done = !!task && q === task.q;
  useDone(done, onInteract);
  const shake = useOops(task && q > task.q ? `${q}` : '');
  const cfg = MEASURE[mode];

  let pic;
  if (mode === 'jug') pic = <JugPic q={q} qt={qt} />;
  else if (mode === 'tape') pic = <TapePic qt={qt} />;
  else if (mode === 'weight') pic = <WeightPic qt={qt} />;
  else pic = <ClockPic q={q} qt={qt} />;

  let hint = '';
  if (task && !done) hint = q > task.q ? 'Oops, a little too much! Tap Again and try once more.' : `Keep going! Tap "${cfg.add.slice(cfg.add.indexOf(' ') + 1)}".`;

  return (
    <StoryStage
      eyebrow="Measure in halves and quarters"
      title={cfg.title}
      footer={
        <Footer>
          {task && <TaskPill text={`Show ${MEASURE[mode].words[task.q].split(/ = | · /)[0].toLowerCase()}.`} done={done} />}
          <BigWord>{cfg.words[q]}</BigWord>
          <div className="grid grid-cols-[1fr_auto] gap-2">
            <KidButton tone="sky" sound="pop" className="!text-lg" disabled={q >= 4} onClick={() => update({ q: q + 1 })}>{cfg.add}</KidButton>
            <KidButton tone="white" onClick={() => update({ q: 0 })}>↺ Again</KidButton>
          </div>
          <Bubble text={hint} who={cfg.who} shake={shake} />
        </Footer>
      }
    >
      <Pic>
        {pic}
        <Celebration show={done} cy={48} />
      </Pic>
    </StoryStage>
  );
}

// ─── WIDGET 5: Which piece is bigger? Fraction strips, and two quarters joining into a half ───
const PAPAD_DOTS = [[0.3, 40], [0.6, 80], [0.75, 150], [0.45, 200], [0.8, 250], [0.35, 300], [0.65, 20], [0.55, 330], [0.2, 130], [0.82, 200]];

function Papad({ cx, cy, r, den, color, ring, shake }) {
  const mid = 90 - 180 / den;
  const [ox, oy] = polar(0, 0, 14, mid);
  return (
    <g>
      {ring && <circle cx={cx} cy={cy} r={r + 16} fill="none" stroke={KID.sun} strokeWidth="8" />}
      <ellipse cx={cx} cy={cy + r - 4} rx={r * 0.9} ry="14" fill={INK} opacity="0.12" />
      <g key={shake} style={{ animation: shake ? 'c4shake 450ms ease' : undefined }}>
        <circle cx={cx} cy={cy} r={r} fill="url(#c4-papad)" stroke="#d97706" strokeWidth="4" />
        {PAPAD_DOTS.map(([f, a]) => { const [x, y] = polar(cx, cy, r * f, a); return <circle key={`${f}${a}`} cx={x} cy={y} r="5" fill="#f59e0b" opacity="0.35" />; })}
        {Array.from({ length: den }, (_, i) => {
          const [x, y] = polar(cx, cy, r, 90 - (360 * i) / den);
          return <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke="#d97706" strokeWidth="3" strokeDasharray="6 5" />;
        })}
        <path d={sectorPath(cx + ox, cy + oy, r, 90 - 360 / den, 90)} fill={color} stroke="#fff" strokeWidth="4" strokeLinejoin="round" />
        <path d={sectorPath(cx + ox, cy + oy, r, 90 - 360 / den, 90)} fill="url(#kid-shine)" />
      </g>
    </g>
  );
}

function MelaBunting() {
  const cols = [KID.cherry, KID.sun, KID.grass, KID.sky, KID.grape, KID.orange];
  return (
    <g>
      <path d="M -10 8 Q 300 40 610 8" stroke="#b45309" strokeWidth="3" fill="none" />
      {Array.from({ length: 13 }, (_, i) => {
        const x = 10 + i * 46;
        const y = 8 + 24 * (1 - ((x + 15 - 300) / 310) ** 2);
        return <path key={i} d={`M ${x} ${y} L ${x + 30} ${y} L ${x + 15} ${y + 26} Z`} fill={cols[i % 6]} />;
      })}
    </g>
  );
}

function Diya({ x, y }) {
  return (
    <g>
      <path d={`M ${x - 22} ${y} Q ${x} ${y + 22} ${x + 22} ${y} Z`} fill="#ea580c" stroke="#9a3412" strokeWidth="2" />
      <path d={`M ${x} ${y - 22} Q ${x + 8} ${y - 8} ${x} ${y} Q ${x - 8} ${y - 8} ${x} ${y - 22} Z`} fill={KID.sun}>
        <animate attributeName="opacity" values="1;0.7;1" dur="0.9s" repeatCount="indefinite" />
      </path>
    </g>
  );
}

export function Class4CompareWidget({ visual, onInteract }) {
  const [s, update] = useSceneState({ mode: 'bigger', a: 2, b: 4, task: null, reveal: false, joined: false, picked: null, tries: 0 }, visual);
  const mode = ['bigger', 'strips', 'join'].includes(s.mode) ? s.mode : 'bigger';
  const a = int(s.a, 2, 4, 2);
  const b = int(s.b, 2, 4, 4);
  const bigger = a < b ? 'a' : b < a ? 'b' : null;
  const task = s.task && typeof s.task === 'object' ? s.task : null;
  const j = useTween(s.joined ? 1 : 0, 900);
  const done = !!task && (mode === 'join' ? !!s.joined : s.picked === bigger);
  useDone(done, onInteract);
  const wrong = mode === 'bigger' && !!s.picked && s.picked !== bigger;
  const shake = useOops(wrong ? `${s.picked}-${s.tries}` : '');
  const showBig = mode === 'bigger' && (s.reveal || s.picked === bigger);
  const pickSide = (side) => update({ picked: side, tries: (s.tries || 0) + 1 });

  let pic;
  if (mode === 'bigger') {
    pic = (
      <g>
        <rect width="600" height="360" fill="url(#c4-wall)" />
        <MelaBunting />
        <rect y="262" width="600" height="98" fill="url(#c4-planks)" />
        <Diya x={300} y={250} />
        {[['a', 150, a, KID.orange, 'Harsh'], ['b', 450, b, KID.berry, 'Disha']].map(([side, cx, den, color, who]) => (
          <g key={side} onClick={() => { playSfx('tap'); pickSide(side); }} style={{ cursor: 'pointer' }}>
            <rect x={cx - 145} y="40" width="290" height="320" fill="transparent" />
            <Papad cx={cx} cy={160} r={104} den={den} color={color} ring={showBig && bigger === side} shake={s.picked === side && wrong ? shake : 0} />
            <rect x={cx - 106} y="290" width="212" height="52" rx="26" fill="#fff" stroke={color} strokeWidth="4" />
            <g transform={`translate(${cx - 105} 291)`}><Avatar who={who} size={50} /></g>
            <T x={cx + 28} y={325} size={26} fill={color} stroke="">{PIECE_WORD[den]}</T>
            {showBig && bigger === side && (
              <g className="c4-fb" style={{ animation: 'c4pop 500ms ease-out' }}>
                <rect x={cx + 30} y="44" width="112" height="42" rx="21" fill={KID.grass} stroke="#fff" strokeWidth="4" />
                <T x={cx + 86} y={74} size={24} fill="#fff" stroke="">bigger!</T>
              </g>
            )}
          </g>
        ))}
      </g>
    );
  } else if (mode === 'strips') {
    const colors = [KID.grass, KID.orange, KID.grape, KID.sky];
    const names = ['1 whole', '1 half', '1 third', '1 quarter'];
    pic = (
      <g>
        <rect width="600" height="360" fill="url(#c4-wall-lilac)" />
        {[1, 2, 3, 4].map((den, r) => {
          const y = 22 + r * 84;
          const x0 = 160;
          const w = 420;
          return (
            <g key={den}>
              <rect x="8" y={y + 8} width="142" height="46" rx="23" fill={colors[r]} />
              <T x={79} y={y + 40} size={25} fill="#fff" stroke="">{names[r]}</T>
              <rect x={x0} y={y} width={w} height="62" rx="12" fill="#fff" stroke="#c4b5fd" strokeWidth="3" strokeDasharray="8 6" />
              <g className="c4-fb" style={{ animation: `c4pop 500ms ease-out ${r * 120}ms both` }}>
                <rect x={x0} y={y} width={w / den} height="62" rx="12" fill={colors[r]} stroke="#fff" strokeWidth="3" filter="url(#kid-shadow)" />
                <rect x={x0 + 6} y={y + 6} width={w / den - 12} height="14" rx="7" fill="#fff" opacity="0.35" />
              </g>
              {Array.from({ length: den - 1 }, (_, i) => (
                <line key={i} x1={x0 + ((i + 1) * w) / den} y1={y + 4} x2={x0 + ((i + 1) * w) / den} y2={y + 58} stroke={INK} strokeWidth="3" strokeDasharray="6 5" opacity="0.5" />
              ))}
            </g>
          );
        })}
      </g>
    );
  } else {
    const x0 = 100;
    const w = 400;
    const q2 = lerp(390, x0 + w / 4, j);
    pic = (
      <g>
        <rect width="600" height="360" fill="url(#c4-wall)" />
        <MelaBunting />
        <rect x="60" y="56" width="480" height="250" rx="24" fill="url(#c4-board)" stroke="#a16207" strokeWidth="4" />
        <rect x={x0} y="72" width={w} height="80" rx="10" fill="#fff" opacity="0.7" stroke="#fff" strokeWidth="3" />
        <rect x={x0} y="72" width={w / 2} height="80" rx="10" fill={KID.orange} stroke="#fff" strokeWidth="4" />
        <rect x={x0 + 8} y="78" width={w / 2 - 16} height="16" rx="8" fill="#fff" opacity="0.35" />
        <T x={x0 + w / 4} y={122} size={28} fill="#fff" stroke="#c2410c" sw={5}>one half</T>
        <line x1={x0 + w / 2} y1="62" x2={x0 + w / 2} y2="298" stroke={INK} strokeWidth="3" strokeDasharray="8 8" opacity="0.45" />
        {[x0, q2].map((qx, i) => (
          <g key={i}>
            <rect x={qx} y="194" width={w / 4} height="80" rx="10" fill={KID.sky} stroke="#fff" strokeWidth="4" />
            <rect x={qx + 6} y="200" width={w / 4 - 12} height="14" rx="7" fill="#fff" opacity="0.35" />
            <T x={qx + w / 8} y={244} size={24} fill="#fff" stroke={KID.skyDeep} sw={5}>quarter</T>
          </g>
        ))}
        {j > 0.95 && (
          <g className="c4-fb" style={{ animation: 'c4pop 500ms ease-out' }}>
            <Sparkle x={x0 + w / 2 + 16} y={184} r={14} />
            <Sparkle x={x0 - 14} y={286} r={10} color={KID.berry} />
            <rect x="120" y="312" width="360" height="44" rx="22" fill="#fff" stroke={KID.grass} strokeWidth="4" />
            <T x={300} y={343} size={25} fill="#15803d" stroke="">Two quarters make one half!</T>
          </g>
        )}
      </g>
    );
  }

  let hint = '';
  if (wrong) hint = 'Almost! Look at the coloured pieces. Which one covers more?';
  else if (mode === 'bigger' && task && !done) hint = 'Tap the papad with the bigger coloured piece.';
  else if (mode === 'join' && task && !done) hint = 'Push the two quarters together. Do they fill the half?';

  return (
    <StoryStage
      eyebrow="Compare the pieces"
      title={mode === 'strips' ? 'Strips of the same length' : mode === 'join' ? 'Two quarters and one half' : 'Which piece is bigger?'}
      footer={
        <Footer>
          {task && <TaskPill text={mode === 'join' ? 'Push the quarters together.' : `Tap the bigger piece: ${PIECE_WORD[a]} or ${PIECE_WORD[b]}?`} done={done} />}
          {mode === 'bigger' && (
            <div className="grid grid-cols-2 gap-2">
              <KidButton tone="sun" sound="pop" onClick={() => pickSide('a')}>👈 {PIECE_WORD[a]}</KidButton>
              <KidButton tone="berry" sound="pop" onClick={() => pickSide('b')}>{PIECE_WORD[b]} 👉</KidButton>
            </div>
          )}
          {mode === 'join' && (
            <div className="grid grid-cols-[1fr_auto] gap-2">
              <KidButton tone="sky" sound="whoosh" className="!text-lg" disabled={!!s.joined} onClick={() => update({ joined: true })}>👉 Push together</KidButton>
              <KidButton tone="white" onClick={() => update({ joined: false })}>↺ Pull apart</KidButton>
            </div>
          )}
          {mode === 'strips' && <BigWord>More equal parts, smaller pieces!</BigWord>}
          <Bubble text={hint} who="Dadi" shake={shake} />
        </Footer>
      }
    >
      <Pic>
        {pic}
        <Celebration show={done || (mode === 'bigger' && !task && s.picked === bigger)} cy={48} />
      </Pic>
    </StoryStage>
  );
}

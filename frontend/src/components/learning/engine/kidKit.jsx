import React, { createContext, useContext, useEffect, useState } from 'react';

// ─── Game mode for young learners (Class 5 and below) ───
// Bright palette, illustrated family characters, sound effects and celebration pieces shared by the
// game-mode lesson screen and by Class 4 widgets. Widgets read `useKidMode()` to know they are in a game.

export const KidModeContext = createContext(false);
export const useKidMode = () => useContext(KidModeContext);

export const KID = {
  sky: '#38bdf8',
  skyDeep: '#0284c7',
  sun: '#facc15',
  orange: '#fb923c',
  berry: '#ec4899',
  grape: '#8b5cf6',
  grass: '#22c55e',
  mint: '#2dd4bf',
  cherry: '#ef4444',
  ink: '#1e1b4b',
  cream: '#fff7ed',
  white: '#ffffff',
};

export const KID_FONT = '"Baloo 2", "Nunito", ui-rounded, "Trebuchet MS", system-ui, sans-serif';

// Loads the rounded, friendly Baloo 2 font once (supports Devanagari too)
export function useKidFont() {
  useEffect(() => {
    if (document.getElementById('kid-font')) return;
    const link = document.createElement('link');
    link.id = 'kid-font';
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=Baloo+2:wght@500;700;800&display=swap';
    document.head.appendChild(link);
  }, []);
}

// ─── Sound effects (synthesised, no files to load) ───
let audioCtx = null;
let muted = false;
try { muted = localStorage.getItem('kid_sfx_muted') === '1'; } catch { /* storage unavailable */ }
export const isSfxMuted = () => muted;
export function setSfxMuted(value) {
  muted = value;
  try { localStorage.setItem('kid_sfx_muted', value ? '1' : '0'); } catch { /* storage unavailable */ }
}

function tone(freq, start, dur, type = 'sine', gain = 0.18) {
  const ctx = audioCtx;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime + start);
  g.gain.setValueAtTime(0.0001, ctx.currentTime + start);
  g.gain.exponentialRampToValueAtTime(gain, ctx.currentTime + start + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + dur);
  osc.connect(g).connect(ctx.destination);
  osc.start(ctx.currentTime + start);
  osc.stop(ctx.currentTime + start + dur + 0.05);
}

const SFX = {
  pop: () => tone(660, 0, 0.09, 'triangle', 0.16),
  tap: () => tone(520, 0, 0.06, 'sine', 0.12),
  whoosh: () => { tone(300, 0, 0.12, 'sawtooth', 0.04); tone(600, 0.05, 0.12, 'sine', 0.06); },
  oops: () => { tone(330, 0, 0.12, 'triangle', 0.14); tone(262, 0.12, 0.18, 'triangle', 0.14); },
  ding: () => { tone(880, 0, 0.18, 'sine', 0.16); tone(1320, 0.08, 0.3, 'sine', 0.12); },
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.28, 'triangle', 0.15)),
};

export function playSfx(name) {
  if (muted || !SFX[name] || typeof window === 'undefined') return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    SFX[name]();
  } catch { /* audio unavailable */ }
}

// ─── Illustrated family (SVG avatars that "talk" while speaking) ───
const SKIN = { Dadi: '#d9a172', Disha: '#e8b088', Harsh: '#d89c6f', Deepak: '#c98a5e', Neha: '#e2a77d' };
export const CHARACTER = {
  Dadi: { name: 'Dadi', colour: KID.grape, bg: '#ede9fe' },
  Disha: { name: 'Disha', colour: KID.berry, bg: '#fce7f3' },
  Harsh: { name: 'Harsh', colour: KID.skyDeep, bg: '#e0f2fe' },
  Deepak: { name: 'Papa', colour: KID.orange, bg: '#ffedd5' },
  Neha: { name: 'Mummy', colour: KID.grass, bg: '#dcfce7' },
  Narrator: { name: 'Story', colour: KID.ink, bg: '#fef9c3' },
};

function Mouth({ talking, colour = '#9f1239' }) {
  return talking ? (
    <ellipse cx="50" cy="66" rx="7" ry="5" fill={colour}>
      <animate attributeName="ry" values="2;6;3;6;2" dur="0.5s" repeatCount="indefinite" />
    </ellipse>
  ) : <path d="M 42 64 Q 50 71 58 64" stroke={colour} strokeWidth="3" fill="none" strokeLinecap="round" />;
}

function Eyes() {
  return (
    <g>
      {[40, 60].map((x) => (
        <ellipse key={x} cx={x} cy="50" rx="4" ry="5" fill="#1f2937">
          <animate attributeName="ry" values="5;5;0.6;5" keyTimes="0;0.92;0.96;1" dur="4s" repeatCount="indefinite" />
        </ellipse>
      ))}
      <circle cx="41.5" cy="48.5" r="1.4" fill="#fff" />
      <circle cx="61.5" cy="48.5" r="1.4" fill="#fff" />
      <ellipse cx="31" cy="60" rx="5" ry="3" fill="#fb7185" opacity="0.45" />
      <ellipse cx="69" cy="60" rx="5" ry="3" fill="#fb7185" opacity="0.45" />
    </g>
  );
}

export function Avatar({ who = 'Narrator', size = 56, talking = false }) {
  const c = CHARACTER[who] || CHARACTER.Narrator;
  if (!SKIN[who]) {
    return (
      <svg viewBox="0 0 100 100" width={size} height={size} aria-label="Story">
        <circle cx="50" cy="50" r="48" fill={c.bg} stroke={KID.sun} strokeWidth="4" />
        <path d="M 22 34 L 50 42 L 78 34 L 78 74 L 50 82 L 22 74 Z" fill="#fde68a" stroke="#b45309" strokeWidth="3" strokeLinejoin="round" />
        <line x1="50" y1="42" x2="50" y2="82" stroke="#b45309" strokeWidth="3" />
        <path d="M 50 18 l 4 8 9 1 -7 6 2 9 -8 -5 -8 5 2 -9 -7 -6 9 -1 z" fill={KID.sun} stroke="#ca8a04" strokeWidth="1.5">
          {talking && <animateTransform attributeName="transform" type="rotate" from="0 50 30" to="360 50 30" dur="3s" repeatCount="indefinite" />}
        </path>
      </svg>
    );
  }
  const skin = SKIN[who];
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} aria-label={c.name}>
      <circle cx="50" cy="50" r="48" fill={c.bg} stroke={c.colour} strokeWidth="4" />
      {/* hair behind the face */}
      {who === 'Dadi' && <circle cx="50" cy="20" r="11" fill="#d1d5db" />}
      {who === 'Disha' && <g fill="#3b2314"><circle cx="20" cy="56" r="9" /><circle cx="80" cy="56" r="9" /><circle cx="20" cy="56" r="4" fill={KID.berry} /><circle cx="80" cy="56" r="4" fill={KID.berry} /></g>}
      {who === 'Neha' && <path d="M 22 46 Q 18 84 34 92 L 66 92 Q 82 84 78 46 Z" fill="#2b1a10" />}
      {/* clothes */}
      <path d="M 18 100 Q 22 80 50 78 Q 78 80 82 100 Z" fill={c.colour} />
      {/* face */}
      <ellipse cx="50" cy="52" rx="26" ry="28" fill={skin} />
      {/* hair on top */}
      {who === 'Dadi' && <path d="M 24 46 Q 26 22 50 22 Q 74 22 76 46 Q 66 32 50 32 Q 34 32 24 46 Z" fill="#e5e7eb" />}
      {who === 'Disha' && <path d="M 24 50 Q 22 22 50 22 Q 78 22 76 50 Q 70 34 50 33 Q 34 32 24 50 Z" fill="#3b2314" />}
      {who === 'Harsh' && <path d="M 23 48 Q 22 24 50 22 Q 78 24 77 48 L 70 38 L 64 44 L 58 34 L 50 42 L 42 34 L 36 44 L 30 38 Z" fill="#1f1209" />}
      {who === 'Deepak' && <><path d="M 24 46 Q 26 24 50 24 Q 74 24 76 46 Q 64 34 50 34 Q 36 34 24 46 Z" fill="#1f1209" /><rect x="24" y="18" width="52" height="12" rx="6" fill="#1e3a8a" /><rect x="40" y="20" width="20" height="8" rx="2" fill={KID.sun} /></>}
      {who === 'Neha' && <path d="M 24 48 Q 24 22 50 22 Q 76 22 76 48 Q 64 30 50 31 Q 36 30 24 48 Z" fill="#2b1a10" />}
      <Eyes />
      {who === 'Dadi' && <g fill="none" stroke="#374151" strokeWidth="2.2"><circle cx="40" cy="50" r="8" /><circle cx="60" cy="50" r="8" /><line x1="48" y1="50" x2="52" y2="50" /></g>}
      {(who === 'Dadi' || who === 'Neha' || who === 'Disha') && <circle cx="50" cy="38" r="2.6" fill={KID.cherry} />}
      {who === 'Deepak' && <path d="M 38 60 Q 50 54 62 60 Q 50 63 38 60 Z" fill="#1f1209" />}
      <Mouth talking={talking} />
    </svg>
  );
}

// ─── Celebration: confetti burst + stars + ribbon, drawn over a widget picture ───
const BURST = Array.from({ length: 28 }, (_, i) => {
  const a = (i / 28) * Math.PI * 2;
  return { dx: Math.cos(a) * (120 + (i % 5) * 30), dy: Math.sin(a) * (90 + (i % 4) * 26), c: [KID.sun, KID.berry, KID.sky, KID.grass, KID.grape, KID.orange][i % 6], r: (i * 47) % 360 };
});

export function Celebration({ show, text = 'Shabash!', cx = 300, cy = 150 }) {
  const [key, setKey] = useState(0);
  useEffect(() => { if (show) { setKey((k) => k + 1); playSfx('win'); } }, [show]);
  if (!show) return null;
  return (
    <g key={key} pointerEvents="none">
      <style>{`
        @keyframes kidBurst { from { transform: translate(0,0) rotate(0deg); opacity: 1 } to { transform: translate(var(--dx), var(--dy)) rotate(var(--r)); opacity: 0 } }
        @keyframes kidPop { 0% { transform: scale(0) } 60% { transform: scale(1.15) } 100% { transform: scale(1) } }
      `}</style>
      {BURST.map((b, i) => (
        <rect key={i} x={cx - 5} y={cy - 3} width="10" height="6" rx="2" fill={b.c}
          style={{ '--dx': `${b.dx}px`, '--dy': `${b.dy}px`, '--r': `${b.r}deg`, transformBox: 'fill-box', animation: `kidBurst 1.4s ease-out ${i * 12}ms forwards` }} />
      ))}
      <g style={{ transformOrigin: `${cx}px ${cy}px`, animation: 'kidPop 500ms ease-out both' }}>
        <rect x={cx - 110} y={cy - 32} width="220" height="64" rx="32" fill={KID.grass} stroke="#fff" strokeWidth="5" />
        <text x={cx} y={cy + 13} textAnchor="middle" fontSize="36" fontWeight="800" fill="#fff" fontFamily={KID_FONT}>{text}</text>
      </g>
    </g>
  );
}

// Chunky game button (HTML)
const TONES = {
  sun: 'bg-yellow-400 text-indigo-950 shadow-[0_6px_0_#ca8a04] active:shadow-[0_2px_0_#ca8a04]',
  grass: 'bg-green-500 text-white shadow-[0_6px_0_#15803d] active:shadow-[0_2px_0_#15803d]',
  sky: 'bg-sky-400 text-white shadow-[0_6px_0_#0369a1] active:shadow-[0_2px_0_#0369a1]',
  berry: 'bg-pink-500 text-white shadow-[0_6px_0_#be185d] active:shadow-[0_2px_0_#be185d]',
  grape: 'bg-violet-500 text-white shadow-[0_6px_0_#6d28d9] active:shadow-[0_2px_0_#6d28d9]',
  white: 'bg-white text-indigo-950 shadow-[0_6px_0_#cbd5e1] active:shadow-[0_2px_0_#cbd5e1]',
};
export function KidButton({ children, onClick, tone = 'sun', disabled, className = '', title, sound = 'tap' }) {
  return (
    <button
      type="button"
      title={title}
      disabled={disabled}
      onClick={(e) => { playSfx(sound); onClick?.(e); }}
      className={`min-h-[48px] px-4 rounded-2xl font-extrabold text-base transition-transform active:translate-y-1 disabled:opacity-40 disabled:pointer-events-none ${TONES[tone] || TONES.sun} ${className}`}
      style={{ fontFamily: KID_FONT }}
    >
      {children}
    </button>
  );
}

// Shared SVG defs for widget pictures: soft gradients and a drop shadow, referenced as url(#kid-...)
export function KidDefs() {
  return (
    <defs>
      <linearGradient id="kid-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#bae6fd" /><stop offset="1" stopColor="#f0f9ff" /></linearGradient>
      <linearGradient id="kid-table" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fdba74" /><stop offset="1" stopColor="#ea580c" /></linearGradient>
      <radialGradient id="kid-shine" cx="0.35" cy="0.3" r="0.7"><stop offset="0" stopColor="#fff" stopOpacity="0.7" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
      <filter id="kid-shadow" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="5" stdDeviation="4" floodColor="#1e1b4b" floodOpacity="0.25" /></filter>
    </defs>
  );
}

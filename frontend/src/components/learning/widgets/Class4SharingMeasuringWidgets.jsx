import React, { useState, useEffect, useRef } from 'react';
import {
  StoryStage, useTween, useSceneState, TaskBanner, sectorPath, polar,
  INK, AMBER, SKY, GREEN, PINK, PURPLE,
} from '../engine/storyKit';

// Class 4 · Sharing and Measuring — tactile story widgets for 9-year-olds.
// Tap to cut a roti or chocolate, tap pieces onto plates, fold a paper strip, share fruit into equal
// groups, fill a jug / unroll a ribbon / weigh tomatoes / turn a clock in quarters, and compare pieces.
// Feedback is always kind; a finished task shows stars, confetti and "Shabash!" drawn in SVG.

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const int = (v, lo, hi, dflt) => clamp(Math.round(Number(v)) || dflt, lo, hi);
const lerp = (a, b, t) => a + (b - a) * t;
const FONT = 'ui-rounded, "Trebuchet MS", sans-serif';
const PIECE_WORD = { 1: 'one whole', 2: 'one half', 3: 'one third', 4: 'one quarter' };

function useDone(done, onInteract) {
  useEffect(() => {
    if (done) onInteract?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done]);
}

// 0 → 1 progress that restarts whenever `dep` changes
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

// ─── Shared kid-friendly pieces ───
function starPoints(r) {
  return Array.from({ length: 10 }, (_, i) => {
    const rr = i % 2 ? r * 0.45 : r;
    const a = (Math.PI / 5) * i - Math.PI / 2;
    return `${(rr * Math.cos(a)).toFixed(1)},${(rr * Math.sin(a)).toFixed(1)}`;
  }).join(' ');
}

const CONFETTI_COLORS = [AMBER, SKY, GREEN, PINK, PURPLE, '#fb923c'];
const CONFETTI = Array.from({ length: 22 }, (_, i) => {
  const a = (i * 360) / 22 + (i % 2 ? 7 : -5);
  const d = 150 + (i % 3) * 45;
  const [x, y] = polar(300, 180, d, a);
  return { x: x.toFixed(0), y: clamp(y, 15, 345).toFixed(0), color: CONFETTI_COLORS[i % 6], spin: i % 2 ? 360 : -360 };
});
const STARS = [[70, 60, 26], [530, 60, 26], [95, 300, 18], [505, 300, 18]];

// Confetti burst + twinkling stars + "Shabash!" ribbon. Uses SMIL so it plays on mount without CSS keyframes.
function Celebrate({ show, text = 'Shabash!' }) {
  if (!show) return null;
  return (
    <g pointerEvents="none">
      {CONFETTI.map((c, i) => (
        <rect key={i} x="-7" y="-4" width="14" height="8" rx="2" fill={c.color}>
          <animateTransform attributeName="transform" type="translate" from="300 180" to={`${c.x} ${c.y}`} dur="0.9s" fill="freeze" />
          <animateTransform attributeName="transform" type="rotate" additive="sum" from="0" to={c.spin} dur="1.2s" fill="freeze" />
        </rect>
      ))}
      {STARS.map(([x, y, r], i) => (
        <g key={`s${i}`} transform={`translate(${x} ${y})`}>
          <polygon points={starPoints(r)} fill={AMBER} stroke="#fff7ed" strokeWidth="2">
            <animateTransform attributeName="transform" type="scale" values="0;1.3;1" dur="0.7s" fill="freeze" />
          </polygon>
        </g>
      ))}
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 -60;0 6;0 0" dur="0.6s" fill="freeze" />
        <rect x="185" y="10" width="230" height="52" rx="26" fill="#059669" stroke="#a7f3d0" strokeWidth="3" />
        <text x="300" y="46" textAnchor="middle" fill="#fff" fontSize="30" fontWeight="900" fontFamily={FONT}>{text}</text>
      </g>
    </g>
  );
}

function Hint({ text }) {
  if (!text) return null;
  return (
    <div className="flex items-start gap-2 px-3 py-2.5 rounded-2xl bg-sky-500/10 border-2 border-sky-400/50 text-sky-100 text-base font-semibold leading-snug">
      <span aria-hidden className="text-xl leading-none">💡</span><span>{text}</span>
    </div>
  );
}

function BigBtn({ children, onClick, disabled, tone = 'amber' }) {
  const tones = {
    amber: 'bg-amber-400 text-slate-900 border-amber-200',
    sky: 'bg-sky-500 text-white border-sky-300',
    green: 'bg-emerald-500 text-white border-emerald-300',
    slate: 'bg-slate-800 text-slate-100 border-slate-600',
    pink: 'bg-pink-500 text-white border-pink-300',
  };
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`min-h-[52px] px-4 py-2 rounded-2xl text-base sm:text-lg font-black border-2 shadow-lg transition active:scale-95 disabled:opacity-40 disabled:active:scale-100 ${tones[tone]}`}
    >
      {children}
    </button>
  );
}

function BigWord({ children }) {
  return <div className="text-center text-xl sm:text-2xl font-black text-amber-200 min-h-[2rem]">{children}</div>;
}

// A stacked fraction drawn in SVG (only shown after the picture is understood)
function Frac({ x, y, n, d, color = AMBER, size = 44 }) {
  return (
    <g>
      <text x={x} y={y - size * 0.2} textAnchor="middle" fill={color} fontSize={size} fontWeight="900" fontFamily={FONT}>{n}</text>
      <line x1={x - size * 0.45} y1={y} x2={x + size * 0.45} y2={y} stroke={color} strokeWidth="4" strokeLinecap="round" />
      <text x={x} y={y + size * 0.9} textAnchor="middle" fill={color} fontSize={size} fontWeight="900" fontFamily={FONT}>{d}</text>
    </g>
  );
}

function Plate({ x, y, rx = 64, ry = 26, glow }) {
  return (
    <g>
      {glow && <ellipse cx={x} cy={y} rx={rx + 8} ry={ry + 8} fill="none" stroke={GREEN} strokeWidth="4" opacity="0.9" />}
      <ellipse cx={x} cy={y + 4} rx={rx} ry={ry} fill="#334155" />
      <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="#e2e8f0" stroke="#94a3b8" strokeWidth="2" />
      <ellipse cx={x} cy={y} rx={rx * 0.72} ry={ry * 0.62} fill="none" stroke="#cbd5e1" strokeWidth="2" />
    </g>
  );
}

const plateXs = (k, gap) => Array.from({ length: k }, (_, i) => 300 + (i - (k - 1) / 2) * gap);

// ─── WIDGET 1: Cut and share (roti or chocolate onto plates; is it fair?) ───
const KIDS = ['Disha', 'Harsh', 'Dadi', 'Papa'];
const BX = 300;
const BY = 116;
const R = 88;
const CW = 260; // chocolate width
const CH = 110;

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

function FoodPiece({ p, food }) {
  if (p.kind === 'bar') {
    const w = p.x1 - p.x0;
    const cols = Math.max(1, Math.round(w / 32.5));
    return (
      <g>
        <rect x={p.x0} y={-CH / 2} width={w} height={CH} rx="8" fill="#7c2d12" stroke="#431407" strokeWidth="3" />
        {Array.from({ length: cols }, (_, c) => [0, 1].map((r) => (
          <rect key={`${c}-${r}`} x={p.x0 + 5 + (c * (w - 10)) / cols} y={-CH / 2 + 6 + r * 50} width={(w - 10) / cols - 6} height={42} rx="5" fill="#9a3412" />
        )))}
      </g>
    );
  }
  const d = sectorPath(0, 0, R, p.a1, p.a0);
  return (
    <g>
      <path d={d} fill={food === 'papad' ? '#fde68a' : '#e7b46a'} stroke="#92400e" strokeWidth="3" strokeLinejoin="round" />
      {[0.35, 0.68].map((f) => {
        const mid = (((p.a0 + p.a1) / 2) * Math.PI) / 180;
        return <circle key={f} cx={Math.cos(mid) * R * f} cy={-Math.sin(mid) * R * f} r="6" fill="#b45309" opacity="0.55" />;
      })}
    </g>
  );
}

export function Class4ShareCutWidget({ visual, onInteract }) {
  const [s, update] = useSceneState({ mode: 'share', food: 'roti', pieces: 1, kids: 2, served: 0, showWord: false, task: null, answer: null, reveal: false }, visual);
  const food = s.food === 'chocolate' ? 'chocolate' : 'roti';
  const fair = s.mode === 'fair';
  const n = fair ? 2 : int(s.pieces, 1, 8, 1);
  const kids = int(s.kids, 1, 4, 2);
  const served = clamp(Math.round(Number(s.served)) || 0, 0, fair ? 0 : n);
  const task = s.task && typeof s.task === 'object' ? s.task : null;
  const pieces = makePieces(food, n, fair);
  const per = n % kids === 0 ? n / kids : 0;
  const shareDone = !fair && served === n && n >= kids && per > 0 && n > 1;
  const fairDone = fair && (s.answer === 'not' || s.reveal);
  const done = !!task && (fair ? s.answer === 'not' : shareDone);
  useDone(done, onInteract);

  const gap = kids >= 4 ? 140 : kids === 3 ? 180 : 220;
  const pxs = plateXs(kids, gap);
  const PY = 300;
  const scale = kids >= 4 ? 0.42 : 0.46;

  const serveOne = () => { if (!fair && served < n) update({ served: served + 1 }); };
  const cut = (k) => update({ pieces: k, served: 0, showWord: false });

  let hint = '';
  if (fair) {
    if (s.answer === 'fair') hint = 'Almost! Look at the pieces. Are they the same size?';
    else if (!fairDone) hint = 'Is this fair sharing? Tap Fair or Not fair.';
  } else if (n === 1) hint = `Tap a knife button to cut the ${food} into equal pieces.`;
  else if (served < n) hint = 'Tap the pieces to put them on the plates.';
  else if (n < kids) hint = 'Almost! Some plates are empty. Cut more pieces.';
  else if (!per) hint = 'Almost! Look at the plates. Does everyone have the same?';

  return (
    <StoryStage
      eyebrow="Tap · Cut · Share"
      title={fair ? 'Is this fair?' : food === 'chocolate' ? 'Share the chocolate' : 'Share the roti'}
      footer={
        <div className="space-y-3">
          {task && <TaskBanner text={fair ? 'Is it fair? Tap your answer.' : `Share fairly among ${kids} children.`} done={done} />}
          {fair ? (
            <div className="grid grid-cols-2 gap-3">
              <BigBtn tone="green" onClick={() => update({ answer: 'fair' })}>Fair 🙂</BigBtn>
              <BigBtn tone="pink" onClick={() => update({ answer: 'not' })}>Not fair 😟</BigBtn>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-3 gap-2">
                {[2, 3, 4].map((k) => (
                  <BigBtn key={k} tone={n === k ? 'amber' : 'slate'} onClick={() => cut(k)}>🔪 {k} pieces</BigBtn>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-2">
                <BigBtn tone="sky" onClick={serveOne} disabled={served >= n || n === 1}>🍽️ Serve a piece</BigBtn>
                <BigBtn tone="slate" onClick={() => update({ pieces: 1, served: 0, showWord: false })}>↺ Start again</BigBtn>
              </div>
            </>
          )}
          <Hint text={done || shareDone || fairDone ? '' : hint} />
          {shareDone && <BigWord>{per === 1 ? `Everyone gets ${PIECE_WORD[n] || 'one piece'}!` : `Everyone gets ${per} pieces. Fair!`}</BigWord>}
          {fairDone && <BigWord>Not the same size, so not fair!</BigWord>}
        </div>
      }
    >
      <svg viewBox="0 0 600 360" className="w-full h-auto select-none touch-manipulation">
        <rect x="150" y="16" width="300" height="204" rx="24" fill="#1e293b" stroke="#334155" strokeWidth="2" />
        {pxs.map((x, i) => (
          <g key={`p${kids}-${i}`}>
            <Plate x={x} y={PY} rx={kids >= 4 ? 58 : 66} glow={shareDone} />
            <text x={x} y={350} textAnchor="middle" fill={INK} fontSize="24" fontWeight="800" fontFamily={FONT}>{KIDS[i]}</text>
          </g>
        ))}
        {pieces.map((p, i) => {
          let tf;
          if (i < served) {
            const plate = i % kids;
            const one = per === 1 || n < kids || !per;
            const tx = pxs[plate] - (one ? p.cx * scale : 0);
            const ty = PY - 8 - (one ? p.cy * scale : 0);
            tf = `translate(${tx}px, ${ty}px) scale(${scale})`;
          } else {
            const e = fair && !fairDone ? 0 : n > 1 || fair ? 12 : 0;
            tf = `translate(${BX + p.dir[0] * e}px, ${BY + p.dir[1] * e}px) scale(1)`;
          }
          return (
            <g key={`${food}-${n}-${fair}-${i}`} onClick={serveOne} style={{ transform: tf, transition: 'transform 650ms cubic-bezier(.3,1.4,.5,1)', cursor: i >= served && !fair ? 'pointer' : 'default' }}>
              <FoodPiece p={p} food={food} />
            </g>
          );
        })}
        {!fair && n > 1 && served === 0 && pieces.slice(1).map((p, i) => {
          const pts = p.kind === 'bar'
            ? [BX + p.x0, BY - CH / 2 - 14, BX + p.x0, BY + CH / 2 + 14]
            : [BX, BY, ...polar(BX, BY, R + 14, p.a0)];
          return (
            <line key={`cut${n}-${i}`} x1={pts[0]} y1={pts[1]} x2={pts[2]} y2={pts[3]} stroke="#fff" strokeWidth="4" strokeDasharray="200" strokeDashoffset="200" strokeLinecap="round">
              <animate attributeName="stroke-dashoffset" from="200" to="0" dur="0.5s" begin={`${i * 0.15}s`} fill="freeze" />
              <animate attributeName="opacity" from="1" to="0" dur="0.6s" begin={`${0.6 + i * 0.15}s`} fill="freeze" />
            </line>
          );
        })}
        {fairDone && (food === 'chocolate'
          ? <line x1={BX} y1={BY - CH / 2 - 16} x2={BX} y2={BY + CH / 2 + 16} stroke={GREEN} strokeWidth="4" strokeDasharray="10 8" />
          : <line x1={BX} y1={BY - R - 16} x2={BX} y2={BY + R + 16} stroke={GREEN} strokeWidth="4" strokeDasharray="10 8" />)}
        {fairDone && <text x={BX + (food === 'chocolate' ? 150 : 130)} y={BY + 8} fill={GREEN} fontSize="20" fontWeight="900" fontFamily={FONT}>fair cut</text>}
        {(shareDone && (s.showWord || task)) && per === 1 && pxs.map((x, i) => (
          <text key={`w${i}`} x={x} y={244} textAnchor="middle" fill={GREEN} fontSize={kids >= 4 ? 17 : 21} fontWeight="900" fontFamily={FONT}>{PIECE_WORD[n]}</text>
        ))}
        <Celebrate show={(task && done) || (!task && shareDone && s.showWord) || (fair && s.answer === 'not')} />
      </svg>
    </StoryStage>
  );
}

// ─── WIDGET 2: Paper strip that folds in half (halves → quarters) and gets coloured ───
const SX = 60;
const SWD = 480;
const SY = 110;
const SHT = 100;
const FRONT = '#fef3c7';
const BACK = '#fcd34d';

function fracWord(c, d) {
  if (d === 1) return c ? 'the whole strip' : 'one whole strip';
  if (c === 0) return 'nothing coloured yet';
  if (c === d) return `${d} out of ${d}: the whole strip!`;
  if (d === 2) return 'one half';
  if (d === 4) return ['', 'one quarter', 'two quarters', 'three quarters'][c];
  return `${c} out of ${d}`;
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
          <rect x={SX} y={SY} width={half} height={SHT} rx="6" fill={k > 1 ? BACK : FRONT} stroke="#b45309" strokeWidth="2" />
          <rect x={SX + half} y={SY} width={half} height={SHT} rx="6" fill={cs >= 0 ? FRONT : BACK} stroke="#b45309" strokeWidth="2"
            transform={`translate(${axis} 0) scale(${cs.toFixed(3)} 1) translate(${-axis} 0)`} />
          <text x="300" y="285" textAnchor="middle" fill={AMBER} fontSize="28" fontWeight="900" fontFamily={FONT}>Folding in half…</text>
        </g>
      );
    } else {
      const t = stage - steps;
      const w = lerp(SWD / 2 ** anim.to, SWD, t);
      strip = (
        <g>
          <rect x={SX} y={SY} width={w} height={SHT} rx="6" fill={FRONT} stroke="#b45309" strokeWidth="2" />
          <text x="300" y="285" textAnchor="middle" fill={AMBER} fontSize="28" fontWeight="900" fontFamily={FONT}>Opening it up…</text>
        </g>
      );
    }
  } else {
    const pw = SWD / den;
    strip = (
      <g>
        {colored.map((on, i) => (
          <rect key={`${den}-${i}`} x={SX + i * pw} y={SY} width={pw} height={SHT} fill={on ? PINK : FRONT}
            stroke="#b45309" strokeWidth="2" style={{ transition: 'fill 300ms ease', cursor: 'pointer' }}
            onClick={() => update({ colored: colored.map((v, j) => (j === i ? !v : v)) })} />
        ))}
        {Array.from({ length: den - 1 }, (_, i) => (
          <line key={`cr${den}-${i}`} x1={SX + (i + 1) * pw} y1={SY - 10} x2={SX + (i + 1) * pw} y2={SY + SHT + 10} stroke="#78350f" strokeWidth="3" strokeDasharray="8 6" />
        ))}
        {den > 1 && colored.map((on, i) => (
          <text key={`t${den}-${i}`} x={SX + (i + 0.5) * pw} y={SY + SHT / 2 + 10} textAnchor="middle" fill={on ? '#fff' : '#b45309'} fontSize="26" fontWeight="900" fontFamily={FONT} pointerEvents="none">{i + 1}</text>
        ))}
        <text x={s.showFrac ? 210 : 300} y="268" textAnchor="middle" fill={c ? PINK : '#94a3b8'} fontSize="32" fontWeight="900" fontFamily={FONT}>{fracWord(c, den)}</text>
        {den > 1 && c > 0 && c < den && (
          <text x={s.showFrac ? 210 : 300} y="312" textAnchor="middle" fill="#cbd5e1" fontSize="22" fontWeight="700" fontFamily={FONT}>{c} out of {den} equal parts</text>
        )}
        {s.showFrac && den > 1 && c > 0 && c < den && (
          <g>
            <rect x="430" y="222" width="110" height="126" rx="18" fill="#1e293b" stroke={PINK} strokeWidth="2" />
            <Frac x={485} y={285} n={c} d={den} color={PINK} size={46} />
          </g>
        )}
      </g>
    );
  }

  let hint = '';
  if (task && !done && !animating) {
    if (den < task.den) hint = `Tap "Fold in half" until you have ${task.den} equal parts.`;
    else if (den > task.den) hint = 'Almost! Too many parts. Tap "New strip" and fold again.';
    else if (c > task.num) hint = 'Almost! Too many coloured. Tap a pink part to clear it.';
    else hint = 'Now tap the parts to colour them.';
  }

  return (
    <StoryStage
      eyebrow="Fold · Colour"
      title="Paper strip folding"
      footer={
        <div className="space-y-3">
          {task && <TaskBanner text={`Fold the strip and colour ${fracWord(task.num, task.den)}.`} done={done} />}
          <div className="grid grid-cols-2 gap-2">
            <BigBtn tone="amber" disabled={folds >= 2 || animating} onClick={() => update({ folds: folds + 1, colored: null, col: 0 })}>
              {folds >= 2 ? 'Folded twice!' : '📄 Fold in half'}
            </BigBtn>
            <BigBtn tone="slate" onClick={() => { prev.current = 0; setAnim(null); update({ folds: 0, colored: null, col: 0 }); }}>↺ New strip</BigBtn>
          </div>
          <Hint text={hint} />
        </div>
      }
    >
      <svg viewBox="0 0 600 360" className="w-full h-auto select-none touch-manipulation">
        <text x="300" y="70" textAnchor="middle" fill="#cbd5e1" fontSize="22" fontWeight="800" fontFamily={FONT}>
          {den === 1 ? 'One long paper strip' : `${den} equal parts`}
        </text>
        {strip}
        <Celebrate show={done && !animating} />
      </svg>
    </StoryStage>
  );
}

// ─── WIDGET 3: A group of fruit shared into equal groups ───
function Fruit({ kind }) {
  if (kind === 'banana') {
    return (
      <g>
        <path d="M -24 -6 Q 0 26 26 -10 Q 22 -2 18 2 Q 0 14 -18 -2 Z" fill="#facc15" stroke="#a16207" strokeWidth="2" />
        <circle cx="25" cy="-10" r="3" fill="#78350f" />
      </g>
    );
  }
  if (kind === 'mango') {
    return (
      <g>
        <ellipse cx="0" cy="2" rx="19" ry="16" fill="#fb923c" stroke="#9a3412" strokeWidth="2" />
        <ellipse cx="-6" cy="-3" rx="6" ry="4" fill="#fed7aa" opacity="0.7" />
        <path d="M 4 -14 Q 14 -24 22 -16 Q 12 -12 4 -14 Z" fill="#22c55e" />
      </g>
    );
  }
  return (
    <g>
      <circle r="17" fill="#f59e0b" stroke="#92400e" strokeWidth="2" />
      {[[-6, -5], [5, -2], [-2, 6], [7, 8], [-9, 5]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="1.8" fill="#92400e" />)}
      <circle cx="-6" cy="-7" r="5" fill="#fef3c7" opacity="0.5" />
    </g>
  );
}

const FRUIT_NAME = { banana: 'bananas', mango: 'mangoes', laddoo: 'laddoos' };
const GROUP_WORD = { 1: 'all', 2: 'one half', 3: 'one third', 4: 'one quarter' };

export function Class4FruitGroupsWidget({ visual, onInteract }) {
  const [s, update] = useSceneState({ fruit: 'banana', total: 12, groups: 2, dealt: 0, pick: 0, task: null, picked: null }, visual);
  const fruit = FRUIT_NAME[s.fruit] ? s.fruit : 'banana';
  const total = int(s.total, 1, 12, 12);
  const groups = int(s.groups, 1, 4, 2);
  const dealt = clamp(Math.round(Number(s.dealt)) || 0, 0, total);
  const per = Math.ceil(total / groups);
  const allDealt = dealt === total;
  const task = s.task && typeof s.task === 'object' ? s.task : null;
  const done = !!task && allDealt && (task.answer == null || s.picked === task.answer);
  useDone(done, onInteract);
  const pick = allDealt ? int(s.pick, 0, groups, 0) : 0;

  const gap = groups >= 4 ? 140 : groups === 3 ? 185 : 230;
  const pxs = plateXs(groups, gap);
  const PY = 268;
  const prx = groups >= 4 ? 62 : 86;
  const cols = per <= 2 ? per : per <= 4 ? 2 : 3;

  const deal = () => update({ dealt: Math.min(total, dealt + groups), picked: null });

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
        <div className="space-y-3">
          {task && <TaskBanner text={`Share ${total} ${FRUIT_NAME[fruit]} on ${groups} plates. How many on each?`} done={done} />}
          <div className="grid grid-cols-2 gap-2">
            <BigBtn tone="sky" disabled={allDealt} onClick={deal}>🧺 One to each plate</BigBtn>
            <BigBtn tone="slate" onClick={() => update({ dealt: 0, picked: null, pick: 0 })}>↺ Start again</BigBtn>
          </div>
          {task?.choices && allDealt && (
            <div className="grid grid-cols-3 gap-2">
              {task.choices.map((v) => (
                <BigBtn key={v} tone={s.picked === v ? (v === task.answer ? 'green' : 'pink') : 'amber'} onClick={() => update({ picked: v })}>{v}</BigBtn>
              ))}
            </div>
          )}
          <Hint text={hint} />
        </div>
      }
    >
      <svg viewBox="0 0 600 360" className="w-full h-auto select-none touch-manipulation">
        <g onClick={deal} style={{ cursor: allDealt ? 'default' : 'pointer' }}>
          <path d="M 70 30 L 530 30 L 505 160 L 95 160 Z" fill="#92400e" opacity={allDealt ? 0.25 : 0.85} stroke="#78350f" strokeWidth="3" style={{ transition: 'opacity 500ms' }} />
          {[60, 95, 130].map((y) => <line key={y} x1={75 + (y - 30) * 0.2} y1={y} x2={525 - (y - 30) * 0.2} y2={y} stroke="#78350f" strokeWidth="2" opacity="0.5" />)}
        </g>
        {allDealt && (
          <text x="300" y="105" textAnchor="middle" fill={GREEN} fontSize="30" fontWeight="900" fontFamily={FONT}>
            {task?.answer != null && !done ? 'How many on each plate?' : pick ? `${GROUP_WORD[groups]} of ${total} is ${per}` : `Each plate has ${per}!`}
          </text>
        )}
        {pxs.map((x, g) => <Plate key={`pl${groups}-${g}`} x={x} y={PY} rx={prx} ry={44} glow={g < pick} />)}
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
            tx = pxs[g] + (col - (cols - 1) / 2) * 38;
            ty = PY + (row - (rows - 1) / 2) * 34 - 4;
            sc = 0.78;
          } else {
            const cl = Math.min(total, 6);
            tx = 300 + ((i % 6) - (cl - 1) / 2) * 70;
            ty = 70 + Math.floor(i / 6) * 58;
          }
          return (
            <g key={`${fruit}-${total}-${i}`} onClick={deal} style={{ transform: `translate(${tx}px, ${ty}px) scale(${sc})`, transition: `transform 600ms cubic-bezier(.3,1.3,.5,1) ${(i % groups) * 90}ms`, cursor: 'pointer' }}>
              <Fruit kind={fruit} />
            </g>
          );
        })}
        <Celebrate show={done} />
      </svg>
    </StoryStage>
  );
}

// ─── WIDGET 4: Measuring in halves and quarters (jug, ribbon, weighing scale, clock) ───
const MEASURE = {
  jug: { title: 'Measuring jug · 1 litre', add: '🥛 Pour a quarter litre', words: ['Empty jug', 'One quarter litre', 'Half a litre', 'Three quarters of a litre', 'One full litre'] },
  tape: { title: 'Ribbon · 1 metre', add: '🎀 Unroll a quarter metre', words: ['No ribbon yet', 'A quarter metre = 25 cm', 'Half a metre = 50 cm', 'Three quarters of a metre = 75 cm', 'One metre = 100 cm'] },
  weight: { title: 'Weighing scale · 1 kilo', add: '🍅 Add a quarter kilo', words: ['Empty pan', 'A quarter kilo = 250 g', 'Half a kilo = 500 g', 'Three quarters of a kilo = 750 g', 'One kilo = 1000 g'] },
  clock: { title: 'Clock · one hour', add: '🕓 Move a quarter hour', words: ["4 o'clock", 'Quarter past 4 · 15 minutes', 'Half past 4 · 30 minutes', 'Quarter to 5 · 45 minutes', "5 o'clock · 60 minutes"] },
};
const QLABEL = ['0', '1/4', '1/2', '3/4', '1'];

export function Class4MeasureWidget({ visual, onInteract }) {
  const [s, update] = useSceneState({ mode: 'jug', q: 0, task: null }, visual);
  const mode = MEASURE[s.mode] ? s.mode : 'jug';
  const q = int(s.q, 0, 4, 0);
  const qt = useTween(q, 700);
  const task = s.task && s.task.q != null ? s.task : null;
  const done = !!task && q === task.q;
  useDone(done, onInteract);
  const cfg = MEASURE[mode];

  let pic;
  if (mode === 'jug') {
    const top = 60;
    const bottom = 310;
    const h = bottom - top;
    const level = bottom - (qt / 4) * h;
    pic = (
      <g>
        <path d="M 230 60 Q 205 60 205 90 L 205 230 Q 205 260 230 260" fill="none" stroke="#94a3b8" strokeWidth="10" strokeLinecap="round" />
        <clipPath id="c4jug"><rect x="240" y={top} width="150" height={h} rx="12" /></clipPath>
        <rect x="240" y={level} width="150" height={bottom - level} fill="#e0f2fe" clipPath="url(#c4jug)" />
        <rect x="240" y={level} width="150" height="8" fill="#bae6fd" clipPath="url(#c4jug)" />
        <rect x="240" y={top} width="150" height={h} rx="12" fill="none" stroke="#cbd5e1" strokeWidth="5" />
        {[1, 2, 3, 4].map((k) => {
          const y = bottom - (k / 4) * h;
          return (
            <g key={k}>
              <line x1="350" y1={y} x2="390" y2={y} stroke={k === 2 ? AMBER : SKY} strokeWidth="4" />
              <text x="402" y={y + 8} fill={k === 2 ? AMBER : SKY} fontSize="24" fontWeight="900" fontFamily={FONT}>{QLABEL[k]} litre</text>
            </g>
          );
        })}
      </g>
    );
  } else if (mode === 'tape') {
    const x0 = 60;
    const L = 480;
    pic = (
      <g>
        <text x="300" y="60" textAnchor="middle" fill="#cbd5e1" fontSize="24" fontWeight="800" fontFamily={FONT}>1 metre = 100 centimetres</text>
        <rect x={x0} y="110" width={(qt / 4) * L} height="56" rx="6" fill={PINK} />
        <rect x={x0} y="110" width={L} height="56" rx="6" fill="none" stroke="#475569" strokeWidth="2" strokeDasharray="6 6" />
        <rect x={x0} y="190" width={L} height="50" rx="6" fill="#fde047" />
        {Array.from({ length: 21 }, (_, i) => (
          <line key={i} x1={x0 + i * (L / 20)} y1="190" x2={x0 + i * (L / 20)} y2={i % 5 === 0 ? 222 : 206} stroke="#422006" strokeWidth={i % 5 === 0 ? 3 : 2} />
        ))}
        {[0, 1, 2, 3, 4].map((k) => (
          <g key={k}>
            <text x={x0 + k * (L / 4)} y="275" textAnchor="middle" fill={INK} fontSize="24" fontWeight="900" fontFamily={FONT}>{k * 25}</text>
            <text x={x0 + k * (L / 4)} y="310" textAnchor="middle" fill={k === 2 ? AMBER : SKY} fontSize="22" fontWeight="900" fontFamily={FONT}>{QLABEL[k]} m</text>
          </g>
        ))}
        <text x="572" y="276" textAnchor="middle" fill="#94a3b8" fontSize="18" fontWeight="800" fontFamily={FONT}>cm</text>
        <g transform={`translate(${x0 + (qt / 4) * L} 138)`}>
          <circle cx="-8" cy="-22" r="9" fill="none" stroke={INK} strokeWidth="4" />
          <circle cx="8" cy="-22" r="9" fill="none" stroke={INK} strokeWidth="4" />
          <path d="M -4 -14 L 6 30 M 4 -14 L -6 30" stroke={INK} strokeWidth="4" strokeLinecap="round" />
        </g>
      </g>
    );
  } else if (mode === 'weight') {
    const ang = -135 + (qt / 4) * 270; // degrees clockwise from 12
    const [nx, ny] = polar(300, 240, 80, 90 - ang);
    const tomatoes = Math.round(qt * 2);
    pic = (
      <g>
        <ellipse cx="300" cy="92" rx="150" ry="22" fill="#94a3b8" />
        <rect x="285" y="100" width="30" height="40" fill="#64748b" />
        {Array.from({ length: tomatoes }, (_, i) => {
          const row = i < 5 ? 0 : 1;
          const x = 300 + ((i % 5) - 2) * 44 + row * 22;
          return (
            <g key={i} transform={`translate(${x} ${70 - row * 30})`}>
              <circle r="20" fill="#ef4444" stroke="#991b1b" strokeWidth="2" />
              <path d="M -6 -18 L 0 -12 L 6 -18" stroke="#16a34a" strokeWidth="4" fill="none" />
            </g>
          );
        })}
        <rect x="170" y="130" width="260" height="215" rx="30" fill="#1e293b" stroke="#475569" strokeWidth="3" />
        <circle cx="300" cy="240" r="98" fill="#f8fafc" />
        {[0, 1, 2, 3, 4].map((k) => {
          const a = -135 + k * 67.5;
          const [x1, y1] = polar(300, 240, 98, 90 - a);
          const [x2, y2] = polar(300, 240, 84, 90 - a);
          const [tx, ty] = polar(300, 240, 64, 90 - a);
          return (
            <g key={k}>
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#0f172a" strokeWidth="4" />
              <text x={tx} y={ty + 8} textAnchor="middle" fill={k === 2 ? '#b45309' : '#0369a1'} fontSize="22" fontWeight="900" fontFamily={FONT}>{QLABEL[k]}</text>
            </g>
          );
        })}
        <text x="300" y="300" textAnchor="middle" fill="#334155" fontSize="22" fontWeight="900" fontFamily={FONT}>kg</text>
        <line x1="300" y1="240" x2={nx} y2={ny} stroke="#dc2626" strokeWidth="6" strokeLinecap="round" />
        <circle cx="300" cy="240" r="9" fill="#dc2626" />
      </g>
    );
  } else {
    const cx = 300;
    const cy = 180;
    const r = 140;
    const minDeg = qt * 90;
    const hourDeg = (4 + qt / 4) * 30;
    const [mx, my] = polar(cx, cy, 112, 90 - minDeg);
    const [hx, hy] = polar(cx, cy, 70, 90 - hourDeg);
    pic = (
      <g>
        <circle cx={cx} cy={cy} r={r + 8} fill="#7c3aed" />
        <circle cx={cx} cy={cy} r={r} fill="#f8fafc" />
        {qt > 0.01 && <path d={sectorPath(cx, cy, r - 4, 90 - minDeg, 90)} fill="#bae6fd" />}
        {Array.from({ length: 12 }, (_, i) => {
          const n = i + 1;
          const [tx, ty] = polar(cx, cy, r - 26, 90 - n * 30);
          const big = n % 3 === 0;
          return <text key={n} x={tx} y={ty + 9} textAnchor="middle" fill={big ? '#0f172a' : '#64748b'} fontSize={big ? 28 : 20} fontWeight="900" fontFamily={FONT}>{n}</text>;
        })}
        <line x1={cx} y1={cy} x2={hx} y2={hy} stroke="#0f172a" strokeWidth="10" strokeLinecap="round" />
        <line x1={cx} y1={cy} x2={mx} y2={my} stroke="#dc2626" strokeWidth="6" strokeLinecap="round" />
        <circle cx={cx} cy={cy} r="10" fill="#0f172a" />
      </g>
    );
  }

  let hint = '';
  if (task && !done) hint = q > task.q ? 'Oops, a little too much! Tap Start again.' : `Keep going! Tap "${cfg.add.slice(cfg.add.indexOf(' ') + 1)}".`;

  return (
    <StoryStage
      eyebrow="Measure in halves and quarters"
      title={cfg.title}
      footer={
        <div className="space-y-3">
          {task && <TaskBanner text={`Show ${MEASURE[mode].words[task.q].split(/ = | · /)[0].toLowerCase()}.`} done={done} />}
          <BigWord>{cfg.words[q]}</BigWord>
          <div className="grid grid-cols-2 gap-2">
            <BigBtn tone="sky" disabled={q >= 4} onClick={() => update({ q: q + 1 })}>{cfg.add}</BigBtn>
            <BigBtn tone="slate" onClick={() => update({ q: 0 })}>↺ Start again</BigBtn>
          </div>
          <Hint text={hint} />
        </div>
      }
    >
      <svg viewBox="0 0 600 360" className="w-full h-auto select-none touch-manipulation">
        {pic}
        <Celebrate show={done} />
      </svg>
    </StoryStage>
  );
}

// ─── WIDGET 5: Which piece is bigger? Fraction strips, and two quarters joining into a half ───
function CutCircle({ cx, cy, r, den, color, ring }) {
  return (
    <g>
      {ring && <circle cx={cx} cy={cy} r={r + 12} fill="none" stroke={GREEN} strokeWidth="6" />}
      <circle cx={cx} cy={cy} r={r} fill="#fef9c3" stroke="#a16207" strokeWidth="3" />
      <path d={sectorPath(cx, cy, r, 90 - 360 / den, 90)} fill={color} stroke="#a16207" strokeWidth="3" />
      {Array.from({ length: den }, (_, i) => {
        const [x, y] = polar(cx, cy, r, 90 - (360 * i) / den);
        return <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke="#a16207" strokeWidth="3" />;
      })}
    </g>
  );
}

export function Class4CompareWidget({ visual, onInteract }) {
  const [s, update] = useSceneState({ mode: 'bigger', a: 2, b: 4, task: null, reveal: false, joined: false, picked: null }, visual);
  const mode = ['bigger', 'strips', 'join'].includes(s.mode) ? s.mode : 'bigger';
  const a = int(s.a, 2, 4, 2);
  const b = int(s.b, 2, 4, 4);
  const bigger = a < b ? 'a' : b < a ? 'b' : null;
  const task = s.task && typeof s.task === 'object' ? s.task : null;
  const j = useTween(s.joined ? 1 : 0, 900);
  const done = !!task && (mode === 'join' ? !!s.joined : s.picked === bigger);
  useDone(done, onInteract);
  const showBig = mode === 'bigger' && (s.reveal || s.picked === bigger);

  let pic;
  if (mode === 'bigger') {
    pic = (
      <g>
        {[['a', 150, a, AMBER], ['b', 450, b, SKY]].map(([side, cx, den, color]) => (
          <g key={side} onClick={() => update({ picked: side })} style={{ cursor: 'pointer' }}>
            <rect x={cx - 140} y="40" width="280" height="300" fill="transparent" />
            <CutCircle cx={cx} cy={170} r={112} den={den} color={color} ring={showBig && bigger === side} />
            <text x={cx} y="330" textAnchor="middle" fill={color} fontSize="28" fontWeight="900" fontFamily={FONT}>{PIECE_WORD[den]}</text>
            {s.reveal && bigger === side && <text x={cx} y="36" textAnchor="middle" fill={GREEN} fontSize="26" fontWeight="900" fontFamily={FONT}>bigger!</text>}
          </g>
        ))}
      </g>
    );
  } else if (mode === 'strips') {
    const colors = [GREEN, AMBER, PURPLE, SKY];
    const names = ['1 whole', '1 half', '1 third', '1 quarter'];
    pic = (
      <g>
        {[1, 2, 3, 4].map((den, r) => {
          const y = 30 + r * 80;
          const x0 = 150;
          const w = 420;
          return (
            <g key={den}>
              <text x="12" y={y + 42} fill={colors[r]} fontSize="22" fontWeight="900" fontFamily={FONT}>{names[r]}</text>
              <rect x={x0} y={y} width={w} height="62" rx="8" fill="#1e293b" stroke="#475569" strokeWidth="2" />
              <rect x={x0} y={y} width={w / den} height="62" rx="8" fill={colors[r]} style={{ transition: 'width 600ms ease' }} />
              {Array.from({ length: den - 1 }, (_, i) => (
                <line key={i} x1={x0 + ((i + 1) * w) / den} y1={y} x2={x0 + ((i + 1) * w) / den} y2={y + 62} stroke={INK} strokeWidth="3" />
              ))}
            </g>
          );
        })}
      </g>
    );
  } else {
    const x0 = 100;
    const w = 400;
    const q2 = lerp(380, x0 + w / 4, j);
    pic = (
      <g>
        <rect x={x0} y="60" width={w} height="80" rx="8" fill="#1e293b" stroke="#475569" strokeWidth="2" />
        <rect x={x0} y="60" width={w / 2} height="80" rx="8" fill={AMBER} />
        <text x={x0 + w / 4} y="110" textAnchor="middle" fill="#0f172a" fontSize="26" fontWeight="900" fontFamily={FONT}>one half</text>
        <line x1={x0 + w / 2} y1="44" x2={x0 + w / 2} y2="300" stroke={INK} strokeWidth="3" strokeDasharray="8 8" opacity="0.6" />
        <rect x={x0} y="190" width={w / 4} height="80" rx="8" fill={SKY} stroke="#0c4a6e" strokeWidth="3" />
        <rect x={q2} y="190" width={w / 4} height="80" rx="8" fill={SKY} stroke="#0c4a6e" strokeWidth="3" />
        <text x={x0 + w / 8} y="240" textAnchor="middle" fill="#0f172a" fontSize="24" fontWeight="900" fontFamily={FONT}>quarter</text>
        <text x={q2 + w / 8} y="240" textAnchor="middle" fill="#0f172a" fontSize="24" fontWeight="900" fontFamily={FONT}>quarter</text>
        <text x="300" y="325" textAnchor="middle" fill={GREEN} fontSize="28" fontWeight="900" fontFamily={FONT} opacity={j > 0.95 ? 1 : 0} style={{ transition: 'opacity 400ms' }}>
          Two quarters make one half!
        </text>
      </g>
    );
  }

  let hint = '';
  if (mode === 'bigger' && s.picked && s.picked !== bigger) hint = 'Almost! Look at the coloured pieces. Which one covers more?';
  else if (mode === 'bigger' && task && !done) hint = 'Tap the papad with the bigger coloured piece.';
  else if (mode === 'join' && task && !done) hint = 'Push the two quarters together. Do they fill the half?';

  return (
    <StoryStage
      eyebrow="Compare the pieces"
      title={mode === 'strips' ? 'Paper strips of the same length' : mode === 'join' ? 'Two quarters and one half' : 'Which piece is bigger?'}
      footer={
        <div className="space-y-3">
          {task && <TaskBanner text={mode === 'join' ? 'Push the quarters together.' : `Tap the bigger piece: ${PIECE_WORD[a]} or ${PIECE_WORD[b]}?`} done={done} />}
          {mode === 'join' && (
            <div className="grid grid-cols-2 gap-2">
              <BigBtn tone="sky" disabled={!!s.joined} onClick={() => update({ joined: true })}>👉 Push together</BigBtn>
              <BigBtn tone="slate" onClick={() => update({ joined: false })}>↺ Pull apart</BigBtn>
            </div>
          )}
          {mode === 'strips' && <BigWord>More equal parts, smaller pieces!</BigWord>}
          <Hint text={hint} />
        </div>
      }
    >
      <svg viewBox="0 0 600 360" className="w-full h-auto select-none touch-manipulation">
        {pic}
        <Celebrate show={done || (mode === 'bigger' && !task && s.picked === bigger)} />
      </svg>
    </StoryStage>
  );
}

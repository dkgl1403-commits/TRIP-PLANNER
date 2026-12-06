import React, { useMemo, useEffect } from 'react';
import {
  StoryStage, ModePills, Readout, useTween, useSceneState, TaskBanner,
  INK, AMBER, SKY, GREEN, PINK, PURPLE, RED,
} from '../engine/storyKit';

// Class 10 · Probability — scene-driven story widgets.
// Simulations use a seeded random generator, so a scene always shows the same run (stable screenshots);
// the learner can keep tossing / rolling / drawing and watch the experimental value settle near the theory.

const W = 600;
const H = 360;
const MAXN = 20000;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const int = (v, lo, hi, dflt) => {
  const n = Math.round(Number(v));
  return Number.isFinite(n) ? clamp(n, lo, hi) : dflt;
};
const gcd = (a, b) => (b === 0 ? Math.abs(a) : gcd(b, a % b));
const frac = (k, n) => {
  if (n === 0) return '–';
  if (k === 0) return '0';
  if (k === n) return '1';
  const g = gcd(k, n);
  return `${k / g}/${n / g}`;
};
const dec = (x, d = 3) => (Number.isFinite(x) ? x.toFixed(d) : '–');
const FADE = '@keyframes c10pFade { from { opacity: 0; transform: translateY(6px) } to { opacity: 1; transform: none } }';
const fadeStyle = (i, step = 40) => ({ animation: 'c10pFade 450ms ease both', animationDelay: `${i * step}ms` });

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// A fixed list of `n` random integers in [0, k) for this seed (the same run every time)
function useRun(seed, n, k) {
  return useMemo(() => {
    const r = mulberry32(seed * 7919 + k);
    return Array.from({ length: n }, () => Math.floor(r() * k));
  }, [seed, n, k]);
}

function useDone(done, onInteract) {
  useEffect(() => {
    if (done) onInteract?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done]);
}

function Slider({ label, value, min, max, onChange, tone = 'text-amber-300' }) {
  return (
    <label className="block text-xs text-slate-400">
      {label}: <span className={`${tone} font-mono font-bold`}>{value}</span>
      <input type="range" min={min} max={max} value={value} onChange={(e) => onChange(+e.target.value)} className="w-full accent-amber-400" />
    </label>
  );
}

function RunButtons({ n, onSet, unit = 'tosses' }) {
  const btn = 'px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700';
  return (
    <div className="flex flex-wrap gap-2 items-center">
      {[1, 10, 100, 1000].map((k) => (
        <button key={k} className={btn} onClick={() => onSet(Math.min(MAXN, n + k))}>+{k.toLocaleString('en-IN')} {k === 1 ? unit.replace(/e?s$/, '') : unit}</button>
      ))}
      <button className={`${btn} text-rose-300`} onClick={() => onSet(0)}>Reset</button>
    </div>
  );
}

function T({ x, y, children, size = 15, color = INK, anchor = 'middle', weight = 800, mono = false, style }) {
  return (
    <text x={x} y={y} textAnchor={anchor} fill={color} fontSize={size} fontWeight={weight} fontFamily={mono ? 'monospace' : 'sans-serif'} style={style}>{children}</text>
  );
}

// Running relative frequency of hits (`hit[i]` is 0 or 1) for the first `n` trials, with the theory line
function RunChart({ x, y, w, h, hits, n, theory, color = AMBER, label }) {
  const pts = [];
  if (n > 0) {
    const S = Math.min(160, n);
    let acc = 0;
    let done = 0;
    for (let s = 1; s <= S; s += 1) {
      const m = Math.max(1, Math.round((n * s) / S));
      while (done < m) { acc += hits[done]; done += 1; }
      pts.push(`${x + (w * m) / n},${y + h - (acc / m) * h}`);
    }
  }
  const ty = y + h - theory * h;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill="#0f172a" stroke="#334155" />
      {[0, 0.25, 0.5, 0.75, 1].map((v) => (
        <g key={v}>
          <line x1={x} x2={x + w} y1={y + h - v * h} y2={y + h - v * h} stroke="#1e293b" />
          <T x={x - 6} y={y + h - v * h + 4} size={11} color="#64748b" anchor="end" mono>{v}</T>
        </g>
      ))}
      <line x1={x} x2={x + w} y1={ty} y2={ty} stroke={GREEN} strokeWidth="2" strokeDasharray="7 5" />
      <T x={x + w - 4} y={ty - 6} size={12} color={GREEN} anchor="end">theory {dec(theory, 3)}</T>
      {pts.length > 0 && <polyline points={pts.join(' ')} fill="none" stroke={color} strokeWidth="2.5" strokeLinejoin="round" />}
      <T x={x + w / 2} y={y + h + 18} size={12} color="#94a3b8">{label || `number of trials (0 to ${n.toLocaleString('en-IN')})`}</T>
    </g>
  );
}

function Coin({ cx, cy, r, face, flip = 0 }) {
  const head = face === 0;
  return (
    <g transform={`translate(${cx} ${cy}) scale(${Math.max(0.08, Math.abs(Math.cos(flip * Math.PI)))} 1)`}>
      <circle r={r + 4} fill="#78350f" />
      <circle r={r} fill={head ? AMBER : '#cbd5e1'} />
      <circle r={r - 8} fill="none" stroke={head ? '#92400e' : '#475569'} strokeWidth="2" strokeDasharray="3 4" />
      <T x={0} y={r * 0.3} size={r * 0.9} color={head ? '#78350f' : '#1e293b'} weight={900}>{head ? 'H' : 'T'}</T>
    </g>
  );
}

// ─── WIDGET 1: Toss coins many times; experimental probability settles near the theoretical one ───
export function Class10ProbCoinTossWidget({ visual, onInteract }) {
  const [s, update] = useSceneState({ mode: 'one', tosses: 0, seed: 3, task: null, history: false }, visual);
  const mode = s.mode === 'two' ? 'two' : 'one';
  const n = int(s.tosses, 0, MAXN, 0);
  const runA = useRun(int(s.seed, 1, 999, 3), MAXN, 2);
  const runB = useRun(int(s.seed, 1, 999, 3) + 500, MAXN, 2);
  const shown = Math.round(useTween(n, 1600));
  const task = s.task && s.task.minTosses ? s.task : null;
  const done = !!task && n >= task.minTosses && (!task.mode || task.mode === mode);
  useDone(done, onInteract);

  let heads = 0;
  for (let i = 0; i < shown; i += 1) heads += runA[i] === 0 ? 1 : 0;
  const hitsOne = useMemo(() => runA.map((v) => (v === 0 ? 1 : 0)), [runA]);
  const hitsMixed = useMemo(() => runA.map((v, i) => (v !== runB[i] ? 1 : 0)), [runA, runB]);
  const counts = [0, 0, 0, 0];
  for (let i = 0; i < shown; i += 1) counts[runA[i] * 2 + runB[i]] += 1;
  const last = shown > 0 ? shown - 1 : -1;
  const flip = (shown % 7) / 7;

  let picture;
  if (mode === 'one') {
    picture = (
      <>
        <Coin cx={88} cy={110} r={52} face={last >= 0 ? runA[last] : 0} flip={shown === n ? 0 : flip} />
        <T x={88} y={200} size={14} color="#94a3b8">last toss</T>
        <T x={88} y={240} size={22} color={AMBER} mono>H {heads}</T>
        <T x={88} y={270} size={22} color="#cbd5e1" mono>T {shown - heads}</T>
        <T x={88} y={312} size={14} color="#94a3b8">P(H) by experiment</T>
        <T x={88} y={340} size={22} color={GREEN} mono>{shown ? `${heads}/${shown}` : '–'}</T>
        <RunChart x={210} y={30} w={360} h={270} hits={hitsOne} n={Math.max(shown, 1)} theory={0.5} label={`tosses: ${shown.toLocaleString('en-IN')}`} />
        {s.history && (
          <g style={fadeStyle(0)}>
            <rect x={300} y={44} width={262} height={84} rx="10" fill="#020617" stroke={PURPLE} opacity="0.95" />
            <T x={431} y={66} size={12} color={PURPLE}>Famous coin experiments</T>
            <T x={431} y={86} size={12} color={INK} mono>Buffon  4,040 → 2,048 H (0.507)</T>
            <T x={431} y={104} size={12} color={INK} mono>Pearson 24,000 → 12,012 H (0.5005)</T>
            <T x={431} y={122} size={12} color={INK} mono>Kerrich 10,000 → 5,067 H (0.5067)</T>
          </g>
        )}
      </>
    );
  } else {
    const labels = ['HH', 'HT', 'TH', 'TT'];
    const colors = [AMBER, SKY, PINK, PURPLE];
    const top = 40;
    const bh = 200;
    picture = (
      <>
        <T x={150} y={26} size={14} color="#94a3b8">Two coins: 4 equally likely outcomes</T>
        <rect x={30} y={top} width={250} height={bh} fill="#0f172a" stroke="#334155" />
        <line x1={30} x2={280} y1={top + bh - 0.25 * bh * 2} y2={top + bh - 0.25 * bh * 2} stroke={GREEN} strokeWidth="2" strokeDasharray="6 4" />
        <T x={276} y={top + bh - 0.5 * bh - 6} size={11} color={GREEN} anchor="end">theory 1/4 each</T>
        {labels.map((lb, i) => {
          const f = shown ? counts[i] / shown : 0;
          const hh = f * bh * 2;
          return (
            <g key={lb}>
              <rect x={48 + i * 58} y={top + bh - hh} width={40} height={hh} rx="4" fill={colors[i]} opacity={i === 1 || i === 2 ? 1 : 0.75} style={{ transition: 'all 300ms ease' }} />
              <T x={68 + i * 58} y={top + bh + 20} size={16} color={colors[i]} mono>{lb}</T>
              <T x={68 + i * 58} y={top + bh + 40} size={12} color="#94a3b8" mono>{dec(f, 2)}</T>
            </g>
          );
        })}
        <T x={155} y={326} size={13} color={INK}>Exactly one head = HT or TH</T>
        <T x={155} y={346} size={13} color={GREEN} mono>theory 2/4 = 1/2, not 1/3</T>
        <RunChart x={330} y={40} w={240} h={230} hits={hitsMixed} n={Math.max(shown, 1)} theory={0.5} color={SKY} label={`P(exactly one head), ${shown.toLocaleString('en-IN')} tosses`} />
      </>
    );
  }

  return (
    <StoryStage
      eyebrow="Simulator · Experimental probability"
      title={mode === 'one' ? 'Toss one coin again and again' : 'Toss two coins together'}
      footer={
        <div className="space-y-3">
          <ModePills value={mode} onChange={(m) => update({ mode: m })} options={[{ value: 'one', label: 'One coin' }, { value: 'two', label: 'Two coins' }]} />
          <RunButtons n={n} onSet={(v) => update({ tosses: v })} />
          <div className="flex flex-wrap gap-2">
            <Readout label="Tosses" value={shown.toLocaleString('en-IN')} tone="text-sky-300" />
            {mode === 'one'
              ? <Readout label="Experimental P(H)" value={shown ? dec(heads / shown) : '–'} tone="text-amber-300" />
              : <Readout label="Exp. P(one head)" value={shown ? dec((counts[1] + counts[2]) / shown) : '–'} tone="text-amber-300" />}
            <Readout label="Theoretical" value="0.500" />
          </div>
          {task && <TaskBanner text={`Your turn: toss ${mode === 'two' ? 'the two coins' : 'the coin'} at least ${task.minTosses.toLocaleString('en-IN')} times and watch the line settle.`} done={done} />}
          <style>{FADE}</style>
        </div>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto select-none">
        <rect width={W} height={H} fill="#020617" />
        {picture}
      </svg>
    </StoryStage>
  );
}

// ─── WIDGET 2: One die, equally likely outcomes, P(E) = favourable / total ───
const PIPS = {
  1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]],
  5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]],
};

function Die({ x, y, size, v, on = true, color = AMBER }) {
  const q = size * 0.27;
  return (
    <g transform={`translate(${x} ${y})`} style={{ transition: 'opacity 400ms ease' }} opacity={on ? 1 : 0.35}>
      <rect x={-size / 2} y={-size / 2} width={size} height={size} rx={size * 0.18} fill={on ? color : '#334155'} stroke={on ? '#fef3c7' : '#475569'} strokeWidth="2" />
      {(PIPS[v] || []).map(([a, b], i) => <circle key={i} cx={a * q} cy={b * q} r={size * 0.085} fill="#0f172a" />)}
    </g>
  );
}

const DIE_EVENTS = {
  three: { label: 'a 3', test: (v) => v === 3 },
  even: { label: 'an even number', test: (v) => v % 2 === 0 },
  prime: { label: 'a prime number', test: (v) => [2, 3, 5].includes(v) },
  gt4: { label: 'more than 4', test: (v) => v > 4 },
  lt7: { label: 'less than 7', test: (v) => v < 7 },
  eight: { label: 'an 8', test: (v) => v === 8 },
};

export function Class10ProbDieWidget({ visual, onInteract }) {
  const [s, update] = useSceneState({ event: 'three', rolls: 0, seed: 5, task: null }, visual);
  const ev = DIE_EVENTS[s.event] ? s.event : 'three';
  const n = int(s.rolls, 0, MAXN, 0);
  const run = useRun(int(s.seed, 1, 999, 5), MAXN, 6);
  const shown = Math.round(useTween(n, 1500));
  const fav = [1, 2, 3, 4, 5, 6].filter(DIE_EVENTS[ev].test);
  const k = fav.length;
  const counts = [0, 0, 0, 0, 0, 0];
  for (let i = 0; i < shown; i += 1) counts[run[i]] += 1;
  const hitCount = fav.reduce((a, v) => a + counts[v - 1], 0);
  const task = s.task && s.task.count != null ? s.task : null;
  const done = !!task && k === task.count;
  useDone(done, onInteract);

  return (
    <StoryStage
      eyebrow="Visualizer · Equally likely outcomes"
      title={`P(${DIE_EVENTS[ev].label}) = ${k} out of 6`}
      footer={
        <div className="space-y-3">
          <ModePills value={ev} onChange={(e) => update({ event: e })} options={Object.entries(DIE_EVENTS).map(([value, e]) => ({ value, label: e.label }))} />
          <RunButtons n={n} onSet={(v) => update({ rolls: v })} unit="rolls" />
          <div className="flex flex-wrap gap-2">
            <Readout label="Theoretical P(E)" value={frac(k, 6)} />
            <Readout label="Rolls" value={shown.toLocaleString('en-IN')} tone="text-sky-300" />
            <Readout label="Experimental" value={shown ? dec(hitCount / shown) : '–'} tone="text-amber-300" />
          </div>
          {task && <TaskBanner text={`Your turn: ${task.text || `pick an event with exactly ${task.count} favourable outcomes`}.`} done={done} />}
          <style>{FADE}</style>
        </div>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto select-none">
        <rect width={W} height={H} fill="#020617" />
        <T x={300} y={30} size={15} color="#94a3b8">Sample space: 6 equally likely outcomes. Event E: {DIE_EVENTS[ev].label}</T>
        {[1, 2, 3, 4, 5, 6].map((v, i) => (
          <g key={v} style={fadeStyle(i, 70)}>
            <Die x={70 + i * 92} y={92} size={64} v={v} on={fav.includes(v)} />
          </g>
        ))}
        <T x={300} y={164} size={22} color={k === 0 ? RED : k === 6 ? GREEN : AMBER} mono>
          P(E) = {k}/6{k !== 0 && k !== 6 && gcd(k, 6) > 1 ? ` = ${frac(k, 6)}` : ''}{k === 0 ? '  (impossible event)' : k === 6 ? ' = 1  (sure event)' : ''}
        </T>
        {/* frequency bars for each face */}
        <rect x={40} y={190} width={520} height={120} fill="#0f172a" stroke="#334155" />
        <line x1={40} x2={560} y1={310 - (1 / 6) * 120 * 3} y2={310 - (1 / 6) * 120 * 3} stroke={GREEN} strokeDasharray="6 4" strokeWidth="2" />
        <T x={556} y={310 - 60 - 6} size={11} color={GREEN} anchor="end">theory 1/6 each</T>
        {counts.map((c, i) => {
          const f = shown ? c / shown : 0;
          const hh = Math.min(118, f * 120 * 3);
          return (
            <g key={i}>
              <rect x={70 + i * 85} y={310 - hh} width={50} height={hh} rx="4" fill={fav.includes(i + 1) ? AMBER : '#475569'} style={{ transition: 'all 300ms ease' }} />
              <T x={95 + i * 85} y={332} size={13} color="#94a3b8" mono>{i + 1}: {dec(f, 2)}</T>
            </g>
          );
        })}
        <T x={300} y={354} size={12} color="#64748b">bar height = share of rolls showing that face</T>
      </svg>
    </StoryStage>
  );
}

// ─── WIDGET 3: The probability scale, elementary events and complementary events ───
const SCALE_MARKS = [
  { p: 0, t: '0', label: 'die shows 8', color: RED },
  { p: 1 / 6, t: '1/6', label: 'die shows 3', color: AMBER },
  { p: 0.5, t: '1/2', label: 'coin shows head', color: SKY },
  { p: 5 / 6, t: '5/6', label: 'die not 3', color: PINK },
  { p: 1, t: '1', label: 'die shows less than 7', color: GREEN },
];

export function Class10ProbScaleWidget({ visual, onInteract }) {
  const [s, update] = useSceneState({ mode: 'scale', show: 5, n: 8, k: 3, task: null }, visual);
  const mode = ['scale', 'elementary', 'complement'].includes(s.mode) ? s.mode : 'scale';
  const n = int(s.n, 1, 20, 8);
  const k = int(s.k, 0, n, 3);
  const show = int(s.show, 0, 5, 5);
  const tk = useTween(k / n, 700);
  const task = s.task && s.task.notK != null ? s.task : null;
  const done = !!task && mode === 'complement' && n === task.n && n - k === task.notK;
  useDone(done, onInteract);

  let picture;
  if (mode === 'scale') {
    const X0 = 60;
    const X1 = 540;
    picture = (
      <>
        <defs>
          <linearGradient id="c10pScale" x1="0" x2="1">
            <stop offset="0" stopColor={RED} />
            <stop offset="0.5" stopColor={AMBER} />
            <stop offset="1" stopColor={GREEN} />
          </linearGradient>
        </defs>
        <rect x={X0} y={170} width={X1 - X0} height={16} rx="8" fill="url(#c10pScale)" />
        {[0, 0.25, 0.5, 0.75, 1].map((v) => (
          <g key={v}>
            <line x1={X0 + v * (X1 - X0)} x2={X0 + v * (X1 - X0)} y1={192} y2={204} stroke={INK} strokeWidth="2" />
            <T x={X0 + v * (X1 - X0)} y={222} size={15} color={INK} mono>{v}</T>
          </g>
        ))}
        <T x={X0} y={250} size={13} color={RED}>impossible</T>
        <T x={X1} y={250} size={13} color={GREEN}>sure</T>
        <T x={300} y={250} size={13} color={AMBER}>equally likely to happen or not</T>
        {SCALE_MARKS.map((m, i) => {
          const x = X0 + m.p * (X1 - X0);
          const up = i % 2 === 0;
          const ly = up ? 70 + (i === 2 ? 0 : i * 10) : 130;
          return (
            <g key={m.label} style={{ opacity: i < show ? 1 : 0, transition: `opacity 500ms ease ${i * 120}ms` }}>
              <line x1={x} x2={x} y1={ly + 6} y2={168} stroke={m.color} strokeWidth="2" strokeDasharray="4 3" />
              <circle cx={x} cy={178} r={9} fill={m.color} stroke="#020617" strokeWidth="2" />
              <T x={clamp(x, 85, 515)} y={ly} size={13} color={m.color}>{m.label}: {m.t}</T>
            </g>
          );
        })}
        <T x={300} y={300} size={20} color={INK} mono>0 ≤ P(E) ≤ 1</T>
        <T x={300} y={330} size={13} color="#94a3b8">No event is less likely than impossible, or more likely than sure.</T>
      </>
    );
  } else if (mode === 'elementary') {
    const cols = [AMBER, SKY, PINK, GREEN, PURPLE, '#fb923c'];
    picture = (
      <>
        <T x={300} y={34} size={15} color="#94a3b8">Each face of a die is an elementary event with probability 1/6</T>
        {[1, 2, 3, 4, 5, 6].map((v, i) => (
          <g key={v} style={fadeStyle(i, 160)}>
            <Die x={70 + i * 92} y={90} size={54} v={v} color={cols[i]} />
            <T x={70 + i * 92} y={146} size={15} color={cols[i]} mono>1/6</T>
          </g>
        ))}
        <rect x={60} y={180} width={480} height={50} rx="8" fill="#0f172a" stroke="#475569" strokeWidth="2" />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <rect key={i} x={62 + i * 79.3} y={182} width={77} height={46} rx="6" fill={cols[i]} opacity="0.85" style={fadeStyle(i + 6, 160)} />
        ))}
        <T x={300} y={270} size={20} color={GREEN} mono>1/6 + 1/6 + 1/6 + 1/6 + 1/6 + 1/6 = 1</T>
        <T x={300} y={306} size={14} color={INK}>The probabilities of all the elementary events of an experiment add up to 1.</T>
        <T x={300} y={330} size={13} color="#94a3b8">Two coins: P(HH) + P(HT) + P(TH) + P(TT) = 1/4 × 4 = 1</T>
      </>
    );
  } else {
    const bx = 50;
    const bw = 500;
    const cw = bw / n;
    picture = (
      <>
        <T x={300} y={34} size={15} color="#94a3b8">{n} equally likely outcomes: {k} favour E, the other {n - k} favour not E</T>
        {Array.from({ length: n }, (_, i) => (
          <g key={`${n}-${i}`} style={fadeStyle(i, 30)}>
            <rect x={bx + i * cw + 2} y={70} width={cw - 4} height={70} rx="8" fill={i < k ? AMBER : SKY} opacity={i < k ? 0.9 : 0.55} style={{ transition: 'fill 400ms ease, opacity 400ms ease' }} />
            <T x={bx + i * cw + cw / 2} y={112} size={14} color="#020617" mono>{i < k ? 'E' : 'E̅'}</T>
          </g>
        ))}
        <line x1={bx + tk * bw} x2={bx + tk * bw} y1={60} y2={150} stroke={INK} strokeWidth="3" />
        <T x={bx + (tk * bw) / 2} y={176} size={18} color={AMBER} mono>{k > 0 ? `P(E) = ${k}/${n}` : ''}</T>
        <T x={bx + tk * bw + ((1 - tk) * bw) / 2} y={176} size={18} color={SKY} mono>{k < n ? `P(not E) = ${n - k}/${n}` : ''}</T>
        <T x={300} y={236} size={22} color={GREEN} mono>P(E) + P(not E) = {k}/{n} + {n - k}/{n} = 1</T>
        <T x={300} y={276} size={20} color={INK} mono>P(not E) = 1 − P(E) = {frac(n - k, n)}</T>
        <T x={300} y={318} size={13} color="#94a3b8">E and not E (written E with a bar) are complementary events.</T>
      </>
    );
  }

  return (
    <StoryStage
      eyebrow="Visualizer · Between 0 and 1"
      title={mode === 'scale' ? 'The probability scale' : mode === 'elementary' ? 'Elementary events add up to 1' : 'Complementary events'}
      footer={
        <div className="space-y-3">
          <ModePills value={mode} onChange={(m) => update({ mode: m })} options={[{ value: 'scale', label: 'Scale 0 to 1' }, { value: 'elementary', label: 'Elementary events' }, { value: 'complement', label: 'E and not E' }]} />
          {mode === 'complement' && (
            <div className="grid sm:grid-cols-2 gap-3">
              <Slider label="All outcomes" value={n} min={1} max={20} onChange={(v) => update({ n: v, k: Math.min(k, v) })} tone="text-sky-300" />
              <Slider label="Outcomes favourable to E" value={k} min={0} max={n} onChange={(v) => update({ k: v })} />
            </div>
          )}
          {task && <TaskBanner text={`Your turn: ${task.text}`} done={done} />}
          <style>{FADE}</style>
        </div>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto select-none">
        <rect width={W} height={H} fill="#020617" />
        {picture}
      </svg>
    </StoryStage>
  );
}

// ─── WIDGET 4: Two dice, the 36-outcome grid and the sum histogram ───
const PAIR_EVENTS = {
  sum: { label: 'sum is …', test: (a, b, t) => a + b === t },
  doublet: { label: 'doublet', test: (a, b) => a === b },
  six: { label: 'at least one 6', test: (a, b) => a === 6 || b === 6 },
  sumGe10: { label: 'sum 10 or more', test: (a, b) => a + b >= 10 },
  prod: { label: 'product is even', test: (a, b) => (a * b) % 2 === 0 },
};

export function Class10ProbTwoDiceWidget({ visual, onInteract }) {
  const [s, update] = useSceneState({ mode: 'grid', event: 'sum', target: 7, rolls: 0, seed: 11, task: null }, visual);
  const mode = s.mode === 'sim' ? 'sim' : 'grid';
  const ev = PAIR_EVENTS[s.event] ? s.event : 'sum';
  const target = int(s.target, 1, 13, 7);
  const n = int(s.rolls, 0, MAXN, 0);
  const runA = useRun(int(s.seed, 1, 999, 11), MAXN, 6);
  const runB = useRun(int(s.seed, 1, 999, 11) + 300, MAXN, 6);
  const shown = Math.round(useTween(n, 1600));
  let fav = 0;
  for (let a = 1; a <= 6; a += 1) for (let b = 1; b <= 6; b += 1) if (PAIR_EVENTS[ev].test(a, b, target)) fav += 1;
  const task = s.task && s.task.count != null ? s.task : null;
  const done = !!task && mode === 'grid' && fav === task.count && (!task.event || task.event === ev);
  useDone(done, onInteract);
  const evLabel = ev === 'sum' ? `sum is ${target}` : PAIR_EVENTS[ev].label;

  let picture;
  if (mode === 'grid') {
    const gx = 120;
    const gy = 52;
    const c = 44;
    picture = (
      <>
        <T x={gx + 3 * c} y={16} size={13} color={SKY}>second die →</T>
        <T x={40} y={gy + 3 * c} size={13} color={PINK} style={{ writingMode: 'tb' }}>first die</T>
        {[1, 2, 3, 4, 5, 6].map((v) => (
          <g key={v}>
            <T x={gx + (v - 0.5) * c} y={gy - 6} size={15} color={SKY} mono>{v}</T>
            <T x={gx - 14} y={gy + (v - 0.5) * c + 5} size={15} color={PINK} mono>{v}</T>
          </g>
        ))}
        {[1, 2, 3, 4, 5, 6].map((a) => [1, 2, 3, 4, 5, 6].map((b) => {
          const on = PAIR_EVENTS[ev].test(a, b, target);
          return (
            <g key={`${a}${b}`} style={fadeStyle(a + b, 35)}>
              <rect x={gx + (b - 1) * c + 2} y={gy + (a - 1) * c + 2} width={c - 4} height={c - 4} rx="6"
                fill={on ? AMBER : '#1e293b'} stroke={on ? '#fef3c7' : '#334155'} style={{ transition: 'fill 400ms ease' }} />
              <T x={gx + (b - 0.5) * c} y={gy + (a - 0.5) * c + 5} size={12} color={on ? '#0f172a' : '#94a3b8'} mono>({a},{b})</T>
            </g>
          );
        }))}
        <T x={500} y={90} size={15} color="#94a3b8">Event: {evLabel}</T>
        <T x={500} y={140} size={40} color={AMBER} mono>{fav}/36</T>
        {gcd(fav, 36) > 1 && fav > 0 && <T x={500} y={180} size={22} color={GREEN} mono>= {frac(fav, 36)}</T>}
        <T x={500} y={230} size={13} color="#94a3b8">36 equally likely</T>
        <T x={500} y={248} size={13} color="#94a3b8">ordered pairs</T>
        <T x={500} y={290} size={13} color={SKY}>P(not E) = {frac(36 - fav, 36)}</T>
      </>
    );
  } else {
    const counts = Array(13).fill(0);
    for (let i = 0; i < shown; i += 1) counts[runA[i] + runB[i] + 2] += 1;
    const bx = 50;
    const bw = 40;
    const base = 290;
    const scale = 1300;
    picture = (
      <>
        <T x={300} y={26} size={14} color="#94a3b8">Roll two dice, add them. Bars: experiment. Outline: theory (ways ÷ 36)</T>
        <line x1={40} x2={560} y1={base} y2={base} stroke="#475569" />
        {Array.from({ length: 11 }, (_, i) => {
          const sum = i + 2;
          const ways = 6 - Math.abs(sum - 7);
          const th = (ways / 36) * scale;
          const f = shown ? counts[sum] / shown : 0;
          const hh = Math.min(240, f * scale);
          const x = bx + i * (bw + 7);
          const hl = ev === 'sum' && sum === target;
          return (
            <g key={sum}>
              <rect x={x} y={base - hh} width={bw} height={hh} rx="4" fill={hl ? AMBER : SKY} opacity="0.85" style={{ transition: 'all 300ms ease' }} />
              <rect x={x} y={base - th} width={bw} height={th} fill="none" stroke={GREEN} strokeWidth="2" strokeDasharray="5 3" />
              <T x={x + bw / 2} y={base + 18} size={14} color={hl ? AMBER : INK} mono>{sum}</T>
              <T x={x + bw / 2} y={base + 36} size={11} color={GREEN} mono>{ways}/36</T>
            </g>
          );
        })}
        <T x={300} y={350} size={13} color="#94a3b8">rolls: {shown.toLocaleString('en-IN')} · sum 7 has the most ways: 6 out of 36</T>
      </>
    );
  }

  const opts = Object.entries(PAIR_EVENTS).map(([value, e]) => ({ value, label: e.label }));
  return (
    <StoryStage
      eyebrow="Visualizer · Two dice"
      title={mode === 'grid' ? `P(${evLabel}) = ${fav}/36` : 'Roll two dice many times'}
      footer={
        <div className="space-y-3">
          <ModePills value={mode} onChange={(m) => update({ mode: m })} options={[{ value: 'grid', label: '36-outcome grid' }, { value: 'sim', label: 'Roll and add' }]} />
          {mode === 'grid' && <ModePills value={ev} onChange={(e) => update({ event: e })} options={opts} />}
          {(mode === 'sim' || ev === 'sum') && <Slider label="Target sum" value={target} min={1} max={13} onChange={(v) => update({ target: v, event: 'sum' })} />}
          {mode === 'sim' && <RunButtons n={n} onSet={(v) => update({ rolls: v })} unit="rolls" />}
          {task && <TaskBanner text={`Your turn: ${task.text}`} done={done} />}
          <style>{FADE}</style>
        </div>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto select-none">
        <rect width={W} height={H} fill="#020617" />
        {picture}
      </svg>
    </StoryStage>
  );
}

// ─── WIDGET 5: A well-shuffled deck of 52 cards ───
const SUITS = [
  { s: '♠', name: 'spades', red: false },
  { s: '♥', name: 'hearts', red: true },
  { s: '♦', name: 'diamonds', red: true },
  { s: '♣', name: 'clubs', red: false },
];
const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
const CARD_EVENTS = {
  all: { label: 'any card', test: () => true },
  red: { label: 'red card', test: (r, su) => su.red },
  hearts: { label: 'a heart', test: (r, su) => su.name === 'hearts' },
  face: { label: 'face card', test: (r) => ['J', 'Q', 'K'].includes(r) },
  ace: { label: 'an ace', test: (r) => r === 'A' },
  redFace: { label: 'red face card', test: (r, su) => su.red && ['J', 'Q', 'K'].includes(r) },
  kingRed: { label: 'king of red suit', test: (r, su) => su.red && r === 'K' },
  spadeAce: { label: 'ace of spades', test: (r, su) => su.name === 'spades' && r === 'A' },
};

export function Class10ProbCardDeckWidget({ visual, onInteract }) {
  const [s, update] = useSceneState({ event: 'all', negate: false, task: null }, visual);
  const ev = CARD_EVENTS[s.event] ? s.event : 'all';
  const neg = !!s.negate;
  let fav = 0;
  SUITS.forEach((su) => RANKS.forEach((r) => { if (CARD_EVENTS[ev].test(r, su) !== neg) fav += 1; }));
  const task = s.task && s.task.count != null ? s.task : null;
  const done = !!task && fav === task.count;
  useDone(done, onInteract);
  const label = `${neg ? 'not ' : ''}${CARD_EVENTS[ev].label}`;
  const cw = 36;
  const ch = 52;

  return (
    <StoryStage
      eyebrow="Visualizer · 52 playing cards"
      title={`P(${label}) = ${fav}/52`}
      footer={
        <div className="space-y-3">
          <ModePills value={ev} onChange={(e) => update({ event: e })} options={Object.entries(CARD_EVENTS).map(([value, e]) => ({ value, label: e.label }))} />
          <label className="inline-flex items-center gap-2 text-xs text-slate-300 font-bold">
            <input type="checkbox" checked={neg} onChange={(e) => update({ negate: e.target.checked })} className="accent-amber-400" /> NOT this event (the complement)
          </label>
          <div className="flex flex-wrap gap-2">
            <Readout label="Favourable" value={fav} tone="text-amber-300" />
            <Readout label="Total" value="52" tone="text-sky-300" />
            <Readout label="P(E)" value={frac(fav, 52)} />
          </div>
          {task && <TaskBanner text={`Your turn: ${task.text}`} done={done} />}
          <style>{FADE}</style>
        </div>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto select-none">
        <rect width={W} height={H} fill="#020617" />
        {SUITS.map((su, row) => (
          <g key={su.name}>
            <T x={30} y={44 + row * (ch + 12) + ch / 2} size={11} color={su.red ? RED : INK}>{su.name}</T>
            {RANKS.map((r, i) => {
              const on = CARD_EVENTS[ev].test(r, su) !== neg;
              const x = 62 + i * (cw + 4);
              const y = 20 + row * (ch + 12);
              return (
                <g key={r} style={fadeStyle(row * 13 + i, 12)}>
                  <g style={{ transform: on ? 'translateY(-4px)' : 'none', transition: 'transform 400ms ease', opacity: on ? 1 : 0.28 }}>
                    <rect x={x} y={y} width={cw} height={ch} rx="5" fill="#f8fafc" stroke={on ? AMBER : '#475569'} strokeWidth={on ? 3 : 1} />
                    <T x={x + cw / 2} y={y + 22} size={14} color={su.red ? '#dc2626' : '#0f172a'} weight={900}>{r}</T>
                    <T x={x + cw / 2} y={y + 42} size={16} color={su.red ? '#dc2626' : '#0f172a'}>{su.s}</T>
                  </g>
                </g>
              );
            })}
          </g>
        ))}
        <T x={300} y={290} size={13} color="#94a3b8">4 suits × 13 cards = 52 · red: hearts, diamonds · black: spades, clubs</T>
        <T x={300} y={312} size={13} color="#94a3b8">Face cards: J, Q, K of each suit = 12 · Aces: 4</T>
        <T x={300} y={344} size={22} color={AMBER} mono>P({label}) = {fav}/52{gcd(fav, 52) > 1 && fav > 0 && fav < 52 ? ` = ${frac(fav, 52)}` : ''}</T>
      </svg>
    </StoryStage>
  );
}

// ─── WIDGET 6: Bags of balls, numbered discs, leap years ───
const BALL_COLORS = { red: RED, blue: SKY, green: GREEN };
const isPrime = (v) => v > 1 && Array.from({ length: Math.floor(Math.sqrt(v)) - 1 }, (_, i) => i + 2).every((d) => v % d !== 0);
const DISC_EVENTS = {
  twoDigit: { label: 'two-digit number', test: (v) => v >= 10 && v <= 99 },
  square: { label: 'perfect square', test: (v) => Number.isInteger(Math.sqrt(v)) },
  div5: { label: 'divisible by 5', test: (v) => v % 5 === 0 },
  even: { label: 'even number', test: (v) => v % 2 === 0 },
  prime: { label: 'prime number', test: isPrime },
};
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function Class10ProbBagWidget({ visual, onInteract }) {
  const [s, update] = useSceneState({ mode: 'bag', red: 3, blue: 5, green: 0, pick: 'red', draws: 0, discs: 90, disc: 'twoDigit', year: 'leap', seed: 9, task: null }, visual);
  const mode = ['bag', 'discs', 'leap'].includes(s.mode) ? s.mode : 'bag';
  const counts = { red: int(s.red, 0, 12, 3), blue: int(s.blue, 0, 12, 5), green: int(s.green, 0, 12, 0) };
  const total = counts.red + counts.blue + counts.green;
  const pick = BALL_COLORS[s.pick] ? s.pick : 'red';
  const n = int(s.draws, 0, MAXN, 0);
  const run = useRun(int(s.seed, 1, 999, 9), MAXN, 1000);
  const shown = Math.round(useTween(n, 1500));
  const ballList = [];
  ['red', 'blue', 'green'].forEach((c) => { for (let i = 0; i < counts[c]; i += 1) ballList.push(c); });
  const hits = useMemo(() => run.map((r) => (total > 0 && ballList[Math.floor((r * total) / 1000)] === pick ? 1 : 0)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [run, total, counts.red, counts.blue, counts.green, pick]);
  let hitCount = 0;
  for (let i = 0; i < shown; i += 1) hitCount += hits[i];
  const discN = int(s.discs, 10, 100, 90);
  const dEv = DISC_EVENTS[s.disc] ? s.disc : 'twoDigit';
  let dFav = 0;
  for (let v = 1; v <= discN; v += 1) if (DISC_EVENTS[dEv].test(v)) dFav += 1;
  const leap = s.year !== 'normal';
  const task = s.task || null;
  const done = !!task && mode === 'bag' && task.num != null && total > 0 && counts[task.colour] * task.den === total * task.num && (!task.total || total === task.total);
  useDone(done, onInteract);

  let picture;
  let title;
  if (mode === 'bag') {
    title = `P(${pick}) = ${counts[pick]}/${total || 0}`;
    const cols = 6;
    picture = (
      <>
        <path d="M 60 110 Q 40 330 160 330 Q 280 330 260 110 Z" fill="#78350f" opacity="0.45" stroke="#a16207" strokeWidth="3" />
        <path d="M 70 112 Q 160 80 250 112" fill="none" stroke="#a16207" strokeWidth="5" />
        {ballList.map((c, i) => (
          <g key={`${c}-${i}`} style={fadeStyle(i, 50)}>
            <circle cx={95 + (i % cols) * 26} cy={300 - Math.floor(i / cols) * 28} r={12} fill={BALL_COLORS[c]} stroke={c === pick ? '#fef3c7' : '#020617'} strokeWidth={c === pick ? 3 : 1} />
          </g>
        ))}
        <T x={160} y={60} size={15} color="#94a3b8">{total} balls, all equally likely</T>
        <T x={160} y={82} size={13} color="#94a3b8">{counts.red} red, {counts.blue} blue, {counts.green} green</T>
        <RunChart x={320} y={40} w={250} h={200} hits={hits} n={Math.max(shown, 1)} theory={total ? counts[pick] / total : 0} color={BALL_COLORS[pick]} label={`draws (put back each time): ${shown.toLocaleString('en-IN')}`} />
        <T x={445} y={300} size={20} color={BALL_COLORS[pick]} mono>P({pick}) = {frac(counts[pick], total)}</T>
        <T x={445} y={330} size={15} color={INK} mono>P(not {pick}) = {frac(total - counts[pick], total)}</T>
      </>
    );
  } else if (mode === 'discs') {
    title = `P(${DISC_EVENTS[dEv].label}) = ${dFav}/${discN}`;
    const per = 15;
    picture = (
      <>
        {Array.from({ length: discN }, (_, i) => {
          const v = i + 1;
          const on = DISC_EVENTS[dEv].test(v);
          const x = 35 + (i % per) * 36;
          const y = 26 + Math.floor(i / per) * 38;
          return (
            <g key={v} style={fadeStyle(i, 6)}>
              <circle cx={x} cy={y} r={15} fill={on ? AMBER : '#1e293b'} stroke={on ? '#fef3c7' : '#334155'} style={{ transition: 'fill 400ms ease' }} />
              <T x={x} y={y + 4} size={11} color={on ? '#0f172a' : '#94a3b8'} mono>{v}</T>
            </g>
          );
        })}
        <T x={300} y={318} size={14} color="#94a3b8">Discs numbered 1 to {discN}; one is drawn at random</T>
        <T x={300} y={346} size={20} color={AMBER} mono>P = {dFav}/{discN}{gcd(dFav, discN) > 1 && dFav > 0 ? ` = ${frac(dFav, discN)}` : ''}</T>
      </>
    );
  } else {
    const pairs = DAYS.map((d, i) => [d, DAYS[(i + 1) % 7]]);
    const favP = pairs.filter((p) => p.includes('Sun')).length;
    title = leap ? 'Leap year: 53 Sundays?' : 'Non-leap year: 53 Sundays?';
    picture = (
      <>
        <T x={300} y={34} size={16} color={INK}>{leap ? '366 days = 52 weeks + 2 extra days' : '365 days = 52 weeks + 1 extra day'}</T>
        <T x={300} y={58} size={13} color="#94a3b8">52 weeks give 52 Sundays. A 53rd Sunday needs an extra day to be a Sunday.</T>
        {(leap ? pairs : DAYS.map((d) => [d])).map((p, i) => {
          const on = p.includes('Sun');
          const y = 84 + i * 32;
          return (
            <g key={p.join('-')} style={fadeStyle(i, 110)}>
              <rect x={170} y={y} width={260} height={26} rx="8" fill={on ? AMBER : '#1e293b'} stroke={on ? '#fef3c7' : '#334155'} />
              <T x={300} y={y + 18} size={14} color={on ? '#0f172a' : INK} mono>{p.join(' + ')}{on ? '  ✔ 53 Sundays' : ''}</T>
            </g>
          );
        })}
        <T x={300} y={330} size={20} color={GREEN} mono>{leap ? `P(53 Sundays) = ${favP}/7` : 'P(53 Sundays) = 1/7'}</T>
      </>
    );
  }

  return (
    <StoryStage
      eyebrow="Visualizer · Balls, discs and calendars"
      title={title}
      footer={
        <div className="space-y-3">
          <ModePills value={mode} onChange={(m) => update({ mode: m })} options={[{ value: 'bag', label: 'Bag of balls' }, { value: 'discs', label: 'Numbered discs' }, { value: 'leap', label: 'Leap year' }]} />
          {mode === 'bag' && (
            <>
              <div className="grid grid-cols-3 gap-3">
                <Slider label="Red" value={counts.red} min={0} max={12} onChange={(v) => update({ red: v })} tone="text-rose-300" />
                <Slider label="Blue" value={counts.blue} min={0} max={12} onChange={(v) => update({ blue: v })} tone="text-sky-300" />
                <Slider label="Green" value={counts.green} min={0} max={12} onChange={(v) => update({ green: v })} tone="text-emerald-300" />
              </div>
              <ModePills value={pick} onChange={(p) => update({ pick: p })} options={[{ value: 'red', label: 'Event: red' }, { value: 'blue', label: 'Event: blue' }, { value: 'green', label: 'Event: green' }]} />
              <RunButtons n={n} onSet={(v) => update({ draws: v })} unit="draws" />
            </>
          )}
          {mode === 'discs' && (
            <>
              <ModePills value={dEv} onChange={(e) => update({ disc: e })} options={Object.entries(DISC_EVENTS).map(([value, e]) => ({ value, label: e.label }))} />
              <Slider label="Number of discs" value={discN} min={10} max={100} onChange={(v) => update({ discs: v })} />
            </>
          )}
          {mode === 'leap' && <ModePills value={leap ? 'leap' : 'normal'} onChange={(y) => update({ year: y })} options={[{ value: 'leap', label: 'Leap year (366 days)' }, { value: 'normal', label: 'Non-leap year (365 days)' }]} />}
          {task && <TaskBanner text={`Your turn: ${task.text}`} done={done} />}
          <style>{FADE}</style>
        </div>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto select-none">
        <rect width={W} height={H} fill="#020617" />
        {picture}
      </svg>
    </StoryStage>
  );
}

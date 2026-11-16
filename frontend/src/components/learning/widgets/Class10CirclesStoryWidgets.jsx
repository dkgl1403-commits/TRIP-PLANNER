import React, { useEffect, useRef } from 'react';
import {
  StoryStage, ModePills, Readout, useTween, useSceneState, useSvgDrag, TaskBanner,
  RightAngleMark, Dot, arcPath, polar, toRad,
  INK, AMBER, SKY, GREEN, PINK, PURPLE,
} from '../engine/storyKit';

// Class 10 · Circles (NCERT Ch. 10, rationalised) — scene-driven story widgets.
// Tangents: line vs circle, tangent as the limit of a secant, Theorem 10.1, number of tangents,
// Theorem 10.2 and the standard results built on it.

const W = 600;
const H = 360;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const num = (v, lo, hi, dflt) => {
  const n = Number(v);
  return clamp(Number.isFinite(n) ? n : dflt, lo, hi);
};
const fmt = (v, d = 1) => (Math.abs(v - Math.round(v)) < 0.005 ? String(Math.round(v)) : v.toFixed(d));
const FADE = '@keyframes ciFadeIn { from { opacity: 0; transform: translateY(6px) } to { opacity: 1; transform: none } }';

function useDone(done, onInteract) {
  useEffect(() => {
    if (done) onInteract?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done]);
}

function Slider({ label, value, min, max, step = 1, onChange, tone = 'text-amber-300', shown }) {
  return (
    <label className="block text-xs text-slate-400">
      {label}: <span className={`${tone} font-mono font-bold`}>{shown ?? value}</span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(+e.target.value)} className="w-full accent-amber-400" />
    </label>
  );
}

function Txt({ x, y, children, color = INK, size = 15, anchor = 'start', weight = 800, mono }) {
  return <text x={x} y={y} textAnchor={anchor} fill={color} fontSize={size} fontWeight={weight} fontFamily={mono ? 'monospace' : 'sans-serif'}>{children}</text>;
}

// A long line through (x, y) in direction (ux, uy), drawn far beyond the viewBox
function LongLine({ x, y, ux, uy, color, width = 3, dash, len = 900 }) {
  return <line x1={x - ux * len} y1={y - uy * len} x2={x + ux * len} y2={y + uy * len} stroke={color} strokeWidth={width} strokeDasharray={dash} strokeLinecap="round" />;
}

// ─── WIDGET 1: A line and a circle (non-intersecting, secant, tangent) and the secant becoming a tangent ───
export function Class10CircleLineStoryWidget({ visual, onInteract }) {
  const [s, update] = useSceneState({ mode: 'line', dist: 8, gap: 120, task: null }, visual);
  const mode = s.mode === 'limit' ? 'limit' : 'line';
  const dist = Math.round(num(s.dist, 0, 8, 8));
  const gap = Math.round(num(s.gap, 0, 160, 120));
  const td = useTween(dist, 800);
  const tg = useTween(gap, 900);
  const R = 5; // cm
  const k = 20; // px per cm
  const cx = 190;
  const cy = 190;
  const r = R * k;
  const kind = dist < R ? 'secant' : dist === R ? 'tangent' : 'none';
  const task = s.task && s.task.kind ? s.task : null;
  const done = !!task && (task.kind === 'limit' ? mode === 'limit' && gap === 0 : mode === 'line' && kind === task.kind);
  useDone(done, onInteract);

  let picture;
  if (mode === 'line') {
    const y = cy - td * k;
    const half = td * k < r ? Math.sqrt(r * r - (td * k) ** 2) : 0;
    const liveKind = td < R - 0.02 ? 'secant' : td <= R + 0.02 ? 'tangent' : 'none';
    const col = liveKind === 'secant' ? AMBER : liveKind === 'tangent' ? GREEN : SKY;
    const info = {
      none: ['Non-intersecting line', 'No common point', 'distance > radius'],
      tangent: ['Tangent', 'Exactly ONE common point', 'distance = radius'],
      secant: ['Secant', 'TWO common points', 'distance < radius'],
    }[liveKind];
    picture = (
      <>
        <circle cx={cx} cy={cy} r={r} fill="#0f172a" stroke={INK} strokeWidth="3" />
        <Dot x={cx} y={cy} label="O" color={INK} dx={-22} dy={18} r={5} />
        <line x1={cx} y1={cy} x2={cx} y2={y} stroke={PURPLE} strokeWidth="2" strokeDasharray="6 5" />
        <Txt x={cx + 8} y={(cy + y) / 2 + 5} color={PURPLE} size={14} mono>d = {fmt(td)}</Txt>
        <line x1="10" y1={y} x2="380" y2={y} stroke={col} strokeWidth="4" strokeLinecap="round" />
        {liveKind === 'secant' && <><Dot x={cx - half} y={y} label="A" color={AMBER} dx={-18} /><Dot x={cx + half} y={y} label="B" color={AMBER} dx={6} /></>}
        {liveKind === 'tangent' && <><Dot x={cx} y={y} label="P" color={GREEN} dx={8} dy={-10} pulse /><RightAngleMark cx={cx} cy={y} deg={-90} color={GREEN} size={14} /></>}
        <Txt x={495} y={60} anchor="middle" color={SKY} size={14}>radius = {R} cm</Txt>
        <Txt x={495} y={130} anchor="middle" color={col} size={22}>{info[0]}</Txt>
        <Txt x={495} y={165} anchor="middle" color="#cbd5e1" size={15}>{info[1]}</Txt>
        <Txt x={495} y={200} anchor="middle" color={PURPLE} size={15} mono>{info[2]}</Txt>
        <Txt x={495} y={300} anchor="middle" color="#64748b" size={12}>d = distance of the line</Txt>
        <Txt x={495} y={318} anchor="middle" color="#64748b" size={12}>from the centre O</Txt>
      </>
    );
  } else {
    // P fixed at the bottom of the circle; Q slides along the circle towards P
    const R2 = 120;
    const ox = 190;
    const oy = 170;
    const [px, py] = polar(ox, oy, R2, 270);
    const [qx, qy] = polar(ox, oy, R2, 270 + tg);
    let ux = 1;
    let uy = 0;
    if (tg > 0.3) {
      const L = Math.hypot(qx - px, qy - py);
      ux = (qx - px) / L;
      uy = (qy - py) / L;
    }
    const isT = gap === 0;
    picture = (
      <>
        <circle cx={ox} cy={oy} r={R2} fill="#0f172a" stroke={INK} strokeWidth="3" />
        <Dot x={ox} y={oy} label="O" color={INK} dx={8} dy={-8} r={5} />
        <LongLine x={px} y={py} ux={1} uy={0} color="#334155" width={2} dash="6 6" />
        <LongLine x={px} y={py} ux={ux} uy={uy} color={isT ? GREEN : AMBER} width={4} />
        <Dot x={px} y={py} label="P" color={GREEN} dx={-8} dy={26} />
        {!isT && <Dot x={qx} y={qy} label="Q" color={AMBER} dx={10} dy={-6} />}
        <Txt x={495} y={110} anchor="middle" color={isT ? GREEN : AMBER} size={22}>{isT ? 'Tangent at P' : 'Secant PQ'}</Txt>
        <Txt x={495} y={145} anchor="middle" color="#cbd5e1" size={15}>{isT ? 'Q has merged with P' : 'Q slides towards P'}</Txt>
        <Txt x={495} y={180} anchor="middle" color="#cbd5e1" size={15}>{isT ? '1 common point' : '2 common points'}</Txt>
        <Txt x={495} y={235} anchor="middle" color="#64748b" size={13}>arc PQ = {Math.round(tg)} degrees</Txt>
      </>
    );
  }

  return (
    <StoryStage
      eyebrow="Visualizer · A line and a circle"
      title={mode === 'line' ? 'Slide the track: 0, 1 or 2 common points?' : 'A secant turning into a tangent'}
      footer={
        <div className="space-y-3">
          <ModePills value={mode} onChange={(m) => update({ mode: m })} options={[{ value: 'line', label: 'Move the line' }, { value: 'limit', label: 'Secant to tangent' }]} />
          {mode === 'line'
            ? <Slider label="Distance of the line from the centre (cm)" value={dist} min={0} max={8} onChange={(v) => update({ dist: v })} tone="text-purple-300" />
            : <Slider label="Arc between P and Q (degrees)" value={gap} min={0} max={160} step={10} onChange={(v) => update({ gap: v })} />}
          {task && <TaskBanner text={task.kind === 'limit' ? 'Your turn: slide Q all the way onto P.' : `Your turn: make the line a ${task.kind === 'none' ? 'non-intersecting line' : task.kind}.`} done={done} />}
        </div>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto select-none">
        <rect width={W} height={H} fill="#020617" />
        <line x1="400" y1="20" x2="400" y2="340" stroke="#1e293b" strokeWidth="2" />
        {picture}
      </svg>
    </StoryStage>
  );
}

// ─── WIDGET 2: Theorem 10.1 — the tangent is perpendicular to the radius at the point of contact ───
const PROOF_101 = [
  'Take any point Q on the tangent, other than P.',
  'Q lies outside the circle (only P touches it).',
  'OQ meets the circle at R, so OQ > OR.',
  'OR = OP (radii), so OQ > OP.',
  'OP is the shortest distance from O to XY.',
  'The shortest segment is perpendicular: OP ⊥ XY.',
];

export function Class10TangentPerpendicularStoryWidget({ visual, onInteract }) {
  const [s, update] = useSceneState({ mode: 'see', q: 4, step: 0, task: null }, visual);
  const mode = s.mode === 'proof' ? 'proof' : 'see';
  const q = Math.round(num(s.q, -6, 6, 4));
  const step = Math.round(num(s.step, 0, PROOF_101.length, 0));
  const tq = useTween(q, 700);
  const k = 20;
  const R = 5;
  const ox = 170;
  const oy = 120;
  const r = R * k;
  const py = oy + r;
  const qx = ox + tq * k;
  const oq = Math.sqrt(R * R + q * q);
  const lq = Math.hypot(qx - ox, py - oy);
  const rx = ox + ((qx - ox) / lq) * r;
  const ry = oy + ((py - oy) / lq) * r;
  const task = s.task && s.task.kind ? s.task : null;
  const done = !!task && q === 0;
  useDone(done, onInteract);
  const svgRef = useRef(null);
  const drag = useSvgDrag(svgRef, (x) => update({ q: clamp(Math.round((x - ox) / k), -6, 6) }));
  const shown = mode === 'proof' ? step : 0;

  return (
    <StoryStage
      eyebrow="Visualizer · Theorem 10.1"
      title="Tangent and radius meet at 90 degrees"
      footer={
        <div className="space-y-3">
          <ModePills value={mode} onChange={(m) => update({ mode: m, step: m === 'proof' ? Math.max(step, 1) : step })} options={[{ value: 'see', label: 'See it' }, { value: 'proof', label: 'Prove it' }]} />
          <Slider label="Q along the tangent (cm from P)" value={q} min={-6} max={6} onChange={(v) => update({ q: v })} />
          <div className="flex flex-wrap gap-2 items-center">
            <Readout label="OP (radius)" value={`${R} cm`} tone="text-emerald-300" />
            <Readout label="OQ" value={`${oq.toFixed(2)} cm`} tone="text-amber-300" />
            {mode === 'proof' && (
              <button onClick={() => update({ step: step >= PROOF_101.length ? 1 : step + 1 })} className="px-3 py-2 rounded-xl bg-sky-500/20 border border-sky-400 text-sky-200 text-xs font-bold">
                {step >= PROOF_101.length ? 'Restart proof' : 'Next proof step'}
              </button>
            )}
          </div>
          {task && <TaskBanner text="Your turn: drag Q to the spot where OQ is the shortest." done={done} />}
        </div>
      }
    >
      <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} className="w-full h-auto select-none touch-none">
        <rect width={W} height={H} fill="#020617" />
        <circle cx={ox} cy={oy} r={r} fill="#0f172a" stroke={INK} strokeWidth="3" />
        <line x1="20" y1={py} x2="330" y2={py} stroke={GREEN} strokeWidth="4" strokeLinecap="round" />
        <Txt x={22} y={py + 24} color={GREEN} size={16}>X</Txt>
        <Txt x={318} y={py + 24} color={GREEN} size={16}>Y</Txt>
        <line x1={ox} y1={oy} x2={ox} y2={py} stroke={SKY} strokeWidth="4" />
        {q !== 0 && <line x1={ox} y1={oy} x2={qx} y2={py} stroke={AMBER} strokeWidth="3" strokeDasharray="7 5" />}
        {q !== 0 && shown >= 3 && <Dot x={rx} y={ry} label="R" color={PINK} dx={8} dy={-6} r={5} />}
        {q !== 0 && shown >= 3 && <line x1={rx} y1={ry} x2={qx} y2={py} stroke={PINK} strokeWidth="5" opacity="0.8" />}
        <RightAngleMark cx={ox} cy={py} deg={0} color={SKY} size={16} />
        <Dot x={ox} y={oy} label="O" color={INK} dx={-24} dy={6} r={5} />
        <Dot x={ox} y={py} label="P" color={GREEN} dx={-6} dy={28} />
        <g transform={`translate(${qx - ox} 0)`} {...drag} style={{ cursor: 'grab' }}>
          <circle cx={ox} cy={py} r="16" fill={AMBER} opacity="0.18" />
          <circle cx={ox} cy={py} r="7" fill={AMBER} />
          <text x={ox + 6} y={py + 30} fill={AMBER} fontSize="18" fontWeight="800" fontFamily="sans-serif">{q === 0 ? '' : 'Q'}</text>
        </g>
        {mode === 'see' ? (
          <g>
            <Txt x={470} y={70} anchor="middle" color={AMBER} size={16}>OQ = {oq.toFixed(2)} cm</Txt>
            <Txt x={470} y={98} anchor="middle" color={SKY} size={16}>OP = {R} cm</Txt>
            <Txt x={470} y={140} anchor="middle" color="#cbd5e1" size={14}>{q === 0 ? 'Q is at P: shortest!' : 'OQ is longer than OP'}</Txt>
            <Txt x={470} y={250} anchor="middle" color="#64748b" size={12}>Every other point of the</Txt>
            <Txt x={470} y={268} anchor="middle" color="#64748b" size={12}>tangent is farther from O</Txt>
          </g>
        ) : (
          <g>
            {PROOF_101.map((t, i) => {
              const words = t.split(' ');
              const mid = Math.ceil(words.length / 2);
              return (
                <g key={t} style={{ opacity: i < step ? 1 : 0, transition: 'opacity 500ms ease' }}>
                  <Txt x={350} y={30 + i * 52} color={i === step - 1 ? AMBER : '#cbd5e1'} size={12.5}>{`${i + 1}. ${words.slice(0, mid).join(' ')}`}</Txt>
                  <Txt x={364} y={47 + i * 52} color={i === step - 1 ? AMBER : '#cbd5e1'} size={12.5}>{words.slice(mid).join(' ')}</Txt>
                </g>
              );
            })}
          </g>
        )}
      </svg>
    </StoryStage>
  );
}

// ─── WIDGET 3: How many tangents from a point? (inside 0, on 1, outside 2) ───
export function Class10TangentCountStoryWidget({ visual, onInteract }) {
  const [s, update] = useSceneState({ px: 380, py: 180, task: null }, visual);
  const cx = 200;
  const cy = 180;
  const r = 90;
  const tx = useTween(num(s.px, 20, 420, 380), 800);
  const ty = useTween(num(s.py, 20, 340, 180), 800);
  const d = Math.hypot(tx - cx, ty - cy);
  const where = d < r - 3 ? 'inside' : d <= r + 3 ? 'on' : 'outside';
  const count = { inside: 0, on: 1, outside: 2 }[where];
  const dir = (Math.atan2(cy - ty, tx - cx) * 180) / Math.PI; // maths angle of P seen from O
  const svgRef = useRef(null);
  const drag = useSvgDrag(svgRef, (x, y) => {
    let nx = clamp(x, 20, 420);
    let ny = clamp(y, 20, 340);
    const dd = Math.hypot(nx - cx, ny - cy);
    if (Math.abs(dd - r) < 9 && dd > 0) { nx = cx + ((nx - cx) / dd) * r; ny = cy + ((ny - cy) / dd) * r; }
    update({ px: nx, py: ny });
  });
  const task = s.task && s.task.count !== undefined ? s.task : null;
  const done = !!task && count === task.count;
  useDone(done, onInteract);

  let lines = null;
  if (where === 'outside') {
    const a = (Math.acos(r / d) * 180) / Math.PI;
    lines = [dir + a, dir - a].map((ang, i) => {
      const [qx, qy] = polar(cx, cy, r, ang);
      const L = Math.hypot(qx - tx, qy - ty);
      const ux = (qx - tx) / L;
      const uy = (qy - ty) / L;
      return (
        <g key={i}>
          <LongLine x={tx} y={ty} ux={ux} uy={uy} color={i ? PINK : GREEN} width={2} dash="5 6" len={140} />
          <line x1={tx} y1={ty} x2={qx} y2={qy} stroke={i ? PINK : GREEN} strokeWidth="4" strokeLinecap="round" />
          <line x1={cx} y1={cy} x2={qx} y2={qy} stroke={SKY} strokeWidth="2" />
          <RightAngleMark cx={qx} cy={qy} deg={ang + 180 + (i ? 90 : 0)} size={12} color={SKY} />
          <Dot x={qx} y={qy} label={i ? 'R' : 'Q'} color={i ? PINK : GREEN} dx={i ? 4 : -4} dy={i ? 22 : -10} r={5} />
        </g>
      );
    });
  } else if (where === 'on') {
    const ang = toRad(dir);
    lines = (
      <g>
        <LongLine x={tx} y={ty} ux={Math.sin(ang)} uy={Math.cos(ang)} color={GREEN} width={4} len={200} />
        <line x1={cx} y1={cy} x2={tx} y2={ty} stroke={SKY} strokeWidth="2" />
      </g>
    );
  } else {
    lines = [0, 60, 120].map((a) => (
      <LongLine key={a} x={tx} y={ty} ux={Math.cos(toRad(a))} uy={Math.sin(toRad(a))} color={AMBER} width={2} len={110} dash="4 5" />
    ));
  }

  return (
    <StoryStage
      eyebrow="Visualizer · Tangents from a point"
      title={`Point ${where} the circle: ${count} tangent${count === 1 ? '' : 's'}`}
      footer={
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2 items-center">
            <Readout label="Where is P?" value={where} tone="text-sky-300" />
            <Readout label="Tangents" value={count} tone="text-emerald-300" />
            <span className="text-sm text-slate-300">Drag the point P anywhere.</span>
          </div>
          {task && <TaskBanner text={`Your turn: put P where exactly ${task.count} tangent${task.count === 1 ? '' : 's'} can be drawn.`} done={done} />}
        </div>
      }
    >
      <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} className="w-full h-auto select-none touch-none">
        <rect width={W} height={H} fill="#020617" />
        <circle cx={cx} cy={cy} r={r} fill="#0f172a" stroke={INK} strokeWidth="3" />
        <Dot x={cx} y={cy} label="O" color={INK} dx={-22} dy={6} r={4} />
        {lines}
        <g {...drag} style={{ cursor: 'grab' }}>
          <circle cx={tx} cy={ty} r="18" fill={AMBER} opacity="0.2" />
          <Dot x={tx} y={ty} label="P" color={AMBER} dx={10} dy={-10} />
        </g>
        <line x1="440" y1="20" x2="440" y2="340" stroke="#1e293b" strokeWidth="2" />
        {[['Inside', '0 tangents', 'inside'], ['On the circle', '1 tangent', 'on'], ['Outside', '2 tangents', 'outside']].map(([a, b, key], i) => (
          <g key={key} style={{ opacity: where === key ? 1 : 0.35, transition: 'opacity 400ms ease' }}>
            <Txt x={520} y={95 + i * 80} anchor="middle" color={where === key ? AMBER : '#94a3b8'} size={17}>{a}</Txt>
            <Txt x={520} y={120 + i * 80} anchor="middle" color={where === key ? GREEN : '#94a3b8'} size={15} mono>{b}</Txt>
          </g>
        ))}
      </svg>
    </StoryStage>
  );
}

// ─── WIDGET 4: Theorem 10.2 — tangents from an external point are equal; the angle facts ───
const PROOF_102 = [
  'Join OP, OQ and OR.',
  'Angle OQP = angle ORP = 90 (Theorem 10.1)',
  'OQ = OR (radii), OP = OP (common)',
  'Triangle OQP ≅ triangle ORP (RHS)',
  'So PQ = PR (CPCT). Tangents are equal!',
];

export function Class10EqualTangentsStoryWidget({ visual, onInteract }) {
  const [s, update] = useSceneState({ mode: 'proof', op: 5, step: 0, task: null }, visual);
  const mode = s.mode === 'angle' ? 'angle' : 'proof';
  const op = num(s.op, 4, 8, 5);
  const step = Math.round(num(s.step, 0, PROOF_102.length, 0));
  const t = useTween(op, 800);
  const R = 3; // cm
  const k = 36;
  const ox = 170;
  const oy = 180;
  const r = R * k;
  const px = ox + t * k;
  const alpha = (Math.acos(R / t) * 180) / Math.PI; // half of angle QOR
  const [qx, qy] = polar(ox, oy, r, alpha);
  const [rx, ry] = polar(ox, oy, r, -alpha);
  const tangent = Math.sqrt(op * op - R * R);
  const aCentre = (2 * Math.acos(R / op) * 180) / Math.PI;
  const aP = 180 - aCentre;
  const task = s.task && s.task.kind ? s.task : null;
  const done = !!task && (task.kind === 'angle' ? Math.abs(aP - task.value) < 0.5 : Math.abs(op - task.value) < 0.01);
  useDone(done, onInteract);
  const shown = mode === 'proof' ? step : 5;

  return (
    <StoryStage
      eyebrow="Visualizer · Theorem 10.2"
      title={mode === 'proof' ? 'Two tangents from P: always equal' : 'Angle at P + angle at O = 180 degrees'}
      footer={
        <div className="space-y-3">
          <ModePills value={mode} onChange={(m) => update({ mode: m })} options={[{ value: 'proof', label: 'Prove PQ = PR' }, { value: 'angle', label: 'The angle fact' }]} />
          <Slider label="OP, distance of P from the centre (cm), radius 3 cm" value={op} min={4} max={8} step={0.5} onChange={(v) => update({ op: v })} />
          <div className="flex flex-wrap gap-2 items-center">
            <Readout label="PQ" value={`${tangent.toFixed(2)} cm`} tone="text-emerald-300" />
            <Readout label="PR" value={`${tangent.toFixed(2)} cm`} tone="text-pink-300" />
            {mode === 'angle' && <Readout label="Angle QPR" value={`${aP.toFixed(1)}°`} tone="text-amber-300" />}
            {mode === 'angle' && <Readout label="Angle QOR" value={`${aCentre.toFixed(1)}°`} tone="text-sky-300" />}
            {mode === 'proof' && (
              <button onClick={() => update({ step: step >= PROOF_102.length ? 0 : step + 1 })} className="px-3 py-2 rounded-xl bg-sky-500/20 border border-sky-400 text-sky-200 text-xs font-bold">
                {step >= PROOF_102.length ? 'Restart proof' : 'Next proof step'}
              </button>
            )}
          </div>
          {task && <TaskBanner text={task.kind === 'angle' ? `Your turn: move P until angle QPR is ${task.value} degrees.` : `Your turn: set OP to ${task.value} cm and read the tangent length.`} done={done} />}
        </div>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto select-none">
        <rect width={W} height={H} fill="#020617" />
        {shown >= 4 && <polygon points={`${ox},${oy} ${qx},${qy} ${px},${oy}`} fill={GREEN} opacity="0.13" />}
        {shown >= 4 && <polygon points={`${ox},${oy} ${rx},${ry} ${px},${oy}`} fill={PINK} opacity="0.13" />}
        <circle cx={ox} cy={oy} r={r} fill="none" stroke={INK} strokeWidth="3" />
        <line x1={px} y1={oy} x2={qx} y2={qy} stroke={GREEN} strokeWidth="5" strokeLinecap="round" />
        <line x1={px} y1={oy} x2={rx} y2={ry} stroke={PINK} strokeWidth="5" strokeLinecap="round" />
        <g style={{ opacity: shown >= 1 ? 1 : 0, transition: 'opacity 500ms ease' }}>
          <line x1={ox} y1={oy} x2={px} y2={oy} stroke={PURPLE} strokeWidth="2.5" strokeDasharray="7 5" />
          <line x1={ox} y1={oy} x2={qx} y2={qy} stroke={SKY} strokeWidth="3" />
          <line x1={ox} y1={oy} x2={rx} y2={ry} stroke={SKY} strokeWidth="3" />
        </g>
        {shown >= 2 && <RightAngleMark cx={qx} cy={qy} deg={alpha + 180} size={14} color={AMBER} />}
        {shown >= 2 && <RightAngleMark cx={rx} cy={ry} deg={90 - alpha} size={14} color={AMBER} />}
        {mode === 'angle' && (
          <g>
            <path d={arcPath(ox, oy, 30, -alpha, alpha)} fill="none" stroke={SKY} strokeWidth="3" />
            <Txt x={ox + 38} y={oy - 10} color={SKY} size={14} mono>{Math.round(aCentre)}°</Txt>
            <path d={arcPath(px, oy, 34, 180 - (90 - alpha), 180 + (90 - alpha))} fill="none" stroke={AMBER} strokeWidth="3" />
            <Txt x={px - 70} y={oy - 10} color={AMBER} size={14} mono>{Math.round(aP)}°</Txt>
            <Txt x={300} y={346} anchor="middle" color="#cbd5e1" size={14} mono>{Math.round(aP)}° + {Math.round(aCentre)}° = 180° (supplementary)</Txt>
          </g>
        )}
        <Dot x={ox} y={oy} label="O" color={INK} dx={-24} dy={6} r={5} />
        <Dot x={qx} y={qy} label="Q" color={GREEN} dx={-8} dy={-12} r={5} />
        <Dot x={rx} y={ry} label="R" color={PINK} dx={-8} dy={28} r={5} />
        <Dot x={px} y={oy} label="P" color={AMBER} dx={10} dy={-10} />
        <Txt x={(px + qx) / 2 + 10} y={(oy + qy) / 2 - 8} color={GREEN} size={14} mono>{tangent.toFixed(2)}</Txt>
        <Txt x={(px + rx) / 2 + 10} y={(oy + ry) / 2 + 20} color={PINK} size={14} mono>{tangent.toFixed(2)}</Txt>
        <Txt x={(ox + qx) / 2 - 30} y={(oy + qy) / 2} color={SKY} size={13} mono>3</Txt>
        {mode === 'proof' && (
          <g>
            {PROOF_102.map((line, i) => (
              <g key={line} style={{ opacity: i < step ? 1 : 0, transition: 'opacity 500ms ease' }}>
                <Txt x={20} y={24 + i * 20} color={i === step - 1 ? AMBER : '#94a3b8'} size={13}>{`${i + 1}. ${line}`}</Txt>
              </g>
            ))}
            {op === 5 && step === 0 && <Txt x={300} y={346} anchor="middle" color="#cbd5e1" size={14} mono>PQ² = OP² − OQ² = 25 − 9 = 16, PQ = 4</Txt>}
          </g>
        )}
      </svg>
    </StoryStage>
  );
}

// ─── WIDGET 5: Shapes around a circle — quadrilateral, triangle, concentric circles ───
// Builds a polygon whose sides touch the circle, from the arcs (degrees) between consecutive points of contact.
function tangentPolygon(cx, cy, r, start, gaps) {
  const touch = [];
  let a = start;
  gaps.forEach((g) => { touch.push(a); a += g; });
  const verts = gaps.map((g, i) => {
    const mid = touch[i] + g / 2;
    const [x, y] = polar(cx, cy, r / Math.cos(toRad(g / 2)), mid);
    return { x, y, t: r * Math.tan(toRad(g / 2)) };
  });
  return { touch: touch.map((ang) => polar(cx, cy, r, ang)), verts };
}

const PAIR_COLORS = [AMBER, SKY, PINK, GREEN];

export function Class10TangentShapesStoryWidget({ visual, onInteract }) {
  const [s, update] = useSceneState({ mode: 'quad', g1: 90, g2: 80, g3: 100, spin: 0, moved: false, task: null }, visual);
  const mode = ['quad', 'triangle', 'concentric'].includes(s.mode) ? s.mode : 'quad';
  const g3 = num(s.g3, 60, 120, 100);
  const g1 = num(s.g1, 60, 120, 90);
  const g2 = num(s.g2, Math.max(60, 240 - g1 - g3), Math.min(120, 300 - g1 - g3), 80);
  const t1 = useTween(g1, 700);
  const t2 = useTween(g2, 700);
  const spin = num(s.spin, -60, 60, 0);
  const tspin = useTween(spin, 700);
  const task = s.task && s.task.kind ? s.task : null;
  const done = !!task && s.moved && mode === task.kind;
  useDone(done, onInteract);
  const cx = 200;
  const cy = 180;
  const scale = 20; // px per cm

  let picture;
  let readouts = null;
  let controls = null;
  if (mode === 'quad') {
    const r = 80;
    const gaps = [t1, t2, g3, 360 - t1 - t2 - g3];
    const { touch, verts } = tangentPolygon(cx, cy, r, 45, gaps);
    // vertex i sits between touch i and touch i+1; side (i, i+1) = t_i + t_{i+1}
    const names = ['A', 'B', 'C', 'D'];
    const len = verts.map((v) => v.t / scale);
    const side = (i) => len[i] + len[(i + 1) % 4];
    const sumA = side(0) + side(2);
    const sumB = side(1) + side(3);
    picture = (
      <>
        <circle cx={cx} cy={cy} r={r} fill="#0f172a" stroke={INK} strokeWidth="2.5" />
        {verts.map((v, i) => {
          const a = touch[i];
          const b = touch[(i + 1) % 4];
          return (
            <g key={i}>
              <line x1={v.x} y1={v.y} x2={a[0]} y2={a[1]} stroke={PAIR_COLORS[i]} strokeWidth="5" strokeLinecap="round" />
              <line x1={v.x} y1={v.y} x2={b[0]} y2={b[1]} stroke={PAIR_COLORS[i]} strokeWidth="5" strokeLinecap="round" />
            </g>
          );
        })}
        {touch.map(([x, y], i) => <circle key={`t${i}`} cx={x} cy={y} r="4" fill={INK} />)}
        {verts.map((v, i) => {
          const dx = v.x - cx;
          const dy = v.y - cy;
          const L = Math.hypot(dx, dy);
          return <Txt key={`n${i}`} x={v.x + (dx / L) * 18} y={v.y + (dy / L) * 18 + 6} anchor="middle" color={PAIR_COLORS[i]} size={18}>{names[i]}</Txt>;
        })}
        <Txt x={505} y={70} anchor="middle" color="#94a3b8" size={13}>Same colour = equal</Txt>
        <Txt x={505} y={88} anchor="middle" color="#94a3b8" size={13}>tangents from a vertex</Txt>
        <Txt x={505} y={150} anchor="middle" color={AMBER} size={16} mono>AB + CD</Txt>
        <Txt x={505} y={175} anchor="middle" color={AMBER} size={20} mono>= {sumA.toFixed(2)}</Txt>
        <Txt x={505} y={225} anchor="middle" color={SKY} size={16} mono>AD + BC</Txt>
        <Txt x={505} y={250} anchor="middle" color={SKY} size={20} mono>= {sumB.toFixed(2)}</Txt>
        <Txt x={505} y={300} anchor="middle" color={GREEN} size={15}>Always equal!</Txt>
      </>
    );
    readouts = (
      <div className="flex flex-wrap gap-2">
        {[0, 1, 2, 3].map((i) => <Readout key={i} label={`${names[i]}${names[(i + 1) % 4]}`} value={`${side(i).toFixed(2)}`} tone="text-slate-200" />)}
      </div>
    );
    controls = (
      <div className="grid sm:grid-cols-2 gap-3">
        <Slider label="Reshape: corner A" value={g1} min={Math.max(60, 240 - g2 - g3)} max={Math.min(120, 300 - g2 - g3)} step={5} onChange={(v) => update({ g1: v, moved: true })} />
        <Slider label="Reshape: corner B" value={g2} min={Math.max(60, 240 - g1 - g3)} max={Math.min(120, 300 - g1 - g3)} step={5} onChange={(v) => update({ g2: v, moved: true })} tone="text-sky-300" />
      </div>
    );
  } else if (mode === 'triangle') {
    // NCERT Ex 10.2 Q12 style: r = 4 cm, BD = 8, DC = 6, AF = AE = 7
    const r = 17 * 4;
    const T = [7, 8, 6]; // tangent lengths at A, B, C
    const gaps = T.map((x) => (2 * Math.atan(x / 4) * 180) / Math.PI);
    const { touch, verts } = tangentPolygon(cx, cy - 10, r, -90 - gaps[1], [gaps[1], gaps[2], gaps[0]]);
    const names = ['B', 'C', 'A'];
    const tl = [8, 6, 7];
    picture = (
      <>
        <circle cx={cx} cy={cy - 10} r={r} fill="#0f172a" stroke={INK} strokeWidth="2.5" />
        {verts.map((v, i) => {
          const a = touch[i];
          const b = touch[(i + 1) % 3];
          return (
            <g key={i}>
              <line x1={v.x} y1={v.y} x2={a[0]} y2={a[1]} stroke={PAIR_COLORS[i]} strokeWidth="5" strokeLinecap="round" />
              <line x1={v.x} y1={v.y} x2={b[0]} y2={b[1]} stroke={PAIR_COLORS[i]} strokeWidth="5" strokeLinecap="round" />
              <Txt x={(v.x + a[0]) / 2 + (v.x + a[0] < 2 * cx ? -18 : 8)} y={(v.y + a[1]) / 2} color={PAIR_COLORS[i]} size={14} mono>{tl[i]}</Txt>
              <Txt x={(v.x + b[0]) / 2 + (v.x + b[0] < 2 * cx ? -18 : 8)} y={(v.y + b[1]) / 2 + 14} color={PAIR_COLORS[i]} size={14} mono>{tl[i]}</Txt>
            </g>
          );
        })}
        {verts.map((v, i) => {
          const dx = v.x - cx;
          const dy = v.y - (cy - 10);
          const L = Math.hypot(dx, dy);
          return <Txt key={`n${i}`} x={v.x + (dx / L) * 16} y={v.y + (dy / L) * 16 + 6} anchor="middle" color={PAIR_COLORS[i]} size={18}>{names[i]}</Txt>;
        })}
        <Txt x={500} y={80} anchor="middle" color="#94a3b8" size={13}>Incircle, radius 4 cm</Txt>
        <Txt x={500} y={130} anchor="middle" color={AMBER} size={17} mono>BC = 8 + 6 = 14</Txt>
        <Txt x={500} y={170} anchor="middle" color={PINK} size={17} mono>AB = 7 + 8 = 15</Txt>
        <Txt x={500} y={210} anchor="middle" color={SKY} size={17} mono>AC = 7 + 6 = 13</Txt>
        <Txt x={500} y={270} anchor="middle" color="#94a3b8" size={13}>Each corner sends out</Txt>
        <Txt x={500} y={288} anchor="middle" color="#94a3b8" size={13}>two equal tangents</Txt>
      </>
    );
  } else {
    const r1 = 3 * 30;
    const r2 = 5 * 30;
    const ang = -90 + tspin;
    const [tx, ty] = polar(cx, cy, r1, ang);
    const ux = Math.cos(toRad(ang + 90));
    const uy = -Math.sin(toRad(ang + 90));
    const half = 4 * 30;
    const ax = tx - ux * half;
    const ay = ty - uy * half;
    const bx = tx + ux * half;
    const by = ty + uy * half;
    picture = (
      <>
        <circle cx={cx} cy={cy} r={r2} fill="none" stroke={INK} strokeWidth="2.5" />
        <circle cx={cx} cy={cy} r={r1} fill="#0f172a" stroke={SKY} strokeWidth="2.5" />
        <line x1={ax} y1={ay} x2={tx} y2={ty} stroke={AMBER} strokeWidth="5" strokeLinecap="round" />
        <line x1={tx} y1={ty} x2={bx} y2={by} stroke={GREEN} strokeWidth="5" strokeLinecap="round" />
        <line x1={cx} y1={cy} x2={tx} y2={ty} stroke={SKY} strokeWidth="3" />
        <line x1={cx} y1={cy} x2={bx} y2={by} stroke={PURPLE} strokeWidth="2.5" strokeDasharray="6 5" />
        <RightAngleMark cx={tx} cy={ty} deg={ang + 180} size={13} color={AMBER} />
        <Dot x={cx} y={cy} label="O" color={INK} dx={-22} dy={6} r={4} />
        <Dot x={tx} y={ty} label="P" color={SKY} dx={-6} dy={-12} r={5} />
        <Dot x={ax} y={ay} label="A" color={AMBER} dx={-20} dy={-6} r={5} />
        <Dot x={bx} y={by} label="B" color={GREEN} dx={8} dy={-6} r={5} />
        <Txt x={500} y={70} anchor="middle" color={SKY} size={15} mono>OP = 3 cm</Txt>
        <Txt x={500} y={98} anchor="middle" color={PURPLE} size={15} mono>OB = 5 cm</Txt>
        <Txt x={500} y={150} anchor="middle" color="#cbd5e1" size={15} mono>PB² = 25 − 9 = 16</Txt>
        <Txt x={500} y={180} anchor="middle" color={GREEN} size={15} mono>PB = 4 = AP</Txt>
        <Txt x={500} y={225} anchor="middle" color={AMBER} size={20} mono>AB = 8 cm</Txt>
        <Txt x={500} y={280} anchor="middle" color="#94a3b8" size={13}>The chord is bisected</Txt>
        <Txt x={500} y={298} anchor="middle" color="#94a3b8" size={13}>at the point of contact</Txt>
      </>
    );
    controls = <Slider label="Turn the chord around the circles" value={spin} min={-60} max={60} step={5} onChange={(v) => update({ spin: v, moved: true })} />;
  }

  return (
    <StoryStage
      eyebrow="Visualizer · Shapes around a circle"
      title={mode === 'quad' ? 'Quadrilateral around a circle: AB + CD = AD + BC' : mode === 'triangle' ? 'Triangle around a circle' : 'Chord of the big circle touching the small one'}
      footer={
        <div className="space-y-3">
          <ModePills value={mode} onChange={(m) => update({ mode: m })} options={[{ value: 'quad', label: 'Quadrilateral' }, { value: 'triangle', label: 'Triangle' }, { value: 'concentric', label: 'Concentric circles' }]} />
          {controls}
          {readouts}
          {task && <TaskBanner text={task.kind === 'quad' ? 'Your turn: reshape the quadrilateral and watch the two sums.' : 'Your turn: turn the chord and check AB stays 8 cm.'} done={done} />}
        </div>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto select-none">
        <rect width={W} height={H} fill="#020617" />
        <line x1="420" y1="20" x2="420" y2="340" stroke="#1e293b" strokeWidth="2" />
        <g key={mode} style={{ animation: 'ciFadeIn 500ms ease both' }}>{picture}</g>
        <style>{FADE}</style>
      </svg>
    </StoryStage>
  );
}


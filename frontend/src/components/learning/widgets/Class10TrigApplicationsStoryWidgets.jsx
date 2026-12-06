import React, { useEffect, useRef } from 'react';
import {
  StoryStage, ModePills, Readout, useTween, useSceneState, useSvgDrag, TaskBanner, Reveal,
  arcPath, polar, Arrowhead, Dot, RightAngleMark,
  INK, AMBER, SKY, GREEN, PINK, PURPLE, RED,
} from '../engine/storyKit';

// Class 10 · Some Applications of Trigonometry — scene-driven story widgets.
// Angles of elevation and depression, one and two triangle height and distance problems.

const W = 600;
const H = 360;
const GY = 300; // ground level
const R3 = Math.sqrt(3);
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const num = (v, lo, hi, dflt) => {
  const n = Number(v);
  return Number.isFinite(n) ? clamp(n, lo, hi) : dflt;
};
const deg = (rad) => (rad * 180) / Math.PI;
const fmt = (v, dp = 2) => (Math.abs(v - Math.round(v)) < 0.005 ? String(Math.round(v)) : v.toFixed(dp));
const TAN = { 30: '1/√3', 45: '1', 60: '√3' };
const SIN = { 30: '1/2', 45: '1/√2', 60: '√3/2' };
const FADE = '@keyframes taFadeIn { from { opacity: 0; transform: translateY(6px) } to { opacity: 1; transform: none } }';

function useDone(done, onInteract) {
  useEffect(() => {
    if (done) onInteract?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done]);
}

function Slider({ label, value, min, max, step = 1, onChange, tone = 'text-amber-300', unit = '' }) {
  return (
    <label className="block text-xs text-slate-400">
      {label}: <span className={`${tone} font-mono font-bold`}>{value}{unit}</span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(+e.target.value)} className="w-full accent-amber-400" />
    </label>
  );
}

function Txt({ x, y, children, color = INK, size = 15, anchor = 'start', weight = 800, mono, rotate }) {
  return (
    <text x={x} y={y} fill={color} fontSize={size} fontWeight={weight} textAnchor={anchor}
      fontFamily={mono ? 'monospace' : 'sans-serif'} transform={rotate ? `rotate(${rotate} ${x} ${y})` : undefined}>
      {children}
    </text>
  );
}

function Sky() {
  return (
    <>
      <defs>
        <linearGradient id="taSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0b1530" />
          <stop offset="1" stopColor="#020617" />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill="url(#taSky)" />
    </>
  );
}

function Ground({ y = GY, color = '#14532d' }) {
  return (
    <>
      <rect x="0" y={y} width={W} height={H - y} fill={color} opacity="0.55" />
      <line x1="0" y1={y} x2={W} y2={y} stroke="#64748b" strokeWidth="2" />
    </>
  );
}

// Small standing person; (x, y) is the feet, eye at y - h
function Person({ x, y, h = 34, color = SKY }) {
  return (
    <g>
      <circle cx={x} cy={y - h} r={h * 0.16} fill={color} />
      <line x1={x} y1={y - h + h * 0.16} x2={x} y2={y - h * 0.4} stroke={color} strokeWidth="3" strokeLinecap="round" />
      <line x1={x} y1={y - h * 0.4} x2={x - h * 0.18} y2={y} stroke={color} strokeWidth="3" strokeLinecap="round" />
      <line x1={x} y1={y - h * 0.4} x2={x + h * 0.18} y2={y} stroke={color} strokeWidth="3" strokeLinecap="round" />
      <line x1={x - h * 0.22} y1={y - h * 0.65} x2={x + h * 0.22} y2={y - h * 0.65} stroke={color} strokeWidth="3" strokeLinecap="round" />
    </g>
  );
}

// A lattice tower from (x, y) at the foot to topY
function Tower({ x, topY, y = GY, color = '#94a3b8', lamp }) {
  const hgt = y - topY;
  const n = Math.max(1, Math.floor(hgt / 22));
  return (
    <g>
      <line x1={x - 9} y1={y} x2={x - 3} y2={topY} stroke={color} strokeWidth="3" />
      <line x1={x + 9} y1={y} x2={x + 3} y2={topY} stroke={color} strokeWidth="3" />
      {Array.from({ length: n }, (_, i) => {
        const y0 = y - (i * hgt) / n;
        const y1 = y - ((i + 1) * hgt) / n;
        const w0 = 9 - (6 * i) / n;
        const w1 = 9 - (6 * (i + 1)) / n;
        return <line key={i} x1={x - w0} y1={y0} x2={x + w1} y2={y1} stroke={color} strokeWidth="1.2" opacity="0.7" />;
      })}
      {lamp && <rect x={x - 16} y={topY - 12} width="32" height="12" rx="3" fill={AMBER} />}
      {lamp && <circle cx={x} cy={topY - 6} r="22" fill={AMBER} opacity="0.15" />}
    </g>
  );
}

function AngleArc({ x, y, r = 46, from, to, color = GREEN, label, labelR }) {
  const mid = (from + to) / 2;
  const [lx, ly] = polar(x, y, labelR || r + 20, mid);
  return (
    <g>
      <path d={arcPath(x, y, r, from, to)} fill="none" stroke={color} strokeWidth="3" />
      {label && <Txt x={lx} y={ly + 5} color={color} size={15} anchor="middle" mono>{label}</Txt>}
    </g>
  );
}

// Dimension bracket with a centred label (horizontal or vertical)
function Dim({ x1, y1, x2, y2, label, color = '#cbd5e1', offset = 0 }) {
  const vertical = Math.abs(x1 - x2) < 1;
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth="1.5" strokeDasharray="4 3" />
      {vertical
        ? <Txt x={mx + 8 + offset} y={my + 5} color={color} size={14} mono>{label}</Txt>
        : <Txt x={mx} y={my + 18 + offset} color={color} size={14} anchor="middle" mono>{label}</Txt>}
    </g>
  );
}

// ─── WIDGET 1: Line of sight and angle of elevation (stadium floodlight) ───
export function Class10TrigAppElevationWidget({ visual, onInteract }) {
  const [s, update] = useSceneState({ mode: 'elevation', h: 30, d: 60, showHorizontal: false, showTan: false, task: null }, visual);
  const mode = s.mode === 'sight' ? 'sight' : 'elevation';
  const h = num(s.h, 10, 60, 30);
  const d = num(s.d, 5, 105, 60);
  const SC = 4;
  const TX = 490;
  const dT = useTween(d, 800);
  const hT = useTween(h, 800);
  const ox = TX - dT * SC;
  const topY = GY - hT * SC;
  const angleNow = deg(Math.atan2(hT, dT));
  const angle = deg(Math.atan2(h, d));
  const svgRef = useRef(null);
  const drag = useSvgDrag(svgRef, (x) => update({ d: clamp(Math.round((TX - x) / SC), 5, 105) }));
  const task = s.task && s.task.angle ? s.task : null;
  const done = !!task && Math.round(angle) === task.angle && Math.abs(angle - task.angle) < 0.5;
  useDone(done, onInteract);
  const showH = mode === 'elevation' || s.showHorizontal;
  const losAngle = Math.atan2(GY - topY, TX - ox);
  const [mx, my] = [(ox + TX) / 2, (GY + topY) / 2];

  return (
    <StoryStage
      eyebrow="Visualizer · Angle of elevation"
      title={mode === 'sight' ? 'The line of sight' : `Angle of elevation ≈ ${angle.toFixed(1)}°`}
      footer={
        <div className="space-y-3">
          <ModePills value={mode} onChange={(m) => update({ mode: m })} options={[{ value: 'sight', label: 'Line of sight' }, { value: 'elevation', label: 'Angle of elevation' }]} />
          <div className="grid sm:grid-cols-2 gap-3">
            <Slider label="Tower height" value={h} min={10} max={60} unit=" m" onChange={(v) => update({ h: v })} />
            <Slider label="Distance from the foot" value={Math.round(d)} min={5} max={105} unit=" m" onChange={(v) => update({ d: v })} tone="text-sky-300" />
          </div>
          <div className="flex flex-wrap gap-2 items-center">
            <Readout label="Elevation" value={`${angle.toFixed(1)}°`} />
            <Readout label="tan = h / d" value={(h / d).toFixed(3)} tone="text-amber-300" />
            <span className="text-sm text-slate-300">Drag the observer along the ground.</span>
          </div>
          {task && <TaskBanner text={`Your turn: make the angle of elevation exactly ${task.angle}°.`} done={done} />}
        </div>
      }
    >
      <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} className="w-full h-auto select-none touch-none">
        <Sky />
        {[60, 130, 210, 330, 420].map((x, i) => <circle key={x} cx={x} cy={30 + (i % 3) * 18} r="1.5" fill="#e2e8f0" opacity="0.6" />)}
        <Ground />
        <Tower x={TX} topY={topY} lamp />
        <Dot x={TX} y={topY} color={AMBER} r={5} />
        <Reveal show={showH}>
          <line x1={ox} y1={GY - 2} x2={585} y2={GY - 2} stroke={SKY} strokeWidth="3" strokeDasharray="8 5" />
          <Txt x={585} y={GY + 22} color={SKY} size={13} anchor="end">horizontal</Txt>
        </Reveal>
        <line x1={ox} y1={GY} x2={TX} y2={topY} stroke={AMBER} strokeWidth="3" />
        <Arrowhead x={TX} y={topY} deg={deg(losAngle)} color={AMBER} />
        <Txt x={mx - 14} y={my - 12} color={AMBER} size={14} anchor="middle" rotate={-deg(losAngle)}>line of sight</Txt>
        <Reveal show={mode === 'elevation'}>
          <AngleArc x={ox} y={GY} r={44} from={0} to={angleNow} color={GREEN} label={`${angleNow.toFixed(0)}°`} labelR={66} />
        </Reveal>
        <Reveal show={!!s.showTan}>
          <RightAngleMark cx={TX} cy={GY} deg={90} size={16} />
          <Dim x1={TX + 30} y1={GY} x2={TX + 30} y2={topY} label={`h ${fmt(h)} m`} color={AMBER} offset={-10} />
          <Dim x1={ox} y1={GY + 12} x2={TX} y2={GY + 12} label={`d ${fmt(d)} m`} color={SKY} />
          <Txt x={20} y={36} color={INK} size={17} mono>{`tan θ = h / d = ${fmt(h)} / ${fmt(d)} = ${(h / d).toFixed(3)}`}</Txt>
        </Reveal>
        <g {...drag} style={{ cursor: 'ew-resize' }}>
          <rect x={ox - 26} y={GY - 52} width="52" height="60" fill="transparent" />
          <Person x={ox - 12} y={GY} h={40} color={SKY} />
          <Dot x={ox} y={GY} color={SKY} r={6} label="O" dx={-4} dy={26} pulse={!!task && !done} />
        </g>
        <Txt x={20} y={H - 12} color="#94a3b8" size={12} weight={600}>Eye taken at ground level (O).</Txt>
      </svg>
    </StoryStage>
  );
}

// ─── WIDGET 2: Angle of depression (signal cabin) and the alternate-angle link ───
export function Class10TrigAppDepressionWidget({ visual, onInteract }) {
  const [s, update] = useSceneState({ h: 20, d: 60, showAlt: false, task: null }, visual);
  const h = num(s.h, 5, 40, 20);
  const d = num(s.d, 5, 95, 60);
  const SC = 5;
  const CX = 90;
  const hT = useTween(h, 800);
  const dT = useTween(d, 800);
  const py = GY - hT * SC;
  const ex = CX + dT * SC;
  const depNow = deg(Math.atan2(hT, dT));
  const dep = deg(Math.atan2(h, d));
  const svgRef = useRef(null);
  const drag = useSvgDrag(svgRef, (x) => update({ d: clamp(Math.round((x - CX) / SC), 5, 95) }));
  const task = s.task && s.task.angle ? s.task : null;
  const done = !!task && Math.abs(dep - task.angle) < 0.5;
  useDone(done, onInteract);

  return (
    <StoryStage
      eyebrow="Visualizer · Angle of depression"
      title={`Looking down at ${dep.toFixed(1)}°`}
      accent="text-pink-400"
      footer={
        <div className="space-y-3">
          <div className="grid sm:grid-cols-2 gap-3">
            <Slider label="Cabin window height" value={h} min={5} max={40} unit=" m" onChange={(v) => update({ h: v })} />
            <Slider label="Engine distance from the foot" value={Math.round(d)} min={5} max={95} unit=" m" onChange={(v) => update({ d: v })} tone="text-sky-300" />
          </div>
          <div className="flex flex-wrap gap-2 items-center">
            <Readout label="Depression at P" value={`${dep.toFixed(1)}°`} tone="text-pink-300" />
            <Readout label="Elevation at E" value={`${dep.toFixed(1)}°`} />
            <Readout label="d = h ÷ tan" value={`${fmt(d)} m`} tone="text-sky-300" />
            <button onClick={() => update({ showAlt: !s.showAlt })} className="px-3 py-1.5 rounded-full text-xs font-bold border border-slate-600 text-slate-200 hover:border-slate-400">
              {s.showAlt ? 'Hide' : 'Show'} alternate angle
            </button>
          </div>
          {task && <TaskBanner text={`Your turn: drag the engine until the angle of depression is ${task.angle}°.`} done={done} />}
        </div>
      }
    >
      <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} className="w-full h-auto select-none touch-none">
        <Sky />
        <Ground color="#292524" />
        {Array.from({ length: 34 }, (_, i) => <rect key={i} x={i * 18} y={GY + 4} width="6" height="14" fill="#57534e" />)}
        <line x1="0" y1={GY + 6} x2={W} y2={GY + 6} stroke="#a8a29e" strokeWidth="2" />
        <line x1="0" y1={GY + 16} x2={W} y2={GY + 16} stroke="#a8a29e" strokeWidth="2" />
        {/* signal cabin */}
        <rect x={CX - 46} y={py - 6} width="46" height={GY - py + 6} fill="#334155" stroke="#64748b" />
        <rect x={CX - 38} y={py + 2} width="30" height="18" fill={AMBER} opacity="0.5" />
        <rect x={CX - 52} y={py - 14} width="58" height="8" fill="#7c2d12" />
        <Dot x={CX} y={py} color={PINK} r={6} label="P" dx={-28} dy={-12} />
        {/* horizontal through the eye */}
        <line x1={CX} y1={py} x2={585} y2={py} stroke={SKY} strokeWidth="3" strokeDasharray="8 5" />
        <Txt x={585} y={py - 10} color={SKY} size={13} anchor="end">horizontal through the eye</Txt>
        {/* line of sight */}
        <line x1={CX} y1={py} x2={ex} y2={GY} stroke={AMBER} strokeWidth="3" />
        <AngleArc x={CX} y={py} r={56} from={-depNow} to={0} color={PINK} label={`${depNow.toFixed(0)}°`} labelR={80} />
        <Reveal show={!!s.showAlt}>
          <AngleArc x={ex} y={GY} r={56} from={180 - depNow} to={180} color={GREEN} label={`${depNow.toFixed(0)}°`} labelR={80} />
          <Txt x={300} y={30} color={GREEN} size={15} anchor="middle">Parallel lines + transversal: alternate angles are equal</Txt>
          {[200, 470].map((x) => <Txt key={x} x={x} y={py + 5} color={SKY} size={16} anchor="middle">{'>>'}</Txt>)}
          {[200, 470].map((x) => <Txt key={`g${x}`} x={x} y={GY - 4} color={SKY} size={16} anchor="middle">{'>>'}</Txt>)}
          <RightAngleMark cx={CX} cy={GY} deg={0} size={14} />
          <Dim x1={CX + 14} y1={py} x2={CX + 14} y2={GY} label={`${fmt(h)} m`} color={INK} offset={-2} />
        </Reveal>
        {/* engine */}
        <g {...drag} style={{ cursor: 'ew-resize' }}>
          <rect x={ex - 8} y={GY - 34} width="60" height="30" rx="5" fill="#b91c1c" />
          <rect x={ex - 8} y={GY - 48} width="22" height="16" fill="#7f1d1d" />
          <circle cx={ex + 2} cy={GY - 3} r="6" fill="#1f2937" stroke="#9ca3af" />
          <circle cx={ex + 40} cy={GY - 3} r="6" fill="#1f2937" stroke="#9ca3af" />
          <Dot x={ex} y={GY} color={GREEN} r={5} label="E" dx={-4} dy={34} pulse={!!task && !done} />
        </g>
      </svg>
    </StoryStage>
  );
}

// ─── WIDGET 3: One triangle solver: find height, distance, or kite string ───
export function Class10TrigAppSolverWidget({ visual, onInteract }) {
  const [s, update] = useSceneState({ mode: 'height', angle: 60, given: 15, step: 3, task: null }, visual);
  const mode = ['height', 'distance', 'kite'].includes(s.mode) ? s.mode : 'height';
  const angle = [30, 45, 60].includes(Number(s.angle)) ? Number(s.angle) : 60;
  const given = num(s.given, 1, 100, 15);
  const step = clamp(Math.round(Number(s.step)) || 0, 0, 3);
  const t = Math.tan((angle * Math.PI) / 180);
  const sn = Math.sin((angle * Math.PI) / 180);
  const hgt = mode === 'height' ? given * t : given;
  const dist = mode === 'height' ? given : given / t;
  const len = hgt / sn;
  const sc = Math.min(280 / dist, 190 / hgt);
  const dpx = useTween(dist * sc, 800);
  const hpx = useTween(hgt * sc, 800);
  const OX = 50;
  const BY = 240;
  const fx = OX + dpx;
  const ty = BY - hpx;
  const angNow = deg(Math.atan2(hpx, dpx));
  const task = s.task && s.task.angle ? s.task : null;
  const done = !!task && angle === task.angle && (!task.mode || mode === task.mode);
  useDone(done, onInteract);

  const steps = {
    height: ['tan θ = h / d   (height and distance)', `tan ${angle}° = h / ${fmt(given)}`, `h = ${fmt(given)} × ${TAN[angle]} ≈ ${hgt.toFixed(2)} m`],
    distance: ['tan θ = h / d   (height and distance)', `tan ${angle}° = ${fmt(given)} / d`, `d = ${fmt(given)} ÷ ${TAN[angle]} ≈ ${dist.toFixed(2)} m`],
    kite: ['sin θ = h / l   (height and string)', `sin ${angle}° = ${fmt(given)} / l`, `l = ${fmt(given)} ÷ ${SIN[angle]} ≈ ${len.toFixed(2)} m`],
  }[mode];
  const answer = mode === 'height' ? `h ≈ ${hgt.toFixed(2)} m` : mode === 'distance' ? `d ≈ ${dist.toFixed(2)} m` : `l ≈ ${len.toFixed(2)} m`;

  return (
    <StoryStage
      eyebrow="Visualizer · One right triangle"
      title={mode === 'kite' ? 'How long is the kite string?' : mode === 'distance' ? 'How far away am I?' : 'How tall is it?'}
      footer={
        <div className="space-y-3">
          <style>{FADE}</style>
          <ModePills value={mode} onChange={(m) => update({ mode: m, given: m === 'height' ? 15 : m === 'distance' ? 10 : 60 })} options={[{ value: 'height', label: 'Find height (tan)' }, { value: 'distance', label: 'Find distance (tan)' }, { value: 'kite', label: 'Kite string (sin)' }]} />
          <div className="flex flex-wrap gap-2 items-center">
            <span className="text-xs text-slate-400 font-bold">Angle:</span>
            <ModePills value={angle} onChange={(a) => update({ angle: a })} options={[30, 45, 60].map((a) => ({ value: a, label: `${a}°` }))} />
            <button onClick={() => update({ step: step >= 3 ? 0 : step + 1 })} className="px-3 py-1.5 rounded-full text-xs font-bold border border-emerald-500 text-emerald-300 hover:bg-emerald-500/10">
              {step >= 3 ? 'Start again' : 'Show next step'}
            </button>
          </div>
          <Slider label={mode === 'height' ? 'Known distance' : 'Known height'} value={given} min={5} max={100} unit=" m" onChange={(v) => update({ given: v })} tone="text-sky-300" />
          {task && <TaskBanner text={`Your turn: choose ${task.angle}° on the ${task.mode || 'triangle'}.`} done={done} />}
        </div>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto select-none">
        <Sky />
        <rect x="0" y={BY} width={420} height="6" fill="#334155" />
        {/* object */}
        {mode === 'kite' ? (
          <g>
            <line x1={OX} y1={BY} x2={fx} y2={ty} stroke={INK} strokeWidth="2" />
            <polygon points={`${fx},${ty - 16} ${fx + 12},${ty} ${fx},${ty + 16} ${fx - 12},${ty}`} fill={PINK} />
            <path d={`M ${fx} ${ty + 16} q 8 14 -4 26 q -10 12 4 24`} fill="none" stroke={PINK} strokeWidth="2" />
            <line x1={fx} y1={ty} x2={fx} y2={BY} stroke={AMBER} strokeWidth="2" strokeDasharray="6 4" />
          </g>
        ) : mode === 'height' ? (
          <g>
            <rect x={fx - 5} y={ty + 26} width="10" height={Math.max(0, BY - ty - 26)} fill="#64748b" />
            <rect x={fx - 26} y={ty} width="52" height="28" rx="6" fill="#0ea5e9" opacity="0.8" />
            <line x1={OX} y1={BY} x2={fx} y2={ty} stroke={AMBER} strokeWidth="3" />
          </g>
        ) : (
          <g>
            <rect x={fx - 4} y={ty} width="8" height={BY - ty} fill="#94a3b8" />
            <line x1={OX} y1={BY} x2={fx} y2={ty} stroke={AMBER} strokeWidth="3" />
          </g>
        )}
        <RightAngleMark cx={fx} cy={BY} deg={90} size={14} />
        <AngleArc x={OX} y={BY} r={40} from={0} to={angNow} color={GREEN} label={`${angle}°`} labelR={62} />
        <Dot x={OX} y={BY} color={SKY} r={5} />
        {/* side labels */}
        <Txt x={(OX + fx) / 2} y={BY + 26} color={SKY} size={14} anchor="middle" mono>{mode === 'height' ? `d = ${fmt(given)} m` : 'd = ?'}</Txt>
        <Txt x={fx + 16} y={(BY + ty) / 2} color={AMBER} size={14} mono>{mode === 'height' ? 'h = ?' : `h = ${fmt(given)} m`}</Txt>
        {mode === 'kite' && <Txt x={(OX + fx) / 2 - 30} y={(BY + ty) / 2 - 10} color={PINK} size={14} anchor="middle" mono>l = ?</Txt>}
        {/* readouts on the right */}
        <rect x="440" y="40" width="145" height="150" rx="12" fill="#0f172a" stroke="#334155" />
        <Txt x={512} y={66} color="#94a3b8" size={12} anchor="middle">ratio values</Txt>
        <Txt x={512} y={94} color={INK} size={14} anchor="middle" mono>{`tan ${angle}° = ${TAN[angle]}`}</Txt>
        <Txt x={512} y={120} color={INK} size={14} anchor="middle" mono>{`sin ${angle}° = ${SIN[angle]}`}</Txt>
        <Txt x={512} y={146} color="#94a3b8" size={12} anchor="middle">√3 ≈ 1.732</Txt>
        <Txt x={512} y={176} color={GREEN} size={15} anchor="middle" mono>{step >= 3 ? answer : '…'}</Txt>
        {/* working */}
        {steps.map((line, i) => (
          i < step && (
            <text key={`${mode}-${angle}-${i}`} x={30} y={286 + i * 26} fill={i === 2 ? GREEN : INK} fontSize="16" fontWeight="800" fontFamily="monospace"
              style={{ animation: `taFadeIn 500ms ease ${i * 150}ms both` }}>{`${i + 1}. ${line}`}</text>
          )
        ))}
      </svg>
    </StoryStage>
  );
}

// ─── WIDGET 4: Observer height, flagstaff, building and tower (two triangles from one point) ───
const TWO_ANGLE_STEPS = {
  eye: ['Draw the horizontal from the eye (1.5 m up).', 'Above the eye: tan 45° = x / 28.5', 'x = 28.5 × 1 = 28.5 m', 'Chimney = 28.5 + 1.5 = 30 m'],
  flag: ['Two lines of sight from P, one base d.', 'tan 45° = 10 / d, so d = 10 m', 'tan 60° = H / 10, H = 10√3 ≈ 17.32', 'Flagstaff = 17.32 − 10 = 7.32 m'],
  bt: ['Horizontal from A cuts the tower.', 'Lower part = building = 7 m; d = 7 m', 'Upper part = 7 tan 60° = 7√3 m', 'Tower = 7 + 7√3 ≈ 19.12 m'],
};

export function Class10TrigAppTwoAnglesWidget({ visual }) {
  const [s, update] = useSceneState({ mode: 'eye', step: 0 }, visual);
  const mode = ['eye', 'flag', 'bt'].includes(s.mode) ? s.mode : 'eye';
  const step = clamp(Math.round(Number(s.step)) || 0, 0, 3);
  const lines = TWO_ANGLE_STEPS[mode];

  let pic;
  if (mode === 'eye') {
    const ex = 110; const ey = 250; const cx = 310; const ty = 50;
    pic = (
      <g key="eye">
        <rect x={cx} y={ty} width="34" height={GY - ty} fill="#7c2d12" stroke="#9a3412" />
        <circle cx={cx + 17} cy={ty - 14} r="10" fill="#94a3b8" opacity="0.3" />
        <Person x={ex} y={GY} h={GY - ey} color={SKY} />
        <Dot x={ex} y={ey} color={SKY} r={5} />
        <line x1={ex} y1={ey} x2={cx} y2={ty} stroke={AMBER} strokeWidth="3" />
        <Reveal show={step >= 1}>
          <line x1={ex} y1={ey} x2={cx} y2={ey} stroke={SKY} strokeWidth="2.5" strokeDasharray="7 5" />
          <Dim x1={cx + 44} y1={ey} x2={cx + 44} y2={GY} label="1.5 m" color={PINK} />
          <Dim x1={cx + 44} y1={ty} x2={cx + 44} y2={ey} label="x" color={AMBER} />
          <RightAngleMark cx={cx} cy={ey} deg={90} size={12} />
        </Reveal>
        <AngleArc x={ex} y={ey} r={44} from={0} to={45} label="45°" labelR={66} />
        <Dim x1={ex} y1={GY + 14} x2={cx} y2={GY + 14} label="28.5 m" color={SKY} />
      </g>
    );
  } else if (mode === 'flag') {
    const P = 100; const C = 250; const by = GY - 150; const fy = GY - 260;
    pic = (
      <g key="flag">
        <rect x={C} y={by} width="70" height={GY - by} fill="#334155" stroke="#64748b" />
        <rect x={C + 12} y={by + 20} width="46" height="24" fill={AMBER} opacity="0.4" />
        <Txt x={C + 35} y={by + 70} color={INK} size={12} anchor="middle">SHOP</Txt>
        <line x1={C} y1={by} x2={C} y2={fy} stroke={INK} strokeWidth="4" />
        <polygon points={`${C},${fy} ${C + 34},${fy + 10} ${C},${fy + 20}`} fill={PINK} />
        <line x1={P} y1={GY} x2={C} y2={by} stroke={SKY} strokeWidth="3" />
        <AngleArc x={P} y={GY} r={40} from={0} to={45} color={SKY} label="45°" labelR={58} />
        <Reveal show={step >= 2}>
          <line x1={P} y1={GY} x2={C} y2={fy} stroke={GREEN} strokeWidth="3" />
          <AngleArc x={P} y={GY} r={70} from={45} to={60} color={GREEN} label="60°" labelR={92} />
          <Dim x1={C - 26} y1={fy} x2={C - 26} y2={GY} label="" color={GREEN} />
          <Txt x={C - 34} y={(fy + GY) / 2 + 30} color={GREEN} size={13} anchor="end" mono>H</Txt>
        </Reveal>
        <Dot x={P} y={GY} color={SKY} r={5} label="P" dx={-6} dy={24} />
        <Dim x1={C + 80} y1={by} x2={C + 80} y2={GY} label="10 m" color={INK} />
        <Reveal show={step >= 3}>
          <Dim x1={C + 80} y1={fy} x2={C + 80} y2={by} label="7.32 m" color={PINK} />
        </Reveal>
        <Dim x1={P} y1={GY + 14} x2={C} y2={GY + 14} label={step >= 1 ? 'd = 10 m' : 'd'} color={SKY} />
        <RightAngleMark cx={C} cy={GY} deg={90} size={12} />
      </g>
    );
  } else {
    const sc = 13; const bx = 130; const ay = GY - 7 * sc; const tx = bx + 7 * sc; const ty = ay - 7 * R3 * sc;
    pic = (
      <g key="bt">
        <rect x={bx - 50} y={ay} width="50" height={GY - ay} fill="#334155" stroke="#64748b" />
        <Person x={bx - 10} y={ay} h={26} color={SKY} />
        <Dot x={bx} y={ay} color={SKY} r={5} label="A" dx={-26} dy={-30} />
        <Tower x={tx} topY={ty} color="#cbd5e1" />
        <line x1={bx} y1={ay} x2={tx} y2={ty} stroke={GREEN} strokeWidth="3" />
        <line x1={bx} y1={ay} x2={tx} y2={GY} stroke={PINK} strokeWidth="3" />
        <Reveal show={step >= 1}>
          <line x1={bx} y1={ay} x2={tx + 60} y2={ay} stroke={SKY} strokeWidth="2.5" strokeDasharray="7 5" />
          <Dim x1={tx + 26} y1={ay} x2={tx + 26} y2={GY} label="7 m" color={INK} />
          <Dim x1={bx} y1={GY + 14} x2={tx} y2={GY + 14} label="7 m" color={SKY} />
        </Reveal>
        <Reveal show={step >= 2}>
          <Dim x1={tx + 26} y1={ty} x2={tx + 26} y2={ay} label="7√3 m" color={GREEN} />
        </Reveal>
        <AngleArc x={bx} y={ay} r={36} from={0} to={60} color={GREEN} label="60°" labelR={54} />
        <AngleArc x={bx} y={ay} r={46} from={-45} to={0} color={PINK} label="45°" labelR={64} />
      </g>
    );
  }

  return (
    <StoryStage
      eyebrow="Visualizer · Two triangles, one observer"
      title={mode === 'eye' ? 'Do not forget the eye height' : mode === 'flag' ? 'A flagstaff on the shop roof' : 'From the top of a building'}
      footer={
        <div className="space-y-3">
          <ModePills value={mode} onChange={(m) => update({ mode: m, step: 0 })} options={[{ value: 'eye', label: 'Observer height' }, { value: 'flag', label: 'Flagstaff' }, { value: 'bt', label: 'Building and tower' }]} />
          <div className="flex flex-wrap gap-2 items-center">
            <button onClick={() => update({ step: Math.max(0, step - 1) })} className="px-3 py-1.5 rounded-full text-xs font-bold border border-slate-600 text-slate-300">Back</button>
            <button onClick={() => update({ step: Math.min(3, step + 1) })} className="px-3 py-1.5 rounded-full text-xs font-bold border border-emerald-500 text-emerald-300">Next step</button>
            <span className="text-sm text-slate-400">Step {step + 1} of 4</span>
          </div>
        </div>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto select-none">
        <Sky />
        <Ground />
        {pic}
        <rect x="392" y="24" width="198" height="150" rx="12" fill="#0f172a" stroke="#334155" opacity="0.92" />
        {lines.map((ln, i) => (
          <g key={`${mode}-${i}`} style={{ opacity: i <= step ? 1 : 0.15, transition: 'opacity 500ms ease' }}>
            <foreignObject x="400" y={30 + i * 36} width="184" height="36">
              <div style={{ color: i === 3 ? GREEN : INK, fontSize: 12.5, fontWeight: 700, fontFamily: 'sans-serif', lineHeight: '15px' }}>{`${i + 1}. ${ln}`}</div>
            </foreignObject>
          </g>
        ))}
      </svg>
    </StoryStage>
  );
}

// ─── WIDGET 5: Two observation points (TV tower) and two ships from a lighthouse ───
export function Class10TrigAppTwoPointsWidget({ visual, onInteract }) {
  const [s, update] = useSceneState({ mode: 'tower', pos: 60, showBoth: false, solve: false, task: null }, visual);
  const mode = s.mode === 'ship' ? 'ship' : 'tower';
  const svgRef = useRef(null);
  const task = s.task && s.task.angle ? s.task : null;

  const cfg = mode === 'tower'
    ? { h: 20 * R3, sc: 7, foot: 540, dir: -1, min: 5, max: 70, marks: [{ p: 60, a: 30, n: 'A', c: SKY }, { p: 20, a: 60, n: 'B', c: GREEN }] }
    : { h: 75, sc: 3.3, foot: 70, dir: 1, min: 20, max: 140, marks: [{ p: 75 * R3, a: 30, n: 'S1', c: SKY }, { p: 75, a: 45, n: 'S2', c: GREEN }] };
  const pos = num(s.pos, cfg.min, cfg.max, cfg.marks[0].p);
  const posT = useTween(pos, 1400);
  const topY = GY - cfg.h * cfg.sc;
  const xOf = (p) => cfg.foot + cfg.dir * p * cfg.sc;
  const angle = deg(Math.atan2(cfg.h, pos));
  const angNow = deg(Math.atan2(cfg.h, posT));
  const ox = xOf(posT);
  const drag = useSvgDrag(svgRef, (x) => update({ pos: clamp(Math.round((x - cfg.foot) / (cfg.dir * cfg.sc)), cfg.min, cfg.max) }));
  const done = !!task && mode === 'tower' && Math.abs(angle - task.angle) < 0.5;
  useDone(done, onInteract);

  return (
    <StoryStage
      eyebrow="Visualizer · Two observation points"
      title={mode === 'tower' ? 'Walking towards the TV tower' : 'Two ships from the lighthouse'}
      footer={
        <div className="space-y-3">
          <ModePills value={mode} onChange={(m) => update({ mode: m, pos: m === 'tower' ? 60 : 75 * R3, showBoth: false, solve: false })} options={[{ value: 'tower', label: 'TV tower (elevation)' }, { value: 'ship', label: 'Lighthouse (depression)' }]} />
          <div className="flex flex-wrap gap-2 items-center">
            <Readout label={mode === 'tower' ? 'Elevation' : 'Depression'} value={`${angle.toFixed(1)}°`} />
            <Readout label="Distance to foot" value={`${pos.toFixed(1)} m`} tone="text-sky-300" />
            <button onClick={() => update({ showBoth: !s.showBoth })} className="px-3 py-1.5 rounded-full text-xs font-bold border border-slate-600 text-slate-200">{s.showBoth ? 'Hide' : 'Show'} both sightings</button>
            <button onClick={() => update({ solve: !s.solve, showBoth: true })} className="px-3 py-1.5 rounded-full text-xs font-bold border border-emerald-500 text-emerald-300">{s.solve ? 'Hide' : 'Show'} solution</button>
          </div>
          <span className="text-xs text-slate-400">Drag the {mode === 'tower' ? 'walker' : 'ship'}.</span>
          {task && <TaskBanner text={`Your turn: walk towards the tower until the angle of elevation is ${task.angle}°.`} done={done} />}
        </div>
      }
    >
      <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} className="w-full h-auto select-none touch-none">
        <Sky />
        {mode === 'tower' ? <Ground /> : (
          <>
            <rect x="0" y={GY} width={W} height={H - GY} fill="#0c4a6e" opacity="0.7" />
            {[0, 1, 2].map((i) => <path key={i} d={`M 0 ${GY + 16 + i * 14} q 25 -6 50 0 t 50 0 t 50 0 t 50 0 t 50 0 t 50 0 t 50 0 t 50 0 t 50 0 t 50 0 t 50 0 t 50 0`} fill="none" stroke="#38bdf8" strokeWidth="1" opacity="0.4" />)}
            <rect x="0" y={GY - 4} width="110" height={H - GY + 4} fill="#78716c" />
          </>
        )}
        {mode === 'tower'
          ? <Tower x={cfg.foot} topY={topY} color="#cbd5e1" />
          : (
            <g>
              <polygon points={`${cfg.foot - 16},${GY} ${cfg.foot + 16},${GY} ${cfg.foot + 9},${topY} ${cfg.foot - 9},${topY}`} fill="#e2e8f0" />
              {[0.2, 0.45, 0.7].map((f) => <rect key={f} x={cfg.foot - 14} y={GY - (GY - topY) * f} width="28" height="12" fill={RED} />)}
              <rect x={cfg.foot - 12} y={topY - 16} width="24" height="16" fill={AMBER} />
            </g>
          )}
        <Dot x={cfg.foot} y={topY} color={AMBER} r={5} />
        {mode === 'ship' && <line x1={cfg.foot} y1={topY} x2={585} y2={topY} stroke={SKY} strokeWidth="2.5" strokeDasharray="7 5" />}
        <Reveal show={!!s.showBoth}>
          {cfg.marks.map((m) => {
            const x = xOf(m.p);
            return (
              <g key={m.n}>
                <line x1={x} y1={GY} x2={cfg.foot} y2={topY} stroke={m.c} strokeWidth="2" opacity="0.8" />
                {mode === 'tower'
                  ? <AngleArc x={x} y={GY} r={m.a === 30 ? 60 : 38} from={0} to={m.a} color={m.c} label={`${m.a}°`} labelR={m.a === 30 ? 76 : 54} />
                  : <AngleArc x={cfg.foot} y={topY} r={m.a === 30 ? 90 : 56} from={-m.a} to={0} color={m.c} label={`${m.a}°`} labelR={m.a === 30 ? 108 : 70} />}
                <Txt x={x} y={GY + 34} color={m.c} size={15} anchor="middle">{m.n}</Txt>
              </g>
            );
          })}
          {mode === 'tower' ? (
            <>
              <Dim x1={xOf(60)} y1={GY + 44} x2={xOf(20)} y2={GY + 44} label="40 m" color={INK} offset={-2} />
              <Dim x1={xOf(20)} y1={GY + 44} x2={cfg.foot} y2={GY + 44} label="x" color={GREEN} offset={-2} />
              <Txt x={cfg.foot + 18} y={(GY + topY) / 2} color={AMBER} size={15} mono>h</Txt>
            </>
          ) : (
            <Dim x1={xOf(75)} y1={GY + 44} x2={xOf(75 * R3)} y2={GY + 44} label="?" color={INK} offset={-2} />
          )}
        </Reveal>
        <Reveal show={!!s.solve}>
          <rect x={mode === 'tower' ? 14 : 200} y="14" width="300" height="96" rx="10" fill="#0f172a" stroke="#334155" opacity="0.95" />
          {(mode === 'tower'
            ? ['B: tan 60° = h / x  ⇒  h = √3 x', 'A: tan 30° = h / (x + 40)', '3x = x + 40  ⇒  x = 20 m', 'h = 20√3 ≈ 34.64 m']
            : ['S2: 75 ÷ tan 45° = 75 m', 'S1: 75 ÷ tan 30° = 75√3 m', 'gap = 75(√3 − 1)', '≈ 75 × 0.732 ≈ 54.9 m']
          ).map((ln, i) => (
            <Txt key={ln} x={(mode === 'tower' ? 14 : 200) + 12} y={36 + i * 21} color={i === 3 ? GREEN : INK} size={13.5} mono>{ln}</Txt>
          ))}
        </Reveal>
        {/* moving observer / ship */}
        <line x1={ox} y1={GY} x2={cfg.foot} y2={topY} stroke={AMBER} strokeWidth="3" />
        {mode === 'tower'
          ? <AngleArc x={ox} y={GY} r={26} from={0} to={angNow} color={AMBER} />
          : <AngleArc x={cfg.foot} y={topY} r={30} from={-angNow} to={0} color={AMBER} />}
        <g {...drag} style={{ cursor: 'ew-resize' }}>
          <rect x={ox - 30} y={GY - 50} width="60" height="60" fill="transparent" />
          {mode === 'tower'
            ? <Person x={ox - 10} y={GY} h={36} color={PURPLE} />
            : (
              <g>
                <path d={`M ${ox - 26} ${GY - 12} L ${ox + 26} ${GY - 12} L ${ox + 16} ${GY + 2} L ${ox - 16} ${GY + 2} Z`} fill={PURPLE} />
                <rect x={ox - 6} y={GY - 30} width="14" height="18" fill="#e2e8f0" />
              </g>
            )}
          <Dot x={ox} y={GY} color={PURPLE} r={5} pulse={!!task && !done} />
        </g>
        <Txt x={ox} y={GY - 58} color={AMBER} size={15} anchor="middle" mono>{`${angNow.toFixed(0)}°`}</Txt>
      </svg>
    </StoryStage>
  );
}

// ─── WIDGET 6: Width of a river from a bridge, with the five-step method ───
const RIVER_STEPS = ['Draw the figure', 'Mark angles from the horizontal', 'Choose the ratio (tan)', 'Solve each part, then add', 'Check: smaller angle, longer part'];

export function Class10TrigAppRiverWidget({ visual, onInteract }) {
  const [s, update] = useSceneState({ h: 3, step: 4, task: null }, visual);
  const h = num(s.h, 1, 6, 3);
  const step = clamp(Math.round(Number(s.step)) || 0, 0, 4);
  const task = s.task && s.task.h ? s.task : null;
  const done = !!task && Math.abs(h - task.h) < 0.01;
  useDone(done, onInteract);
  const left = h * R3;
  const right = h;
  const width = left + right;
  const SCALE_MAX = 420 / (6 * (1 + R3));
  const sc = useTween(Math.min(420 / width, 150 / h, SCALE_MAX * 3), 900);
  const WY = 250;
  const L0 = 90;
  const fx = L0 + left * sc;
  const rx = fx + right * sc;
  const py = WY - h * sc;
  const barM = 2;

  return (
    <StoryStage
      eyebrow="Visualizer · Heights and distances method"
      title={`River width ≈ ${width.toFixed(2)} m`}
      footer={
        <div className="space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {RIVER_STEPS.map((t, i) => (
              <button key={t} onClick={() => update({ step: i })} className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition ${i <= step ? 'border-emerald-500 text-emerald-300 bg-emerald-500/10' : 'border-slate-700 text-slate-500'}`}>
                {i + 1}. {t}
              </button>
            ))}
          </div>
          <Slider label="Bridge height above water" value={h} min={1} max={6} step={0.5} unit=" m" onChange={(v) => update({ h: v })} />
          <div className="flex flex-wrap gap-2">
            <Readout label="Left part h√3" value={`${left.toFixed(2)} m`} tone="text-sky-300" />
            <Readout label="Right part h" value={`${right.toFixed(2)} m`} />
            <Readout label="Width" value={`${width.toFixed(2)} m`} tone="text-amber-300" />
          </div>
          {task && <TaskBanner text={`Your turn: set the bridge height so the river is about ${(task.h * (1 + R3)).toFixed(2)} m wide.`} done={done} />}
        </div>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto select-none">
        <Sky />
        <rect x="0" y={WY} width={Math.max(0, L0)} height={H - WY} fill="#14532d" opacity="0.7" />
        <rect x={rx} y={WY} width={Math.max(0, W - rx)} height={H - WY} fill="#14532d" opacity="0.7" />
        <rect x={L0} y={WY} width={Math.max(0, rx - L0)} height={H - WY} fill="#0c4a6e" opacity="0.8" />
        {/* bridge deck through P */}
        <rect x={L0 - 40} y={py - 2} width={Math.max(0, rx - L0 + 80)} height="8" fill="#57534e" />
        <rect x={fx - 6} y={py + 6} width="12" height={Math.max(0, WY - py - 6)} fill="#44403c" opacity="0.6" />
        <Person x={fx} y={py - 2} h={22} color={SKY} />
        <Dot x={fx} y={py} color={AMBER} r={5} label="P" dx={8} dy={-8} />
        <Reveal show={step >= 0}>
          <line x1={fx} y1={py} x2={fx} y2={WY} stroke={INK} strokeWidth="2" strokeDasharray="5 4" />
          <RightAngleMark cx={fx} cy={WY} deg={90} size={12} />
          <line x1={fx} y1={py} x2={L0} y2={WY} stroke={SKY} strokeWidth="3" />
          <line x1={fx} y1={py} x2={rx} y2={WY} stroke={GREEN} strokeWidth="3" />
          <Dot x={L0} y={WY} color={SKY} r={5} label="A" dx={-18} dy={22} />
          <Dot x={rx} y={WY} color={GREEN} r={5} label="B" dx={6} dy={22} />
          <Txt x={fx + 10} y={(py + WY) / 2 + 20} color={INK} size={14} mono>{`${fmt(h)} m`}</Txt>
        </Reveal>
        <Reveal show={step >= 1}>
          <line x1={L0 - 30} y1={py} x2={rx + 30} y2={py} stroke={PURPLE} strokeWidth="2" strokeDasharray="7 5" />
          <AngleArc x={fx} y={py} r={44} from={180} to={210} color={SKY} label="30°" labelR={66} />
          <AngleArc x={fx} y={py} r={44} from={-45} to={0} color={GREEN} label="45°" labelR={66} />
          <AngleArc x={L0} y={WY} r={52} from={0} to={30} color={SKY} label="30°" labelR={74} />
          <AngleArc x={rx} y={WY} r={40} from={135} to={180} color={GREEN} label="45°" labelR={60} />
        </Reveal>
        <Reveal show={step >= 2}>
          <Txt x={20} y={34} color={INK} size={14} mono>tan 30° = h / AF,  tan 45° = h / FB</Txt>
        </Reveal>
        <Reveal show={step >= 3}>
          <Dim x1={L0} y1={WY + 20} x2={fx} y2={WY + 20} label={`${fmt(h)}√3 ≈ ${left.toFixed(2)}`} color={SKY} />
          <Dim x1={fx} y1={WY + 20} x2={rx} y2={WY + 20} label={`${fmt(h)}`} color={GREEN} />
          <Dim x1={L0} y1={WY + 62} x2={rx} y2={WY + 62} label={`width ≈ ${width.toFixed(2)} m`} color={AMBER} offset={-4} />
          <Txt x={20} y={56} color={GREEN} size={14} mono>{`AB = ${fmt(h)} + ${fmt(h)}√3 = ${fmt(h)}(1 + √3)`}</Txt>
        </Reveal>
        <Reveal show={step >= 4}>
          <Txt x={20} y={78} color={AMBER} size={13}>30° is flatter, so AF is the longer part ✔</Txt>
        </Reveal>
        <line x1={W - 20 - barM * sc} y1={H - 14} x2={W - 20} y2={H - 14} stroke={INK} strokeWidth="3" />
        <Txt x={W - 20} y={H - 22} color="#94a3b8" size={11} anchor="end">{barM} m</Txt>
      </svg>
    </StoryStage>
  );
}

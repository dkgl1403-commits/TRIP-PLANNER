import React, { useState, useEffect, useRef } from 'react';
import {
  StoryStage, ModePills, Readout, useTween, useSceneState, useSvgDrag, TaskBanner, sectorPath, arcPath, polar, Dot,
  INK, AMBER, SKY, GREEN, PINK, PURPLE, RED,
} from '../engine/storyKit';

// Class 10 · Areas Related to Circles — scene-driven story widgets (NCERT Ch. 11, rationalised syllabus).
// Every widget animates to the `visual` state of the current narrated scene; the learner can take over any time.

const W = 600;
const H = 360;
const BG = '#020617';
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const lerp = (a, b, t) => a + (b - a) * t;
const num = (v, dflt) => (Number.isFinite(Number(v)) && v !== null && v !== '' ? Number(v) : dflt);
const piVal = (p) => (p === '3.14' ? 3.14 : 22 / 7);
const fmt = (v) => {
  if (!Number.isFinite(v)) return '-';
  const r = Math.round(v * 100) / 100;
  return r.toLocaleString('en-IN', { maximumFractionDigits: 2 });
};
const SANS = 'sans-serif';
const MONO = 'monospace';

function useDone(done, onInteract) {
  useEffect(() => {
    if (done) onInteract?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done]);
}

// 0 → 1 progress that restarts whenever `dep` changes
function useReplay(dep, duration = 1400) {
  const [p, setP] = useState(0);
  useEffect(() => {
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

function Slider({ label, value, min, max, step = 1, onChange, tone = 'text-amber-300', suffix = '' }) {
  return (
    <label className="block text-xs text-slate-400">
      {label}: <span className={`${tone} font-mono font-bold`}>{value}{suffix}</span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(+e.target.value)} className="w-full accent-amber-400" />
    </label>
  );
}

function PiPills({ value, onChange }) {
  return (
    <div className="flex items-center gap-2 text-xs text-slate-400">
      <span>Use π =</span>
      <ModePills value={value} onChange={onChange} options={[{ value: '22/7', label: '22/7' }, { value: '3.14', label: '3.14' }]} />
    </div>
  );
}

const T = ({ x, y, children, color = INK, size = 15, anchor = 'middle', weight = 800, font = SANS, opacity = 1 }) => (
  <text x={x} y={y} textAnchor={anchor} fill={color} fontSize={size} fontWeight={weight} fontFamily={font} opacity={opacity}>{children}</text>
);

// ─── WIDGET 1: Circumference unrolled; circle cut into sectors and rearranged into a near-rectangle ───
export function Class10AreasCirclesUnrollWidget({ visual, onInteract }) {
  const [s, update] = useSceneState({ mode: 'wheel', unroll: 1, n: 8, arrange: 1, task: null }, visual);
  const mode = s.mode === 'rearrange' ? 'rearrange' : 'wheel';
  const n = clamp(Math.round(num(s.n, 8) / 2) * 2, 4, 36);
  const unroll = useTween(mode === 'wheel' ? clamp(num(s.unroll, 1), 0, 1) : 0, 1800);
  const arrange = useTween(mode === 'rearrange' ? clamp(num(s.arrange, 1), 0, 1) : 0, 1600);
  const task = s.task && s.task.n ? s.task : null;
  const done = !!task && mode === 'rearrange' && n >= task.n && num(s.arrange, 1) >= 1;
  useDone(done, onInteract);

  let picture;
  if (mode === 'wheel') {
    const R = 50;
    const C = 2 * Math.PI * R;
    const X0 = 110;
    const GY = 250;
    const cx = X0 + unroll * C;
    const cy = GY - R;
    const rot = (unroll * 360);
    const remain = 360 * (1 - unroll);
    picture = (
      <>
        <line x1="40" y1={GY + 2} x2="580" y2={GY + 2} stroke="#475569" strokeWidth="2" />
        {/* laid string */}
        <line x1={X0} y1={GY - 3} x2={X0 + unroll * C} y2={GY - 3} stroke={AMBER} strokeWidth="6" strokeLinecap="round" />
        <circle cx={cx} cy={cy} r={R} fill="#0f172a" stroke="#64748b" strokeWidth="3" />
        {remain > 0.5 && <path d={arcPath(cx, cy, R, -90, -90 + remain)} fill="none" stroke={AMBER} strokeWidth="6" strokeLinecap="round" />}
        <g transform={`rotate(${rot} ${cx} ${cy})`}>
          {[0, 60, 120].map((a) => {
            const [x1, y1] = polar(cx, cy, R - 4, a);
            const [x2, y2] = polar(cx, cy, R - 4, a + 180);
            return <line key={a} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#334155" strokeWidth="2" />;
          })}
        </g>
        <line x1={cx} y1={cy} x2={cx + R} y2={cy} stroke={SKY} strokeWidth="3" />
        <T x={cx + R / 2} y={cy - 8} color={SKY}>r</T>
        <circle cx={cx} cy={cy} r="4" fill={INK} />
        <T x="300" y="50" size={17}>Roll the wheel once: its rim lays down a straight line</T>
        <g style={{ opacity: unroll > 0.97 ? 1 : 0, transition: 'opacity 500ms' }}>
          <line x1={X0} y1={GY + 26} x2={X0 + C} y2={GY + 26} stroke={GREEN} strokeWidth="2" />
          <line x1={X0} y1={GY + 18} x2={X0} y2={GY + 34} stroke={GREEN} strokeWidth="2" />
          <line x1={X0 + C} y1={GY + 18} x2={X0 + C} y2={GY + 34} stroke={GREEN} strokeWidth="2" />
          <T x={X0 + C / 2} y={GY + 54} color={GREEN} size={20} font={MONO}>circumference = 2πr = πd</T>
          <T x={X0 + C / 2} y={GY + 80} color="#94a3b8" size={14}>about 3.14 diameters long</T>
        </g>
      </>
    );
  } else {
    const R = 80;
    const half = 180 / n;
    const a = 2 * R * Math.sin((half * Math.PI) / 180);
    const top = 130;
    const xs = 300 - (n / 2) * a / 2 - a / 4;
    const ccx = 150;
    const ccy = 190;
    const local = sectorPath(0, 0, R, -90 - half, -90 + half);
    picture = (
      <>
        <T x="300" y="40" size={17}>Cut into {n} equal sectors, then lay them head-to-tail</T>
        {Array.from({ length: n }, (_, i) => {
          const m = 90 - (i + 0.5) * (360 / n);
          const rot0 = -m - 90;
          const up = i % 2 === 1;
          const k = Math.floor(i / 2);
          const tx = up ? xs + (k + 1) * a : xs + k * a + a / 2;
          const ty = up ? top + R * Math.cos((half * Math.PI) / 180) : top;
          let rot1 = up ? 180 : 0;
          while (rot1 - rot0 > 180) rot1 -= 360;
          while (rot1 - rot0 < -180) rot1 += 360;
          const x = lerp(ccx, tx, arrange);
          const y = lerp(ccy, ty, arrange);
          const r = lerp(rot0, rot1, arrange);
          return (
            <path key={`${n}-${i}`} d={local} transform={`translate(${x} ${y}) rotate(${r})`}
              fill={up ? SKY : AMBER} fillOpacity="0.75" stroke={BG} strokeWidth="1.5" />
          );
        })}
        <g style={{ opacity: arrange > 0.97 ? 1 : 0, transition: 'opacity 500ms' }}>
          <line x1={xs} y1={top + R + 18} x2={xs + (n / 2) * a + a / 2} y2={top + R + 18} stroke={GREEN} strokeWidth="2" />
          <T x={xs + ((n / 2) * a + a / 2) / 2} y={top + R + 42} color={GREEN} size={17} font={MONO}>length ≈ half the rim = πr</T>
          <line x1={xs - 16} y1={top} x2={xs - 16} y2={top + R} stroke={PINK} strokeWidth="2" />
          <T x={xs - 26} y={top + R / 2 + 5} color={PINK} size={17} anchor="end" font={MONO}>r</T>
          <T x="300" y={top + R + 76} color={AMBER} size={20} font={MONO}>area = πr × r = πr²</T>
        </g>
      </>
    );
  }

  return (
    <StoryStage
      eyebrow="Visualizer · Perimeter and area of a circle"
      title={mode === 'wheel' ? 'Unrolling the rim: circumference 2πr' : 'Rearranging sectors: area πr²'}
      footer={
        <div className="space-y-3">
          <ModePills value={mode} onChange={(m) => update({ mode: m })} options={[{ value: 'wheel', label: 'Unroll the rim' }, { value: 'rearrange', label: 'Rearrange sectors' }]} />
          {mode === 'wheel' ? (
            <Slider label="Roll the wheel" value={Math.round(num(s.unroll, 1) * 100)} min={0} max={100} suffix="%" onChange={(v) => update({ unroll: v / 100 })} />
          ) : (
            <div className="grid sm:grid-cols-2 gap-3">
              <Slider label="Number of sectors" value={n} min={4} max={36} step={2} onChange={(v) => update({ n: v })} tone="text-sky-300" />
              <Slider label="Rearrange" value={Math.round(num(s.arrange, 1) * 100)} min={0} max={100} suffix="%" onChange={(v) => update({ arrange: v / 100 })} />
            </div>
          )}
          {task && <TaskBanner text={`Your turn: cut the circle into at least ${task.n} sectors and rearrange fully. See it become a rectangle.`} done={done} />}
        </div>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto select-none">
        <rect width={W} height={H} fill={BG} />
        {picture}
      </svg>
    </StoryStage>
  );
}

// ─── WIDGET 2: Naming the parts: arc, sector, segment (minor and major) ───
export function Class10AreasCirclesPartsWidget({ visual, onInteract }) {
  const [s, update] = useSceneState({ mode: 'sector', angle: 80, highlight: 'both', task: null }, visual);
  const mode = ['arc', 'sector', 'segment'].includes(s.mode) ? s.mode : 'sector';
  const hl = ['minor', 'major', 'both'].includes(s.highlight) ? s.highlight : 'both';
  const angle = clamp(Math.round(num(s.angle, 80)), 10, 350);
  const A = useTween(angle, 900);
  const svgRef = useRef(null);
  const cx = 230;
  const cy = 185;
  const R = 130;
  const a0 = -A / 2; // minor part centred on the right
  const a1 = A / 2;
  const drag = useSvgDrag(svgRef, (x, y) => {
    let deg = (Math.atan2(cy - y, x - cx) * 180) / Math.PI;
    deg = Math.abs(deg) * 2;
    update({ angle: clamp(Math.round(deg / 5) * 5, 10, 350) });
  });
  const [px, py] = polar(cx, cy, R, a0);
  const [qx, qy] = polar(cx, cy, R, a1);
  const task = s.task && s.task.angle ? s.task : null;
  const done = !!task && mode === (task.mode || mode) && Math.abs(angle - task.angle) <= 2;
  useDone(done, onInteract);
  const minorOn = hl !== 'major';
  const majorOn = hl !== 'minor';
  const minorName = A <= 180 ? 'minor' : 'major';
  const majorName = A <= 180 ? 'major' : 'minor';

  let shapes;
  if (mode === 'arc') {
    shapes = (
      <>
        <path d={arcPath(cx, cy, R, a0, a1)} fill="none" stroke={AMBER} strokeWidth={minorOn ? 9 : 3} opacity={minorOn ? 1 : 0.35} strokeLinecap="round" style={{ transition: 'stroke-width 400ms, opacity 400ms' }} />
        <path d={arcPath(cx, cy, R, a1, a0 + 360)} fill="none" stroke={SKY} strokeWidth={majorOn ? 9 : 3} opacity={majorOn ? 1 : 0.35} strokeLinecap="round" style={{ transition: 'stroke-width 400ms, opacity 400ms' }} />
      </>
    );
  } else if (mode === 'sector') {
    shapes = (
      <>
        <path d={sectorPath(cx, cy, R, a1, a0 + 360)} fill={SKY} opacity={majorOn ? 0.55 : 0.08} style={{ transition: 'opacity 400ms' }} />
        <path d={sectorPath(cx, cy, R, a0, a1)} fill={AMBER} opacity={minorOn ? 0.8 : 0.1} style={{ transition: 'opacity 400ms' }} />
        <line x1={cx} y1={cy} x2={px} y2={py} stroke={INK} strokeWidth="3" />
        <line x1={cx} y1={cy} x2={qx} y2={qy} stroke={INK} strokeWidth="3" />
        <path d={arcPath(cx, cy, 30, a0, a1)} fill="none" stroke={RED} strokeWidth="2.5" />
        <T x={cx + 46} y={cy + 6} color={RED} size={15} anchor="start">θ</T>
      </>
    );
  } else {
    const chordD = `M ${px} ${py} L ${qx} ${qy}`;
    shapes = (
      <>
        <path d={`${arcPath(cx, cy, R, a1, a0 + 360)} L ${px} ${py} Z`} fill={SKY} opacity={majorOn ? 0.55 : 0.08} style={{ transition: 'opacity 400ms' }} />
        <path d={`${arcPath(cx, cy, R, a0, a1)} Z`} fill={AMBER} opacity={minorOn ? 0.85 : 0.1} style={{ transition: 'opacity 400ms' }} />
        <path d={chordD} stroke={INK} strokeWidth="3" />
      </>
    );
  }
  const [lx, ly] = polar(cx, cy, mode === 'segment' ? R * 0.88 : R * 0.6, 0);
  const [mx, my] = polar(cx, cy, R * 0.55, 180);
  const minorLabel = mode === 'arc' ? 'arc' : mode;

  return (
    <StoryStage
      eyebrow="Visualizer · Arc, sector, segment"
      title={`${mode === 'arc' ? 'Arcs' : mode === 'sector' ? 'Sectors' : 'Segments'}: minor and major`}
      footer={
        <div className="space-y-3">
          <ModePills value={mode} onChange={(m) => update({ mode: m })} options={[{ value: 'arc', label: 'Arc' }, { value: 'sector', label: 'Sector' }, { value: 'segment', label: 'Segment' }]} />
          <div className="grid sm:grid-cols-2 gap-3 items-end">
            <Slider label="Angle at the centre" value={angle} min={10} max={350} step={5} suffix="°" onChange={(v) => update({ angle: v })} />
            <ModePills value={hl} onChange={(h) => update({ highlight: h })} options={[{ value: 'minor', label: 'Amber part' }, { value: 'major', label: 'Blue part' }, { value: 'both', label: 'Both' }]} />
          </div>
          {task && <TaskBanner text={`Your turn: make the amber ${task.mode || mode} exactly ${task.angle}°. Drag the point or use the slider.`} done={done} />}
        </div>
      }
    >
      <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} className="w-full h-auto select-none touch-none">
        <rect width={W} height={H} fill={BG} />
        <circle cx={cx} cy={cy} r={R} fill="none" stroke="#475569" strokeWidth="2" />
        {shapes}
        <circle cx={cx} cy={cy} r="4" fill={INK} />
        <T x={cx - 10} y={cy + 20} size={14}>O</T>
        <Dot x={px} y={py} label="A" color={GREEN} dx={6} dy={18} />
        <g {...drag} style={{ cursor: 'grab' }}>
          <circle cx={qx} cy={qy} r="16" fill={GREEN} opacity="0.25" />
          <Dot x={qx} y={qy} label="B" color={GREEN} dx={8} dy={-10} pulse={!!task && !done} />
        </g>
        <T x={lx} y={ly + 5} color="#0f172a" size={13} weight={900}>{Math.round(A)}°</T>
        {mode !== 'arc' && <T x={mx} y={my + 5} color="#0f172a" size={13} weight={900}>{360 - Math.round(A)}°</T>}
        <g>
          <rect x="400" y="70" width="185" height="78" rx="12" fill="#0f172a" stroke={AMBER} strokeOpacity="0.6" />
          <T x="492" y="98" color={AMBER} size={16}>{minorName} {minorLabel}</T>
          <T x="492" y="126" color={AMBER} size={14} font={MONO}>angle {Math.round(A)}°</T>
          <rect x="400" y="165" width="185" height="78" rx="12" fill="#0f172a" stroke={SKY} strokeOpacity="0.6" />
          <T x="492" y="193" color={SKY} size={16}>{majorName} {minorLabel}</T>
          <T x="492" y="221" color={SKY} size={14} font={MONO}>angle {360 - Math.round(A)}°</T>
          <T x="492" y="275" color="#94a3b8" size={13}>{mode === 'segment' ? 'bounded by chord AB and an arc' : mode === 'sector' ? 'bounded by two radii and an arc' : 'a piece of the circle itself'}</T>
          <T x="492" y="300" color="#94a3b8" size={13}>{mode === 'arc' ? 'minor + major = whole circle' : 'minor + major = whole disc'}</T>
        </g>
      </svg>
    </StoryStage>
  );
}

// ─── WIDGET 3: Area of a sector and length of an arc (θ/360 of the whole) ───
export function Class10AreasCirclesSectorFormulaWidget({ visual, onInteract }) {
  const [s, update] = useSceneState({ mode: 'area', angle: 90, r: 14, pi: '22/7', task: null }, visual);
  const mode = ['area', 'arc', 'perimeter'].includes(s.mode) ? s.mode : 'area';
  const angle = clamp(Math.round(num(s.angle, 90)), 0, 360);
  const r = clamp(num(s.r, 14), 1, 50);
  const pi = s.pi === '3.14' ? '3.14' : '22/7';
  const P = piVal(pi);
  const A = useTween(angle, 1100);
  const cx = 160;
  const cy = 185;
  const R = 125;
  const area = (angle / 360) * P * r * r;
  const arc = (angle / 360) * 2 * P * r;
  const full = mode === 'area' ? P * r * r : 2 * P * r;
  const task = s.task && s.task.value ? s.task : null;
  const value = mode === 'area' ? area : mode === 'arc' ? arc : arc + 2 * r;
  const done = !!task && mode === (task.mode || mode) && Math.abs(value - task.value) < 0.01 && r === (task.r || r);
  useDone(done, onInteract);
  const frac = A / 360;
  const tone = mode === 'area' ? AMBER : mode === 'arc' ? PINK : GREEN;

  return (
    <StoryStage
      eyebrow="Visualizer · θ/360 of the whole circle"
      title={mode === 'area' ? 'Area of a sector = θ/360 × πr²' : mode === 'arc' ? 'Length of an arc = θ/360 × 2πr' : 'Perimeter of a sector = arc + 2r'}
      footer={
        <div className="space-y-3">
          <div className="flex flex-wrap gap-3 items-center justify-between">
            <ModePills value={mode} onChange={(m) => update({ mode: m })} options={[{ value: 'area', label: 'Sector area' }, { value: 'arc', label: 'Arc length' }, { value: 'perimeter', label: 'Sector perimeter' }]} />
            <PiPills value={pi} onChange={(p) => update({ pi: p })} />
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <Slider label="Angle θ" value={angle} min={0} max={360} step={5} suffix="°" onChange={(v) => update({ angle: v })} />
            <Slider label="Radius r" value={r} min={1} max={42} onChange={(v) => update({ r: v })} tone="text-sky-300" suffix=" cm" />
          </div>
          <div className="flex flex-wrap gap-2">
            <Readout label="Fraction of circle" value={`${angle}/360`} tone="text-amber-300" />
            <Readout label={mode === 'area' ? 'Sector area' : mode === 'arc' ? 'Arc length' : 'Perimeter'} value={`${fmt(value)} ${mode === 'area' ? 'cm²' : 'cm'}`} />
          </div>
          {task && <TaskBanner text={task.text || `Your turn: reach ${task.value}.`} done={done} />}
        </div>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto select-none">
        <rect width={W} height={H} fill={BG} />
        <circle cx={cx} cy={cy} r={R} fill={mode === 'area' ? '#1e293b' : 'none'} stroke="#475569" strokeWidth={mode === 'area' ? 2 : 4} />
        {mode === 'area' && A > 0.5 && <path d={sectorPath(cx, cy, R, 90 - A, 90)} fill={AMBER} opacity="0.85" />}
        {mode !== 'area' && A > 0.5 && <path d={arcPath(cx, cy, R, 90 - A, 90)} fill="none" stroke={PINK} strokeWidth="9" strokeLinecap="round" />}
        {(() => {
          const [x1, y1] = polar(cx, cy, R, 90);
          const [x2, y2] = polar(cx, cy, R, 90 - A);
          const st = mode === 'perimeter' ? GREEN : INK;
          const sw = mode === 'perimeter' ? 5 : 2.5;
          return (
            <>
              <line x1={cx} y1={cy} x2={x1} y2={y1} stroke={st} strokeWidth={sw} />
              <line x1={cx} y1={cy} x2={x2} y2={y2} stroke={st} strokeWidth={sw} />
              {A > 4 && <path d={arcPath(cx, cy, 28, 90 - A, 90)} fill="none" stroke={RED} strokeWidth="2.5" />}
              <T x={cx + 8} y={cy - R / 2} color={SKY} size={15} anchor="start">r = {r}</T>
            </>
          );
        })()}
        <circle cx={cx} cy={cy} r="4" fill={INK} />
        {/* fraction bar */}
        <T x="440" y="52" size={14} color="#94a3b8">θ out of 360 degrees</T>
        <rect x="320" y="64" width="240" height="22" rx="6" fill="#0f172a" stroke="#475569" />
        <rect x="320" y="64" width={240 * frac} height="22" rx="6" fill={tone} opacity="0.85" />
        <T x="440" y="118" size={22} color={tone} font={MONO}>{angle}/360 × {mode === 'area' ? 'πr²' : '2πr'}</T>
        <T x="440" y="150" size={15} color="#94a3b8" font={MONO}>whole {mode === 'area' ? 'area' : 'rim'} = {fmt(full)} {mode === 'area' ? 'cm²' : 'cm'}</T>
        <T x="440" y="190" size={17} color={INK} font={MONO}>{angle}/360 × {fmt(full)}</T>
        <T x="440" y="228" size={30} color={tone} font={MONO} weight={900}>= {fmt(mode === 'area' ? area : arc)}{mode === 'area' ? ' cm²' : ' cm'}</T>
        {mode === 'perimeter' && (
          <>
            <T x="440" y="268" size={16} color={GREEN} font={MONO}>+ 2 × {r} (two radii)</T>
            <T x="440" y="300" size={24} color={GREEN} font={MONO} weight={900}>= {fmt(arc + 2 * r)} cm</T>
          </>
        )}
        {mode !== 'perimeter' && <T x="440" y="290" size={13} color="#94a3b8">π = {pi}</T>}
      </svg>
    </StoryStage>
  );
}

// ─── WIDGET 4: Area of a segment = sector − triangle (60, 90, 120 degrees) ───
const TRI_TEXT = {
  60: ['equilateral triangle', 'area = √3/4 × r²'],
  90: ['right triangle', 'area = ½ × r × r'],
  120: ['height r/2, base √3 r', 'area = √3/4 × r²'],
};

export function Class10AreasCirclesSegmentWidget({ visual, onInteract }) {
  const [s, update] = useSceneState({ angle: 90, r: 10, pi: '3.14', step: 0, major: false, task: null }, visual);
  const angle = [60, 90, 120].includes(Number(s.angle)) ? Number(s.angle) : 90;
  const r = clamp(num(s.r, 10), 1, 50);
  const pi = s.pi === '22/7' ? '22/7' : '3.14';
  const P = piVal(pi);
  const step = clamp(Math.round(num(s.step, 0)), 0, 3);
  const A = useTween(angle, 900);
  const fly = useTween(step >= 2 ? 1 : 0, 1100);
  const cx = 175;
  const cy = 165;
  const R = 130;
  const from = 90 - A / 2;
  const to = 90 + A / 2;
  const [px, py] = polar(cx, cy, R, from);
  const [qx, qy] = polar(cx, cy, R, to);
  const sector = (angle / 360) * P * r * r;
  const tri = angle === 90 ? (r * r) / 2 : (1.73 / 4) * r * r; // board convention: √3 ≈ 1.73
  const seg = sector - tri;
  const major = P * r * r - seg;
  const showMajor = !!s.major && step >= 3;
  const task = s.task && s.task.angle ? s.task : null;
  const done = !!task && angle === task.angle && step >= 3;
  useDone(done, onInteract);
  const dy = fly * 150;

  return (
    <StoryStage
      eyebrow="Visualizer · Segment = sector − triangle"
      title={`Minor segment, angle ${angle}°`}
      accent="text-pink-400"
      footer={
        <div className="space-y-3">
          <div className="flex flex-wrap gap-3 items-center justify-between">
            <ModePills value={String(angle)} onChange={(v) => update({ angle: Number(v), step: 0 })} options={[{ value: '60', label: '60°' }, { value: '90', label: '90°' }, { value: '120', label: '120°' }]} />
            <PiPills value={pi} onChange={(p) => update({ pi: p })} />
          </div>
          <div className="flex flex-wrap gap-2 items-center">
            {['Sector', 'Triangle', 'Subtract', 'Segment'].map((lbl, i) => (
              <button key={lbl} onClick={() => update({ step: i })} className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${step >= i ? 'bg-pink-500/20 border-pink-400 text-pink-200' : 'border-slate-700 text-slate-400'}`}>{i + 1}. {lbl}</button>
            ))}
            <button onClick={() => update({ major: !s.major, step: 3 })} className="px-3 py-1.5 rounded-lg text-xs font-bold border border-sky-500 text-sky-300">{s.major ? 'Hide' : 'Show'} major segment</button>
          </div>
          <Slider label="Radius r" value={r} min={1} max={42} onChange={(v) => update({ r: v })} tone="text-sky-300" suffix=" cm" />
          {task && <TaskBanner text={`Your turn: pick ${task.angle}° and take it through all four steps to the segment.`} done={done} />}
        </div>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto select-none">
        <rect width={W} height={H} fill={BG} />
        <circle cx={cx} cy={cy} r={R} fill={showMajor ? SKY : 'none'} fillOpacity={showMajor ? 0.45 : 0} stroke="#475569" strokeWidth="2" style={{ transition: 'fill-opacity 500ms' }} />
        {showMajor && <path d={`${arcPath(cx, cy, R, from, to)} Z`} fill={BG} />}
        {/* sector, stays put */}
        <path d={sectorPath(cx, cy, R, from, to)} fill={AMBER} opacity={step >= 2 ? 0 : 0.35} style={{ transition: 'opacity 600ms' }} />
        {/* segment (what remains) */}
        <path d={`${arcPath(cx, cy, R, from, to)} Z`} fill={PINK} opacity={step >= 2 && !showMajor ? 0.9 : step === 0 ? 0.0 : 0.2} style={{ transition: 'opacity 600ms' }} />
        {/* triangle flies out */}
        <g transform={`translate(0 ${dy})`} opacity={step >= 1 && step < 3 ? 1 : 0} style={{ transition: 'opacity 500ms' }}>
          <polygon points={`${cx},${cy} ${px},${py} ${qx},${qy}`} fill={GREEN} fillOpacity="0.55" stroke={GREEN} strokeWidth="2.5" />
          {angle === 120 && step >= 1 && step < 2 && (
            <line x1={cx} y1={cy} x2={cx} y2={(py + qy) / 2} stroke={INK} strokeWidth="2" strokeDasharray="5 4" />
          )}
        </g>
        <line x1={cx} y1={cy} x2={px} y2={py} stroke={INK} strokeWidth="2.5" />
        <line x1={cx} y1={cy} x2={qx} y2={qy} stroke={INK} strokeWidth="2.5" />
        <path d={arcPath(cx, cy, 26, from, to)} fill="none" stroke={RED} strokeWidth="2.5" />
        <circle cx={cx} cy={cy} r="4" fill={INK} />
        <T x={cx} y={cy + 24} size={14}>O</T>
        <Dot x={px} y={py} label="A" color={INK} dx={8} dy={0} r={4} />
        <Dot x={qx} y={qy} label="B" color={INK} dx={-22} dy={0} r={4} />
        <T x={cx} y={cy - 34} size={13} color={RED}>{angle}°</T>
        {/* working */}
        <g fontFamily={MONO}>
          <T x="470" y="50" size={15} color={AMBER} font={MONO} opacity={1}>sector = {angle}/360 × π × {r}²</T>
          <T x="470" y="76" size={19} color={AMBER} font={MONO}>= {fmt(sector)}</T>
          <g style={{ opacity: step >= 1 ? 1 : 0, transition: 'opacity 500ms' }}>
            <T x="470" y="112" size={14} color={GREEN}>triangle OAB: {TRI_TEXT[angle][0]}</T>
            <T x="470" y="136" size={15} color={GREEN} font={MONO}>{TRI_TEXT[angle][1]}</T>
            <T x="470" y="162" size={19} color={GREEN} font={MONO}>= {fmt(tri)}</T>
          </g>
          <g style={{ opacity: step >= 2 ? 1 : 0, transition: 'opacity 500ms' }}>
            <T x="470" y="204" size={15} color={PINK} font={MONO}>segment = sector − triangle</T>
            <T x="470" y="236" size={22} color={PINK} font={MONO} weight={900}>= {fmt(seg)}</T>
          </g>
          <g style={{ opacity: step >= 3 ? 1 : 0, transition: 'opacity 500ms' }}>
            <T x="470" y="276" size={13} color="#94a3b8">(units: square cm, π = {pi}{angle !== 90 ? ', √3 ≈ 1.73' : ''})</T>
            <T x="470" y="306" size={14} color={SKY} font={MONO}>major = πr² − minor</T>
            <T x="470" y="330" size={17} color={SKY} font={MONO}>= {fmt(major)}</T>
          </g>
        </g>
        <T x={cx} y="350" size={13} color="#94a3b8" opacity={step >= 2 && step < 3 ? 1 : 0}>triangle taken away</T>
      </svg>
    </StoryStage>
  );
}

// ─── WIDGET 5: Real life: clock hands, wipers, cake slices, a brooch design ───
export function Class10AreasCirclesRealLifeWidget({ visual, onInteract }) {
  const [s, update] = useSceneState({ mode: 'clock', minutes: 5, slices: 8, task: null }, visual);
  const mode = ['clock', 'wiper', 'cake', 'brooch'].includes(s.mode) ? s.mode : 'clock';
  const minutes = clamp(Math.round(num(s.minutes, 5)), 0, 60);
  const slices = clamp(Math.round(num(s.slices, 8)), 2, 16);
  const M = useTween(minutes, 1400);
  const swing = useReplay(`${mode}-${JSON.stringify(visual || {})}`, 2200);
  const pull = useTween(mode === 'cake' ? 1 : 0, 900);
  const task = s.task && s.task.mode ? s.task : null;
  const done = !!task && mode === task.mode && (task.minutes === undefined || minutes === task.minutes) && (task.slices === undefined || slices === task.slices);
  useDone(done, onInteract);
  const P = 22 / 7;

  let picture;
  let title;
  let readouts = [];
  if (mode === 'clock') {
    const cx = 190;
    const cy = 180;
    const R = 140;
    const ang = M * 6;
    const area = (minutes * 6 / 360) * P * 196;
    title = `Minute hand, 14 cm, in ${minutes} minutes`;
    readouts = [['Angle swept', `${minutes * 6}°`], ['Area swept', `${fmt(area)} cm²`]];
    picture = (
      <>
        <circle cx={cx} cy={cy} r={R + 12} fill="#1e293b" stroke="#64748b" strokeWidth="4" />
        {ang > 0.3 && <path d={sectorPath(cx, cy, R, 90 - ang, 90)} fill={AMBER} opacity="0.6" />}
        {Array.from({ length: 12 }, (_, i) => {
          const [x, y] = polar(cx, cy, R - 4, 90 - i * 30);
          const [x2, y2] = polar(cx, cy, R - 18, 90 - i * 30);
          const [tx, ty] = polar(cx, cy, R - 34, 90 - i * 30);
          return (
            <g key={i}>
              <line x1={x} y1={y} x2={x2} y2={y2} stroke={INK} strokeWidth="3" />
              <T x={tx} y={ty + 6} size={16} color="#cbd5e1">{i === 0 ? 12 : i}</T>
            </g>
          );
        })}
        {(() => {
          const [hx, hy] = polar(cx, cy, R - 8, 90 - ang);
          const [sx, sy] = polar(cx, cy, 70, 90 - ang / 12 - 60);
          return (
            <>
              <line x1={cx} y1={cy} x2={sx} y2={sy} stroke="#94a3b8" strokeWidth="7" strokeLinecap="round" />
              <line x1={cx} y1={cy} x2={hx} y2={hy} stroke={SKY} strokeWidth="5" strokeLinecap="round" />
            </>
          );
        })()}
        <circle cx={cx} cy={cy} r="7" fill={INK} />
        <T x="460" y="70" size={16} color="#94a3b8">1 minute = 360/60 = 6°</T>
        <T x="460" y="110" size={18} color={AMBER} font={MONO}>θ = {minutes} × 6 = {minutes * 6}°</T>
        <T x="460" y="160" size={16} color={INK} font={MONO}>{minutes * 6}/360 × 22/7 × 14²</T>
        <T x="460" y="205" size={26} color={AMBER} font={MONO} weight={900}>= {fmt(area)} cm²</T>
        <T x="460" y="250" size={14} color="#94a3b8">The tip travels an arc of</T>
        <T x="460" y="276" size={18} color={PINK} font={MONO}>{fmt((minutes * 6 / 360) * 2 * P * 14)} cm</T>
      </>
    );
  } else if (mode === 'wiper') {
    const sw = 115 * (0.5 - 0.5 * Math.cos(Math.PI * swing));
    const L1 = { x: 190, y: 300 };
    const L2 = { x: 410, y: 300 };
    const R = 110;
    const a = 2 * (115 / 360) * P * 625;
    title = 'Two wipers, 25 cm blades, 115° each';
    readouts = [['One wiper', `${fmt(a / 2)} cm²`], ['Both wipers', `${fmt(a)} cm²`]];
    picture = (
      <>
        <path d="M 60 310 L 110 70 Q 300 40 490 70 L 540 310 Z" fill="#0c4a6e" fillOpacity="0.5" stroke="#64748b" strokeWidth="4" />
        {[L1, L2].map((p, i) => {
          const [bx, by] = polar(p.x, p.y, R, 180 - sw);
          return (
            <g key={i}>
              {sw > 0.5 && <path d={sectorPath(p.x, p.y, R, 180 - sw, 180)} fill={i ? SKY : AMBER} opacity="0.55" />}
              <line x1={p.x} y1={p.y} x2={bx} y2={by} stroke={INK} strokeWidth="5" strokeLinecap="round" />
              <circle cx={p.x} cy={p.y} r="7" fill={INK} />
            </g>
          );
        })}
        <T x="300" y="345" size={15} color={INK} font={MONO}>2 × 115/360 × 22/7 × 25 × 25 = {fmt(a)} cm²</T>
      </>
    );
  } else if (mode === 'cake') {
    const cx = 200;
    const cy = 185;
    const R = 130;
    const step = 360 / slices;
    const out = pull * 26;
    const mid = 90 - step / 2;
    const [ox, oy] = polar(0, 0, out, mid);
    title = `A 28 cm cake cut into ${slices} equal slices`;
    readouts = [['Slice angle', `${fmt(step)}°`], ['Slice top area', `${fmt(616 / slices)} cm²`], ['Crust arc', `${fmt(88 / slices)} cm`]];
    picture = (
      <>
        <circle cx={cx} cy={cy} r={R + 5} fill="#7c2d12" />
        {Array.from({ length: slices }, (_, i) => (
          <path key={`${slices}-${i}`} d={sectorPath(cx, cy, R, 90 - (i + 1) * step, 90 - i * step)} fill={i % 2 ? '#fde68a' : '#fcd34d'} stroke="#92400e" strokeWidth="2"
            transform={i === 0 ? `translate(${ox} ${oy})` : undefined} />
        ))}
        <path d={arcPath(cx + ox, cy + oy, R, 90 - step, 90)} fill="none" stroke={PINK} strokeWidth="7" strokeLinecap="round" />
        <T x="455" y="80" size={16} color="#94a3b8">radius 14 cm, π = 22/7</T>
        <T x="455" y="120" size={16} color={INK} font={MONO}>whole top = 616 cm²</T>
        <T x="455" y="160" size={20} color={AMBER} font={MONO}>slice = 616 ÷ {slices}</T>
        <T x="455" y="195" size={24} color={AMBER} font={MONO} weight={900}>= {fmt(616 / slices)} cm²</T>
        <T x="455" y="245" size={16} color={INK} font={MONO}>rim = 88 cm</T>
        <T x="455" y="280" size={20} color={PINK} font={MONO}>crust = {fmt(88 / slices)} cm</T>
      </>
    );
  } else {
    const cx = 190;
    const cy = 180;
    const R = 140;
    title = 'Silver brooch: diameter 35 mm, 5 diameters';
    readouts = [['Wire used', '285 mm'], ['Each of 10 sectors', '96.25 mm²']];
    const grow = swing;
    picture = (
      <>
        <circle cx={cx} cy={cy} r={R} fill="#1e293b" />
        {Array.from({ length: 10 }, (_, i) => (
          <path key={i} d={sectorPath(cx, cy, R, 90 - (i + 1) * 36, 90 - i * 36)} fill={i % 2 ? PURPLE : SKY} opacity={0.25 + (i === 0 ? 0.5 : 0)} />
        ))}
        <path d={arcPath(cx, cy, R, 90, 90 - 360 * grow)} fill="none" stroke="#e5e7eb" strokeWidth="5" />
        {Array.from({ length: 5 }, (_, i) => {
          const [x1, y1] = polar(cx, cy, R, 90 - i * 36);
          const [x2, y2] = polar(cx, cy, R, 270 - i * 36);
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#e5e7eb" strokeWidth="3" opacity={grow > i / 5 ? 1 : 0.15} style={{ transition: 'opacity 300ms' }} />;
        })}
        <T x="460" y="70" size={16} color="#94a3b8">wire = rim + 5 diameters</T>
        <T x="460" y="105" size={16} color={INK} font={MONO}>22/7 × 35 + 5 × 35</T>
        <T x="470" y="140" size={18} color={GREEN} font={MONO} weight={900}>= 110 + 175 = 285 mm</T>
        <T x="460" y="195" size={16} color="#94a3b8">each sector: 36°</T>
        <T x="460" y="230" size={16} color={INK} font={MONO}>1/10 × 22/7 × 17.5²</T>
        <T x="460" y="265" size={22} color={SKY} font={MONO} weight={900}>= 96.25 mm²</T>
      </>
    );
  }

  return (
    <StoryStage
      eyebrow="Visualizer · Sectors in daily life"
      title={title}
      accent="text-sky-400"
      footer={
        <div className="space-y-3">
          <ModePills value={mode} onChange={(m) => update({ mode: m })} options={[{ value: 'clock', label: 'Clock hand' }, { value: 'wiper', label: 'Car wipers' }, { value: 'cake', label: 'Cake slices' }, { value: 'brooch', label: 'Brooch design' }]} />
          {mode === 'clock' && <Slider label="Minutes passed" value={minutes} min={0} max={60} onChange={(v) => update({ minutes: v })} />}
          {mode === 'cake' && <Slider label="Number of equal slices" value={slices} min={2} max={16} onChange={(v) => update({ slices: v })} />}
          <div className="flex flex-wrap gap-2">
            {readouts.map(([l, v]) => <Readout key={l} label={l} value={v} />)}
          </div>
          {task && <TaskBanner text={task.text || 'Your turn!'} done={done} />}
        </div>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto select-none">
        <rect width={W} height={H} fill={BG} />
        {picture}
      </svg>
    </StoryStage>
  );
}

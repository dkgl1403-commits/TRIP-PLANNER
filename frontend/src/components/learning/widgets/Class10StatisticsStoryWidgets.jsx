import React, { useState, useEffect } from 'react';
import {
  StoryStage, ModePills, Readout, useTween, useSceneState, TaskBanner,
  INK, AMBER, SKY, GREEN, PINK, PURPLE, RED,
} from '../engine/storyKit';

// Class 10 · Statistics (NCERT Ch 13, rationalised) — scene-driven story widgets.
// Mean (direct, assumed mean, step deviation), mode and median of grouped data, the empirical relation,
// and choosing a measure. All data sets are made-up story data and must match seed_class10_story_statistics.py.

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const r2 = (v) => Math.round(v * 100) / 100;
const fmt = (v) => String(r2(v));
const FADE = '@keyframes c10stFade { from { opacity: 0; transform: translateY(6px) } to { opacity: 1; transform: none } }';

const DATA = {
  marks: { title: 'Mock test marks of 50 students', unit: 'marks', lo: 0, h: 20, f: [5, 9, 16, 12, 8] },
  cricket: { title: "Harsh's runs in 30 innings", unit: 'runs', lo: 0, h: 10, f: [4, 6, 9, 5, 4, 2] },
  bakery: { title: 'Laddoo boxes sold per day (40 days)', unit: 'boxes', lo: 20, h: 10, f: [3, 8, 14, 10, 5] },
  income: { title: 'Monthly income of 50 homes (Rs thousand)', unit: 'thousand', lo: 0, h: 20, f: [12, 20, 10, 4, 2, 2] },
  trains: { title: 'Delay of 50 trains (minutes)', unit: 'min', lo: 0, h: 10, f: [12, 15, 10, 8, 5] },
};

function stats(key) {
  const d = DATA[key] || DATA.marks;
  const k = d.f.length;
  const n = d.f.reduce((a, b) => a + b, 0);
  const lows = d.f.map((_, i) => d.lo + i * d.h);
  const xs = lows.map((l) => l + d.h / 2);
  const sumFx = d.f.reduce((a, f, i) => a + f * xs[i], 0);
  const mean = sumFx / n;
  let m = 0;
  d.f.forEach((f, i) => { if (f > d.f[m]) m = i; });
  const f1 = d.f[m];
  const f0 = m > 0 ? d.f[m - 1] : 0;
  const f2 = m < k - 1 ? d.f[m + 1] : 0;
  const mode = lows[m] + ((f1 - f0) / (2 * f1 - f0 - f2)) * d.h;
  const cf = [];
  d.f.reduce((a, f) => { cf.push(a + f); return a + f; }, 0);
  const mc = cf.findIndex((c) => c >= n / 2);
  const cfb = mc > 0 ? cf[mc - 1] : 0;
  const median = lows[mc] + ((n / 2 - cfb) / d.f[mc]) * d.h;
  return { ...d, k, n, lows, xs, sumFx, mean, m, f0, f1, f2, mode, cf, mc, cfb, median, hi: d.lo + k * d.h };
}

function useReplay(dep, duration = 1200) {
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

function useDone(done, onInteract) {
  useEffect(() => {
    if (done) onInteract?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done]);
}

function Slider({ label, value, min, max, step = 1, onChange, shown }) {
  return (
    <label className="block text-xs text-slate-400">
      {label}: <span className="text-amber-300 font-mono font-bold">{shown ?? value}</span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(+e.target.value)} className="w-full accent-amber-400" />
    </label>
  );
}

function Cell({ x, y, children, color = INK, show = true, delay = 0, bold, size = 15 }) {
  return (
    <text x={x} y={y} textAnchor="middle" fill={color} fontSize={size} fontWeight={bold ? 900 : 600} fontFamily="monospace"
      style={{ opacity: show ? 1 : 0, transition: `opacity 450ms ease ${delay}ms` }}>{children}</text>
  );
}

// Small histogram used on the side of the mean widget
function MiniHist({ st, x0, y0, w, h, grow, meanX, guessX, showMean }) {
  const maxF = Math.max(...st.f);
  const bw = w / st.k;
  const sx = (v) => x0 + ((v - st.lo) / (st.hi - st.lo)) * w;
  return (
    <g>
      {st.f.map((f, i) => {
        const bh = (f / maxF) * (h - 20) * grow;
        return <rect key={`${st.title}-${i}`} x={x0 + i * bw + 1} y={y0 + h - bh} width={bw - 2} height={bh} fill={SKY} opacity="0.75" rx="2" />;
      })}
      <line x1={x0} y1={y0 + h} x2={x0 + w} y2={y0 + h} stroke={INK} strokeWidth="2" />
      {[...st.lows, st.hi].map((v, i) => (
        <text key={`t${i}`} x={x0 + i * bw} y={y0 + h + 16} textAnchor="middle" fill="#94a3b8" fontSize="11" fontFamily="monospace">{v}</text>
      ))}
      {guessX != null && (
        <g>
          <polygon points={`${sx(guessX)},${y0 + h + 22} ${sx(guessX) - 9},${y0 + h + 38} ${sx(guessX) + 9},${y0 + h + 38}`} fill={PINK} />
          <text x={sx(guessX)} y={y0 + h + 54} textAnchor="middle" fill={PINK} fontSize="12" fontWeight="800">guess</text>
        </g>
      )}
      <g style={{ opacity: showMean ? 1 : 0, transition: 'opacity 500ms ease' }}>
        <line x1={sx(meanX)} y1={y0 + 4} x2={sx(meanX)} y2={y0 + h} stroke={AMBER} strokeWidth="3" strokeDasharray="6 4" />
        <polygon points={`${sx(meanX)},${y0 + h} ${sx(meanX) - 11},${y0 + h + 18} ${sx(meanX) + 11},${y0 + h + 18}`} fill={AMBER} />
        <text x={sx(meanX)} y={y0 - 2} textAnchor="middle" fill={AMBER} fontSize="13" fontWeight="900">mean {fmt(meanX)}</text>
      </g>
    </g>
  );
}

// ─── WIDGET 1: Mean of grouped data — direct, assumed mean and step deviation ───
export function Class10StatisticsMeanWidget({ visual, onInteract }) {
  const [s, update] = useSceneState({ data: 'marks', mode: 'direct', show: 4, ai: 2, guess: null, task: null }, visual);
  const st = stats(s.data);
  const mode = ['direct', 'assumed', 'step'].includes(s.mode) ? s.mode : 'direct';
  const ai = clamp(Math.round(Number(s.ai)) || 0, 0, st.k - 1);
  const a = st.xs[ai];
  const show = clamp(Number(s.show) || 0, 0, 4);
  const grow = useReplay(s.data, 1000);
  const task = s.task && s.task.kind ? s.task : null;
  const guess = s.guess == null ? null : Number(s.guess);
  const ds = st.xs.map((x) => x - a);
  const us = ds.map((d) => d / st.h);
  const col4 = mode === 'assumed' ? ds : us;
  const prod = mode === 'direct' ? st.xs.map((x, i) => x * st.f[i]) : col4.map((v, i) => v * st.f[i]);
  const sumProd = prod.reduce((p, q) => p + q, 0);
  const meanShown = useTween(st.mean, 800);

  const done = !!task && (
    (task.kind === 'guess' && guess != null && Math.abs(guess - st.mean) <= 2)
    || (task.kind === 'a' && mode === task.mode && ai === task.ai)
  );
  useDone(done, onInteract);

  const cols = mode === 'direct'
    ? [['Class', 52], ['f', 118], ['x', 170], ['f x', 250]]
    : [['Class', 52], ['f', 112], ['x', 160], [mode === 'assumed' ? 'd = x - a' : 'u = d / h', 228], [mode === 'assumed' ? 'f d' : 'f u', 312]];
  const rowY = (i) => 74 + i * 30;
  const sumY = rowY(st.k) + 8;
  let resultText;
  if (mode === 'direct') resultText = `Mean = ${sumProd} / ${st.n} = ${fmt(st.mean)}`;
  else if (mode === 'assumed') resultText = `Mean = ${a} + ${sumProd} / ${st.n} = ${fmt(st.mean)}`;
  else resultText = `Mean = ${a} + ${st.h} x (${sumProd} / ${st.n}) = ${fmt(st.mean)}`;

  return (
    <StoryStage eyebrow="Visualizer · Mean of grouped data" title={st.title}
      footer={(
        <div className="space-y-3">
          <style>{FADE}</style>
          <ModePills value={mode} onChange={(v) => update({ mode: v, show: 4 })} options={[
            { value: 'direct', label: 'Direct method' }, { value: 'assumed', label: 'Assumed mean' }, { value: 'step', label: 'Step deviation' }]} />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {mode !== 'direct' && <Slider label="Assumed mean a" value={ai} min={0} max={st.k - 1} shown={a} onChange={(v) => update({ ai: v, show: 4 })} />}
            {task && task.kind === 'guess' && (
              <Slider label="Your guess for the balance point" value={guess ?? st.lo} min={st.lo} max={st.hi} onChange={(v) => update({ guess: v })} />
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            <Readout label="Σf" value={st.n} tone="text-sky-300" />
            <Readout label={mode === 'direct' ? 'Σfx' : mode === 'assumed' ? 'Σfd' : 'Σfu'} value={show >= 3 ? sumProd : '?'} tone="text-pink-300" />
            <Readout label="Mean" value={show >= 4 ? fmt(meanShown) : '?'} tone="text-amber-300" />
          </div>
          {task && <TaskBanner text={task.text} done={done} />}
        </div>
      )}>
      <svg viewBox="0 0 600 360" className="w-full h-auto select-none">
        <rect x="8" y="30" width="350" height={sumY - 12} rx="10" fill="#0f172a" stroke="#334155" />
        {cols.map(([t, x], ci) => (
          <Cell key={`${mode}-h${ci}`} x={x} y={54} color={ci <= 1 ? SKY : ci === 2 ? GREEN : PINK} bold show={ci < 2 || show >= ci - 1} delay={ci * 80}>{t}</Cell>
        ))}
        {st.f.map((f, i) => {
          const y = rowY(i) + 18;
          const cells = mode === 'direct'
            ? [`${st.lows[i]}-${st.lows[i] + st.h}`, f, st.xs[i], prod[i]]
            : [`${st.lows[i]}-${st.lows[i] + st.h}`, f, st.xs[i], fmt(col4[i]), fmt(prod[i])];
          const isA = mode !== 'direct' && i === ai;
          return (
            <g key={`${s.data}-${mode}-${i}`}>
              {isA && <rect x="14" y={rowY(i)} width="338" height="26" rx="6" fill={AMBER} opacity="0.15" />}
              {cells.map((c, ci) => {
                const need = mode === 'direct' ? [0, 0, 1, 2][ci] : [0, 0, 1, 2, 3][ci];
                return <Cell key={ci} x={cols[ci][1]} y={y} show={show >= need} delay={need > 0 ? i * 120 : 0} color={isA && ci === 2 ? AMBER : INK}>{c}</Cell>;
              })}
            </g>
          );
        })}
        <line x1="16" y1={sumY - 14} x2="350" y2={sumY - 14} stroke="#475569" />
        <Cell x={52} y={sumY + 6} color={SKY} bold>Total</Cell>
        <Cell x={cols[1][1]} y={sumY + 6} color={SKY} bold>{st.n}</Cell>
        <Cell x={cols[cols.length - 1][1]} y={sumY + 6} color={PINK} bold show={show >= 3}>{sumProd}</Cell>
        <text x="16" y={sumY + 46} fill={AMBER} fontSize="16" fontWeight="900" fontFamily="monospace" style={{ opacity: show >= 4 ? 1 : 0, transition: 'opacity 500ms ease 300ms' }}>{resultText}</text>
        {mode === 'step' && show >= 2 && <text x="16" y={sumY + 70} fill="#94a3b8" fontSize="12">class size h = {st.h}, a = {a}</text>}
        <MiniHist st={st} x0={380} y0={70} w={205} h={170} grow={grow} meanX={meanShown} guessX={guess} showMean={show >= 4 && !(task && task.kind === 'guess' && !done)} />
        <text x="482" y="334" textAnchor="middle" fill="#94a3b8" fontSize="12">the mean is the balance point</text>
      </svg>
    </StoryStage>
  );
}

// Shared histogram for mode / empirical widgets
const HX0 = 60;
const HW = 500;
const HBASE = 290;
const HTOP = 70;

// ─── WIDGET 2: Mode of grouped data — modal class and the formula ───
export function Class10StatisticsModeWidget({ visual, onInteract }) {
  const [s, update] = useSceneState({ data: 'marks', step: 3, picked: null, task: null }, visual);
  const st = stats(s.data);
  const step = clamp(Number(s.step) || 0, 0, 3);
  const grow = useReplay(s.data, 1100);
  const task = s.task && s.task.kind ? s.task : null;
  const picked = s.picked == null ? null : Number(s.picked);
  const done = !!task && picked === st.m;
  useDone(done, onInteract);
  const maxF = Math.max(...st.f);
  const bw = HW / st.k;
  const sx = (v) => HX0 + ((v - st.lo) / (st.hi - st.lo)) * HW;
  const modeX = useTween(sx(st.mode), 900);
  const hideAnswer = task && !done;
  const show = hideAnswer ? 0 : step;
  const bh = (f) => (f / maxF) * (HBASE - HTOP) * grow;

  return (
    <StoryStage eyebrow="Visualizer · Mode of grouped data" title={st.title}
      footer={(
        <div className="space-y-3">
          <style>{FADE}</style>
          <ModePills value={show} onChange={(v) => update({ step: v, task: null })} options={[
            { value: 0, label: 'Histogram' }, { value: 1, label: 'Modal class' }, { value: 2, label: 'f0, f1, f2' }, { value: 3, label: 'Formula' }]} />
          {show >= 3 && (
            <div className="px-3 py-2 rounded-xl bg-slate-950 border border-emerald-500/40 font-mono text-sm text-emerald-300" style={{ animation: 'c10stFade 500ms ease' }}>
              Mode = l + (f1 − f0) / (2f1 − f0 − f2) × h = {st.lows[st.m]} + ({st.f1} − {st.f0}) / ({2 * st.f1} − {st.f0} − {st.f2}) × {st.h} = <b className="text-amber-300">{fmt(st.mode)}</b>
            </div>
          )}
          {task && <TaskBanner text={task.text} done={done} />}
        </div>
      )}>
      <svg viewBox="0 0 600 360" className="w-full h-auto select-none">
        {st.f.map((f, i) => {
          const isM = show >= 1 && i === st.m;
          const isN = show >= 2 && (i === st.m - 1 || i === st.m + 1);
          const wrongPick = picked === i && picked !== st.m;
          const fill = isM ? AMBER : isN ? PURPLE : wrongPick ? RED : SKY;
          const lab = isM ? 'f1' : show >= 2 && i === st.m - 1 ? 'f0' : show >= 2 && i === st.m + 1 ? 'f2' : '';
          return (
            <g key={`${s.data}-${i}`} onClick={() => update({ picked: i })} style={{ cursor: 'pointer' }}>
              <rect x={HX0 + i * bw + 2} y={HBASE - bh(f)} width={bw - 4} height={bh(f)} rx="3" fill={fill} opacity="0.8" style={{ transition: 'fill 400ms ease' }} />
              <text x={HX0 + i * bw + bw / 2} y={HBASE - bh(f) - 8} textAnchor="middle" fill={INK} fontSize="15" fontWeight="800" fontFamily="monospace">{f}</text>
              {lab && <text x={HX0 + i * bw + bw / 2} y={HBASE - 14} textAnchor="middle" fill="#0f172a" fontSize="18" fontWeight="900" style={{ animation: 'c10stFade 500ms ease' }}>{lab}</text>}
            </g>
          );
        })}
        <line x1={HX0} y1={HBASE} x2={HX0 + HW} y2={HBASE} stroke={INK} strokeWidth="2" />
        {[...st.lows, st.hi].map((v, i) => (
          <text key={`a${i}`} x={HX0 + i * bw} y={HBASE + 20} textAnchor="middle" fill="#94a3b8" fontSize="13" fontFamily="monospace">{v}</text>
        ))}
        <text x={300} y={HBASE + 42} textAnchor="middle" fill="#94a3b8" fontSize="13">{st.unit}  ·  frequency on top of each bar</text>
        {show >= 2 && (
          <g style={{ animation: 'c10stFade 500ms ease' }}>
            <text x={sx(st.lows[st.m])} y={HBASE + 62} textAnchor="middle" fill={GREEN} fontSize="14" fontWeight="900">l = {st.lows[st.m]}, h = {st.h}</text>
          </g>
        )}
        {show >= 3 && (
          <g style={{ animation: 'c10stFade 600ms ease' }}>
            <line x1={modeX} y1={HTOP + 4} x2={modeX} y2={HBASE} stroke={PINK} strokeWidth="3" strokeDasharray="6 4" />
            <text x={modeX} y={HTOP - 30} textAnchor="middle" fill={PINK} fontSize="15" fontWeight="900">mode {fmt(st.mode)}</text>
          </g>
        )}
      </svg>
    </StoryStage>
  );
}

// ─── WIDGET 3: Median of grouped data — cumulative frequency and the median class ───
export function Class10StatisticsMedianWidget({ visual, onInteract }) {
  const [s, update] = useSceneState({ data: 'marks', step: 3, picked: null, task: null }, visual);
  const st = stats(s.data);
  const task = s.task && s.task.kind ? s.task : null;
  const picked = s.picked == null ? null : Number(s.picked);
  const done = !!task && picked === st.mc;
  useDone(done, onInteract);
  const step = task && !done ? Math.min(1, Number(s.step) || 0) : clamp(Number(s.step) || 0, 0, 3);
  const grow = useReplay(`${s.data}-${step}`, 1200);
  const rowY = (i) => 70 + i * 32;
  const QX = 290;
  const QW = 290;
  const qx = (c) => QX + (c / st.n) * QW;
  const colors = [SKY, GREEN, PURPLE, PINK, AMBER, RED];
  const halfX = useTween(step >= 2 ? qx(st.n / 2) : QX, 900);
  const frac = (st.n / 2 - st.cfb) / st.f[st.mc];

  return (
    <StoryStage eyebrow="Visualizer · Median of grouped data" title={st.title}
      footer={(
        <div className="space-y-3">
          <style>{FADE}</style>
          <ModePills value={step} onChange={(v) => update({ step: v, task: null })} options={[
            { value: 0, label: 'Frequencies' }, { value: 1, label: 'Cumulative' }, { value: 2, label: 'Median class' }, { value: 3, label: 'Formula' }]} />
          {step >= 3 && (
            <div className="px-3 py-2 rounded-xl bg-slate-950 border border-emerald-500/40 font-mono text-sm text-emerald-300" style={{ animation: 'c10stFade 500ms ease' }}>
              Median = l + ((n/2 − cf) / f) × h = {st.lows[st.mc]} + (({st.n / 2} − {st.cfb}) / {st.f[st.mc]}) × {st.h} = <b className="text-amber-300">{fmt(st.median)}</b>
            </div>
          )}
          {task && <TaskBanner text={task.text} done={done} />}
        </div>
      )}>
      <svg viewBox="0 0 600 360" className="w-full h-auto select-none">
        <rect x="8" y="30" width="262" height={rowY(st.k) - 4} rx="10" fill="#0f172a" stroke="#334155" />
        <Cell x={60} y={52} color={SKY} bold>Class</Cell>
        <Cell x={140} y={52} color={SKY} bold>f</Cell>
        <Cell x={215} y={52} color={GREEN} bold show={step >= 1}>cf</Cell>
        {st.f.map((f, i) => {
          const isMc = step >= 2 && i === st.mc;
          const wrong = picked === i && picked !== st.mc;
          return (
            <g key={`${s.data}-${i}`} onClick={() => update({ picked: i })} style={{ cursor: 'pointer' }}>
              <rect x="14" y={rowY(i)} width="250" height="28" rx="6" fill={isMc ? AMBER : wrong ? RED : '#1e293b'} opacity={isMc || wrong ? 0.25 : 0.5} style={{ transition: 'fill 400ms ease' }} />
              <rect x="16" y={rowY(i) + 4} width="6" height="20" rx="2" fill={colors[i % colors.length]} />
              <Cell x={60} y={rowY(i) + 19}>{`${st.lows[i]}-${st.lows[i] + st.h}`}</Cell>
              <Cell x={140} y={rowY(i) + 19}>{f}</Cell>
              <Cell x={215} y={rowY(i) + 19} color={GREEN} show={step >= 1} delay={i * 180}>{st.cf[i]}</Cell>
            </g>
          );
        })}
        <Cell x={60} y={rowY(st.k) + 4} color={SKY} bold>n</Cell>
        <Cell x={140} y={rowY(st.k) + 4} color={SKY} bold>{st.n}</Cell>
        <text x={QX + QW / 2} y={52} textAnchor="middle" fill="#94a3b8" fontSize="12">all {st.n} values standing in order</text>
        {st.f.map((f, i) => {
          const c0 = i > 0 ? st.cf[i - 1] : 0;
          const w = ((f / st.n) * QW) * (step >= 1 ? grow : 1);
          return (
            <g key={`q${s.data}-${i}`}>
              <rect x={qx(c0) * (step >= 1 ? 1 : 1)} y={70} width={Math.max(0, (f / st.n) * QW - 1)} height={36} fill={colors[i % colors.length]} opacity={step >= 2 && i !== st.mc ? 0.35 : 0.85} rx="2" />
              {step >= 1 && <rect x={qx(c0)} y={110} width={Math.max(0, w - 1)} height={4} fill={GREEN} />}
              {step >= 1 && <text x={qx(st.cf[i])} y={130} textAnchor="middle" fill={GREEN} fontSize="11" fontFamily="monospace" style={{ opacity: grow > 0.9 ? 1 : 0, transition: 'opacity 300ms' }}>{st.cf[i]}</text>}
            </g>
          );
        })}
        <g style={{ opacity: step >= 2 ? 1 : 0, transition: 'opacity 400ms ease' }}>
          <line x1={halfX} y1={58} x2={halfX} y2={116} stroke={AMBER} strokeWidth="3" />
          <text x={halfX} y={150} textAnchor="middle" fill={AMBER} fontSize="13" fontWeight="900">n/2 = {st.n / 2}</text>
        </g>
        {step >= 3 && (
          <g style={{ animation: 'c10stFade 600ms ease' }}>
            <line x1={qx(st.cfb)} y1={106} x2={QX} y2={200} stroke="#475569" strokeDasharray="4 4" />
            <line x1={qx(st.cf[st.mc])} y1={106} x2={QX + QW} y2={200} stroke="#475569" strokeDasharray="4 4" />
            <rect x={QX} y={200} width={QW} height={30} rx="4" fill={colors[st.mc % colors.length]} opacity="0.3" />
            <rect x={QX} y={200} width={QW * frac * grow} height={30} rx="4" fill={AMBER} opacity="0.75" />
            <text x={QX} y={250} textAnchor="middle" fill={INK} fontSize="12" fontFamily="monospace">{st.lows[st.mc]}</text>
            <text x={QX + QW} y={250} textAnchor="middle" fill={INK} fontSize="12" fontFamily="monospace">{st.lows[st.mc] + st.h}</text>
            <text x={QX + QW / 2} y={220} textAnchor="middle" fill="#0f172a" fontSize="12" fontWeight="900">{st.n / 2 - st.cfb} of {st.f[st.mc]} values</text>
            <line x1={QX + QW * frac} y1={196} x2={QX + QW * frac} y2={262} stroke={PINK} strokeWidth="3" />
            <text x={clamp(QX + QW * frac, QX + 30, QX + QW - 30)} y={280} textAnchor="middle" fill={PINK} fontSize="15" fontWeight="900">median {fmt(st.median)}</text>
            <text x={QX + QW / 2} y={306} textAnchor="middle" fill="#94a3b8" fontSize="12">cf before = {st.cfb}, f = {st.f[st.mc]}, l = {st.lows[st.mc]}, h = {st.h}</text>
          </g>
        )}
      </svg>
    </StoryStage>
  );
}

// ─── WIDGET 4: Mean, median and mode together; the empirical relation; choosing a measure ───
const SCENARIOS = [
  { q: 'Mummy must decide which laddoo box size to stock the most.', a: 'mode', why: 'The most popular size is the mode.' },
  { q: 'A news report wants the typical income in a colony where two homes are very rich.', a: 'median', why: 'The median ignores the few extreme values.' },
  { q: 'Papa needs the total delay of all trains for the month from one figure.', a: 'mean', why: 'Mean times number of trains gives the total.' },
  { q: 'The school compares the overall performance of two sections in a test.', a: 'mean', why: 'The mean uses every mark, so it compares whole groups.' },
];

export function Class10StatisticsCompareWidget({ visual, onInteract }) {
  const [s, update] = useSceneState({ mode: 'relation', data: 'marks', show: 3, scenario: 0, pick: null, task: null }, visual);
  const mode = s.mode === 'choose' ? 'choose' : 'relation';
  const st = stats(s.data);
  const show = clamp(Number(s.show) || 0, 0, 4);
  const task = s.task && s.task.kind ? s.task : null;
  const sc = SCENARIOS[clamp(Math.round(Number(s.scenario)) || 0, 0, SCENARIOS.length - 1)];
  const done = !!task && mode === 'choose' && s.pick === sc.a;
  useDone(done, onInteract);
  const grow = useReplay(s.data, 1000);
  const sx = (v) => HX0 + ((v - st.lo) / (st.hi - st.lo)) * HW;
  const mx = useTween(sx(st.mean), 900);
  const dx = useTween(sx(st.median), 900);
  const ox = useTween(sx(st.mode), 900);
  const maxF = Math.max(...st.f);
  const bw = HW / st.k;
  const markers = [
    { x: ox, v: st.mode, c: PINK, t: 'mode', y: 60, need: 1 },
    { x: dx, v: st.median, c: SKY, t: 'median', y: 84, need: 2 },
    { x: mx, v: st.mean, c: AMBER, t: 'mean', y: 108, need: 3 },
  ];

  return (
    <StoryStage eyebrow={mode === 'relation' ? 'Visualizer · 3 Median = Mode + 2 Mean' : 'Visualizer · Choosing a measure'} title={mode === 'relation' ? st.title : 'Which average fits?'}
      footer={(
        <div className="space-y-3">
          <style>{FADE}</style>
          {mode === 'relation' ? (
            <>
              <ModePills value={s.data} onChange={(v) => update({ data: v, show: 4 })} options={[
                { value: 'marks', label: 'Test marks' }, { value: 'bakery', label: 'Laddoo sales' }, { value: 'trains', label: 'Train delays' }, { value: 'income', label: 'Incomes' }]} />
              <div className="flex flex-wrap gap-2">
                <Readout label="Mode" value={show >= 1 ? fmt(st.mode) : '?'} tone="text-pink-300" />
                <Readout label="Median" value={show >= 2 ? fmt(st.median) : '?'} tone="text-sky-300" />
                <Readout label="Mean" value={show >= 3 ? fmt(st.mean) : '?'} tone="text-amber-300" />
                <Readout label="3 × Median" value={show >= 4 ? fmt(3 * st.median) : '?'} tone="text-sky-300" />
                <Readout label="Mode + 2 × Mean" value={show >= 4 ? fmt(st.mode + 2 * st.mean) : '?'} tone="text-emerald-300" />
              </div>
            </>
          ) : (
            <ModePills value={s.pick} onChange={(v) => update({ pick: v })} options={[
              { value: 'mean', label: 'Mean' }, { value: 'median', label: 'Median' }, { value: 'mode', label: 'Mode' }]} />
          )}
          {task && <TaskBanner text={task.text} done={done} />}
        </div>
      )}>
      <svg viewBox="0 0 600 360" className="w-full h-auto select-none">
        {mode === 'relation' ? (
          <g>
            {st.f.map((f, i) => {
              const h = (f / maxF) * 150 * grow;
              return <rect key={`${s.data}-${i}`} x={HX0 + i * bw + 2} y={HBASE - h} width={bw - 4} height={h} rx="3" fill={SKY} opacity="0.25" />;
            })}
            <line x1={HX0} y1={HBASE} x2={HX0 + HW} y2={HBASE} stroke={INK} strokeWidth="2" />
            {[...st.lows, st.hi].map((v, i) => (
              <text key={`a${i}`} x={HX0 + i * bw} y={HBASE + 20} textAnchor="middle" fill="#94a3b8" fontSize="13" fontFamily="monospace">{v}</text>
            ))}
            {markers.map((m) => (
              <g key={m.t} style={{ opacity: show >= m.need ? 1 : 0, transition: 'opacity 500ms ease' }}>
                <line x1={m.x} y1={m.y + 6} x2={m.x} y2={HBASE} stroke={m.c} strokeWidth="3" strokeDasharray="6 4" />
                <circle cx={m.x} cy={HBASE} r="7" fill={m.c} />
                <text x={m.x + (m.t === 'mode' ? -8 : 8)} y={m.y} textAnchor={m.t === 'mode' ? 'end' : 'start'} fill={m.c} fontSize="14" fontWeight="900">{m.t} {fmt(m.v)}</text>
              </g>
            ))}
            <text x={300} y={HBASE + 46} textAnchor="middle" fill={show >= 4 ? GREEN : '#94a3b8'} fontSize="14" fontWeight="800">
              {show >= 4 ? `3 × ${fmt(st.median)} = ${fmt(3 * st.median)}   vs   ${fmt(st.mode)} + 2 × ${fmt(st.mean)} = ${fmt(st.mode + 2 * st.mean)}` : 'the three averages of the same data'}
            </text>
          </g>
        ) : (
          <g key={sc.q}>
            <rect x="30" y="40" width="540" height="110" rx="16" fill="#0f172a" stroke={AMBER} strokeWidth="2" />
            <foreignObject x="45" y="52" width="510" height="90">
              <div style={{ color: '#fde68a', fontSize: 20, fontWeight: 700, lineHeight: 1.35, fontFamily: 'sans-serif' }}>{sc.q}</div>
            </foreignObject>
            {['mean', 'median', 'mode'].map((t, i) => {
              const picked = s.pick === t;
              const ok = picked && t === sc.a;
              const col = ok ? GREEN : picked ? RED : '#334155';
              return (
                <g key={t} onClick={() => update({ pick: t })} style={{ cursor: 'pointer' }}>
                  <rect x={45 + i * 180} y="180" width="150" height="70" rx="14" fill="#0f172a" stroke={col} strokeWidth="3" style={{ transition: 'stroke 300ms' }} />
                  <text x={120 + i * 180} y="223" textAnchor="middle" fill={picked ? col : INK} fontSize="22" fontWeight="900">{t}</text>
                </g>
              );
            })}
            {s.pick && (
              <text x="300" y="300" textAnchor="middle" fill={s.pick === sc.a ? GREEN : RED} fontSize="16" fontWeight="800" style={{ animation: 'c10stFade 400ms ease' }}>
                {s.pick === sc.a ? sc.why : 'Think again: who or what is the answer for?'}
              </text>
            )}
          </g>
        )}
      </svg>
    </StoryStage>
  );
}

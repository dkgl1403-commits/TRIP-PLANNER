import React, { useEffect, useRef, useState } from 'react';
import { WidgetRegistry } from '../widgets/AcademicWidgets';
import { StoryPlayer } from './StoryPlayer';
import { MiniChallenge } from './MiniChallenge';
import { StageFullscreenContext, Stage3DContext } from './storyKit';
import { KidModeContext, KID_FONT, Avatar, KidButton, playSfx, isSfxMuted, setSfxMuted, useKidFont } from './kidKit';
import confetti from 'canvas-confetti';

// ─── Game mode for young learners (Class 5 and below) ───
// The lesson becomes a game: a level map, a full-screen play screen where a family member tells the story
// in a speech bubble while the child plays with the picture, stars for every task, and a level-complete party.

const LEVEL_COLOURS = ['#f97316', '#ec4899', '#8b5cf6', '#0ea5e9', '#22c55e', '#eab308', '#ef4444', '#14b8a6'];
const shortTitle = (t = '') => t.replace(/^(Story|Part)\s*\d+\s*:\s*/i, '').replace(/\s*·.*$/, '');

const readJSON = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
};
const writeJSON = (key, value) => {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage unavailable */ }
};

function Backdrop() {
  // Bright sky with slow floating bubbles and clouds
  const bubbles = [[8, 20, 70, 0], [82, 12, 46, 3], [70, 70, 90, 6], [15, 78, 54, 2], [45, 40, 36, 8], [92, 52, 60, 5]];
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <style>{`
        @keyframes kidFloat { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-24px) } }
        @keyframes kidDrift { from { transform: translateX(-30vw) } to { transform: translateX(110vw) } }
      `}</style>
      <div className="absolute inset-0 bg-gradient-to-b from-sky-400 via-indigo-400 to-fuchsia-400" />
      {bubbles.map(([x, y, s, d], i) => (
        <div key={i} className="absolute rounded-full bg-white/20 border-2 border-white/30"
          style={{ left: `${x}%`, top: `${y}%`, width: s, height: s, animation: `kidFloat ${6 + d}s ease-in-out ${d * 0.4}s infinite` }} />
      ))}
      {[12, 34, 58].map((top, i) => (
        <svg key={top} viewBox="0 0 120 50" width={140 - i * 25} className="absolute opacity-80" style={{ top: `${top}%`, animation: `kidDrift ${50 + i * 18}s linear ${-i * 15}s infinite` }}>
          <path d="M 20 40 Q 4 40 8 28 Q 6 14 24 16 Q 30 2 50 8 Q 66 0 76 14 Q 98 10 100 28 Q 116 30 110 40 Z" fill="#fff" />
        </svg>
      ))}
    </div>
  );
}

function Stars({ n, size = 22 }) {
  return (
    <span className="inline-flex gap-0.5">
      {[0, 1, 2].map((i) => (
        <svg key={i} viewBox="0 0 24 24" width={size} height={size}>
          <path d="M12 2l2.9 6.3 6.9.7-5.2 4.6 1.5 6.8L12 17l-6.1 3.4 1.5-6.8L2.2 9l6.9-.7z" fill={i < n ? '#facc15' : 'rgba(255,255,255,0.35)'} stroke={i < n ? '#ca8a04' : 'rgba(30,27,75,0.25)'} strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
      ))}
    </span>
  );
}

function TopBar({ left, title, stars, language, setLanguage }) {
  const [mute, setMute] = useState(isSfxMuted());
  return (
    <div className="relative z-10 shrink-0 flex items-center gap-2 px-3 pt-[max(10px,env(safe-area-inset-top))] pb-2">
      {left}
      <div className="min-w-0 flex-1 text-center">
        <div className="truncate text-white text-lg sm:text-2xl font-extrabold drop-shadow-[0_2px_0_rgba(30,27,75,0.35)]">{title}</div>
      </div>
      <div className="flex items-center gap-1 rounded-2xl bg-white/90 px-2.5 py-1.5 shadow-[0_4px_0_rgba(30,27,75,0.2)]">
        <Stars n={1} size={20} /><span className="font-extrabold text-indigo-950 text-lg">{stars}</span>
      </div>
      <button onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')} title="Language" className="w-11 h-11 rounded-2xl bg-white/90 text-indigo-950 font-extrabold shadow-[0_4px_0_rgba(30,27,75,0.2)] active:translate-y-1">
        {language === 'en' ? 'EN' : 'हि'}
      </button>
      <button onClick={() => { setSfxMuted(!mute); setMute(!mute); }} title={mute ? 'Sounds on' : 'Sounds off'} className="w-11 h-11 rounded-2xl bg-white/90 text-indigo-950 shadow-[0_4px_0_rgba(30,27,75,0.2)] active:translate-y-1 flex items-center justify-center">
        <span className="material-symbols-outlined">{mute ? 'volume_off' : 'volume_up'}</span>
      </button>
    </div>
  );
}

const iconBtn = 'w-11 h-11 shrink-0 rounded-2xl bg-white/90 text-indigo-950 shadow-[0_4px_0_rgba(30,27,75,0.2)] active:translate-y-1 flex items-center justify-center';

// Winding path of levels; every level shows its stars
function LevelMap({ parts, stars, current, onPick }) {
  return (
    <div className="relative z-10 flex-1 overflow-y-auto px-4 pb-10">
      <div className="mx-auto max-w-md flex flex-col items-center gap-1 pt-2">
        {parts.map((p, i) => {
          const colour = LEVEL_COLOURS[i % LEVEL_COLOURS.length];
          const offset = [0, 70, 0, -70][i % 4];
          const isNext = i === current;
          return (
            <div key={i} className="flex flex-col items-center" style={{ transform: `translateX(${offset}px)` }}>
              {i > 0 && <div className="h-6 w-2 rounded-full bg-white/60 mb-1" />}
              <button
                onClick={() => { playSfx('pop'); onPick(i); }}
                title={`Level ${i + 1}: ${shortTitle(p.title)}`}
                className={`relative w-[76px] h-[76px] rounded-full text-white text-3xl font-extrabold border-[5px] border-white shadow-[0_7px_0_rgba(30,27,75,0.25)] active:translate-y-1 ${isNext ? 'animate-bounce' : ''}`}
                style={{ background: colour, animationDuration: '1.6s' }}
              >
                {i === parts.length - 1 ? '🏆' : i === parts.length - 2 ? '🧩' : i + 1}
              </button>
              <div className="mt-1 rounded-xl bg-white/90 px-3 py-1 text-center shadow-[0_3px_0_rgba(30,27,75,0.15)] max-w-[220px]">
                <div className="text-sm font-extrabold text-indigo-950 leading-tight">{shortTitle(p.title)}</div>
                <Stars n={stars[i] || 0} size={16} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// Grown-ups corner: the reading notes, key idea, quick check and teacher notes for the level
function GrownUps({ part, onClose }) {
  const [tab, setTab] = useState('notes');
  const tabs = [['notes', 'Notes'], ...(part.miniChallenge ? [['check', 'Quick check']] : []), ...(part.teacherNotes ? [['teacher', 'For teachers']] : [])];
  return (
    <div className="fixed inset-0 z-[160] flex flex-col justify-end bg-indigo-950/60" onClick={onClose}>
      <div className="max-h-[82vh] overflow-y-auto rounded-t-[28px] bg-white p-4 pb-8 text-slate-800" onClick={(e) => e.stopPropagation()}>
        <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-slate-300" />
        <div className="flex items-center gap-2 mb-3">
          <span className="material-symbols-outlined text-violet-600">family_restroom</span>
          <h2 className="font-extrabold text-indigo-950 text-lg flex-1">Grown-ups corner</h2>
          <button onClick={onClose} className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center"><span className="material-symbols-outlined">close</span></button>
        </div>
        {part.keyInsight && <div className="mb-3 rounded-2xl bg-yellow-100 border-2 border-yellow-300 p-3 text-sm font-semibold text-indigo-950">💡 {part.keyInsight}</div>}
        <div className="flex gap-2 mb-3">
          {tabs.map(([k, label]) => (
            <button key={k} onClick={() => setTab(k)} className={`px-3 py-1.5 rounded-full text-sm font-bold ${tab === k ? 'bg-violet-600 text-white' : 'bg-slate-100 text-slate-600'}`}>{label}</button>
          ))}
        </div>
        {tab === 'notes' && <div className="prose prose-sm max-w-none kid-notes" dangerouslySetInnerHTML={{ __html: part.narrative || '' }} />}
        {tab === 'check' && <div className="bg-slate-900 rounded-2xl p-2"><MiniChallenge challenge={part.miniChallenge} /></div>}
        {tab === 'teacher' && <div className="prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: part.teacherNotes }} />}
      </div>
    </div>
  );
}

function LevelComplete({ level, total, stars, onNext, onAgain, onMap, isLast }) {
  useEffect(() => {
    playSfx('win');
    confetti({ particleCount: 140, spread: 90, origin: { y: 0.55 }, colors: LEVEL_COLOURS });
  }, []);
  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center bg-indigo-950/50 p-5">
      <div className="w-full max-w-sm rounded-[32px] bg-white border-[6px] border-yellow-300 p-5 text-center shadow-[0_12px_0_rgba(30,27,75,0.3)]" style={{ fontFamily: KID_FONT }}>
        <div className="flex justify-center -mt-16 mb-1"><div className="rounded-full bg-white p-1 shadow-xl"><Avatar who="Dadi" size={96} talking /></div></div>
        <div className="text-3xl font-extrabold text-indigo-950">{isLast ? 'You did it!' : 'Level complete!'}</div>
        <div className="text-slate-500 font-bold mb-2">Level {level} of {total}</div>
        <div className="flex justify-center mb-4"><Stars n={stars} size={46} /></div>
        <div className="flex flex-col gap-3">
          {!isLast && <KidButton tone="grass" sound="whoosh" onClick={onNext} className="text-xl">Next level ▶</KidButton>}
          <div className="flex gap-3">
            <KidButton tone="white" onClick={onAgain} className="flex-1">↺ Again</KidButton>
            <KidButton tone="sky" onClick={onMap} className="flex-1">🗺️ Map</KidButton>
          </div>
        </div>
      </div>
    </div>
  );
}

// `preview` (dev lesson preview / screenshot tool): opens straight into level 1 and "Done" moves to the next level.
export default function KidLessonEngine({ config, topicName, topicId, onBack, updateProgress, startPart = 0, preview = false }) {
  useKidFont();
  const parts = config.parts;
  const [screen, setScreen] = useState(preview ? 'play' : 'map');
  const [partIdx, setPartIdx] = useState(startPart);
  const [sceneIdx, setSceneIdx] = useState(0);
  const [interactionDone, setInteractionDone] = useState(false);
  const [language, setLanguage] = useState('en');
  const [stars, setStars] = useState(() => readJSON(`kid_stars_${topicId}`, {}));
  const [tasks, setTasks] = useState({});
  const [finished, setFinished] = useState(false);
  const [grownUps, setGrownUps] = useState(false);
  const [round, setRound] = useState(0);
  const playerRef = useRef(null);

  const part = parts[partIdx];
  const scenes = Array.isArray(part.scenes) && part.scenes.length ? part.scenes : null;
  const scene = scenes ? scenes[Math.min(sceneIdx, scenes.length - 1)] : null;
  const totalStars = Object.values(stars).reduce((a, b) => a + b, 0);
  const nextLevel = Math.min(parts.length - 1, parts.findIndex((_, i) => !stars[i]) === -1 ? parts.length - 1 : parts.findIndex((_, i) => !stars[i]));

  useEffect(() => { setInteractionDone(false); }, [partIdx, sceneIdx, round]);
  useEffect(() => () => { if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {}); }, []);

  const award = (idx, n) => {
    setStars((s) => {
      if ((s[idx] || 0) >= n) return s;
      const next = { ...s, [idx]: n };
      writeJSON(`kid_stars_${topicId}`, next);
      return next;
    });
  };

  // Stars: 1 for finishing the story, +1 for each "your turn" task done (max 3)
  const taskCount = (tasks[partIdx] || []).length;
  const earned = Math.min(3, (finished ? 1 : 0) + taskCount + (scenes ? 0 : 1));

  const startLevel = (i) => {
    const el = document.documentElement;
    if (el.requestFullscreen && !document.fullscreenElement) el.requestFullscreen().catch(() => {});
    setPartIdx(i);
    setSceneIdx(0);
    setFinished(false);
    setTasks((t) => ({ ...t, [i]: [] }));
    setRound((r) => r + 1);
    setScreen('play');
    updateProgress?.(Math.round((i / Math.max(1, parts.length - 1)) * 100), false);
  };

  const onInteract = () => {
    setInteractionDone(true);
    playSfx('ding');
    if (scene?.wait) setTasks((t) => ({ ...t, [partIdx]: [...new Set([...(t[partIdx] || []), sceneIdx])] }));
  };

  const completeLevel = () => {
    award(partIdx, Math.max(1, earned));
    if (partIdx === parts.length - 1) updateProgress?.(100, true);
    if (preview && partIdx < parts.length - 1) { startLevel(partIdx + 1); return; }
    setScreen('done');
  };

  // The story has been told to the end (tasks included): celebrate the level
  useEffect(() => {
    if (!finished || screen !== 'play' || preview) return undefined;
    const t = setTimeout(completeLevel, 1400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finished]);

  const widget = part.widgetType && WidgetRegistry[part.widgetType]
    ? React.createElement(WidgetRegistry[part.widgetType], {
      key: `${partIdx}-${round}`,
      data: part.widgetData,
      part,
      visual: scene ? scene.visual : undefined,
      sceneIdx,
      onInteract,
    })
    : null;

  const shell = (children) => (
    <KidModeContext.Provider value>
      <Stage3DContext.Provider value={{ enabled: false }}>
        <StageFullscreenContext.Provider value={{ fullscreen: true, toggle: () => {} }}>
          <div className="fixed inset-0 z-[100] flex flex-col overflow-hidden text-indigo-950" style={{ fontFamily: KID_FONT }}>
            <Backdrop />
            {children}
          </div>
        </StageFullscreenContext.Provider>
      </Stage3DContext.Provider>
    </KidModeContext.Provider>
  );

  if (screen === 'map') {
    return shell(
      <>
        <TopBar
          left={<button onClick={() => { playSfx('tap'); onBack(); }} title="Exit" className={iconBtn}><span className="material-symbols-outlined">home</span></button>}
          title={topicName || 'Maths'}
          stars={totalStars}
          language={language}
          setLanguage={setLanguage}
        />
        <div className="relative z-10 px-4 pb-1 flex justify-center">
          <KidButton tone="sun" sound="whoosh" onClick={() => startLevel(nextLevel)} className="text-xl px-8">▶ Play level {nextLevel + 1}</KidButton>
        </div>
        <LevelMap parts={parts} stars={stars} current={nextLevel} onPick={startLevel} />
      </>
    );
  }

  return shell(
    <>
      <TopBar
        left={<button onClick={() => { playSfx('tap'); setScreen('map'); }} title="Level map" className={iconBtn}><span className="material-symbols-outlined">map</span></button>}
        title={`Level ${partIdx + 1} · ${shortTitle(part.title)}`}
        stars={totalStars}
        language={language}
        setLanguage={setLanguage}
      />
      <div className="relative z-10 flex-1 min-h-0 flex flex-col lg:flex-row gap-3 px-3 pb-3 max-w-6xl w-full mx-auto">
        <main className="flex-1 min-h-0 overflow-y-auto flex flex-col items-center">
          <div className="w-full max-w-2xl">{widget}</div>
        </main>
        <aside className="shrink-0 lg:w-[380px] flex flex-col gap-3 lg:justify-end pb-[env(safe-area-inset-bottom)]">
          {scenes ? (
            <StoryPlayer
              key={`${partIdx}-${round}`}
              variant="kid"
              scenes={scenes}
              sceneIdx={Math.min(sceneIdx, scenes.length - 1)}
              onSceneChange={setSceneIdx}
              language={language}
              narrator="female"
              interactionDone={interactionDone}
              controlRef={playerRef}
              onFinished={() => setFinished(true)}
            />
          ) : null}
          <div className="flex gap-2">
            <KidButton tone="white" onClick={() => setGrownUps(true)} className="flex-1 text-sm" title="Notes for parents and teachers">👪 Grown-ups</KidButton>
            <KidButton tone={finished || !scenes || taskCount > 0 ? 'grass' : 'sky'} sound="whoosh" onClick={completeLevel} className="flex-[1.4]" title={partIdx === parts.length - 1 ? 'Finish Lesson' : 'Next Step'}>
              {finished || !scenes ? 'Finish level ✓' : 'Done ✓'}
            </KidButton>
          </div>
        </aside>
      </div>
      {grownUps && <GrownUps part={part} onClose={() => setGrownUps(false)} />}
      {screen === 'done' && (
        <LevelComplete
          level={partIdx + 1}
          total={parts.length}
          stars={Math.max(1, earned)}
          isLast={partIdx === parts.length - 1}
          onNext={() => startLevel(partIdx + 1)}
          onAgain={() => startLevel(partIdx)}
          onMap={() => setScreen('map')}
        />
      )}
    </>
  );
}

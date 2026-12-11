import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { VoiceOver, loadTake, progress, wordFrame } from "../../kit";
import { CinemaGrade } from "../../kit/CinemaGrade";
import { BRAND } from "../../brand/brand";
import takeJson from "../../../public/vo/2026-12-11-the-watch-noticed/take.json";

// Formats lab F3 (B-roll story), dry-erase whiteboard version: a white gloss board, marker drawings that draw themselves
// (black, blue, red, green), magnets and eraser smudges; a new drawing every 1-2 s, an eraser wipe between shots.
// Source: Perez et al., NEJM 2019 (Apple Heart Study): 419,297 people, 0.52% notified, PPV 0.84 against an ECG patch.
// No brand name on screen. Ambient bed, no SFX. Ending answers: the alert reaches the plan.

const TAKE = loadTake(takeJson);
const TAIL = 66;
export const WATCH_DURATION = TAKE.totalFrames + TAIL;
type Line = { id: string; from: number; to: number };
const LINES = (takeJson as unknown as { scenes: Line[] }).scenes;
const L = (id: string) => LINES.find((l) => l.id === id)!;
const W = (id: string, word: string, n = 0) => wordFrame(TAKE, id, word, n);

const HAND = BRAND.theme.fontBody;
const C = { board: "#F6F7F4", black: "#23252B", blue: "#1F4FBF", red: "#D12E2E", green: "#1E9A5A", ghost: "#DADDD6", frame: "#B9BDC2" };

// a marker stroke that draws itself
const Ink: React.FC<{ d: string; f: number; at: number; dur?: number; color?: string; w?: number; fill?: string }> = ({ d, f, at, dur = 12, color = C.black, w = 10, fill }) => {
  const p = progress(f, at, dur);
  if (p <= 0) return null;
  return (
    <>
      <path d={d} pathLength={1} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round"
        strokeDasharray={1} strokeDashoffset={1 - p} opacity={0.92} />
      {fill && p >= 1 ? <path d={d} fill={fill} stroke="none" opacity={0.9} /> : null}
    </>
  );
};

const Word: React.FC<{ f: number; at: number; x: number; y: number; size?: number; color?: string; anchor?: "start" | "middle" | "end"; r?: number; children: React.ReactNode }> =
  ({ f, at, x, y, size = 72, color = C.black, anchor = "middle", r = -1.5, children }) => {
    const p = progress(f, at, 8);
    return (
      <text x={x} y={y} textAnchor={anchor} fontFamily={HAND} fontWeight={800} fontSize={size} fill={color} opacity={p}
        transform={`rotate(${r} ${x} ${y}) translate(0 ${(1 - p) * 10})`} style={{ letterSpacing: "-0.01em" }}>{children}</text>
    );
  };

const Board: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill style={{ background: `linear-gradient(160deg, #FFFFFF 0%, ${C.board} 45%, #ECEEEA 100%)` }}>
    {/* ghosts of old erased drawings */}
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <path d="M 120 300 Q 300 200 520 320 T 900 280" stroke={C.ghost} strokeWidth={18} fill="none" opacity={0.5} />
      <path d="M 160 1700 Q 420 1620 640 1720 T 980 1680" stroke={C.ghost} strokeWidth={22} fill="none" opacity={0.45} />
      <ellipse cx={860} cy={1500} rx={120} ry={60} fill={C.ghost} opacity={0.35} />
    </svg>
    {/* gloss highlight drifting slowly */}
    <AbsoluteFill style={{ background: `linear-gradient(115deg, transparent ${30 + (f % 400) / 40}%, #FFFFFFAA ${38 + (f % 400) / 40}%, transparent ${48 + (f % 400) / 40}%)` }} />
    {/* aluminium frame + tray */}
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 28, background: `linear-gradient(${C.frame}, #8E9399)` }} />
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 60, background: `linear-gradient(#9CA1A7, ${C.frame})` }} />
    {[C.red, C.blue, C.black, C.green].map((c, i) => (
      <div key={c} style={{ position: "absolute", bottom: 66, left: 120 + i * 120, width: 100, height: 26, borderRadius: 13, background: c, boxShadow: "0 6px 10px #0004" }} />
    ))}
  </AbsoluteFill>
);

const Magnet: React.FC<{ x: number; y: number; c?: string }> = ({ x, y, c = C.red }) => (
  <div style={{ position: "absolute", left: x - 28, top: y - 28, width: 56, height: 56, borderRadius: 28, background: c, boxShadow: "0 8px 14px #0005, inset 0 -6px 0 #0003" }} />
);

// ---------- shots ----------

const Watch: React.FC<{ f: number; at: number; cx?: number; cy?: number; s?: number; alert?: number; good?: boolean }> = ({ f, at, cx = 540, cy = 760, s = 1, alert = 99999, good }) => (
  <g transform={`translate(${cx} ${cy}) scale(${s})`}>
    <Ink f={f} at={at} d="M -120 -380 L -120 -170 M 120 -380 L 120 -170 M -120 170 L -120 380 M 120 170 L 120 380" w={12} />
    <Ink f={f} at={at + 4} d="M -150 -170 Q -170 -170 -170 -140 L -170 140 Q -170 170 -150 170 L 150 170 Q 170 170 170 140 L 170 -140 Q 170 -170 150 -170 Z" w={14} />
    <Ink f={f} at={at + 10} d="M -110 0 L -60 0 L -40 -50 L -15 60 L 5 -80 L 25 40 L 45 -20 L 110 0" color={f >= alert ? C.red : good ? C.green : C.blue} w={10} />
  </g>
);

const Doc: React.FC<{ f: number; at: number; cx: number; cy: number; s?: number }> = ({ f, at, cx, cy, s = 1 }) => (
  <g transform={`translate(${cx} ${cy}) scale(${s})`}>
    <Ink f={f} at={at} d="M -60 -160 A 60 60 0 1 0 60 -160 A 60 60 0 1 0 -60 -160" w={10} />
    <Ink f={f} at={at + 6} d="M -110 120 Q -110 -60 0 -70 Q 110 -60 110 120" w={10} />
    <Ink f={f} at={at + 10} d="M -40 -50 Q -60 30 -10 50" color={C.blue} w={8} />
  </g>
);

const Clipboard: React.FC<{ f: number; at: number; cx: number; cy: number; s?: number; tick?: number }> = ({ f, at, cx, cy, s = 1, tick = 99999 }) => (
  <g transform={`translate(${cx} ${cy}) scale(${s})`}>
    <Ink f={f} at={at} d="M -110 -150 L 110 -150 L 110 170 L -110 170 Z" w={10} />
    <Ink f={f} at={at + 4} d="M -40 -170 L 40 -170 L 40 -130 L -40 -130 Z" w={8} />
    <Ink f={f} at={at + 8} d="M -70 -70 L 70 -70 M -70 -10 L 50 -10 M -70 50 L 60 50" color={C.ghost} w={8} />
    <Ink f={f} at={tick} d="M -60 100 L -20 140 L 70 40" color={C.green} w={16} />
  </g>
);

const People: React.FC<{ f: number; at: number }> = ({ f, at }) => (
  <g>
    {Array.from({ length: 120 }).map((_, i) => {
      const x = 130 + (i % 12) * 74, y = 820 + Math.floor(i / 12) * 74;
      return <circle key={i} cx={x} cy={y} r={16} fill={C.black} opacity={progress(f, at + i * 0.25, 4) * 0.85} />;
    })}
  </g>
);

const OneIn200: React.FC<{ f: number; at: number; red: number }> = ({ f, at, red }) => (
  <g>
    {Array.from({ length: 200 }).map((_, i) => {
      const x = 120 + (i % 20) * 44, y = 760 + Math.floor(i / 20) * 44;
      const isRed = i === 137 && f >= red;
      return <circle key={i} cx={x} cy={y} r={isRed ? 18 : 11} fill={isRed ? C.red : C.black} opacity={progress(f, at + i * 0.08, 4) * (isRed ? 1 : 0.55)} />;
    })}
  </g>
);

const shots: { from: () => number; draw: (f: number, at: number) => React.ReactNode }[] = [
  { from: () => 0, draw: (f) => (
    <>
      <Watch f={f} at={-30} cy={720} />
      <Word f={f} at={-10} x={540} y={1290} size={78}>Your watch noticed.</Word>
      <Word f={f} at={W("S1", "doctor") - 3} x={540} y={1420} size={78} color={C.red}>Your doctor didn't.</Word>
      <Doc f={f} at={W("S1", "doctor") - 3} cx={850} cy={1670} s={0.6} />
    </>
  ) },
  { from: () => L("S2").from, draw: (f, at) => (
    <>
      <Word f={f} at={at} x={540} y={420} size={60} color={C.blue}>One study</Word>
      <Word f={f} at={W("S2", "four") - 4} x={540} y={600} size={150}>419,297</Word>
      <Word f={f} at={W("S2", "people") - 4} x={540} y={720} size={56}>people</Word>
      <People f={f} at={W("S2", "people") - 4} />
      <Word f={f} at={W("S2", "pulse") - 4} x={540} y={1760} size={54} color={C.blue}>checking pulse rhythm</Word>
    </>
  ) },
  { from: () => L("S3").from, draw: (f, at) => (
    <>
      <Word f={f} at={at} x={540} y={600} size={130}>1 in 200</Word>
      <OneIn200 f={f} at={at} red={W("S3", "alert") - 4} />
      <g opacity={progress(f, W("S3", "irregular") - 4, 8)}>
        <rect x={250} y={1300} width={580} height={150} rx={40} fill="#FFFFFF" stroke={C.red} strokeWidth={10} />
        <text x={540} y={1395} textAnchor="middle" fontFamily={HAND} fontWeight={800} fontSize={58} fill={C.red}>Irregular pulse</text>
      </g>
    </>
  ) },
  { from: () => L("S4").from, draw: (f, at) => (
    <>
      <Watch f={f} at={at} cx={290} cy={760} s={0.7} />
      <Word f={f} at={at + 6} x={290} y={1120} size={50}>watch alert</Word>
      <Ink f={f} at={W("S4", "medical") - 6} d="M 640 620 L 940 620 L 940 900 L 640 900 Z" w={10} />
      <Ink f={f} at={W("S4", "heart") - 4} d="M 660 760 L 720 760 L 740 700 L 760 820 L 780 660 L 800 800 L 820 740 L 920 760" color={C.red} w={8} />
      <Word f={f} at={W("S4", "monitor") - 4} x={790} y={1120} size={50}>heart monitor</Word>
      <Word f={f} at={W("S4", "eighty-four") - 4} x={540} y={1440} size={200} color={C.green}>84%</Word>
      <Word f={f} at={W("S4", "matched") - 4} x={540} y={1560} size={60}>matched</Word>
    </>
  ) },
  { from: () => L("S5").from, draw: (f, at) => {
    const lands = W("S5", "lands") - 4;
    const not = W("S5", "not", 1) - 3;
    return (
      <>
        <Word f={f} at={at} x={540} y={420} size={64} color={C.green}>Real, more often than not</Word>
        {/* wrist */}
        <Ink f={f} at={lands - 10} d="M 80 1000 Q 300 940 420 980" w={14} />
        <Ink f={f} at={lands - 6} d="M 80 1140 Q 300 1180 420 1120" w={14} />
        <Watch f={f} at={lands - 8} cx={350} cy={1060} s={0.5} alert={0} />
        <Word f={f} at={lands} x={330} y={1320} size={56} color={C.red}>on your wrist</Word>
        <Ink f={f} at={W("S5", "not", 1) - 8} d="M 480 1060 Q 620 980 720 1020" color={C.blue} w={8} />
        <Clipboard f={f} at={W("S5", "doctor's") - 6} cx={860} cy={1060} s={0.7} />
        <Ink f={f} at={not} d="M 560 960 L 680 1100 M 680 960 L 560 1100" color={C.red} w={16} />
        <Word f={f} at={W("S5", "plan") - 4} x={860} y={1320} size={56}>not in the plan</Word>
      </>
    );
  } },
  { from: () => L("S6").from, draw: (f, at) => (
    <>
      <Word f={f} at={at} x={540} y={620} size={84}>alert ≠ diagnosis</Word>
      <Word f={f} at={W("S6", "question") - 6} x={540} y={1140} size={420} color={C.blue} r={4}>?</Word>
      <Word f={f} at={W("S6", "someone") - 4} x={540} y={1420} size={64} color={C.red}>Who answers it?</Word>
    </>
  ) },
  { from: () => L("S7").from, draw: (f, at) => {
    const steps: [string, number, string][] = [
      ["Alert", W("S7", "alert") - 4, C.red],
      ["Care team sees it", W("S7", "reaches") - 4, C.blue],
      ["Heart recording: yes / no", W("S7", "recording") - 4, C.black],
      ["Plan updated", W("S7", "plan") - 4, C.green],
    ];
    return (
      <>
        <Word f={f} at={at} x={540} y={330} size={62} color={C.green}>Good care looks like this</Word>
        {steps.map(([t, s, c], i) => (
          <g key={t}>
            <Ink f={f} at={s - 4} d={`M 170 ${450 + i * 260} L 910 ${450 + i * 260} L 910 ${600 + i * 260} L 170 ${600 + i * 260} Z`} color={c} w={9} />
            <Word f={f} at={s} x={540} y={545 + i * 260} size={56} r={0}>{t}</Word>
            {i < 3 ? <Ink f={f} at={steps[i + 1][1] - 8} d={`M 540 ${610 + i * 260} L 540 ${700 + i * 260} M 510 ${670 + i * 260} L 540 ${700 + i * 260} L 570 ${670 + i * 260}`} w={8} /> : null}
          </g>
        ))}
        <Word f={f} at={W("S7", "days") - 4} x={540} y={1560} size={78} color={C.red}>in days</Word>
        <Word f={f} at={W("S7", "next") - 4} x={540} y={1660} size={50}>not at the next visit</Word>
      </>
    );
  } },
  { from: () => L("S8").from, draw: (f, at) => (
    <>
      <Watch f={f} at={at - 6} cx={300} cy={820} s={0.6} good />
      <Word f={f} at={W("S8", "noticed") - 4} x={300} y={1180} size={58}>noticed ✓</Word>
      <Clipboard f={f} at={W("S8", "now") - 8} cx={780} cy={820} s={0.8} tick={W("S8", "has") - 2} />
      <Word f={f} at={W("S8", "plan") - 2} x={540} y={1440} size={80} color={C.green}>Now the plan has to.</Word>
    </>
  ) },
];

const MAGNETS: [number, number, string][] = [[140, 160, C.red], [940, 200, C.blue], [900, 1820 - 140, C.green]];

export const TheWatchNoticed: React.FC = () => {
  const f = useCurrentFrame();
  let idx = 0;
  shots.forEach((s, i) => { if (f >= s.from()) idx = i; });
  const shot = shots[idx];
  const start = shot.from();
  const next = shots[idx + 1]?.from() ?? WATCH_DURATION + 100;
  // eraser wipe into each new shot
  const wipe = idx > 0 ? 1 - progress(f, start - 2, 8) : 0;
  const leave = progress(f, next - 8, 6);
  const push = 1 + 0.03 * ((f - start) / Math.max(1, next - start));
  return (
    <AbsoluteFill style={{ background: C.board }}>
      <Board f={f} />
      <AbsoluteFill style={{ transform: `scale(${push})`, transformOrigin: "50% 50%", opacity: 1 - leave * 0.85 }}>
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>{shot.draw(f, start)}</svg>
      </AbsoluteFill>
      {MAGNETS.map(([x, y, c]) => <Magnet key={`${x}${y}`} x={x} y={y} c={c} />)}
      {wipe > 0 ? (
        <div style={{ position: "absolute", top: 0, bottom: 0, left: `${(1 - wipe) * 120 - 30}%`, width: "26%", background: `linear-gradient(90deg, transparent, ${C.board} 30%, ${C.board} 70%, transparent)` }} />
      ) : null}
      <CinemaGrade haze={0.015} grain={0.035} vignette={0.16} glow="#FFFFFF" />
      <AbsoluteFill style={{ background: "#0B0D10", opacity: progress(f, WATCH_DURATION - 24, 22) }} />
      <VoiceOver take={TAKE} volume={1.2} />
      <Audio src={staticFile("music/2026-12-11-the-watch-noticed.mp3")} volume={(fr) => {
        const near = LINES.some((l) => fr >= l.from - 6 && fr <= l.to + 8);
        return (near ? 0.12 : 0.22) * Math.min(1, fr / 20) * Math.min(1, (WATCH_DURATION - fr) / 30);
      }} />
    </AbsoluteFill>
  );
};

export const WATCH_COVER = 24;

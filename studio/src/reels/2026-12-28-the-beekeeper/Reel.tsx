import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { VoiceOver, loadTake, progress, wordFrame } from "../../kit";
import { CinemaGrade } from "../../kit/CinemaGrade";
import { BRAND } from "../../brand/brand";
import takeJson from "../../../public/vo/2026-12-28-the-beekeeper/take.json";

// Formats lab F2 (faceless parable), watercolour version: soft pigment washes with wobbly wet edges, paper grain,
// honey-gold, sage and sky-blue on warm white paper; figures as faceless washes (the beekeeper's veil, the doctor's
// coat); the hive's hum drawn as a wavering ink line. Source: Basch et al., JAMA 2017. Warm ambient bed, no SFX.

const TAKE = loadTake(takeJson);
const TAIL = 64;
export const BEE_DURATION = TAKE.totalFrames + TAIL;
type Line = { id: string; from: number; to: number };
const LINES = (takeJson as unknown as { scenes: Line[] }).scenes;
const L = (id: string) => LINES.find((l) => l.id === id)!;
const W = (id: string, word: string, n = 0) => wordFrame(TAKE, id, word, n) - 3;

const SERIF = BRAND.theme.fontDisplay;
const MONO = BRAND.theme.fontMono;
const C = { paper: "#FAF5EA", honey: "#E3A63B", amber: "#C9822A", sage: "#8DAA7E", sageDark: "#6B8C5E", sky: "#9CC3DD", rust: "#B8502F", ink: "#3B3026", grey: "#A9A39A", white: "#FFFFFF" };
const P = (f: number, at: number, d = 14) => progress(f, at, d);

// watercolour filter: wobbly edge + soft bleed
const Defs: React.FC = () => (
  <defs>
    <filter id="wc" x="-10%" y="-10%" width="120%" height="120%">
      <feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves={3} seed={4} result="n" />
      <feDisplacementMap in="SourceGraphic" in2="n" scale={18} result="d" />
      <feGaussianBlur in="d" stdDeviation={1.6} result="b" />
      <feComposite in="b" in2="b" operator="over" />
    </filter>
    <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={2} /><feColorMatrix values="0 0 0 0 0.45  0 0 0 0 0.38  0 0 0 0 0.3  0 0 0 0.12 0" /></filter>
  </defs>
);

// a wash: translucent fill with a darker, blurred edge (pigment pools at the edge)
const Wash: React.FC<{ d: string; color: string; o?: number; f?: number; at?: number; base?: boolean }> = ({ d, color, o = 0.7, f = 999, at = 0, base = false }) => {
  const p = P(f, at, 16);
  return (
    <>
    {base ? <path d={d} fill={C.paper} filter="url(#wc)" opacity={p} /> : null}
    <g filter="url(#wc)" opacity={p} style={{ mixBlendMode: "multiply" }}>
      <path d={d} fill={color} fillOpacity={o} />
      <path d={d} fill="none" stroke={color} strokeOpacity={0.6} strokeWidth={5} />
    </g>
    </>
  );
};

const Stage: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}><Defs />{children}<rect width={1080} height={1920} filter="url(#grain)" /></svg>
);

// ---------- pieces ----------
const Meadow: React.FC<{ f: number; gold?: number }> = ({ f, gold = 0 }) => (
  <g>
    <Wash d="M 0 0 L 1080 0 L 1080 900 L 0 900 Z" color={C.sky} o={0.35 - gold * 0.15} />
    <Wash d="M 0 260 L 1080 160 L 1080 1000 L 0 1000 Z" color={C.honey} o={0.12 + gold * 0.25} />
    <circle cx={820} cy={330} r={110} fill={C.honey} opacity={0.35 + gold * 0.3} filter="url(#wc)" />
    <Wash d="M 0 980 Q 300 860 560 940 T 1080 900 L 1080 1920 L 0 1920 Z" color={C.sage} o={0.55} />
    <Wash d="M 0 1200 Q 400 1100 700 1180 T 1080 1150 L 1080 1920 L 0 1920 Z" color={C.sageDark} o={0.4} />
    {Array.from({ length: 14 }).map((_, i) => (
      <path key={i} d={`M ${60 + i * 75} 1900 q ${8 * Math.sin(f / 30 + i)} -90 ${-6} -${170 + (i % 3) * 40}`} stroke={C.sageDark} strokeWidth={5} fill="none" opacity={0.5} />
    ))}
  </g>
);

const Hive: React.FC<{ x: number; y: number; s?: number; ill?: number }> = ({ x, y, s = 1, ill = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Wash d="M -110 -40 L 110 -40 L 120 -10 L -120 -10 Z" color={C.grey} o={0.6} base />
    <Wash d="M -100 -10 L 100 -10 L 100 90 L -100 90 Z" color={ill > 0 ? C.rust : C.honey} o={0.25 + ill * 0.25} base />
    <Wash d="M -100 90 L 100 90 L 100 190 L -100 190 Z" color={C.honey} o={0.3} base />
    <rect x={-40} y={175} width={80} height={12} fill={C.ink} opacity={0.5} />
    <path d="M -90 190 L -90 240 M 90 190 L 90 240" stroke={C.ink} strokeWidth={6} opacity={0.5} />
  </g>
);

const Bees: React.FC<{ f: number; cx: number; cy: number; n?: number; r?: number }> = ({ f, cx, cy, n = 14, r = 160 }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => {
      const a = f / (25 + (i % 5) * 6) + i * 1.9;
      const x = cx + Math.cos(a) * r * (0.4 + ((i * 37) % 60) / 100), y = cy + Math.sin(a * 1.3) * r * 0.5;
      return <g key={i}><ellipse cx={x} cy={y} rx={9} ry={6} fill={C.amber} /><ellipse cx={x - 2} cy={y - 7} rx={6} ry={4} fill={C.white} opacity={0.7} /></g>;
    })}
  </g>
);

const Beekeeper: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Wash d="M -90 0 L -70 -300 Q 0 -330 70 -300 L 90 0 Z" color="#E8E1D2" o={0.9} base />
    <Wash d="M -70 -300 Q 0 -330 70 -300 L 60 -200 Q 0 -210 -60 -200 Z" color={C.grey} o={0.35} />
    {/* hat and veil */}
    <Wash d="M -150 -420 Q 0 -470 150 -420 Q 0 -400 -150 -420 Z" color={C.honey} o={0.7} base />
    <Wash d="M -60 -480 Q 0 -520 60 -480 L 60 -430 L -60 -430 Z" color={C.honey} o={0.8} base />
    <Wash d="M -110 -420 L 110 -420 L 90 -300 L -90 -300 Z" color={C.ink} o={0.25} base />
  </g>
);

const Doctor: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Wash d="M -80 0 L -64 -300 L 64 -300 L 80 0 Z" color={C.white} o={1} base />
    <Wash d="M -80 0 L -64 -300 L 64 -300 L 80 0 Z" color={C.sky} o={0.25} />
    <Wash d="M -12 -300 L 0 -190 L 12 -300 Z" color={C.sky} o={0.8} />
    <Wash d="M -44 -370 a 44 52 0 1 0 88 0 a 44 52 0 1 0 -88 0" color="#E9C9A8" o={0.8} base />
    <Wash d="M -48 -380 Q -20 -440 40 -420 Q 58 -400 48 -370 Q 0 -400 -48 -380 Z" color={C.ink} o={0.7} />
  </g>
);

const Hum: React.FC<{ f: number; at: number; y: number; wild?: number; color?: string; x0?: number; x1?: number }> = ({ f, at, y, wild = 0, color = C.ink, x0 = 120, x1 = 960 }) => {
  const n = 80;
  const d = Array.from({ length: n + 1 }).map((_, i) => {
    const t = i / n, x = x0 + (x1 - x0) * t;
    const a = 22 * Math.sin(t * 28 + f / 4) * (1 + wild * (Math.sin(t * 7 + f / 9) * 1.6)) + wild * 30 * Math.sin(t * 61 + f / 3);
    return `${i ? "L" : "M"} ${x} ${y + a}`;
  }).join(" ");
  return <path d={d} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - P(f, at, 30)} stroke={color} strokeWidth={6} fill="none" strokeLinecap="round" />;
};

const Cap: React.FC<{ f: number; at: number; top: number; size?: number; color?: string; children: React.ReactNode }> = ({ f, at, top, size = 64, color = C.ink, children }) => (
  <div style={{ position: "absolute", left: 80, right: 80, top, textAlign: "center", fontFamily: SERIF, fontSize: size, lineHeight: 1.18, color, opacity: P(f, at, 12), fontStyle: "italic" }}><span style={{ background: `${C.paper}D9`, padding: "6px 22px", boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone", borderRadius: 6 }}>{children}</span></div>
);
const Tag: React.FC<{ f: number; at: number; top: number; color?: string; children: React.ReactNode }> = ({ f, at, top, color = C.ink, children }) => (
  <div style={{ position: "absolute", left: 80, right: 80, top, textAlign: "center", fontFamily: MONO, fontSize: 28, letterSpacing: "0.12em", color, opacity: P(f, at, 10) }}>{children}</div>
);

// ---------- shots ----------
type Shot = { at: number; draw: (f: number, at: number) => React.ReactNode };

const apiary = (f: number, ill = 0, gold = 0) => (
  <>
    <Meadow f={f} gold={gold} />
    <Hive x={300} y={1050} s={0.9} /><Hive x={540} y={1080} ill={ill} /><Hive x={790} y={1050} s={0.9} />
    <Bees f={f} cx={540} cy={900} />
    <Beekeeper x={180} y={1560} s={0.95} /><Doctor x={890} y={1560} s={0.9} />
  </>
);

const SHOTS: Shot[] = [
  { at: 0, draw: (f) => <><Stage>{apiary(f)}</Stage><Cap f={f} at={W("S1", "then")} top={240}>How do you know which one is in trouble?</Cap></> },
  { at: L("S2").from, draw: (f, at) => {
    const ch = W("S2", "changes");
    return <><Stage><Meadow f={f} /><Hive x={540} y={1150} s={1.8} ill={P(f, W("S2", "sick"), 20)} /><Bees f={f} cx={540} cy={820} n={20} r={220} />
      <Hum f={f} at={at} y={560} wild={P(f, ch, 30)} color={f >= ch ? C.rust : C.ink} /></Stage>
      <Cap f={f} at={W("S2", "listen")} top={240} size={72}>I listen.</Cap>
      <Cap f={f} at={ch} top={1640} size={58}>The hum changes long before it looks sick.</Cap></>;
  } },
  { at: L("S3").from, draw: (f, at) => (
    <><Stage><Wash d="M 0 0 L 1080 0 L 1080 1920 L 0 1920 Z" color={C.sky} o={0.12} />
      {[0, 1, 2].map((i) => <g key={i}><Wash f={f} at={at + i * 8} d={`M ${150 + i * 300} 620 L ${330 + i * 300} 620 L ${330 + i * 300} 860 L ${150 + i * 300} 860 Z`} color={C.honey} o={0.55} /></g>)}
      {[0, 1].map((i) => <g key={`g${i}`}>{[0, 1, 2].map((k) => <circle key={k} cx={360 + i * 300 + k * 30 - 30} cy={1100 + k * 20} r={16} fill={C.grey} opacity={P(f, W("S3", "between") + k * 4, 8)} filter="url(#wc)" />)}</g>)}
    </Stage>
    <Tag f={f} at={at} top={560}>VISIT · · · · · VISIT · · · · · VISIT</Tag>
    <Cap f={f} at={W("S3", "chemotherapy")} top={320} size={60}>Chemotherapy: a visit every few weeks.</Cap>
    <Cap f={f} at={W("S3", "suffer")} top={1300} size={66} color={C.rust}>In between, they suffer quietly.</Cap></>
  ) },
  { at: L("S4").from, draw: (f, at) => <><Stage><Meadow f={f} /><Beekeeper x={540} y={1500} s={1.3} /><Hum f={f} at={at} y={600} /></Stage>
    <Cap f={f} at={W("S4", "hum")} top={260}>A way to hum.</Cap><Cap f={f} at={W("S4", "someone")} top={360} color={C.rust}>And someone to hear it.</Cap></> },
  { at: L("S5").from, draw: (f, at) => {
    const rows: [string, number][] = [["Fatigue", 1], ["Nausea", 2], ["Pain", 4], ["Appetite", 1]];
    const sev = W("S5", "severe");
    const nurse = W("S5", "nurse");
    return <><Stage><Wash d="M 0 0 L 1080 0 L 1080 1920 L 0 1920 Z" color={C.honey} o={0.1} />
      <Wash f={f} at={at} d="M 270 360 Q 270 320 310 320 L 770 320 Q 810 320 810 360 L 810 1260 Q 810 1300 770 1300 L 310 1300 Q 270 1300 270 1260 Z" color={C.grey} o={0.25} />
      {rows.map(([n, v], i) => (
        <g key={n} opacity={P(f, W("S5", "symptoms") + i * 4, 8)}>
          <text x={320} y={520 + i * 170} fontFamily={MONO} fontSize={30} fill={C.ink}>{n.toUpperCase()}</text>
          {[0, 1, 2, 3, 4].map((k) => <circle key={k} cx={340 + k * 95} cy={570 + i * 170} r={30} fill={k < v ? (v >= 4 && f >= sev ? C.rust : C.honey) : "none"} stroke={C.ink} strokeWidth={3} opacity={0.85} filter="url(#wc)" />)}
        </g>
      ))}
      <g opacity={P(f, nurse, 10)}><Wash d="M 820 1420 L 1000 1420 L 1000 1540 L 820 1540 Z" color={C.rust} o={0.6} /><path d="M 820 1420 L 910 1490 L 1000 1420" stroke={C.white} strokeWidth={6} fill="none" />
        <path d="M 640 1000 Q 860 1200 900 1400" stroke={C.rust} strokeWidth={5} strokeDasharray="14 12" fill="none" /></g>
    </Stage>
    <Tag f={f} at={W("S5", "seven")} top={150}>766 PATIENTS · CHEMOTHERAPY · ONE TRIAL</Tag>
    <Cap f={f} at={W("S5", "online")} top={210} size={54}>Symptoms reported online, between visits</Cap>
    <Cap f={f} at={nurse} top={1600} size={60} color={C.rust}>Severe or worse: a nurse is alerted.</Cap></>;
  } },
  { at: L("S6").from, draw: (f, at) => {
    const a = P(f, W("S6", "thirty-one"), 24), b = P(f, W("S6", "twenty-six"), 24);
    return <><Stage><Wash d="M 0 0 L 1080 0 L 1080 1920 L 0 1920 Z" color={C.sky} o={0.1} />
      <Wash d={`M 140 640 L ${140 + 780 * a} 640 L ${140 + 780 * a} 800 L 140 800 Z`} color={C.honey} o={0.75} />
      <Wash d={`M 140 1000 L ${140 + 650 * b} 1000 L ${140 + 650 * b} 1160 L 140 1160 Z`} color={C.grey} o={0.6} />
    </Stage>
    <Tag f={f} at={at} top={420}>MEDIAN OVERALL SURVIVAL</Tag>
    <div style={{ position: "absolute", left: 140, top: 560, fontFamily: MONO, fontSize: 30, color: C.ink, opacity: a }}>REPORTING SYMPTOMS</div>
    <div style={{ position: "absolute", left: 160, top: 668, fontFamily: SERIF, fontSize: 90, color: C.ink, opacity: a }}>31.2 months</div>
    <div style={{ position: "absolute", left: 140, top: 920, fontFamily: MONO, fontSize: 30, color: C.ink, opacity: b }}>USUAL CARE</div>
    <div style={{ position: "absolute", left: 160, top: 1028, fontFamily: SERIF, fontSize: 90, color: C.ink, opacity: b }}>26.0 months</div>
    <Tag f={f} at={W("S6", "twenty-six")} top={1320}>BASCH ET AL. · JAMA 2017</Tag></>;
  } },
  { at: L("S7").from, draw: (f) => <><Stage>{apiary(f, 0, 0.3)}</Stage>
    <Cap f={f} at={L("S7").from} top={240} size={80} color={C.rust}>Five more months.</Cap>
    <Cap f={f} at={W("S7", "because")} top={360} size={62}>Because someone was listening?</Cap>
    <Cap f={f} at={L("S8").from} top={470} size={52}>That's what the trial suggests.</Cap>
    <Tag f={f} at={L("S8").from + 10} top={560}>(SURVIVAL WAS A POST HOC ANALYSIS)</Tag></> },
  { at: L("S9").from, draw: (f, at) => (
    <><Stage><Wash d="M 0 0 L 1080 0 L 1080 1920 L 0 1920 Z" color={C.honey} o={0.1} />
      {Array.from({ length: 21 }).map((_, i) => {
        const x = 130 + (i % 7) * 135, y = 620 + Math.floor(i / 7) * 220;
        const visit = i === 0 || i === 20;
        const check = !visit && i % 3 === 0;
        const changed = i === 12;
        return <g key={i} opacity={P(f, at + i * 2, 8)}>
          <rect x={x - 55} y={y - 80} width={110} height={160} rx={10} fill="none" stroke={C.ink} strokeWidth={2.5} opacity={0.4} />
          {visit ? <Wash d={`M ${x - 45} ${y - 70} L ${x + 45} ${y - 70} L ${x + 45} ${y + 70} L ${x - 45} ${y + 70} Z`} color={C.sky} o={0.6} /> : null}
          {check ? <circle cx={x} cy={y} r={26} fill={changed && f >= W("S9", "changes") ? C.rust : C.honey} opacity={0.85} filter="url(#wc)" /> : null}
        </g>;
      })}
    </Stage>
    <Cap f={f} at={W("S9", "asks")} top={300} size={62}>Ask how they feel, between visits.</Cap>
    <Cap f={f} at={W("S9", "answers")} top={1380} size={62} color={C.rust}>Answer when it changes.</Cap></>
  ) },
  { at: L("S10").from, draw: (f, at) => <><Stage>{apiary(f, 0, 1)}<Hum f={f} at={at} y={640} x0={200} x1={880} color={C.amber} /></Stage>
    <Cap f={f} at={W("S10", "always")} top={240} size={72}>The hum was always there.</Cap>
    <Cap f={f} at={W("S10", "listen")} top={1760} size={60}>Someone just has to listen.</Cap></> },
];

export const TheBeekeeper: React.FC = () => {
  const f = useCurrentFrame();
  let i = 0;
  for (let k = 0; k < SHOTS.length; k++) if (f >= SHOTS[k].at) i = k;
  const shot = SHOTS[i];
  const push = 1 + Math.min(1, (f - shot.at) / 140) * 0.035;
  return (
    <AbsoluteFill style={{ background: C.paper }}>
      <AbsoluteFill style={{ transform: `scale(${push})` }}>{shot.draw(f, shot.at)}</AbsoluteFill>
      <CinemaGrade haze={0.03} grain={0.04} vignette={0.25} glow="#F2C46B" />
      <AbsoluteFill style={{ background: "#1A140C", opacity: progress(f, BEE_DURATION - 26, 24) }} />
      <VoiceOver take={TAKE} volume={1.5} />
      <Audio src={staticFile("music/2026-12-28-the-beekeeper.mp3")} volume={(fr) => {
        const near = LINES.some((l) => fr >= l.from - 6 && fr <= l.to + 8);
        return (near ? 0.12 : 0.22) * Math.min(1, fr / 20) * Math.min(1, (BEE_DURATION - fr) / 30);
      }} />
    </AbsoluteFill>
  );
};

export const BEE_COVER = 125;

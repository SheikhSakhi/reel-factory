import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { VoiceOver, loadTake, progress, wordFrame } from "../../kit";
import { CinemaGrade } from "../../kit/CinemaGrade";
import { BRAND } from "../../brand/brand";
import takeJson from "../../../public/vo/2026-12-21-perfect-at-the-visit/take.json";

// Formats lab F3 (B-roll story), cyanotype version: Prussian-blue sun-print paper, objects as white photogram
// silhouettes that "develop" in (blur and exposure settle), paper fibre texture, one sepia accent (toned cyanotype)
// for the numbers that matter. A new print every 1-2 s. Source: Banegas et al., NEJM 2018. Calm ambient bed, no SFX.

const TAKE = loadTake(takeJson);
const TAIL = 60;
export const PATV_DURATION = TAKE.totalFrames + TAIL;
type Line = { id: string; from: number; to: number };
const LINES = (takeJson as unknown as { scenes: Line[] }).scenes;
const L = (id: string) => LINES.find((l) => l.id === id)!;
const W = (id: string, word: string, n = 0) => wordFrame(TAKE, id, word, n) - 3;

const SERIF = BRAND.theme.fontDisplay;
const MONO = BRAND.theme.fontMono;
const C = { blue: "#1D4590", deep: "#0E2659", white: "#EEF3FF", sepia: "#D7AE7E", faint: "#9FB4DE" };

// ---------- the print: develops in ----------
const Print: React.FC<{ f: number; at: number; children: React.ReactNode }> = ({ f, at, children }) => {
  const p = progress(f, at, 14);
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, opacity: 0.25 + 0.75 * p, filter: `blur(${(1 - p) * 10 + 0.8}px)` }}>
      <g fill={C.white} stroke="none">{children}</g>
    </svg>
  );
};

const Paper: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill>
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at ${48 + Math.sin(f / 120) * 4}% 42%, ${C.blue} 0%, ${C.deep} 85%)` }} />
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, mixBlendMode: "overlay", opacity: 0.55 }}>
      <filter id="fibre"><feTurbulence type="fractalNoise" baseFrequency="0.012 0.09" numOctaves={3} seed={7} /><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.9 -0.2" /></filter>
      <rect width={1080} height={1920} filter="url(#fibre)" />
    </svg>
    {/* brush-stroke edge of the sensitised coat */}
    <AbsoluteFill style={{ boxShadow: `inset 0 0 0 26px #E9E2D2, inset 0 0 60px 40px #E9E2D255` }} />
  </AbsoluteFill>
);

// ---------- silhouettes (white photogram shapes) ----------
const Cuff: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-230} y={-90} width={460} height={180} rx={40} />
    <rect x={-210} y={-70} width={420} height={140} rx={30} fill={C.deep} opacity={0.35} />
    <path d="M 0 90 C 0 200 -60 240 -120 260" stroke={C.white} strokeWidth={18} fill="none" />
    <circle cx={-150} cy={280} r={70} />
    <path d="M 120 90 C 140 220 200 260 260 300" stroke={C.white} strokeWidth={14} fill="none" />
    <ellipse cx={290} cy={330} rx={50} ry={70} />
  </g>
);

const Tick: React.FC<{ x: number; y: number; s?: number; color?: string }> = ({ x, y, s = 1, color = C.white }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M -40 0 L -12 30 L 44 -34" stroke={color} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
);

const Chair: React.FC = () => (
  <g transform="translate(540 980)">
    <rect x={-170} y={-380} width={60} height={420} rx={14} />
    <rect x={-170} y={-20} width={340} height={60} rx={14} />
    <rect x={-160} y={40} width={30} height={260} /><rect x={130} y={40} width={30} height={260} />
    <circle cx={-10} cy={-320} r={62} opacity={0.85} />
    <path d="M -80 -250 Q -10 -280 60 -250 L 80 -30 L -90 -30 Z" opacity={0.85} />
  </g>
);

const Gauge: React.FC<{ f: number; at: number }> = ({ f, at }) => {
  const a = -120 + 150 * progress(f, at, 20);
  return (
    <g transform="translate(540 900)">
      <circle r={260} fill="none" stroke={C.white} strokeWidth={22} />
      {Array.from({ length: 13 }).map((_, i) => { const t = ((-120 + i * 20) * Math.PI) / 180; return <line key={i} x1={Math.sin(t) * 200} y1={-Math.cos(t) * 200} x2={Math.sin(t) * 235} y2={-Math.cos(t) * 235} stroke={C.white} strokeWidth={10} />; })}
      <line x1={0} y1={0} x2={Math.sin((a * Math.PI) / 180) * 190} y2={-Math.cos((a * Math.PI) / 180) * 190} stroke={C.white} strokeWidth={14} strokeLinecap="round" />
      <circle r={26} />
    </g>
  );
};

const Briefcase: React.FC = () => (
  <g transform="translate(540 900)"><rect x={-260} y={-150} width={520} height={340} rx={30} /><rect x={-90} y={-230} width={180} height={100} rx={24} fill="none" stroke={C.white} strokeWidth={26} />
    <rect x={-260} y={-10} width={520} height={18} fill={C.deep} opacity={0.4} /></g>
);
const Train: React.FC<{ f: number }> = ({ f }) => (
  <g transform={`translate(${560 - (f % 400) * 0.3} 900)`}>
    <rect x={-420} y={-200} width={840} height={360} rx={70} />
    {[-300, -120, 60, 240].map((x) => <rect key={x} x={x} y={-140} width={130} height={130} rx={16} fill={C.deep} opacity={0.45} />)}
    <circle cx={-260} cy={200} r={50} /><circle cx={260} cy={200} r={50} />
    <rect x={-560} y={250} width={1200} height={16} />
  </g>
);
const Night: React.FC = () => (
  <g>
    <path d="M 700 360 a 150 150 0 1 0 120 230 a 120 120 0 1 1 -120 -230 Z" />
    <g transform="translate(540 1050)"><circle r={240} fill="none" stroke={C.white} strokeWidth={22} />
      <line x1={0} y1={0} x2={0} y2={-150} stroke={C.white} strokeWidth={18} strokeLinecap="round" />
      <line x1={0} y1={0} x2={110} y2={0} stroke={C.white} strokeWidth={22} strokeLinecap="round" /><circle r={20} /></g>
  </g>
);
const Spain: React.FC = () => (
  <path transform="translate(150 620) scale(1.6)" d="M 20 60 L 90 30 L 200 40 L 260 20 L 360 60 L 420 70 L 440 120 L 380 160 L 360 230 L 300 300 L 220 330 L 130 320 L 90 290 L 60 300 L 40 220 L 60 160 L 30 120 Z" />
);
const Monitor: React.FC<{ f: number; at: number }> = ({ f, at }) => (
  <g>
    <g transform="translate(540 760)"><rect x={-160} y={-80} width={320} height={160} rx={30} /><path d="M 0 80 C 0 200 120 260 150 360" stroke={C.white} strokeWidth={16} fill="none" /></g>
    <g transform="translate(700 1180)"><rect x={-120} y={-80} width={240} height={160} rx={26} /><rect x={-80} y={-46} width={160} height={70} rx={8} fill={C.deep} opacity={0.5} /></g>
    {/* 24 hours filling */}
    <g transform="translate(300 1200)">
      <circle r={130} fill="none" stroke={C.white} strokeWidth={14} opacity={0.5} />
      <circle r={130} fill="none" stroke={C.white} strokeWidth={26} strokeDasharray={`${817 * progress(f, at, 40)} 817`} transform="rotate(-90)" />
    </g>
  </g>
);
const Mask: React.FC = () => (
  <g transform="translate(540 900)">
    <path d="M -380 -60 Q -380 -200 -180 -200 Q -60 -200 0 -120 Q 60 -200 180 -200 Q 380 -200 380 -60 Q 380 120 180 120 Q 60 120 0 40 Q -60 120 -180 120 Q -380 120 -380 -60 Z" />
    <ellipse cx={-170} cy={-50} rx={90} ry={55} fill={C.deep} opacity={0.85} /><ellipse cx={170} cy={-50} rx={90} ry={55} fill={C.deep} opacity={0.85} />
  </g>
);
const Door: React.FC = () => (
  <g transform="translate(540 960)">
    <rect x={-220} y={-420} width={440} height={760} rx={10} fill="none" stroke={C.white} strokeWidth={26} />
    <rect x={-170} y={-370} width={150} height={240} opacity={0.35} /><circle cx={150} cy={0} r={24} />
    <path d="M -70 360 L 70 360" stroke={C.white} strokeWidth={14} />
  </g>
);
const Kitchen: React.FC = () => (
  <g>
    <rect x={120} y={1180} width={840} height={36} rx={8} /><rect x={180} y={1216} width={30} height={330} /><rect x={870} y={1216} width={30} height={330} />
    <g transform="translate(400 1050)"><rect x={-110} y={-60} width={220} height={130} rx={24} /><rect x={-70} y={-30} width={140} height={60} rx={8} fill={C.deep} opacity={0.5} /></g>
    <path d="M 510 1060 C 600 1060 620 1150 700 1150" stroke={C.white} strokeWidth={14} fill="none" />
    <g transform="translate(760 1100)"><path d="M -60 -70 L 60 -70 L 50 70 L -50 70 Z" /><path d="M 60 -40 Q 110 -30 100 20 Q 95 50 55 40" stroke={C.white} strokeWidth={14} fill="none" /></g>
    <rect x={700} y={380} width={260} height={360} rx={10} fill="none" stroke={C.white} strokeWidth={18} /><line x1={830} y1={380} x2={830} y2={740} stroke={C.white} strokeWidth={14} /><line x1={700} y1={560} x2={960} y2={560} stroke={C.white} strokeWidth={14} />
  </g>
);
const Readings: React.FC<{ f: number; at: number }> = ({ f, at }) => (
  <g>
    <rect x={240} y={480} width={600} height={940} rx={60} fill="none" stroke={C.white} strokeWidth={22} />
    {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={300} y={600 + i * 110} width={(i === 4 ? 470 : 300 + ((i * 53) % 140)) * progress(f, at + i * 4, 8)} height={50} rx={12} opacity={i === 4 ? 1 : 0.75} fill={i === 4 ? C.sepia : C.white} />)}
    {/* the eye that looks */}
    <g transform="translate(540 1300)" opacity={progress(f, W("S8", "looks"), 10)}>
      <path d="M -140 0 Q 0 -110 140 0 Q 0 110 -140 0 Z" /><circle r={42} fill={C.deep} />
    </g>
  </g>
);
const Calendar: React.FC<{ f: number; at: number; ticks?: number }> = ({ f, at, ticks = 4 }) => (
  <g transform="translate(140 560)">
    <rect width={800} height={720} rx={30} fill="none" stroke={C.white} strokeWidth={18} />
    <rect width={800} height={120} rx={30} />
    {Array.from({ length: 4 }).map((_, i) => (
      <g key={i} opacity={progress(f, at + i * 6, 8)}>
        <rect x={60 + (i % 2) * 380} y={170 + Math.floor(i / 2) * 270} width={300} height={220} rx={20} fill="none" stroke={C.white} strokeWidth={12} />
        {i < ticks ? <Tick x={210 + (i % 2) * 380} y={280 + Math.floor(i / 2) * 270} s={1.6} /> : null}
      </g>
    ))}
  </g>
);

// ---------- type ----------
const Cap: React.FC<{ f: number; at: number; top?: number; size?: number; color?: string; children: React.ReactNode }> = ({ f, at, top = 1560, size = 66, color = C.white, children }) => (
  <div style={{ position: "absolute", left: 70, right: 70, top, textAlign: "center", fontFamily: SERIF, fontSize: size, lineHeight: 1.18, color, opacity: progress(f, at, 12), filter: `blur(${(1 - progress(f, at, 12)) * 6}px)` }}>{children}</div>
);
const Tag: React.FC<{ f: number; at: number; top: number; children: React.ReactNode; color?: string }> = ({ f, at, top, children, color = C.faint }) => (
  <div style={{ position: "absolute", left: 70, right: 70, top, textAlign: "center", fontFamily: MONO, fontSize: 30, letterSpacing: "0.12em", color, opacity: progress(f, at, 10) }}>{children}</div>
);

// ---------- shots ----------
type Shot = { at: number; draw: (f: number, at: number) => React.ReactNode };
const SHOTS: Shot[] = [
  { at: 0, draw: (f, at) => <><Print f={f} at={at}><Cuff x={540} y={820} /></Print><Cap f={f} at={W("S1", "perfect")} top={1380} size={120}>120/80</Cap><svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}><Tick x={540} y={1600} s={2} color={C.white} /></svg></> },
  { at: W("S1", "every"), draw: (f, at) => <><Print f={f} at={at}><Calendar f={f} at={at} /></Print><Cap f={f} at={at} top={330} size={80}>My blood pressure was perfect at every visit.</Cap><Cap f={f} at={W("S1", "problem")} top={1420} color={C.sepia}>That was the problem.</Cap></> },
  { at: L("S2").from, draw: (f, at) => <><Print f={f} at={at}><Chair /></Print><Tag f={f} at={at} top={300}>THE CLINIC · SITTING STILL</Tag></> },
  { at: W("S2", "cuff"), draw: (f, at) => <><Print f={f} at={at}><Gauge f={f} at={at} /></Print><Cap f={f} at={W("S2", "one")} top={1300} size={140}>120/80</Cap></> },
  { at: W("S3", "work"), draw: (f, at) => <><Print f={f} at={at}><Briefcase /></Print><Tag f={f} at={at} top={1300}>09:40 · AT WORK</Tag></> },
  { at: W("S3", "train"), draw: (f, at) => <><Print f={f} at={at}><Train f={f} /></Print><Tag f={f} at={at} top={1300}>18:15 · ON THE TRAIN</Tag></> },
  { at: W("S3", "three"), draw: (f, at) => <><Print f={f} at={at}><Night /></Print><Tag f={f} at={at} top={1420}>03:00</Tag><Cap f={f} at={W("S3", "nobody")} top={1540}>Nobody was measuring.</Cap></> },
  { at: W("S4", "spain"), draw: (f, at) => <><Print f={f} at={at}><Spain /></Print><Cap f={f} at={W("S4", "sixty-four")} top={1300} size={150} color={C.sepia}>63,910</Cap><Tag f={f} at={W("S4", "patients")} top={1490}>PATIENTS · PRIMARY CARE · SPAIN</Tag></> },
  { at: W("S4", "monitor"), draw: (f, at) => <><Print f={f} at={at}><Monitor f={f} at={W("S4", "full")} /></Print><Tag f={f} at={W("S4", "day")} top={1440}>24-HOUR MONITOR</Tag></> },
  { at: L("S5").from, draw: (f, at) => {
    const a = progress(f, W("S5", "linked"), 16), b = progress(f, W("S5", "clinic"), 16);
    return <><svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <text x={140} y={640} fill={C.white} fontFamily={MONO} fontSize={34} letterSpacing={4} opacity={progress(f, at, 10)}>ALL-DAY READINGS</text>
      <rect x={140} y={680} width={800 * a} height={90} rx={12} fill={C.sepia} />
      <text x={140} y={940} fill={C.white} fontFamily={MONO} fontSize={34} letterSpacing={4} opacity={progress(f, at + 8, 10)}>CLINIC READINGS</text>
      <rect x={140} y={980} width={60 * b} height={90} rx={12} fill={C.white} />
      <text x={140} y={1180} fill={C.faint} fontFamily={MONO} fontSize={28} opacity={b}>LINK TO DEATH, EACH ADJUSTED FOR THE OTHER</text>
    </svg><Cap f={f} at={W("S5", "far")} top={300} size={74}>Far more strongly linked to death</Cap></>;
  } },
  { at: L("S6").from, draw: (f, at) => (
    <><Print f={f} at={at}>
      <g transform="translate(290 900)"><Cuff x={0} y={0} s={0.55} /></g>
      <rect x={538} y={500} width={6} height={900} opacity={0.6} />
      <g transform="translate(540 380) scale(0.5)"><Night /></g>
    </Print>
    <Tag f={f} at={W("S6", "normal")} top={1400}>CLINIC: NORMAL</Tag>
    <Tag f={f} at={W("S6", "high")} top={1460} color={C.sepia}>EVERYWHERE ELSE: HIGH</Tag></>
  ) },
  { at: W("S6", "that"), draw: (f, at) => {
    const bars = [{ l: "NORMAL BOTH WAYS", v: 1, c: C.faint }, { l: "HIGH, AND THE CLINIC CAUGHT IT", v: 1.8, c: C.white }, { l: "NORMAL IN CLINIC, HIGH ALL DAY", v: 2.83, c: C.sepia }];
    return <><svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      {bars.map((b, i) => { const p = progress(f, at + (i === 2 ? W("S6", "higher") - at : i * 10), 18); return (
        <g key={i}><text x={140} y={620 + i * 300} fill={C.white} fontFamily={MONO} fontSize={30} letterSpacing={3} opacity={p}>{b.l}</text>
          <rect x={140} y={650 + i * 300} width={230 * b.v * p} height={100} rx={12} fill={b.c} />
          <text x={160 + 230 * b.v * p} y={725 + i * 300} fill={b.c} fontFamily={SERIF} fontSize={60} opacity={p}>{b.v === 1 ? "1.0" : b.v.toFixed(2).replace(/0$/, "")}×</text></g>); })}
    </svg>
    <Tag f={f} at={at} top={340}>RISK OF DEATH · 4.7 YEARS</Tag>
    <Tag f={f} at={W("S6", "catch")} top={1520}>BANEGAS ET AL. · NEJM 2018 · OBSERVATIONAL</Tag></>;
  } },
  { at: W("S7", "masked"), draw: (f, at) => <><Print f={f} at={at}><Mask /></Print><Cap f={f} at={W("S7", "hypertension")} top={1300} size={84}>Masked hypertension</Cap></> },
  { at: W("S7", "visit"), draw: (f, at) => <><Print f={f} at={at}><Door /></Print><Cap f={f} at={W("S7", "hides")} top={1480} color={C.sepia}>The one place it hides.</Cap></> },
  { at: W("S8", "home"), draw: (f, at) => <><Print f={f} at={at}><Kitchen /></Print><Tag f={f} at={W("S8", "ordinary")} top={1640}>TUESDAY · 07:10 · AT HOME</Tag></> },
  { at: W("S8", "someone"), draw: (f, at) => <><Print f={f} at={at}><Readings f={f} at={at} /></Print><Cap f={f} at={W("S8", "looks")} top={1500}>Someone actually looks.</Cap></> },
  { at: L("S9").from, draw: (f, at) => <><Print f={f} at={at}><Calendar f={f} at={at - 30} /></Print><Cap f={f} at={W("S9", "perfect")} top={1380}>Perfect at the visit.</Cap><Cap f={f} at={W("S9", "problem")} top={1500} color={C.sepia}>That was the problem.</Cap></> },
];

export const PerfectAtTheVisit: React.FC = () => {
  const f = useCurrentFrame();
  let i = 0;
  for (let k = 0; k < SHOTS.length; k++) if (f >= SHOTS[k].at) i = k;
  const shot = SHOTS[i];
  const local = f - shot.at;
  const push = 1 + Math.min(1, local / 90) * 0.035;
  return (
    <AbsoluteFill style={{ background: C.deep }}>
      <Paper f={f} />
      <AbsoluteFill style={{ transform: `scale(${push})` }}>{shot.draw(f, shot.at)}</AbsoluteFill>
      <CinemaGrade haze={0.03} grain={0.06} vignette={0.32} glow="#9FB4DE" />
      <AbsoluteFill style={{ background: "#000", opacity: progress(f, PATV_DURATION - 26, 24) }} />
      <VoiceOver take={TAKE} volume={1.2} />
      <Audio src={staticFile("music/2026-12-21-perfect-at-the-visit.mp3")} volume={(fr) => {
        const near = LINES.some((l) => fr >= l.from - 6 && fr <= l.to + 8);
        return (near ? 0.13 : 0.24) * Math.min(1, fr / 20) * Math.min(1, (PATV_DURATION - fr) / 30);
      }} />
    </AbsoluteFill>
  );
};

export const PATV_COVER = 112;

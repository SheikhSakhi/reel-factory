import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { VoiceOver, loadTake, progress, wordFrame } from "../../kit";
import { CinemaGrade } from "../../kit/CinemaGrade";
import { BRAND } from "../../brand/brand";
import takeJson from "../../../public/vo/2026-12-25-the-storm-cone/take.json";

// Formats lab F7 (flipped explainer), checklist recipe. Victorian Admiralty ledger: cream laid paper, sepia ink
// engravings that draw themselves line by line (ship, coast, harbour mast), a barograph trace. Monochrome sepia until
// the flip, where the first crimson arrives (the storm cone, then the patient's trend on a ward observation chart).
// Sources: Met Office history pages; Schein et al., Chest 1990. Night ambient bed, no SFX. No product, no CTA.

const TAKE = loadTake(takeJson);
const TAIL = 64;
export const CONE_DURATION = TAKE.totalFrames + TAIL;
type Line = { id: string; from: number; to: number };
const LINES = (takeJson as unknown as { scenes: Line[] }).scenes;
const L = (id: string) => LINES.find((l) => l.id === id)!;
const W = (id: string, word: string, n = 0) => wordFrame(TAKE, id, word, n) - 3;

const SERIF = BRAND.theme.fontDisplay;
const MONO = BRAND.theme.fontMono;
const C = { paper: "#EFE4CC", paper2: "#E4D6B8", ink: "#4A3520", faint: "#B9A27C", crimson: "#B3202C" };

const P = (f: number, at: number, d = 12) => progress(f, at, d);

// a path that draws itself
const Ink: React.FC<{ d: string; f: number; at: number; dur?: number; w?: number; color?: string; fill?: string }> = ({ d, f, at, dur = 24, w = 6, color = C.ink, fill = "none" }) => {
  const p = P(f, at, dur);
  return <path d={d} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} stroke={color} strokeWidth={w} fill={fill} strokeLinecap="round" strokeLinejoin="round" fillOpacity={fill === "none" ? 0 : p} />;
};

// engraving hatch: parallel strokes inside a box
const Hatch: React.FC<{ x: number; y: number; w: number; h: number; f: number; at: number; gap?: number; angle?: number }> = ({ x, y, w, h, f, at, gap = 18, angle = -30 }) => (
  <g clipPath={undefined} transform={`rotate(${angle} ${x + w / 2} ${y + h / 2})`} opacity={0.55}>
    {Array.from({ length: Math.ceil(h / gap) }).map((_, i) => (
      <line key={i} x1={x} y1={y + i * gap} x2={x + w * P(f, at + i, 10)} y2={y + i * gap} stroke={C.ink} strokeWidth={2.5} />
    ))}
  </g>
);

const Paper: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill>
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 40%, ${C.paper} 0%, ${C.paper2} 90%)` }} />
    <AbsoluteFill style={{ opacity: 0.35, backgroundImage: `repeating-linear-gradient(0deg, ${C.faint}55 0 1px, transparent 1px 64px)`, backgroundPosition: `0 ${f * 0.05}px` }} />
    <AbsoluteFill style={{ opacity: 0.25, backgroundImage: `repeating-linear-gradient(90deg, ${C.faint}33 0 1px, transparent 1px 7px)` }} />
    <div style={{ position: "absolute", left: 120, top: 0, bottom: 0, width: 2, background: `${C.crimson}55` }} />
  </AbsoluteFill>
);

const Cap: React.FC<{ f: number; at: number; top: number; size?: number; color?: string; children: React.ReactNode }> = ({ f, at, top, size = 68, color = C.ink, children }) => (
  <div style={{ position: "absolute", left: 140, right: 80, top, fontFamily: SERIF, fontSize: size, lineHeight: 1.15, color, opacity: P(f, at, 12), fontStyle: "italic" }}>{children}</div>
);
const Tag: React.FC<{ f: number; at: number; top: number; color?: string; children: React.ReactNode }> = ({ f, at, top, color = C.ink, children }) => (
  <div style={{ position: "absolute", left: 140, right: 80, top, fontFamily: MONO, fontSize: 30, letterSpacing: "0.14em", color, opacity: P(f, at, 10) }}>{children}</div>
);

// ---------- pictures ----------
const Ship: React.FC<{ f: number; at: number; tilt?: number; x?: number; y?: number; s?: number }> = ({ f, at, tilt = 0, x = 540, y = 950, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s})`}>
    <Ink f={f} at={at} d="M -300 0 L 300 0 L 240 90 L -250 90 Z" w={7} />
    <Ink f={f} at={at + 6} d="M -120 0 L -120 -420 M 60 0 L 60 -460 M 210 0 L 210 -300" w={7} />
    <Ink f={f} at={at + 12} d="M -220 -60 Q -120 -120 -20 -60 L -20 -340 Q -120 -380 -220 -340 Z" w={5} />
    <Ink f={f} at={at + 16} d="M -40 -80 Q 60 -140 160 -80 L 160 -380 Q 60 -420 -40 -380 Z" w={5} />
    <Ink f={f} at={at + 20} d="M 130 -60 Q 210 -100 280 -60 L 280 -240 Q 210 -270 130 -240 Z" w={5} />
    <Ink f={f} at={at + 24} d="M 60 -460 L -300 0 M 60 -460 L 300 0" w={2.5} />
  </g>
);

const Waves: React.FC<{ f: number; at: number; y?: number; rough?: number }> = ({ f, at, y = 1060, rough = 1 }) => (
  <g>
    {[0, 1, 2, 3, 4].map((r) => (
      <Ink key={r} f={f} at={at + r * 4} w={4}
        d={`M 100 ${y + r * 70} ` + Array.from({ length: 10 }).map((_, i) => `q 50 ${-40 * rough - Math.sin((f + i * 20 + r * 30) / 12) * 14 * rough} 100 0`).join(" ")} />
    ))}
  </g>
);

const Rain: React.FC<{ f: number; at: number }> = ({ f, at }) => (
  <g opacity={P(f, at, 10) * 0.6}>
    {Array.from({ length: 60 }).map((_, i) => {
      const x = ((i * 137) % 1100) - ((f * 9) % 120), y = ((i * 263 + f * 22) % 1500) + 150;
      return <line key={i} x1={x} y1={y} x2={x - 40} y2={y + 90} stroke={C.ink} strokeWidth={2.5} />;
    })}
  </g>
);

const COAST = "M 470 300 L 520 360 L 500 450 L 560 520 L 540 600 L 600 680 L 640 800 L 700 900 L 680 1000 L 760 1080 L 820 1200 L 760 1260 L 640 1240 L 560 1300 L 470 1280 L 420 1200 L 460 1120 L 380 1060 L 400 960 L 330 900 L 380 820 L 340 720 L 400 640 L 360 560 L 420 480 L 400 380 Z";
const STATIONS: [number, number][] = [[480, 330], [560, 530], [620, 760], [690, 960], [800, 1190], [600, 1270], [430, 1190], [360, 900], [380, 640], [420, 450]];
const OFFICE: [number, number] = [740, 1150];

const Mast: React.FC<{ f: number; at: number; cone: number; color?: string; x?: number; y?: number; s?: number }> = ({ f, at, cone, color = C.ink, x = 540, y = 1400, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Ink f={f} at={at} d="M 0 0 L 0 -900 M -160 -800 L 160 -800" w={9} />
    <Ink f={f} at={at + 8} d="M -260 0 L 260 0 L 220 60 L -220 60 Z" w={6} />
    <Ink f={f} at={at + 10} d="M 0 -900 L -160 -800 M 0 -900 L 160 -800" w={3} />
    {/* the cone, point up = gale from the north (shape only) */}
    <g transform={`translate(0 ${-200 - 560 * cone})`} opacity={cone > 0 ? 1 : 0}>
      <path d="M 0 -150 L 110 60 L -110 60 Z" fill={color} stroke={C.ink} strokeWidth={5} />
      <line x1={0} y1={60} x2={0} y2={200} stroke={C.ink} strokeWidth={3} />
    </g>
  </g>
);

const Barograph: React.FC<{ f: number; at: number; color?: string; label?: string }> = ({ f, at, color = C.ink, label }) => {
  const pts = Array.from({ length: 40 }).map((_, i) => { const x = 160 + i * 21; const y = 900 + (i < 20 ? i * 2 : 40 + (i - 20) ** 1.7 * 3.2) + Math.sin(i * 1.7) * 6; return `${i ? "L" : "M"} ${x} ${y}`; }).join(" ");
  return (
    <g>
      {Array.from({ length: 9 }).map((_, i) => <line key={i} x1={150} y1={760 + i * 60} x2={1000} y2={760 + i * 60} stroke={C.faint} strokeWidth={2} />)}
      {Array.from({ length: 15 }).map((_, i) => <line key={`v${i}`} x1={150 + i * 60} y1={760} x2={150 + i * 60} y2={1240} stroke={C.faint} strokeWidth={1.5} />)}
      <Ink f={f} at={at} dur={50} d={pts} w={7} color={color} />
      {label ? <text x={160} y={730} fontFamily={MONO} fontSize={28} fill={C.ink} letterSpacing={4}>{label}</text> : null}
    </g>
  );
};

const ObsChart: React.FC<{ f: number; at: number }> = ({ f, at }) => {
  const rows: [string, (i: number) => number][] = [["RESP RATE", (i) => 16 + i * i * 0.2], ["PULSE", (i) => 82 + i * 3.4], ["ALERTNESS", (i) => i < 5 ? 0 : (i - 4) * 1.2]];
  return (
    <g>
      <text x={150} y={560} fontFamily={MONO} fontSize={28} fill={C.ink} letterSpacing={4}>WARD OBSERVATIONS · LAST 8 HOURS</text>
      {rows.map(([name, fn], r) => {
        const y0 = 640 + r * 300;
        const pts = Array.from({ length: 9 }).map((_, i) => [170 + i * 100, y0 + 200 - Math.min(190, (fn(i) - fn(0)) * (r === 2 ? 30 : r === 1 ? 4 : 7))] as const);
        return (
          <g key={name}>
            <rect x={150} y={y0} width={860} height={230} fill="none" stroke={C.faint} strokeWidth={2} />
            <text x={160} y={y0 + 36} fontFamily={MONO} fontSize={24} fill={C.ink} letterSpacing={3}>{name}</text>
            <Ink f={f} at={at + r * 8} dur={40} d={pts.map((p, i) => `${i ? "L" : "M"} ${p[0]} ${p[1]}`).join(" ")} w={6} color={C.crimson} />
            {pts.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={9} fill={C.crimson} opacity={P(f, at + r * 8 + i * 4, 6)} />)}
          </g>
        );
      })}
    </g>
  );
};

const Dots: React.FC<{ f: number; at: number; lit: number }> = ({ f, at, lit }) => (
  <g>
    {Array.from({ length: 64 }).map((_, i) => {
      const x = 200 + (i % 8) * 96, y = 620 + Math.floor(i / 8) * 96;
      return <circle key={i} cx={x} cy={y} r={30} fill={i < 54 && f >= lit ? C.crimson : "none"} stroke={C.ink} strokeWidth={4} opacity={P(f, at + i * 0.4, 6)} />;
    })}
  </g>
);

// ---------- shots ----------
type Shot = { at: number; draw: (f: number, at: number) => React.ReactNode };
const SVG: React.FC<{ children: React.ReactNode }> = ({ children }) => <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>{children}</svg>;

const SHOTS: Shot[] = [
  { at: 0, draw: (f, at) => <><SVG><Ship f={f} at={at + 4} tilt={Math.sin(f / 18) * 3} /><Waves f={f} at={at} rough={1 + P(f, W("S1", "storm"), 20)} /><Rain f={f} at={W("S1", "storm")} /></SVG>
    <Tag f={f} at={0} top={240}>OCTOBER 1859 · IRISH SEA</Tag><Cap f={f} at={W("S1", "royal")} top={310} size={90}>The Royal Charter</Cap></> },
  { at: W("S1", "breaks"), draw: (f, at) => <><SVG>
      <Ink f={f} at={at} d="M 100 1300 L 260 1120 L 360 1180 L 480 1020 L 600 1160 L 720 1080 L 860 1240 L 1000 1180 L 1000 1500 L 100 1500 Z" w={7} />
      <Hatch x={160} y={1200} w={800} h={280} f={f} at={at + 6} />
      <Ship f={f} at={at - 30} tilt={28} x={500} y={1000} s={0.75} /><Waves f={f} at={at} y={1150} rough={2} /><Rain f={f} at={at} /></SVG>
    <Tag f={f} at={W("S1", "anglesey")} top={260}>ANGLESEY · 26 OCTOBER</Tag></> },
  { at: W("S1", "more"), draw: (f, at) => <><SVG><Waves f={f} at={at - 20} y={1280} rough={0.6} /></SVG>
    <div style={{ position: "absolute", left: 140, right: 80, top: 520, borderTop: `3px solid ${C.ink}`, borderBottom: `3px solid ${C.ink}`, padding: "40px 0", opacity: P(f, at, 12) }}>
      <div style={{ fontFamily: MONO, fontSize: 30, letterSpacing: "0.14em", color: C.ink }}>LOSS REGISTER</div>
      <div style={{ fontFamily: SERIF, fontSize: 64, color: C.ink, marginTop: 20, fontStyle: "italic" }}>Royal Charter, steam clipper</div>
      <div style={{ fontFamily: SERIF, fontSize: 150, color: C.ink, marginTop: 20, opacity: P(f, W("S1", "four"), 10) }}>450+</div>
      <div style={{ fontFamily: MONO, fontSize: 30, letterSpacing: "0.14em", color: C.ink, opacity: P(f, W("S1", "lost"), 10) }}>LIVES LOST ON BOARD</div>
    </div></> },
  { at: L("S2").from, draw: (f, at) => <><SVG>
      <Ink f={f} at={at} dur={40} d={COAST} w={5} />
      {STATIONS.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={16} fill={C.ink} opacity={P(f, W("S2", "readings") + i * 3, 6)} />)}
      {STATIONS.map(([x, y], i) => <Ink key={`a${i}`} f={f} at={W("S2", "sent") + i * 2} dur={14} d={`M ${x} ${y} L ${OFFICE[0]} ${OFFICE[1]}`} w={3} />)}
      <circle cx={OFFICE[0]} cy={OFFICE[1]} r={28} fill="none" stroke={C.ink} strokeWidth={6} opacity={P(f, W("S2", "sent"), 8)} />
    </SVG><Tag f={f} at={at} top={200}>ROBERT FITZROY · COASTAL READINGS</Tag><Cap f={f} at={W("S2", "sent")} top={1460} size={64}>Sent in from the coast,</Cap></> },
  { at: W("S2", "storm"), draw: (f, at) => <><SVG><Barograph f={f} at={at - 6} label="BAROMETER" /></SVG><Cap f={f} at={W("S2", "seen")} top={1340} size={72}>so a storm could be seen coming.</Cap></> },
  { at: L("S3").from, draw: (f, at) => <><SVG><Mast f={f} at={at} cone={P(f, W("S3", "hoisted"), 30)} /><Waves f={f} at={at} y={1720} rough={0.5} /></SVG>
    <Tag f={f} at={at} top={200}>FEBRUARY 1861 · FIRST STORM WARNING</Tag><Cap f={f} at={W("S3", "cones")} top={270} size={60}>Cones and drums, hoisted on a mast.</Cap>
    <Cap f={f} at={W("S3", "storm")} top={1530} size={80}>Storm coming. Stay in port.</Cap></> },
  // the flip: crimson arrives
  { at: L("S4").from, draw: (f, at) => <><SVG><Barograph f={f} at={at - 60} color={C.crimson} label="WARD · BED 12" /></SVG>
    <Cap f={f} at={at} top={330} size={84} color={C.crimson}>A hospital ward has its own weather.</Cap></> },
  { at: L("S5").from, draw: (f, at) => <><SVG><Dots f={f} at={at} lit={W("S5", "eighty-four")} /></SVG>
    <Tag f={f} at={W("S5", "sixty-four")} top={420}>64 PATIENTS · CARDIAC ARREST ON A GENERAL WARD</Tag>
    <div style={{ position: "absolute", left: 140, top: 1440, fontFamily: SERIF, fontSize: 170, color: C.crimson, opacity: P(f, W("S5", "eighty-four"), 10) }}>84%</div>
    <Cap f={f} at={W("S5", "documented")} top={1650} size={54}>documented signs of getting worse, or new complaints, in the 8 hours before</Cap>
    <Tag f={f} at={W("S5", "hours")} top={1820}>SCHEIN ET AL., CHEST 1990</Tag></> },
  { at: L("S6").from, draw: (f, at) => (
    <><SVG><ObsChart f={f} at={at} /></SVG>
    <Cap f={f} at={W("S6", "notes")} top={1580} size={72}>Already in the notes.</Cap>
    <Cap f={f} at={W("S6", "time")} top={1680} size={56} color={C.crimson}>Does anyone read it in time?</Cap></>
  ) },
  { at: W("S7", "every"), draw: (f, at) => <><SVG>
      {Array.from({ length: 12 }).map((_, i) => { const a = (i / 12) * Math.PI * 2; const x = 540 + Math.cos(a) * 400, y = 860 + Math.sin(a) * 400; return (
        <g key={i}><circle cx={x} cy={y} r={20} fill={C.ink} opacity={P(f, at + i * 2, 6)} /><Ink f={f} at={at + 10 + i * 2} dur={14} d={`M ${x} ${y} L ${540 + Math.cos(a) * 90} ${860 + Math.sin(a) * 90}`} w={3} /></g>); })}
      <circle cx={540} cy={860} r={80} fill="none" stroke={C.ink} strokeWidth={8} opacity={P(f, W("S7", "place"), 8)} />
      <Ink f={f} at={W("S7", "watches")} dur={30} d="M 470 900 L 500 880 L 530 890 L 560 850 L 590 830 L 610 800" w={7} color={C.crimson} />
      <g transform="translate(540 1420)" opacity={P(f, W("S7", "cone"), 10)}><path d="M 0 -120 L 90 50 L -90 50 Z" fill={C.crimson} stroke={C.ink} strokeWidth={5} /></g>
    </SVG>
    <Tag f={f} at={W("S7", "place")} top={300}>EVERY READING · ONE PLACE</Tag>
    <Tag f={f} at={W("S7", "trend")} top={350} color={C.crimson}>SOMEONE WATCHES THE TREND</Tag>
    <Cap f={f} at={W("S7", "before")} top={1560} size={68}>The cone goes up before the storm.</Cap></> },
  { at: L("S8").from, draw: (f, at) => <><SVG><Mast f={f} at={at - 40} cone={1} color={C.crimson} y={1350} s={0.9} /><Ship f={f} at={at - 40} x={800} y={1290} s={0.35} /><Waves f={f} at={at - 40} y={1450} rough={0.3} /></SVG>
    <Cap f={f} at={W("S8", "never")} top={300} size={84}>The storm never comes from nowhere.</Cap></> },
];

export const TheStormCone: React.FC = () => {
  const f = useCurrentFrame();
  let i = 0;
  for (let k = 0; k < SHOTS.length; k++) if (f >= SHOTS[k].at) i = k;
  const shot = SHOTS[i];
  const push = 1 + Math.min(1, (f - shot.at) / 120) * 0.03;
  return (
    <AbsoluteFill style={{ background: C.paper }}>
      <Paper f={f} />
      <AbsoluteFill style={{ transform: `scale(${push})` }}>{shot.draw(f, shot.at)}</AbsoluteFill>
      <CinemaGrade haze={0.02} grain={0.07} vignette={0.36} glow="#E9C48A" />
      <AbsoluteFill style={{ background: "#120C06", opacity: progress(f, CONE_DURATION - 26, 24) }} />
      <VoiceOver take={TAKE} volume={1.5} />
      <Audio src={staticFile("music/2026-12-25-the-storm-cone.mp3")} volume={(fr) => {
        const near = LINES.some((l) => fr >= l.from - 6 && fr <= l.to + 8);
        return (near ? 0.12 : 0.22) * Math.min(1, fr / 20) * Math.min(1, (CONE_DURATION - fr) / 30);
      }} />
    </AbsoluteFill>
  );
};

export const CONE_COVER = 990;

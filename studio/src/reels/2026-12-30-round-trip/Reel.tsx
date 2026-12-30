import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { VoiceOver, loadTake, progress, wordFrame } from "../../kit";
import { CinemaGrade } from "../../kit/CinemaGrade";
import { BRAND } from "../../brand/brand";
import takeJson from "../../../public/vo/2026-12-30-round-trip/take.json";

// Formats lab F3 (B-roll story), transit-map version: off-white board, thick coloured lines at 45/90 degrees (teal,
// orange, violet), station dots and interchange rings, clean sans labels, a train dot travelling; broken links dashed and
// greyed. A new map every 1-2 s. Sources: Gandhi et al., JGIM 2000; Mehrotra et al., Milbank Q 2011. Calm bed, no SFX.

const TAKE = loadTake(takeJson);
const TAIL = 60;
export const TRIP_DURATION = TAKE.totalFrames + TAIL;
type Line = { id: string; from: number; to: number };
const LINES = (takeJson as unknown as { scenes: Line[] }).scenes;
const L = (id: string) => LINES.find((l) => l.id === id)!;
const W = (id: string, word: string, n = 0) => wordFrame(TAKE, id, word, n) - 3;

const SANS = BRAND.theme.fontBody;
const MONO = BRAND.theme.fontMono;
const C = { bg: "#F4F1EA", ink: "#1E2328", teal: "#0E9384", orange: "#EE7B30", violet: "#7357C8", grey: "#BDB8AE", red: "#D2453A" };
const P = (f: number, at: number, d = 12) => progress(f, at, d);

const Track: React.FC<{ d: string; f: number; at: number; color: string; dur?: number; dashed?: boolean; w?: number }> = ({ d, f, at, color, dur = 24, dashed, w = 30 }) => {
  const p = P(f, at, dur);
  return dashed ? (
    <path d={d} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="10 34" opacity={p} />
  ) : (
    <path d={d} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  );
};
const Station: React.FC<{ x: number; y: number; f: number; at: number; label?: string; side?: "l" | "r" | "t" | "b"; ring?: boolean; color?: string }> = ({ x, y, f, at, label, side = "r", ring, color = C.ink }) => {
  const p = P(f, at, 8);
  const tx = side === "r" ? x + 50 : side === "l" ? x - 50 : x;
  const ty = side === "t" ? y - 50 : side === "b" ? y + 70 : y + 12;
  return (
    <g opacity={p}>
      <circle cx={x} cy={y} r={ring ? 34 : 24} fill="#FFFFFF" stroke={color} strokeWidth={ring ? 12 : 9} />
      {label ? <text x={tx} y={ty} textAnchor={side === "r" ? "start" : side === "l" ? "end" : "middle"} fontFamily={SANS} fontWeight={700} fontSize={36} fill={color}>{label}</text> : null}
    </g>
  );
};
const Train: React.FC<{ pts: [number, number][]; t: number; color?: string }> = ({ pts, t, color = C.ink }) => {
  const seg = Math.min(pts.length - 2, Math.floor(t * (pts.length - 1)));
  const lt = t * (pts.length - 1) - seg;
  const [a, b] = [pts[seg], pts[seg + 1]];
  return <circle cx={a[0] + (b[0] - a[0]) * lt} cy={a[1] + (b[1] - a[1]) * lt} r={20} fill={color} stroke="#fff" strokeWidth={6} />;
};

const Board: React.FC = () => (
  <AbsoluteFill style={{ background: C.bg }}>
    <AbsoluteFill style={{ opacity: 0.5, backgroundImage: "linear-gradient(#E6E1D6 1px, transparent 1px), linear-gradient(90deg, #E6E1D6 1px, transparent 1px)", backgroundSize: "60px 60px" }} />
  </AbsoluteFill>
);
const Cap: React.FC<{ f: number; at: number; top: number; size?: number; color?: string; children: React.ReactNode }> = ({ f, at, top, size = 64, color = C.ink, children }) => (
  <div style={{ position: "absolute", left: 80, right: 80, top, fontFamily: SANS, fontWeight: 800, fontSize: size, lineHeight: 1.12, color, opacity: P(f, at, 10), transform: `translateY(${(1 - P(f, at, 10)) * 14}px)` }}>{children}</div>
);
const Tag: React.FC<{ f: number; at: number; top: number; color?: string; children: React.ReactNode }> = ({ f, at, top, color = "#6B6A66", children }) => (
  <div style={{ position: "absolute", left: 80, right: 80, top, fontFamily: MONO, fontSize: 27, letterSpacing: "0.1em", color, opacity: P(f, at, 10) }}>{children}</div>
);
const SVG: React.FC<{ children: React.ReactNode }> = ({ children }) => <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>{children}</svg>;

// ---------- shots ----------
type Shot = { at: number; draw: (f: number, at: number) => React.ReactNode };
const OUT: [number, number][] = [[200, 1400], [200, 1000], [540, 660], [880, 660]];
const outD = "M 200 1400 L 200 1000 L 540 660 L 880 660";

const SHOTS: Shot[] = [
  { at: 0, draw: (f, at) => {
    const dots = W("S1", "connected");
    return <><SVG>
      <Track d="M 200 1400 L 200 1000" f={f} at={at} color={C.teal} />
      {f < dots ? <Track d="M 200 1000 L 540 660 L 880 660" f={f} at={at + 10} color={C.teal} /> : <Track d="M 200 1000 L 540 660 L 880 660" f={f} at={dots} color={C.grey} dashed />}
      <Station x={200} y={1400} f={f} at={at} label="FAMILY DOCTOR" />
      <Station x={880} y={660} f={f} at={at + 20} label="SPECIALIST" side="t" ring color={f >= dots ? C.grey : C.ink} />
      <Train pts={OUT.slice(0, 2)} t={Math.min(1, P(f, at + 30, 60))} color={C.teal} />
    </SVG>
    <Cap f={f} at={W("S1", "need")} top={240} size={66}>“You need to see a specialist.”</Cap>
    <Cap f={f} at={dots} top={1560} size={56} color={C.red}>Then nobody connected the dots.</Cap></>;
  } },
  { at: L("S2").from, draw: (f, at) => <><SVG>
      <Track d={outD} f={f} at={at - 40} color={C.teal} />
      <Station x={200} y={1400} f={f} at={at - 40} label="FAMILY DOCTOR" />
      <Station x={880} y={660} f={f} at={at - 40} label="SPECIALIST" side="t" ring />
      <Train pts={OUT} t={P(f, at, 60)} color={C.teal} />
      <g opacity={P(f, W("S2", "notes"), 10)} transform="translate(560 1050)">
        <rect x={0} y={0} width={300} height={380} rx={16} fill="#fff" stroke={C.ink} strokeWidth={8} />
        {[0, 1, 2, 3].map((i) => <line key={i} x1={40} y1={70 + i * 60} x2={260} y2={70 + i * 60} stroke={C.grey} strokeWidth={10} strokeLinecap="round" />)}
        <path d="M 60 120 L 240 300 M 240 120 L 60 300" stroke={C.red} strokeWidth={22} strokeLinecap="round" />
      </g>
    </SVG>
    <Tag f={f} at={W("S2", "six")} top={300}>6 WEEKS LATER</Tag>
    <Cap f={f} at={W("S2", "why")} top={350} size={60}>“Why are you here?”</Cap>
    <Tag f={f} at={W("S2", "notes")} top={1480} color={C.red}>NOTES: NOT ARRIVED</Tag></> },
  { at: L("S3").from, draw: (f, at) => {
    const lit = W("S3", "sixty-eight");
    return <><SVG>
      {Array.from({ length: 25 }).map((_, i) => {
        const x = 200 + (i % 5) * 170, y = 620 + Math.floor(i / 5) * 170;
        const none = i < 17;
        return <g key={i} opacity={P(f, at + i, 6)}>
          {i % 5 < 4 ? <line x1={x} y1={y} x2={x + 170} y2={y} stroke={C.violet} strokeWidth={10} opacity={0.25} /> : null}
          <circle cx={x} cy={y} r={34} fill={none && f >= lit ? C.grey : "#fff"} stroke={none && f >= lit ? C.grey : C.violet} strokeWidth={10} />
        </g>;
      })}
    </SVG>
    <div style={{ position: "absolute", left: 80, top: 260, fontFamily: SANS, fontWeight: 900, fontSize: 180, color: C.violet, opacity: P(f, lit, 10) }}>68%</div>
    <Cap f={f} at={W("S3", "specialists")} top={1500} size={50}>of specialists got no information from the referring doctor before the visit</Cap>
    <Tag f={f} at={W("S3", "visit")} top={1720}>GANDHI ET AL. · J GEN INTERN MED 2000 · ONE HOSPITAL</Tag></>;
  } },
  { at: L("S4").from, draw: (f, at) => {
    const q = W("S4", "quarter");
    return <><SVG>
      <Track d="M 880 560 L 880 900 L 540 1240 L 200 1240" f={f} at={at} color={C.orange} dashed />
      <Station x={880} y={560} f={f} at={at} label="SPECIALIST" side="t" ring />
      <Station x={200} y={1240} f={f} at={at + 10} label="FAMILY DOCTOR" side="b" />
      {[0, 1, 2, 3].map((i) => (
        <g key={i} transform={`translate(${200 + i * 210} 1560)`} opacity={P(f, q - 6 + i * 3, 8)}>
          <circle r={60} fill={i === 3 ? "#fff" : C.orange} stroke={i === 3 ? C.grey : C.orange} strokeWidth={10} />
          <text y={18} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={50} fill={i === 3 ? C.grey : "#fff"}>{i === 3 ? "?" : "✓"}</text>
        </g>
      ))}
    </SVG>
    <Tag f={f} at={W("S4", "four")} top={300}>4 WEEKS AFTER THE VISIT</Tag>
    <Cap f={f} at={q} top={350} size={60}>1 in 4 family doctors: still nothing back.</Cap></>;
  } },
  { at: L("S5").from, draw: (f, at) => <><SVG>
      <Track d="M 160 1300 L 160 900 L 500 560 L 920 560" f={f} at={at} color={C.teal} />
      <Track d="M 920 560 L 920 1000 L 600 1300 L 160 1300" f={f} at={at + 10} color={C.grey} dashed />
      <Station x={160} y={1300} f={f} at={at} label="FAMILY DOCTOR" side="b" />
      <Station x={920} y={560} f={f} at={at + 8} label="SPECIALIST" side="t" ring />
      <g opacity={P(f, W("S5", "went"), 8)}><circle cx={540} cy={900} r={70} fill={C.red} /><text x={540} y={928} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={84} fill="#fff">?</text>
        <text x={540} y={1030} textAnchor="middle" fontFamily={SANS} fontWeight={700} fontSize={36} fill={C.red}>DID THEY GO?</text></g>
      <g opacity={P(f, W("S5", "said"), 8)}><circle cx={760} cy={1180} r={56} fill={C.red} /><text x={760} y={1204} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={68} fill="#fff">?</text>
        <text x={760} y={1290} textAnchor="middle" fontFamily={SANS} fontWeight={700} fontSize={32} fill={C.red}>WHAT WAS SAID?</text></g>
    </SVG>
    <Tag f={f} at={W("S5", "review")} top={300}>REVIEW · MEHROTRA ET AL. · MILBANK Q 2011</Tag>
    <Cap f={f} at={W("S5", "family")} top={1500} size={54}>Family doctors often don't know whether the patient went, or what the specialist said.</Cap></> },
  { at: L("S6").from, draw: (f, at) => {
    const loop = W("S6", "round");
    return <><SVG>
      <g opacity={1 - P(f, loop, 10) * 0.75}>
        <rect x={240} y={560} width={600} height={300} rx={24} fill="#fff" stroke={C.ink} strokeWidth={8} strokeDasharray="0" />
        <text x={540} y={680} textAnchor="middle" fontFamily={MONO} fontSize={34} fill={C.ink}>SINGLE · ONE WAY</text>
        <text x={540} y={760} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={48} fill={C.ink}>GP → SPECIALIST</text>
        {f >= loop ? <path d="M 260 580 L 820 840" stroke={C.red} strokeWidth={14} /> : null}
      </g>
      <Track d="M 540 1000 L 840 1150 L 840 1450 L 540 1600 L 240 1450 L 240 1150 Z" f={f} at={loop} color={C.teal} dur={30} />
      <Station x={540} y={1000} f={f} at={loop} ring />
      <Station x={540} y={1600} f={f} at={loop + 10} ring />
    </SVG>
    <Cap f={f} at={W("S6", "ticket")} top={300} size={66}>Not a ticket.</Cap>
    <Cap f={f} at={loop} top={1700} size={66} color={C.teal}>A round trip.</Cap></>;
  } },
  { at: L("S7").from, draw: (f, at) => {
    const rows: [string, string, number, string][] = [["REASON", "travels with the patient", W("S7", "reason"), C.teal], ["ANSWER", "comes back", W("S7", "answer"), C.orange], ["ARRIVED", "someone checks", W("S7", "checks"), C.violet]];
    return <><SVG>
      <Track d="M 200 560 L 200 1560" f={f} at={at} color={C.ink} w={14} />
      {rows.map(([, , t, c], i) => <Station key={i} x={200} y={700 + i * 380} f={f} at={t} ring color={c} />)}
    </SVG>
    {rows.map(([a, b, t, c], i) => (
      <div key={a} style={{ position: "absolute", left: 290, top: 650 + i * 380, opacity: P(f, t, 10) }}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 64, color: c }}>{a}</div>
        <div style={{ fontFamily: SANS, fontSize: 44, color: C.ink }}>{b}</div>
      </div>
    ))}</>;
  } },
  { at: L("S8").from, draw: (f, at) => <><SVG>
      <Track d="M 200 1500 L 200 1100 L 540 760" f={f} at={at - 20} color={C.teal} />
      <Track d="M 540 760 L 800 760" f={f} at={W("S8", "ends")} color={C.grey} dashed />
      <Station x={200} y={1500} f={f} at={at - 20} label="FAMILY DOCTOR" />
      <Station x={800} y={760} f={f} at={W("S8", "station")} label="" ring color={C.grey} />
      <text x={760} y={680} textAnchor="middle" fontFamily={MONO} fontSize={30} fill={C.grey} opacity={P(f, W("S8", "watching"), 8)}>NOBODY WATCHING</text>
      <Train pts={[[200, 1500], [200, 1100], [540, 760]]} t={Math.min(1, P(f, at - 10, 50))} color={C.teal} />
    </SVG>
    <Cap f={f} at={W("S8", "ends")} top={300} size={62}>Otherwise the line just ends,</Cap>
    <Cap f={f} at={W("S8", "station")} top={1650} size={62} color={C.red}>at a station nobody's watching.</Cap></> },
];

export const RoundTrip: React.FC = () => {
  const f = useCurrentFrame();
  let i = 0;
  for (let k = 0; k < SHOTS.length; k++) if (f >= SHOTS[k].at) i = k;
  const shot = SHOTS[i];
  const push = 1 + Math.min(1, (f - shot.at) / 120) * 0.03;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Board />
      <AbsoluteFill style={{ transform: `scale(${push})` }}>{shot.draw(f, shot.at)}</AbsoluteFill>
      <CinemaGrade haze={0.01} grain={0.04} vignette={0.2} glow="#FFFFFF" />
      <AbsoluteFill style={{ background: "#111", opacity: progress(f, TRIP_DURATION - 26, 24) }} />
      <VoiceOver take={TAKE} volume={1.5} />
      <Audio src={staticFile("music/2026-12-30-round-trip.mp3")} volume={(fr) => {
        const near = LINES.some((l) => fr >= l.from - 6 && fr <= l.to + 8);
        return (near ? 0.12 : 0.22) * Math.min(1, fr / 20) * Math.min(1, (TRIP_DURATION - fr) / 30);
      }} />
    </AbsoluteFill>
  );
};

export const TRIP_COVER = 175;

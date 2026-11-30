import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { VoiceOver, loadTake, progress, wordFrame } from "../../kit";
import { CinemaGrade } from "../../kit/CinemaGrade";
import { BRAND } from "../../brand/brand";
import takeJson from "../../../public/vo/2026-11-30-the-barometer/take.json";

// Formats lab F2 (faceless parable), layered papercut shadow-box. An old harbour keeper ties his boats down while the
// barometer still says FAIR; a young doctor asks why. Metaphor object: the barometer, read by direction, not number.
// Bridge rule: her own case (two "normal" kidney results a week apart) -> his question -> the KDIGO fact.
// Ending answers: one line per patient, each result against her own last one, a same-day call. No CTA, no SFX.

const TAKE = loadTake(takeJson);
const TAIL = 54;
export const BARO_DURATION = TAKE.totalFrames + TAIL;
export const BARO_COVER = 30;
type Word = { token: string; frame: number };
type Line = { id: string; speaker: string; text: string; from: number; to: number; words: Word[] };
const LINES = (takeJson as unknown as { scenes: Line[] }).scenes;
const L = (id: string) => LINES.find((l) => l.id === id)!;
const S = (id: string) => L(id).from;
const W = (id: string, word: string, n = 0) => wordFrame(TAKE, id, word, n);

const SANS = BRAND.theme.fontBody;
const SERIF = BRAND.theme.fontDisplay;
const C = {
  sky: "#CFD8DA", skyStorm: "#7D8A93", cloud: "#EEF1EF", cloudStorm: "#5E6B75",
  sea1: "#4F7487", sea2: "#3E6072", sea3: "#2D4A5B", sand: "#D9CCB2", rock: "#8E8676",
  hut: "#B7553F", hutDark: "#8F3F2F", wood: "#6E5038", paper: "#F4EFE6", paperDark: "#E4DCCB",
  ink: "#24292E", coat: "#2C3A46", coat2: "#4A5A66", skin: "#E7D3BC", teal: "#2E9E8A", red: "#C8402F",
  brass: "#B8955A", brassDark: "#8C6D3C", lamp: "#FFD58A",
};

const mix = (a: string, b: string, t: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * Math.max(0, Math.min(1, t))).toString(16).padStart(2, "0")).join("");
};

// ---------- paper filters ----------

const Defs: React.FC = () => (
  <defs>
    <filter id="cut" x="-10%" y="-10%" width="120%" height="130%">
      <feDropShadow dx="0" dy="10" stdDeviation="9" floodColor="#1B2228" floodOpacity="0.38" />
    </filter>
    <filter id="cutS" x="-10%" y="-10%" width="120%" height="130%">
      <feDropShadow dx="0" dy="5" stdDeviation="4" floodColor="#1B2228" floodOpacity="0.35" />
    </filter>
    <filter id="fibre">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" />
      <feColorMatrix values="0 0 0 0 0.5  0 0 0 0 0.45  0 0 0 0 0.4  0 0 0 0.10 0" />
    </filter>
  </defs>
);

const Fibre: React.FC = () => <rect x={0} y={0} width={1080} height={1920} filter="url(#fibre)" style={{ mixBlendMode: "multiply" }} />;

const Stage: React.FC<{ from: number; push?: number; origin?: string; children: React.ReactNode }> = ({ from, push = 0.03, origin = "50% 50%", children }) => {
  const f = useCurrentFrame();
  const s = 1 + push * progress(f, from, 200);
  return (
    <AbsoluteFill style={{ transform: `scale(${s})`, transformOrigin: origin }}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        <Defs />
        {children}
        <Fibre />
      </svg>
    </AbsoluteFill>
  );
};

// a paper wave layer: cut edge, own drop shadow
const wavePath = (y: number, amp: number, len: number, phase: number) => {
  let d = `M -40 1960 L -40 ${y}`;
  for (let x = -40; x <= 1120; x += 20) d += ` L ${x} ${(y + amp * Math.sin((x / len) * Math.PI * 2 + phase)).toFixed(1)}`;
  return d + " L 1120 1960 Z";
};

const Sea: React.FC<{ f: number; y: number; storm: number }> = ({ f, y, storm }) => {
  const a = 10 + 34 * storm;
  return (
    <g>
      <path d={wavePath(y, a, 260, f / 22)} fill={mix(C.sea1, "#3B5463", storm)} filter="url(#cut)" />
      <path d={wavePath(y + 90, a * 1.1, 330, -f / 18 + 1)} fill={mix(C.sea2, "#2F4655", storm)} filter="url(#cut)" />
      <path d={wavePath(y + 200, a * 1.25, 410, f / 15 + 2)} fill={mix(C.sea3, "#203644", storm)} filter="url(#cut)" />
    </g>
  );
};

const Cloud: React.FC<{ x: number; y: number; s: number; color: string }> = ({ x, y, s, color }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} filter="url(#cut)">
    <path d="M -160 40 Q -170 -20 -100 -20 Q -90 -80 -20 -70 Q 30 -120 90 -60 Q 160 -70 160 0 Q 200 10 180 40 Z" fill={color} />
  </g>
);

const Sky: React.FC<{ f: number; storm: number }> = ({ f, storm }) => (
  <g>
    <rect x={0} y={0} width={1080} height={1920} fill={mix(C.sky, C.skyStorm, storm)} />
    {storm < 0.4 && <circle cx={820} cy={300} r={90} fill="#F6EBD0" opacity={1 - storm * 2.5} filter="url(#cutS)" />}
    <Cloud x={((f * 0.4) % 1400) - 200} y={260} s={1.1} color={mix(C.cloud, C.cloudStorm, storm)} />
    <Cloud x={((f * 0.25 + 700) % 1400) - 200} y={430} s={0.8} color={mix(C.cloud, C.cloudStorm, storm * 0.9)} />
    {storm > 0.3 && <Cloud x={((f * 0.6 + 300) % 1400) - 200} y={150} s={1.6} color={mix("#8996A0", "#4C5862", storm)} />}
  </g>
);

const Boat: React.FC<{ x: number; y: number; f: number; storm: number; s?: number; hue?: string }> = ({ x, y, f, storm, s = 1, hue = C.paper }) => {
  const rock = Math.sin(f / (14 - storm * 6) + x) * (3 + storm * 9);
  return (
    <g transform={`translate(${x} ${y + Math.sin(f / 16 + x) * (4 + storm * 10)}) rotate(${rock}) scale(${s})`} filter="url(#cut)">
      <path d="M -110 0 L 110 0 L 80 50 L -80 50 Z" fill={hue} />
      <rect x={-110} y={-4} width={220} height={12} fill={C.wood} />
      <rect x={-4} y={-170} width={8} height={170} fill={C.wood} />
      <path d="M 8 -160 L 8 -20 L 90 -20 Z" fill={C.paperDark} />
    </g>
  );
};

const Keeper: React.FC<{ x: number; y: number; s?: number; f: number; pull?: number }> = ({ x, y, s = 1, f, pull = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} filter="url(#cut)">
    <path d="M -95 0 L -70 -300 Q 0 -330 70 -300 L 95 0 Z" fill={C.coat} />
    <path d={`M 60 -260 L ${150 + 20 * pull} ${-170 + Math.sin(f / 8) * 6 * pull}`} stroke={C.coat2} strokeWidth={34} strokeLinecap="round" />
    <circle cx={0} cy={-360} r={58} fill={C.skin} />
    <path d="M -50 -330 Q 0 -270 50 -330 Q 40 -290 0 -285 Q -40 -290 -50 -330 Z" fill="#E9E6E0" />
    <path d="M -66 -390 Q 0 -440 66 -390 L 76 -378 L -76 -378 Z" fill={C.ink} />
  </g>
);

const Doctor: React.FC<{ x: number; y: number; s?: number; f: number }> = ({ x, y, s = 1, f }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} filter="url(#cut)">
    <path d="M -70 0 L -55 -270 Q 0 -295 55 -270 L 70 0 Z" fill="#E6E1D6" />
    <path d="M -55 -262 Q 0 -232 55 -262 L 40 -228 Q 0 -210 -40 -228 Z" fill={C.teal} />
    <path d="M 22 -232 L 36 -150 L 10 -150 Z" fill={C.teal} />
    <circle cx={0} cy={-318} r={50 + Math.sin(f / 40) * 0.6} fill={C.skin} />
    <path d="M -52 -330 Q -40 -385 10 -378 Q 56 -370 52 -320 Q 30 -350 -52 -330 Z" fill="#3A2A22" />
  </g>
);

const Hut: React.FC<{ x: number; y: number; lit: number }> = ({ x, y, lit }) => (
  <g transform={`translate(${x} ${y})`} filter="url(#cut)">
    <rect x={-170} y={-260} width={340} height={260} fill={C.hut} />
    <path d="M -200 -250 L 0 -400 L 200 -250 Z" fill={C.hutDark} />
    <rect x={-120} y={-200} width={100} height={100} fill={mix("#556670", C.lamp, lit)} />
    <rect x={30} y={-170} width={90} height={170} fill={C.wood} />
  </g>
);

// ---------- the barometer (aneroid: red needle = now, brass set hand = the last reading) ----------

const ang = (hpa: number) => ((hpa - 1010) / 50) * 135;
const LABELS: [string, number][] = [["STORMY", 965], ["RAIN", 985], ["CHANGE", 1005], ["FAIR", 1025], ["VERY DRY", 1045]];

const Barometer: React.FC<{ x: number; y: number; r: number; now: number; set?: number; marks?: number[]; markOpacity?: number; trail?: number }> =
  ({ x, y, r, now, set, marks = [], markOpacity = 1, trail = 0 }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r + 34} fill={C.brass} filter="url(#cut)" />
    <circle r={r + 14} fill={C.brassDark} />
    <circle r={r} fill={C.paper} />
    {Array.from({ length: 41 }, (_, i) => {
      const a = ((-135 + i * 6.75) * Math.PI) / 180;
      const l = i % 5 === 0 ? 26 : 12;
      return <line key={i} x1={Math.sin(a) * (r - 18)} y1={-Math.cos(a) * (r - 18)} x2={Math.sin(a) * (r - 18 - l)} y2={-Math.cos(a) * (r - 18 - l)} stroke={C.ink} strokeWidth={i % 5 === 0 ? 4 : 2} />;
    })}
    {LABELS.map(([t, p]) => {
      const a = (ang(p) * Math.PI) / 180;
      return <text key={t} x={Math.sin(a) * (r - 88)} y={-Math.cos(a) * (r - 88) + 12} textAnchor="middle" fontFamily={SERIF} fontSize={r * 0.13} fill={C.ink}>{t}</text>;
    })}
    {trail > 0 && (
      <path d={`M 0 0 L ${Math.sin((ang(now) * Math.PI) / 180) * (r - 30)} ${-Math.cos((ang(now) * Math.PI) / 180) * (r - 30)} A ${r - 30} ${r - 30} 0 0 1 ${Math.sin((ang(now + 9) * Math.PI) / 180) * (r - 30)} ${-Math.cos((ang(now + 9) * Math.PI) / 180) * (r - 30)} Z`}
        fill={C.red} opacity={0.22 * trail} />
    )}
    {marks.map((m, i) => (
      <g key={i} transform={`rotate(${ang(m)})`} opacity={markOpacity}>
        <path d={`M 0 ${-r + 6} L -10 ${-r - 22} L 10 ${-r - 22} Z`} fill={C.ink} />
      </g>
    ))}
    {set !== undefined && <g transform={`rotate(${ang(set)})`}><rect x={-5} y={-r + 30} width={10} height={r - 40} fill={C.brass} /><circle r={22} fill={C.brass} /></g>}
    <g transform={`rotate(${ang(now)})`} filter="url(#cutS)">
      <path d={`M -9 30 L 0 ${-r + 26} L 9 30 Z`} fill={C.red} />
    </g>
    <circle r={14} fill={C.ink} />
  </g>
);

// ---------- paper slips (the lab results) ----------

const Slip: React.FC<{ x: number; y: number; label: string; value: string; show: number; r?: number; red?: boolean }> = ({ x, y, label, value, show, r = 0, red }) => (
  <g transform={`translate(${x} ${y + (1 - show) * 60}) rotate(${r})`} opacity={show} filter="url(#cut)">
    <rect x={-200} y={-150} width={400} height={300} fill={C.paper} />
    <text x={-170} y={-95} fontFamily={SANS} fontSize={26} fill="#6A6F73">{label}</text>
    <text x={-170} y={-55} fontFamily={SANS} fontSize={26} fill="#6A6F73">Creatinine (mg/dL)</text>
    <text x={-170} y={40} fontFamily={SERIF} fontSize={110} fill={red ? C.red : C.ink}>{value}</text>
    <rect x={40} y={60} width={140} height={50} rx={6} fill="none" stroke="#3E8E5A" strokeWidth={4} transform="rotate(-6 110 85)" />
    <text x={110} y={96} textAnchor="middle" fontFamily={SANS} fontWeight={700} fontSize={26} fill="#3E8E5A" transform="rotate(-6 110 85)">NORMAL</text>
    <text x={-170} y={125} fontFamily={SANS} fontSize={20} fill="#8A8F93">range 0.59–1.04</text>
  </g>
);

// ---------- shots ----------

type Shot = { from: number; render: (f: number) => React.ReactNode };

const Harbour: React.FC<{ f: number; from: number; storm: number; tying?: boolean; lit?: number; children?: React.ReactNode }> = ({ f, from, storm, tying, lit = 0, children }) => (
  <Stage from={from} push={0.04} origin="50% 70%">
    <Sky f={f} storm={storm} />
    <path d="M -40 1080 Q 200 1020 380 1050 L 420 1100 L -40 1100 Z" fill={C.rock} filter="url(#cut)" />
    <Hut x={250} y={1120} lit={lit} />
    <Sea f={f} y={1150} storm={storm} />
    <Boat x={700} y={1230} f={f} storm={storm} />
    <Boat x={930} y={1330} f={f} storm={storm} s={0.8} hue="#E8C9A8" />
    <path d="M -40 1500 L 1120 1470 L 1120 1960 L -40 1960 Z" fill={C.wood} filter="url(#cut)" />
    <rect x={560} y={1430} width={40} height={70} fill="#3F2E21" filter="url(#cutS)" />
    {tying && <path d={`M 580 1440 Q 640 ${1330 + Math.sin(f / 9) * 10} 700 1270`} stroke="#D8C9A6" strokeWidth={6} fill="none" />}
    {children}
  </Stage>
);

const SHOTS: Shot[] = [
  // S1 hook: the needle on FAIR, the keeper tying the boats down anyway
  { from: 0, render: (f) => (
    <Harbour f={f} from={0} storm={0.05} tying>
      <Barometer x={540} y={520} r={250} now={1019} />
      <Keeper x={430} y={1700} s={0.85} f={f} pull={1} />
    </Harbour>
  ) },
  // S2 the last readings: set hand + pencil marks, the needle sinking
  { from: S("S2"), render: (f) => {
    const a = W("S2", "hour"), b = W("S2", "before");
    const now = 1019 + 9 * (1 - progress(f, S("S2") + 6, 30));
    return (
      <Stage from={S("S2")} push={0.05}>
        <rect width={1080} height={1920} fill={C.hut} />
        <rect x={60} y={80} width={960} height={1500} fill={C.hutDark} filter="url(#cut)" />
        <Barometer x={540} y={800} r={400} now={now} marks={[...(f >= b ? [1028] : []), ...(f >= a ? [1024] : [])]} />
        <text x={540} y={1400} textAnchor="middle" fontFamily={SERIF} fontSize={60} fill={C.paper} opacity={progress(f, a, 8)}>1028 → 1024 → 1019</text>
        <text x={540} y={1470} textAnchor="middle" fontFamily={SANS} fontSize={30} fill={C.paper} opacity={progress(f, a + 20, 8) * 0.8}>hPa, one reading an hour</text>
      </Stage>
    );
  } },
  // S3 the doctor: but it still says fair
  { from: S("S3"), render: (f) => (
    <Harbour f={f} from={S("S3")} storm={0.12}>
      <Barometer x={540} y={520} r={200} now={1019} />
      <Keeper x={330} y={1700} s={0.85} f={f} />
      <Doctor x={740} y={1700} s={0.9} f={f} />
    </Harbour>
  ) },
  // S4 number vs direction
  { from: S("S4"), render: (f) => {
    const dir = W("S4", "direction");
    return (
      <Stage from={S("S4")} push={0.04}>
        <rect width={1080} height={1920} fill={C.hut} />
        <Barometer x={540} y={820} r={400} now={1019} marks={[1028, 1024]} />
        <g opacity={progress(f, W("S4", "number") - 2, 6) * (1 - progress(f, dir - 6, 8) * 0.6)}>
          <text x={540} y={1440} textAnchor="middle" fontFamily={SERIF} fontSize={90} fill={C.paper}>1019</text>
          <line x1={400} y1={1410} x2={680} y2={1410} stroke={C.red} strokeWidth={8} opacity={progress(f, dir - 6, 8)} />
        </g>
        <path d={`M ${540 + 330 * Math.sin((ang(1028) * Math.PI) / 180)} ${820 - 330 * Math.cos((ang(1028) * Math.PI) / 180)} A 330 330 0 0 0 ${540 + 330 * Math.sin((ang(1019) * Math.PI) / 180)} ${820 - 330 * Math.cos((ang(1019) * Math.PI) / 180)}`}
          stroke={C.red} strokeWidth={22} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - progress(f, dir - 4, 18)} />
        <text x={540} y={1560} textAnchor="middle" fontFamily={SERIF} fontSize={84} fill={C.lamp} opacity={progress(f, dir, 10)}>falling</text>
      </Stage>
    );
  } },
  // S5 the bridge: her case, a slip on the keeper's table
  { from: S("S5"), render: (f) => (
    <Stage from={S("S5")} push={0.05}>
      <rect width={1080} height={1920} fill="#3B2C22" />
      <circle cx={760} cy={420} r={260} fill={C.lamp} opacity={0.1} />
      <rect x={-40} y={1100} width={1160} height={900} fill={C.wood} filter="url(#cut)" />
      <Doctor x={540} y={1180} s={1.1} f={f} />
      <Slip x={540} y={1450} label="Today" value="1.0" show={progress(f, W("S5", "kidney") - 4, 14)} r={-3} />
    </Stage>
  ) },
  // S6 the keeper's question
  { from: S("S6"), render: (f) => (
    <Stage from={S("S6")} push={0.06} origin="40% 60%">
      <rect width={1080} height={1920} fill="#3B2C22" />
      <circle cx={300} cy={600} r={380} fill={C.lamp} opacity={0.2} />
      <rect x={-40} y={1100} width={1160} height={900} fill={C.wood} filter="url(#cut)" />
      <Keeper x={540} y={1200} s={1.2} f={f} />
      <Slip x={540} y={1450} label="Today" value="1.0" show={1} r={-3} />
    </Stage>
  ) },
  // S7 two slips, both NORMAL
  { from: S("S7"), render: (f) => (
    <Stage from={S("S7")} push={0.03}>
      <rect width={1080} height={1920} fill={C.wood} />
      <Slip x={300} y={820} label="Last week" value="0.6" show={progress(f, W("S7", "last") - 4, 12)} r={-4} />
      <Slip x={780} y={1080} label="Today" value="1.0" show={progress(f, W("S7", "today") - 4, 12)} r={3} />
      <text x={540} y={1520} textAnchor="middle" fontFamily={SERIF} fontSize={72} fill={C.paper} opacity={progress(f, W("S7", "both") - 2, 10)}>both "normal"</text>
    </Stage>
  ) },
  // S8 the needle still says fair, but it moved fast
  { from: S("S8"), render: (f) => (
    <Stage from={S("S8")} push={0.05}>
      <rect width={1080} height={1920} fill={C.hut} />
      <Barometer x={540} y={860} r={420} now={1028 - 9 * progress(f, W("S8", "moved") - 8, 16)} set={1028} trail={progress(f, W("S8", "moved"), 10)} />
      <text x={540} y={1500} textAnchor="middle" fontFamily={SERIF} fontSize={80} fill={C.paper} opacity={progress(f, W("S8", "fast") - 2, 8)}>it moved fast</text>
    </Stage>
  ) },
  // S9 the guideline: a rise to 1.5x within a week, inside the normal band
  { from: S("S9"), render: (f) => {
    const y = (v: number) => 1380 - (v - 0.4) * 1100;
    const band = progress(f, W("S9", "normal") - 6, 12);
    const thr = progress(f, W("S9", "half") - 4, 14);
    const hit = progress(f, W("S9", "acute") - 2, 10);
    return (
      <Stage from={S("S9")} push={0.02}>
        <rect width={1080} height={1920} fill={C.paper} />
        <text x={110} y={260} fontFamily={SANS} fontWeight={700} fontSize={34} fill="#6A6F73">KIDNEY GUIDELINE (KDIGO 2012)</text>
        <text x={110} y={340} fontFamily={SERIF} fontSize={60} fill={C.ink} opacity={progress(f, W("S9", "rise") - 4, 10)}>A rise to 1.5× in 7 days</text>
        <text x={110} y={410} fontFamily={SERIF} fontSize={60} fill={C.red} opacity={hit}>= acute kidney injury</text>
        <rect x={110} y={y(1.04)} width={860} height={y(0.59) - y(1.04)} fill="#3E8E5A" opacity={0.14 * band} />
        <text x={130} y={y(0.59) - 20} fontFamily={SANS} fontSize={28} fill="#3E8E5A" opacity={band}>normal range 0.59–1.04</text>
        <line x1={110} y1={y(0.9)} x2={970} y2={y(0.9)} stroke={C.red} strokeWidth={5} strokeDasharray="20 14" opacity={thr} />
        <text x={130} y={y(0.9) - 18} fontFamily={SANS} fontSize={28} fill={C.red} opacity={thr}>0.6 × 1.5 = 0.9</text>
        <line x1={110} y1={1450} x2={970} y2={1450} stroke={C.ink} strokeWidth={3} />
        <text x={300} y={1510} textAnchor="middle" fontFamily={SANS} fontSize={30} fill={C.ink}>last week</text>
        <text x={780} y={1510} textAnchor="middle" fontFamily={SANS} fontSize={30} fill={C.ink}>today</text>
        <line x1={300} y1={y(0.6)} x2={780} y2={y(1.0)} stroke={C.ink} strokeWidth={6} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - progress(f, S("S9") + 10, 20)} />
        <circle cx={300} cy={y(0.6)} r={22} fill={C.ink} filter="url(#cutS)" />
        <circle cx={780} cy={y(1.0)} r={22 + 8 * hit} fill={hit > 0.5 ? C.red : C.ink} filter="url(#cutS)" />
        <text x={300} y={y(0.6) + 70} textAnchor="middle" fontFamily={SERIF} fontSize={54} fill={C.ink}>0.6</text>
        <text x={780} y={y(1.0) - 44} textAnchor="middle" fontFamily={SERIF} fontSize={54} fill={hit > 0.5 ? C.red : C.ink}>1.0</text>
      </Stage>
    );
  } },
  // S10 the storm arrives; the boats were tied
  { from: S("S10"), render: (f) => (
    <Harbour f={f} from={S("S10")} storm={0.3 + 0.6 * progress(f, S("S10"), 60)} tying lit={0.6}>
      <Barometer x={820} y={400} r={130} now={1006} set={1019} />
    </Harbour>
  ) },
  // S11 the two results, filed apart
  { from: S("S11"), render: (f) => {
    const apart = 1 - progress(f, W("S11", "side") - 6, 20) * 0;
    return (
      <Stage from={S("S11")} push={0.03}>
        <rect width={1080} height={1920} fill="#4B5961" />
        <rect x={80} y={300} width={400} height={1200} fill="#6C7B83" filter="url(#cut)" />
        <rect x={600} y={300} width={400} height={1200} fill="#6C7B83" filter="url(#cut)" />
        <text x={280} y={380} textAnchor="middle" fontFamily={SANS} fontSize={28} fill={C.paper}>clinic</text>
        <text x={800} y={380} textAnchor="middle" fontFamily={SANS} fontSize={28} fill={C.paper}>hospital lab</text>
        <g transform="scale(0.8)"><Slip x={350} y={1100 - 20 * apart} label="Last week" value="0.6" show={1} r={-3} /></g>
        <g transform="scale(0.8)"><Slip x={1000} y={1300} label="Today" value="1.0" show={1} r={2} /></g>
      </Stage>
    );
  } },
  // S12 the sailor's log: one reading an hour, side by side
  { from: S("S12"), render: (f) => {
    const rows: [string, string, boolean][] = [["06:00", "1029", false], ["07:00", "1028", false], ["08:00", "1024", false], ["09:00", "1019", true]];
    const shown = Math.min(4, Math.max(0, Math.floor((f - W("S12", "writes")) / 12) + 1));
    return (
      <Stage from={S("S12")} push={0.04}>
        <rect width={1080} height={1920} fill="#3B2C22" />
        <rect x={110} y={300} width={860} height={1200} fill={C.paper} filter="url(#cut)" transform="rotate(-2 540 900)" />
        <g transform="rotate(-2 540 900)">
          <text x={170} y={420} fontFamily={SERIF} fontSize={64} fill={C.ink}>Barometer log</text>
          {rows.slice(0, shown).map(([t, v, last], i) => (
            <g key={t}>
              <text x={190} y={580 + i * 150} fontFamily={SERIF} fontSize={64} fill={C.ink}>{t}</text>
              <text x={560} y={580 + i * 150} fontFamily={SERIF} fontSize={64} fill={last ? C.red : C.ink}>{v}</text>
              {i > 0 && <text x={790} y={580 + i * 150} fontFamily={SERIF} fontSize={56} fill={last || i === 2 ? C.red : "#6A6F73"}>↓</text>}
              <line x1={170} y1={610 + i * 150} x2={910} y2={610 + i * 150} stroke="#C9BFAE" strokeWidth={2} />
            </g>
          ))}
        </g>
      </Stage>
    );
  } },
  // S13 the answer: her results on one line, each against her own last one, a same-day call
  { from: S("S13"), render: (f) => {
    const vals = [0.62, 0.6, 0.63, 0.61, 0.6, 1.0];
    const y = (v: number) => 1240 - (v - 0.4) * 1000;
    const x = (i: number) => 170 + i * 150;
    const n = Math.min(vals.length, Math.max(1, Math.floor((f - W("S13", "line")) / 10) + 1));
    const check = progress(f, W("S13", "checked") - 4, 12);
    const jump = progress(f, W("S13", "jumps") - 4, 10);
    const call = progress(f, W("S13", "calls") - 4, 12);
    return (
      <Stage from={S("S13")} push={0.02}>
        <rect width={1080} height={1920} fill={C.paper} />
        <text x={110} y={260} fontFamily={SANS} fontWeight={700} fontSize={34} fill="#6A6F73">HER RESULTS, ONE LINE</text>
        <rect x={110} y={y(1.04)} width={860} height={y(0.59) - y(1.04)} fill="#3E8E5A" opacity={0.12} />
        <polyline points={vals.slice(0, n).map((v, i) => `${x(i)},${y(v)}`).join(" ")} fill="none" stroke={C.ink} strokeWidth={6} />
        {vals.slice(0, n).map((v, i) => <circle key={i} cx={x(i)} cy={y(v)} r={18} fill={i === 5 && jump > 0.5 ? C.red : C.ink} filter="url(#cutS)" />)}
        <g opacity={check}>
          <line x1={x(4)} y1={y(0.6) + 50} x2={x(5)} y2={y(0.6) + 50} stroke={C.teal} strokeWidth={5} />
          <text x={x(4) - 40} y={y(0.6) + 100} fontFamily={SANS} fontSize={28} fill={C.teal}>vs her own last result</text>
        </g>
        <text x={x(5)} y={y(1.0) - 50} textAnchor="middle" fontFamily={SERIF} fontSize={56} fill={C.red} opacity={jump}>+67%</text>
        <g opacity={call} transform={`translate(540 ${1560 + (1 - call) * 40})`} filter="url(#cut)">
          <rect x={-330} y={-80} width={660} height={160} rx={80} fill={C.teal} />
          <text x={0} y={18} textAnchor="middle" fontFamily={SANS} fontWeight={700} fontSize={44} fill="#FFFFFF">a call, the same day</text>
        </g>
      </Stage>
    );
  } },
  // S14 the callback: storm outside, boats tied, light in the hut
  { from: S("S14"), render: (f) => (
    <Harbour f={f} from={S("S14")} storm={0.95} tying lit={1}>
      <Keeper x={330} y={1700} s={0.75} f={f} />
      <Doctor x={560} y={1700} s={0.78} f={f} />
    </Harbour>
  ) },
];

// ---------- captions (1-3 words, centre), key line big at the end ----------

const Captions: React.FC = () => {
  const f = useCurrentFrame();
  const line = LINES.find((l) => f >= l.from && f < l.to);
  if (!line || line.id === "S14") return null;
  const ws = line.words;
  const i = ws.findIndex((w, k) => f >= w.frame - 2 && f < (ws[k + 1]?.frame ?? line.to) - 2);
  if (i < 0) return null;
  const chunks: number[][] = [];
  let cur: number[] = [];
  ws.forEach((w, k) => { cur.push(k); if (cur.length === 3 || /[.,?]$/.test(w.token)) { chunks.push(cur); cur = []; } });
  if (cur.length) chunks.push(cur);
  const chunk = chunks.find((c) => c.includes(i))!;
  return (
    <div style={{ position: "absolute", left: 80, right: 80, top: 1640, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 60, color: "#FFFDF6",
      textShadow: "0 2px 4px #000000CC, 0 0 24px #000000AA" }}>
      {chunk.map((k) => ws[k].token).join(" ")}
    </div>
  );
};

const KeyLine: React.FC = () => {
  const f = useCurrentFrame();
  const l = L("S14");
  if (f < l.from) return null;
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 300, textAlign: "center", fontFamily: SERIF, fontSize: 96, lineHeight: 1.1, color: "#FFF8E8",
      textShadow: "0 4px 30px #000000AA" }}>
      <div style={{ opacity: progress(f, W("S14", "fair") - 3, 10) }}>Fair weather is a number.</div>
      <div style={{ opacity: progress(f, W("S14", "storm") - 3, 10), color: "#FFD9C9" }}>A storm is a direction.</div>
    </div>
  );
};

const SPEECH = LINES.map((l) => [l.from, l.to] as const);
const musicVolume = (f: number) => {
  const near = SPEECH.some(([a, b]) => f >= a - 6 && f <= b + 8);
  return (near ? 0.16 : 0.3) * Math.min(1, f / 30) * Math.min(1, (BARO_DURATION - f) / 40);
};

export const TheBarometer: React.FC = () => {
  const f = useCurrentFrame();
  const shot = [...SHOTS].reverse().find((s) => f >= s.from) ?? SHOTS[0];
  return (
    <AbsoluteFill style={{ background: C.sky }}>
      <AbsoluteFill>{shot.render(f)}</AbsoluteFill>
      <CinemaGrade grain={0.1} vignette={0.25} glow={C.lamp} />
      <KeyLine />
      <Captions />
      <AbsoluteFill style={{ background: "#0E1114", opacity: progress(f, BARO_DURATION - 26, 24) }} />
      <VoiceOver take={TAKE} volume={1.25} />
      <Audio src={staticFile("music/2026-11-30-the-barometer.mp3")} volume={(fr) => musicVolume(fr)} />
    </AbsoluteFill>
  );
};

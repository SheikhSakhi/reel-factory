import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { VoiceOver, loadTake, progress, wordFrame } from "../../kit";
import { BRAND } from "../../brand/brand";
import takeJson from "../../../public/vo/2026-12-02-the-27-hour-day/take.json";

// Formats lab F3 (B-roll story), Swiss editorial poster in daylight: off-white paper, a strict grid, huge black
// numerals, one signal orange. A 24-hour dial that overflows to 26.7 h, the four bars that add up to it, then the
// same study's team scenario (9.3 h, best case). Source: Porter et al., J Gen Intern Med 2023. No CTA, no SFX.

const TAKE = loadTake(takeJson);
const TAIL = 50;
export const DAY27_DURATION = TAKE.totalFrames + TAIL;
export const DAY27_COVER = 40;
type Word = { token: string; frame: number };
type Line = { id: string; text: string; from: number; to: number; words: Word[] };
const LINES = (takeJson as unknown as { scenes: Line[] }).scenes;
const L = (id: string) => LINES.find((l) => l.id === id)!;
const S = (id: string) => L(id).from;
const W = (id: string, word: string, n = 0) => wordFrame(TAKE, id, word, n);

const SANS = BRAND.theme.fontBody;
const MONO = BRAND.theme.fontMono;
const C = { paper: "#F2EFE8", ink: "#111111", grey: "#9A968D", rule: "#CFCAC0", orange: "#FF4F1F", teal: "#1E8C7E" };

const Grid: React.FC = () => (
  <g opacity={0.5}>
    {Array.from({ length: 7 }, (_, i) => <line key={`v${i}`} x1={90 + i * 150} y1={0} x2={90 + i * 150} y2={1920} stroke={C.rule} strokeWidth={1} />)}
    {Array.from({ length: 13 }, (_, i) => <line key={`h${i}`} x1={0} y1={120 + i * 150} x2={1080} y2={120 + i * 150} stroke={C.rule} strokeWidth={1} />)}
  </g>
);

const Frame: React.FC<{ from: number; label: string; children: React.ReactNode }> = ({ from, label, children }) => {
  const f = useCurrentFrame();
  const s = 1 + 0.025 * progress(f, from, 160);
  return (
    <AbsoluteFill style={{ transform: `scale(${s})` }}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        <rect width={1080} height={1920} fill={C.paper} />
        <Grid />
        <text x={90} y={100} fontFamily={MONO} fontSize={24} fill={C.grey} letterSpacing={2}>{label}</text>
        <line x1={90} y1={118} x2={990} y2={118} stroke={C.ink} strokeWidth={3} />
        {children}
      </svg>
    </AbsoluteFill>
  );
};

// arc on a 24-hour dial; hours beyond 24 continue on an outer ring
const arc = (cx: number, cy: number, r: number, h0: number, h1: number) => {
  const p = (h: number) => {
    const a = (h / 24) * Math.PI * 2 - Math.PI / 2;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  };
  const [x0, y0] = p(h0), [x1, y1] = p(Math.max(h0 + 0.001, h1));
  return `M ${x0} ${y0} A ${r} ${r} 0 ${h1 - h0 > 12 ? 1 : 0} 1 ${x1} ${y1}`;
};

const Dial: React.FC<{ cx: number; cy: number; r: number; hours: number; color?: string }> = ({ cx, cy, r, hours, color = C.orange }) => (
  <g>
    <circle cx={cx} cy={cy} r={r} fill="none" stroke={C.rule} strokeWidth={46} />
    {Array.from({ length: 24 }, (_, i) => {
      const a = (i / 24) * Math.PI * 2 - Math.PI / 2;
      return <line key={i} x1={cx + (r - 50) * Math.cos(a)} y1={cy + (r - 50) * Math.sin(a)} x2={cx + (r - (i % 6 ? 64 : 84)) * Math.cos(a)} y2={cy + (r - (i % 6 ? 64 : 84)) * Math.sin(a)} stroke={C.ink} strokeWidth={i % 6 ? 3 : 6} />;
    })}
    {[0, 6, 12, 18].map((h) => {
      const a = (h / 24) * Math.PI * 2 - Math.PI / 2;
      return <text key={h} x={cx + (r - 120) * Math.cos(a)} y={cy + (r - 120) * Math.sin(a) + 12} textAnchor="middle" fontFamily={MONO} fontSize={32} fill={C.ink}>{h === 0 ? "24" : h}</text>;
    })}
    <path d={arc(cx, cy, r, 0, Math.min(hours, 23.999))} stroke={color} strokeWidth={46} fill="none" />
    {hours > 24 && <path d={arc(cx, cy, r + 64, 0, hours - 24)} stroke={color} strokeWidth={46} fill="none" strokeLinecap="butt" />}
  </g>
);

const BARS: [string, number, string][] = [["Prevention", 14.1, "fourteen"], ["Chronic disease", 7.2, "chronic"], ["New problems", 2.2, "new"], ["Notes + inbox", 3.2, "notes"]];
const TEAM = [2.0, 3.6, 1.1, 2.6];
const PX = 33; // px per hour

const Stack: React.FC<{ f: number; shown: number[]; values: number[]; y: number }> = ({ shown, values, y }) => {
  let x = 90;
  return (
    <g>
      {BARS.map(([label, , ], i) => {
        const w = values[i] * PX * shown[i];
        const g = (
          <g key={label}>
            <rect x={x} y={y} width={w} height={120} fill={i === 0 ? C.ink : i === 1 ? "#3A3A3A" : i === 2 ? "#6B6B6B" : C.grey} stroke={C.paper} strokeWidth={3} />
          </g>
        );
        x += w;
        return g;
      })}
      <line x1={90 + 24 * PX} y1={y - 60} x2={90 + 24 * PX} y2={y + 180} stroke={C.orange} strokeWidth={6} />
      <text x={90 + 24 * PX} y={y - 76} textAnchor="middle" fontFamily={MONO} fontSize={30} fill={C.orange}>24 h</text>
    </g>
  );
};

type Shot = { from: number; render: (f: number) => React.ReactNode };

const SHOTS: Shot[] = [
  // S1 hook: the dial overflows
  { from: 0, render: (f) => (
    <Frame from={0} label="ONE FAMILY DOCTOR · ONE DAY">
      <Dial cx={540} cy={820} r={360} hours={20 + 6.7 * progress(f, 4, 50)} />
      <text x={540} y={1460} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={300} fill={C.ink} letterSpacing={-12}>27h</text>
      <text x={540} y={1560} textAnchor="middle" fontFamily={MONO} fontSize={34} fill={C.orange} opacity={progress(f, W("S1", "day") - 2, 8)}>needed. per day.</text>
    </Frame>
  ) },
  // S2 not a complaint, arithmetic
  { from: S("S2"), render: (f) => (
    <Frame from={S("S2")} label="NOT AN OPINION">
      <text x={90} y={700} fontFamily={SANS} fontWeight={800} fontSize={120} fill={C.grey}>complaint</text>
      <line x1={80} y1={660} x2={80 + 640 * progress(f, W("S2", "it's") - 4, 8)} y2={660} stroke={C.orange} strokeWidth={14} />
      <text x={90} y={1000} fontFamily={SANS} fontWeight={800} fontSize={150} fill={C.ink} opacity={progress(f, W("S2", "arithmetic") - 2, 6)}>arithmetic.</text>
      <text x={90} y={1220} fontFamily={MONO} fontSize={70} fill={C.orange} opacity={progress(f, W("S2", "arithmetic") + 4, 8)}>a + b + c + d =</text>
    </Frame>
  ) },
  // S3 2,500 adults, every guideline
  { from: S("S3"), render: (f) => {
    const n = Math.floor(2500 * progress(f, W("S3", "two") - 6, 40));
    const g = progress(f, W("S3", "guidelines") - 6, 14);
    return (
      <Frame from={S("S3")} label="THE LIST · J GEN INTERN MED 2023">
        {Array.from({ length: 2500 }, (_, i) => i < n && <rect key={i} x={100 + (i % 50) * 17.6} y={260 + Math.floor(i / 50) * 17.6} width={11} height={11} fill={C.ink} />)}
        <text x={90} y={1260} fontFamily={SANS} fontWeight={800} fontSize={140} fill={C.ink}>{n.toLocaleString("en-US")}</text>
        <text x={90} y={1330} fontFamily={MONO} fontSize={34} fill={C.grey}>adult patients on one list</text>
        <g opacity={g}>
          {["screening", "vaccines", "counselling", "follow-up", "labs", "refills"].map((t, i) => (
            <text key={t} x={90 + (i % 3) * 300} y={1480 + Math.floor(i / 3) * 70} fontFamily={MONO} fontSize={34} fill={C.orange}>✓ {t}</text>
          ))}
        </g>
      </Frame>
    );
  } },
  // S4 the four bars
  { from: S("S4"), render: (f) => {
    const shown = BARS.map(([, , w]) => progress(f, W("S4", w) - 4, 14));
    return (
      <Frame from={S("S4")} label="HOURS PER DAY, BY GUIDELINE">
        <Stack f={f} shown={shown} values={BARS.map((b) => b[1])} y={560} />
        {BARS.map(([label, v], i) => (
          <g key={label} opacity={shown[i]}>
            <text x={90} y={900 + i * 150} fontFamily={SANS} fontWeight={700} fontSize={54} fill={C.ink}>{label}</text>
            <text x={990} y={900 + i * 150} textAnchor="end" fontFamily={MONO} fontSize={60} fill={C.ink}>{v.toFixed(1)}</text>
            <line x1={90} y1={930 + i * 150} x2={990} y2={930 + i * 150} stroke={C.rule} strokeWidth={2} />
          </g>
        ))}
      </Frame>
    );
  } },
  // S5 the sum
  { from: S("S5"), render: (f) => (
    <Frame from={S("S5")} label="TOTAL">
      <Stack f={f} shown={[1, 1, 1, 1]} values={BARS.map((b) => b[1])} y={420} />
      <text x={540} y={1100} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={330} fill={C.orange} letterSpacing={-14}>{(24 + 2.7 * progress(f, S("S5"), 24)).toFixed(1)}</text>
      <text x={540} y={1210} textAnchor="middle" fontFamily={MONO} fontSize={44} fill={C.ink}>hours</text>
      <text x={540} y={1400} textAnchor="middle" fontFamily={SANS} fontWeight={700} fontSize={64} fill={C.ink} opacity={progress(f, W("S5", "every") - 2, 8)}>every working day</text>
    </Frame>
  ) },
  // S6 in the room vs at home
  { from: S("S6"), render: (f) => {
    const room = progress(f, W("S6", "room") - 4, 10), home = progress(f, W("S6", "home") - 4, 10);
    return (
      <Frame from={S("S6")} label="WHAT WAITS">
        <rect x={90} y={300} width={900} height={560} fill="none" stroke={C.ink} strokeWidth={4} opacity={room} />
        <text x={130} y={380} fontFamily={MONO} fontSize={32} fill={C.grey} opacity={room}>IN THE ROOM</text>
        <circle cx={540} cy={600} r={110} fill={C.ink} opacity={room} />
        <path d="M 485 600 L 530 645 L 610 560" stroke={C.paper} strokeWidth={18} fill="none" opacity={progress(f, W("S6", "seen") - 2, 6)} />
        <rect x={90} y={960} width={900} height={560} fill="none" stroke={C.ink} strokeWidth={4} opacity={home} />
        <text x={130} y={1040} fontFamily={MONO} fontSize={32} fill={C.grey} opacity={home}>AT HOME</text>
        <g opacity={home}>
          <path d="M 420 1300 L 540 1180 L 660 1300 L 660 1420 L 420 1420 Z" fill="none" stroke={C.ink} strokeWidth={8} />
          <circle cx={540} cy={1330} r={46} fill="none" stroke={C.orange} strokeWidth={8} />
          <line x1={540} y1={1330} x2={540} y2={1300} stroke={C.orange} strokeWidth={8} transform={`rotate(${f * 4} 540 1330)`} />
        </g>
        <text x={990} y={1480} textAnchor="end" fontFamily={SANS} fontWeight={800} fontSize={70} fill={C.orange} opacity={progress(f, W("S6", "waits", 1) - 2, 6)}>waits</text>
      </Frame>
    );
  } },
  // S7 the team
  { from: S("S7"), render: (f) => {
    const team: [string, string][] = [["dietitian", "dietitians"], ["counsellor", "counsellors"], ["inbox", "screening"]];
    return (
      <Frame from={S("S7")} label="SAME STUDY · SCENARIO 2">
        {team.map(([t, w], i) => {
          const p = progress(f, W("S7", w) - 4, 12);
          const x = 220 + i * 320, y = 1360;
          const xx = 540 + (x - 540) * p, yy = 860 + (y - 860) * p;
          return (
            <g key={t} opacity={p}>
              <line x1={540} y1={860} x2={xx} y2={yy} stroke={C.rule} strokeWidth={6} />
              <circle cx={xx} cy={yy} r={110} fill={C.teal} />
              <text x={xx} y={yy + 12} textAnchor="middle" fontFamily={SANS} fontWeight={700} fontSize={36} fill="#FFFFFF">{t}</text>
            </g>
          );
        })}
        <circle cx={540} cy={860} r={150} fill={C.ink} />
        <text x={540} y={876} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={50} fill={C.paper}>doctor</text>
        <text x={90} y={420} fontFamily={SANS} fontWeight={800} fontSize={90} fill={C.ink} opacity={progress(f, W("S7", "team") - 2, 8)}>a team</text>
      </Frame>
    );
  } },
  // S8 26.7 -> 9.3, best case
  { from: S("S8"), render: (f) => {
    const t = progress(f, W("S8", "fell") - 4, 26);
    const vals = BARS.map((b, i) => b[1] + (TEAM[i] - b[1]) * t);
    const total = vals.reduce((a, b) => a + b, 0);
    return (
      <Frame from={S("S8")} label="DOCTOR'S HOURS · TEAM-BASED CARE">
        <Stack f={f} shown={[1, 1, 1, 1]} values={vals} y={560} />
        <text x={540} y={1180} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={330} fill={t > 0.95 ? C.teal : C.ink} letterSpacing={-14}>{total.toFixed(1)}</text>
        <text x={540} y={1290} textAnchor="middle" fontFamily={MONO} fontSize={44} fill={C.ink}>hours</text>
        <text x={540} y={1430} textAnchor="middle" fontFamily={MONO} fontSize={32} fill={C.grey} opacity={progress(f, W("S8", "best") - 2, 8)}>best case, modelled</text>
      </Frame>
    );
  } },
  // S9 only what only a doctor can do
  { from: S("S9"), render: (f) => (
    <Frame from={S("S9")} label="THE POINT">
      <text x={90} y={640} fontFamily={SANS} fontWeight={800} fontSize={96} fill={C.grey}>Not a faster</text>
      <text x={90} y={750} fontFamily={SANS} fontWeight={800} fontSize={96} fill={C.grey}>doctor.</text>
      <g opacity={progress(f, W("S9", "who") - 4, 8)}>
        <text x={90} y={1000} fontFamily={SANS} fontWeight={800} fontSize={96} fill={C.ink}>A doctor who only</text>
        <text x={90} y={1110} fontFamily={SANS} fontWeight={800} fontSize={96} fill={C.ink}>does what only</text>
        <text x={90} y={1220} fontFamily={SANS} fontWeight={800} fontSize={96} fill={C.orange}>a doctor can do.</text>
      </g>
    </Frame>
  ) },
  // S10 callback: the dial fits again
  { from: S("S10"), render: (f) => (
    <Frame from={S("S10")} label="ONE FAMILY DOCTOR · ONE DAY">
      <Dial cx={540} cy={760} r={330} hours={26.7 - 17.4 * progress(f, S("S10"), 30)} color={C.teal} />
      <text x={90} y={1400} fontFamily={SANS} fontWeight={800} fontSize={92} fill={C.grey} opacity={progress(f, W("S10", "hours") - 4, 8)}>Not more hours.</text>
      <text x={90} y={1520} fontFamily={SANS} fontWeight={800} fontSize={92} fill={C.ink} opacity={progress(f, W("S10", "hands") - 3, 8)}>More hands.</text>
    </Frame>
  ) },
];

const Captions: React.FC = () => {
  const f = useCurrentFrame();
  const line = LINES.find((l) => f >= l.from && f < l.to);
  if (!line || ["S9", "S10"].includes(line.id)) return null;
  const ws = line.words;
  const i = ws.findIndex((w, k) => f >= w.frame - 2 && f < (ws[k + 1]?.frame ?? line.to) - 2);
  if (i < 0) return null;
  const chunks: number[][] = [];
  let cur: number[] = [];
  ws.forEach((w, k) => { cur.push(k); if (cur.length === 3 || /[.,?:]$/.test(w.token)) { chunks.push(cur); cur = []; } });
  if (cur.length) chunks.push(cur);
  const chunk = chunks.find((c) => c.includes(i))!;
  return (
    <div style={{ position: "absolute", left: 80, right: 80, top: 1660, textAlign: "center" }}>
      <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 56, color: C.paper, background: C.ink, padding: "8px 22px", lineHeight: 1.5 }}>
        {chunk.map((k) => ws[k].token).join(" ")}
      </span>
    </div>
  );
};

const SPEECH = LINES.map((l) => [l.from, l.to] as const);
const musicVolume = (f: number) => {
  const near = SPEECH.some(([a, b]) => f >= a - 6 && f <= b + 8);
  return (near ? 0.14 : 0.26) * Math.min(1, f / 30) * Math.min(1, (DAY27_DURATION - f) / 40);
};

export const The27HourDay: React.FC = () => {
  const f = useCurrentFrame();
  const shot = [...SHOTS].reverse().find((s) => f >= s.from) ?? SHOTS[0];
  return (
    <AbsoluteFill style={{ background: C.paper }}>
      <AbsoluteFill>{shot.render(f)}</AbsoluteFill>
      <Captions />
      <AbsoluteFill style={{ background: C.paper, opacity: progress(f, DAY27_DURATION - 26, 24) }} />
      <VoiceOver take={TAKE} volume={1.25} />
      <Audio src={staticFile("music/2026-12-02-the-27-hour-day.mp3")} volume={(fr) => musicVolume(fr)} />
    </AbsoluteFill>
  );
};

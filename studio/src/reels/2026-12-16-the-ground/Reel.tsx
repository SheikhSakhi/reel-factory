import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { VoiceOver, loadTake, progress, wordFrame } from "../../kit";
import { CinemaGrade } from "../../kit/CinemaGrade";
import { BRAND } from "../../brand/brand";
import takeJson from "../../../public/vo/2026-12-16-the-ground/take.json";

// Formats lab F7 (flipped explainer), checklist recipe. 1970 Mission Control: green-phosphor CRT monitors with scan
// lines, consoles with amber lamps, telemetry, an Earth-Moon trajectory. Monochrome green until the flip, where the
// first warm coral arrives: the patient's line on the same console. Sources: NASA (Apollo 13); Abraham et al., Lancet
// 2011 (CHAMPION). Night ambient bed, no SFX. Faceless controllers seen from behind.

const TAKE = loadTake(takeJson);
const TAIL = 70;
export const GROUND_DURATION = TAKE.totalFrames + TAIL;
type Line = { id: string; from: number; to: number };
const LINES = (takeJson as unknown as { scenes: Line[] }).scenes;
const L = (id: string) => LINES.find((l) => l.id === id)!;
const W = (id: string, word: string, n = 0) => wordFrame(TAKE, id, word, n);

const MONO = BRAND.theme.fontMono;
const SERIF = BRAND.theme.fontDisplay;
const C = { bg: "#05100B", green: "#5DFF9A", dim: "#1F6B44", faint: "#0E2A1C", amber: "#FFB547", coral: "#FF7A5C", panel: "#1A1F1C", panel2: "#262C28" };

const fin = (f: number, at: number, d = 10) => progress(f, at, d);

// a CRT screen with phosphor glow and scan lines
const CRT: React.FC<{ x: number; y: number; w: number; h: number; children?: React.ReactNode; f: number }> = ({ x, y, w, h, children, f }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: 36, background: C.panel2, padding: 22, boxShadow: "0 30px 60px #000A" }}>
    <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 28, overflow: "hidden",
      background: `radial-gradient(ellipse 90% 80% at 50% 50%, #0B2A1A 0%, ${C.bg} 80%)`, boxShadow: "inset 0 0 60px #000" }}>
      <svg width={w - 44} height={h - 44} style={{ position: "absolute", inset: 0, filter: `drop-shadow(0 0 6px ${C.green}88)` }}>{children}</svg>
      <div style={{ position: "absolute", inset: 0, background: "repeating-linear-gradient(0deg, #00000055 0 2px, transparent 2px 5px)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, height: 60, top: ((f * 6) % (h + 60)) - 60, background: "linear-gradient(transparent, #5DFF9A10, transparent)" }} />
    </div>
  </div>
);

const T: React.FC<{ x: number; y: number; s?: number; c?: string; a?: "start" | "middle" | "end"; o?: number; children: React.ReactNode }> = ({ x, y, s = 34, c = C.green, a = "start", o = 1, children }) => (
  <text x={x} y={y} fontFamily={MONO} fontSize={s} fill={c} textAnchor={a} opacity={o} style={{ letterSpacing: "0.06em" }}>{children}</text>
);

const Caption: React.FC<{ f: number; at: number; top: number; size?: number; color?: string; children: React.ReactNode }> = ({ f, at, top, size = 64, color = "#E8F5EC", children }) => (
  <div style={{ position: "absolute", left: 70, right: 70, top, textAlign: "center", fontFamily: SERIF, fontSize: size, lineHeight: 1.18, color,
    opacity: fin(f, at, 12), transform: `translateY(${(1 - fin(f, at, 12)) * 18}px)`, textShadow: "0 4px 24px #000" }}>{children}</div>
);

// controllers from behind, at consoles (faceless)
const ControlRoom: React.FC<{ f: number; coral?: number }> = ({ f, coral = 0 }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    {[0, 1, 2].map((row) => {
      const y = 980 + row * 300;
      return (
        <g key={row}>
          <rect x={-20} y={y + 80} width={1120} height={140} fill={row % 2 ? C.panel : C.panel2} />
          {Array.from({ length: 5 }).map((_, i) => {
            const x = 40 + i * 210 + (row % 2) * 60;
            const isCoral = coral > 0 && (i + row) % 3 === 1;
            return (
              <g key={i}>
                <rect x={x} y={y} width={170} height={110} rx={12} fill="#0B2A1A" stroke="#30382F" strokeWidth={8} />
                <path d={Array.from({ length: 9 }).map((__, k) => `${k ? "L" : "M"} ${x + 15 + k * 18} ${y + 60 + Math.sin(f / 9 + k + i + row) * 18}`).join(" ")}
                  stroke={isCoral ? C.coral : C.green} strokeWidth={4} fill="none" opacity={isCoral ? coral : 0.9} />
                {[0, 1, 2].map((k) => <circle key={k} cx={x + 30 + k * 40} cy={y + 150} r={8} fill={Math.sin(f / 13 + i * 3 + k + row) > 0.6 ? C.amber : "#5A4A2A"} />)}
                {/* the controller, from behind */}
                <ellipse cx={x + 85} cy={y + 245} rx={48} ry={56} fill="#0A0C0B" />
                <path d={`M ${x + 20} ${y + 380} Q ${x + 85} ${y + 270} ${x + 150} ${y + 380} Z`} fill="#0A0C0B" />
                <path d={`M ${x + 40} ${y + 230} Q ${x + 85} ${y + 170} ${x + 130} ${y + 230}`} stroke="#3A403B" strokeWidth={8} fill="none" />
              </g>
            );
          })}
        </g>
      );
    })}
  </svg>
);

// ---------- scenes ----------

const S1: React.FC<{ f: number }> = ({ f }) => {
  const boom = W("S1", "explodes") - 2;
  const t = Math.min(1, f / 200);
  const shake = f >= boom && f < boom + 20 ? Math.sin(f * 3) * 10 : 0;
  const o2 = f < boom ? 100 : Math.max(0, 100 - (f - boom) * 6);
  return (
    <div style={{ position: "absolute", inset: 0, transform: `translate(${shake}px, ${shake * 0.6}px)` }}>
      <CRT x={60} y={230} w={960} h={820} f={f}>
        <T x={40} y={70}>13 APR 1970</T>
        <T x={876} y={70} a="end" o={fin(f, W("S1", "two") - 4)}>200,000 MI</T>
        <circle cx={150} cy={560} r={70} fill="none" stroke={C.green} strokeWidth={4} />
        <circle cx={760} cy={260} r={36} fill="none" stroke={C.green} strokeWidth={4} />
        <path d="M 220 540 Q 520 120 740 240" stroke={C.dim} strokeWidth={3} strokeDasharray="10 12" fill="none" />
        <circle cx={220 + 400 * t} cy={540 - 360 * t + 120 * t * t} r={12} fill={f >= boom ? C.amber : C.green} />
        <T x={40} y={730} s={30} o={fin(f, W("S1", "apollo") - 4)}>APOLLO 13 · GET 55:55:04</T>
      </CRT>
      <CRT x={60} y={1090} w={960} h={520} f={f}>
        <T x={40} y={70} s={32} o={fin(f, W("S1", "oxygen") - 4)}>O2 TANK 2 · QTY</T>
        <rect x={40} y={110} width={836} height={70} fill="none" stroke={C.green} strokeWidth={4} />
        <rect x={48} y={118} width={8.2 * o2} height={54} fill={o2 < 40 ? C.amber : C.green} />
        <T x={40} y={290} s={110} c={f >= boom ? C.amber : C.green} o={fin(f, W("S1", "oxygen") - 4)}>{Math.round(o2)}%</T>
      </CRT>
    </div>
  );
};

const S2: React.FC<{ f: number }> = ({ f }) => (
  <>
    <div style={{ position: "absolute", left: 80, top: 260, width: 920, height: 760, background: C.panel, borderRadius: 24, padding: 50, display: "grid",
      gridTemplateColumns: "repeat(4, 1fr)", gap: 30, boxShadow: "0 30px 60px #000A" }}>
      {Array.from({ length: 16 }).map((_, i) => {
        const on = Math.sin(f / 4 + i * 1.7) > 0.1 && [1, 4, 6, 9, 11, 14].includes(i);
        return <div key={i} style={{ borderRadius: 14, background: on ? C.amber : "#3A3222", boxShadow: on ? `0 0 30px ${C.amber}` : "none",
          fontFamily: MONO, fontSize: 22, color: "#1A1408", display: "flex", alignItems: "center", justifyContent: "center" }}>{["O2", "FC", "BUS", "CRY", "H2"][i % 5]}</div>;
      })}
    </div>
    {/* the small window they can see through vs the picture they can't */}
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <circle cx={540} cy={1340} r={170} fill="#020403" stroke="#4A524B" strokeWidth={22} />
      {Array.from({ length: 20 }).map((_, i) => <circle key={i} cx={420 + ((i * 53) % 240)} cy={1230 + ((i * 37) % 220)} r={2} fill="#C8D8CC" />)}
    </svg>
    <Caption f={f} at={W("S2", "can't") - 4} top={1580} size={60}>They can't see the whole picture.</Caption>
  </>
);

const S3: React.FC<{ f: number }> = ({ f }) => (
  <>
    <CRT x={160} y={220} w={760} h={600} f={f}>
      {Array.from({ length: 12 }).map((_, i) => (
        <T key={i} x={40} y={70 + i * 42} s={28} o={fin(f, W("S3", "every") - 8 + i * 2, 4)}>
          {`${["PRESS", "TEMP", "VOLT", "AMPS", "QTY", "FLOW"][i % 6]} ${String(i + 1).padStart(2, "0")}   ${(Math.abs(Math.sin(f / 7 + i)) * 99).toFixed(1).padStart(5, "0")}`}
        </T>
      ))}
    </CRT>
    <ControlRoom f={f} />
    <Caption f={f} at={W("S3", "houston") - 4} top={120} size={58}>Houston</Caption>
  </>
);

const PROC = ["POWER DOWN CM", "ACTIVATE LM", "LM AS LIFEBOAT", "CHARGE CM BATTERIES", "RE-ENTRY POWER-UP"];
const S4: React.FC<{ f: number }> = ({ f }) => {
  const four = W("S4", "four") - 4;
  const splash = W("S4", "splash") - 6;
  return f < four ? (
    <>
      <div style={{ position: "absolute", left: 120, top: 260, width: 840, height: 1200, background: "#E9E4D4", borderRadius: 6, padding: "60px 60px",
        boxShadow: "0 30px 60px #000A", transform: "rotate(-1.5deg)" }}>
        <div style={{ fontFamily: MONO, fontSize: 30, color: "#333", borderBottom: "3px solid #333", paddingBottom: 14 }}>PROCEDURE · TESTED IN SIMULATOR</div>
        {PROC.map((p, i) => (
          <div key={p} style={{ fontFamily: MONO, fontSize: 40, color: "#222", marginTop: 40, opacity: fin(f, W("S4", "write") - 4 + i * 10, 6) }}>
            {String(i + 1).padStart(2, "0")}  {p}
            {f >= W("S4", "read") - 2 + i * 4 ? <span style={{ color: "#2C8C55" }}>  ✓</span> : null}
          </div>
        ))}
      </div>
      <Caption f={f} at={W("S4", "read") - 4} top={1560} size={56}>Read up to the crew</Caption>
    </>
  ) : (
    <>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <rect x={0} y={1350} width={1080} height={570} fill="#0A1F2A" />
        {Array.from({ length: 8 }).map((_, i) => <path key={i} d={`M 0 ${1380 + i * 60} Q 270 ${1360 + i * 60 + Math.sin(f / 20 + i) * 10} 540 ${1380 + i * 60} T 1080 ${1380 + i * 60}`} stroke="#2F5E6E" strokeWidth={3} fill="none" />)}
        {[340, 540, 740].map((x, i) => {
          const y = 300 + Math.min(1, Math.max(0, (f - splash + 30) / 70)) * 600;
          return (
            <g key={i} opacity={fin(f, four + 6)}>
              <path d={`M ${x - 110} ${y} Q ${x} ${y - 130} ${x + 110} ${y} Z`} fill={i === 1 ? "#E8E2D0" : "#C9442F"} />
              <line x1={x - 110} y1={y} x2={540} y2={y + 260} stroke="#888" strokeWidth={2} />
              <line x1={x + 110} y1={y} x2={540} y2={y + 260} stroke="#888" strokeWidth={2} />
            </g>
          );
        })}
        <path d={`M 490 ${560 + Math.min(1, Math.max(0, (f - splash + 30) / 70)) * 600} L 590 ${560 + Math.min(1, Math.max(0, (f - splash + 30) / 70)) * 600} L 560 ${480 + Math.min(1, Math.max(0, (f - splash + 30) / 70)) * 600} L 520 ${480 + Math.min(1, Math.max(0, (f - splash + 30) / 70)) * 600} Z`} fill="#BFC4C0" opacity={fin(f, four + 6)} />
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: 160, textAlign: "center", fontFamily: MONO, fontSize: 64, color: C.green }}>
        13 → {Math.min(17, 13 + Math.floor(progress(f, four, 24) * 4))} APR 1970
      </div>
      <Caption f={f} at={W("S4", "alive") - 4} top={1620} size={64}>All three, alive.</Caption>
    </>
  );
};

const S5: React.FC<{ f: number }> = ({ f }) => (
  <>
    <ControlRoom f={f} />
    <div style={{ position: "absolute", inset: 0, background: "#05100BCC" }} />
    <Caption f={f} at={L("S5").from} top={620} size={74}>Far from help,</Caption>
    <Caption f={f} at={W("S5", "survival") - 4} top={740} size={74}>survival depends on who<br />is watching the numbers.</Caption>
  </>
);

const S6: React.FC<{ f: number }> = ({ f }) => {
  const c = fin(f, W("S6", "patient") - 4, 16);
  return (
    <>
      <CRT x={60} y={300} w={960} h={760} f={f}>
        <T x={40} y={70}>{c < 0.5 ? "APOLLO 13" : "PATIENT · BETWEEN VISITS"}</T>
        <circle cx={120} cy={520} r={40} fill="none" stroke={C.green} strokeWidth={4} />
        <circle cx={780} cy={520} r={40} fill="none" stroke={C.green} strokeWidth={4} />
        <T x={120} y={620} a="middle" s={26} o={c}>VISIT</T>
        <T x={780} y={620} a="middle" s={26} o={c}>VISIT</T>
        <path d={Array.from({ length: 40 }).map((_, i) => `${i ? "L" : "M"} ${160 + i * 15.5} ${520 - Math.sin(i / 39 * Math.PI) * 280 + Math.sin(i * 1.3) * 8}`).join(" ")}
          stroke={c > 0 ? C.coral : C.green} strokeWidth={6} fill="none" opacity={0.3 + 0.7 * c} />
      </CRT>
      <Caption f={f} at={W("S6", "between") - 4} top={1200} size={64}>Between visits,</Caption>
      <Caption f={f} at={W("S6", "every") - 4} top={1300} size={64} color={C.coral}>every patient is far from help.</Caption>
    </>
  );
};

const S7: React.FC<{ f: number }> = ({ f }) => {
  const thirty = W("S7", "thirty") - 4;
  const bar = (v: number, at: number) => 700 * (v / 0.5) * progress(f, at, 20);
  return (
    <>
      <CRT x={60} y={220} w={960} h={1300} f={f}>
        <T x={40} y={70} s={28}>THE LANCET · 2011 · 550 PATIENTS</T>
        <T x={40} y={130} s={40} o={fin(f, W("S7", "heart") - 4)}>HEART FAILURE</T>
        <T x={40} y={250} s={30} o={fin(f, W("S7", "daily") - 4)}>DAILY READINGS → TEAM ADJUSTS</T>
        <path d={Array.from({ length: 30 }).map((_, i) => `${i ? "L" : "M"} ${40 + i * 28} ${380 + Math.sin(i * 0.9 + f / 10) * 30}`).join(" ")}
          stroke={C.coral} strokeWidth={5} fill="none" opacity={fin(f, W("S7", "sensor") - 4)} />
        <T x={40} y={560} s={28} o={fin(f, W("S7", "hospital") - 4)}>HF HOSPITAL STAYS · 6 MONTHS (RATE)</T>
        <rect x={40} y={600} width={bar(0.44, W("S7", "hospital"))} height={90} fill={C.green} opacity={0.8} />
        <T x={60 + bar(0.44, W("S7", "hospital"))} y={665} s={44}>0.44</T>
        <T x={40} y={730} s={24} o={fin(f, W("S7", "hospital"))}>STANDARD CARE</T>
        <rect x={40} y={790} width={bar(0.31, W("S7", "fell"))} height={90} fill={C.coral} />
        <T x={60 + bar(0.31, W("S7", "fell"))} y={855} s={44} c={C.coral}>0.31</T>
        <T x={40} y={920} s={24} c={C.coral} o={fin(f, W("S7", "fell"))}>DAILY READINGS ACTED ON</T>
        <T x={418} y={1130} s={150} c={C.coral} a="middle" o={fin(f, thirty)}>−30%</T>
      </CRT>
      <div style={{ position: "absolute", left: 80, right: 80, top: 1580, textAlign: "center", fontFamily: MONO, fontSize: 24, color: C.dim }}>Abraham et al., Lancet 2011 (CHAMPION)</div>
    </>
  );
};

const S8: React.FC<{ f: number }> = ({ f }) => (
  <>
    <ControlRoom f={f} coral={fin(f, W("S8", "every") - 4, 20)} />
    <Caption f={f} at={L("S8").from} top={300} size={64}>Now imagine every patient</Caption>
    <Caption f={f} at={W("S8", "team") - 4} top={400} size={64} color={C.coral}>with a team on the ground.</Caption>
  </>
);

const S9: React.FC<{ f: number }> = ({ f }) => {
  const beats: [string, number][] = [["The numbers come in.", W("S9", "numbers")], ["Someone is watching.", W("S9", "someone")], ["The plan changes before the crisis.", W("S9", "plan")]];
  return (
    <>
      {beats.map(([t, at], i) => (
        <div key={t} style={{ position: "absolute", left: 90, right: 90, top: 520 + i * 300, padding: "46px 50px", borderLeft: `12px solid ${i === 2 ? C.coral : C.green}`,
          background: "#0B1A12", fontFamily: SERIF, fontSize: 62, lineHeight: 1.15, color: "#E8F5EC", opacity: fin(f, at - 4, 8), transform: `translateX(${(1 - fin(f, at - 4, 8)) * 60}px)` }}>{t}</div>
      ))}
    </>
  );
};

const S10: React.FC<{ f: number }> = ({ f }) => (
  <>
    <ControlRoom f={f} coral={1} />
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(#05100BEE 0%, #05100B88 40%, transparent 70%)" }} />
    <Caption f={f} at={L("S10").from} top={300} size={58}>Apollo 13 came home because someone on the ground was watching.</Caption>
    <Caption f={f} at={W("S10", "every") - 4} top={560} size={80} color={C.coral}>Every patient deserves a Houston.</Caption>
  </>
);

const ORDER: [string, React.FC<{ f: number }>][] = [["S1", S1], ["S2", S2], ["S3", S3], ["S4", S4], ["S5", S5], ["S6", S6], ["S7", S7], ["S8", S8], ["S9", S9], ["S10", S10]];

export const TheGround: React.FC = () => {
  const f = useCurrentFrame();
  let Scene = S1;
  ORDER.forEach(([id, Comp]) => { if (f >= L(id).from) Scene = Comp; });
  const push = 1 + Math.min(1, f / GROUND_DURATION) * 0.05;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <AbsoluteFill style={{ transform: `scale(${push})`, transformOrigin: "50% 45%" }}><Scene f={f} /></AbsoluteFill>
      <CinemaGrade haze={0.02} grain={0.07} vignette={0.4} glow="#5DFF9A" />
      <AbsoluteFill style={{ background: "#000", opacity: progress(f, GROUND_DURATION - 26, 24) }} />
      <VoiceOver take={TAKE} volume={1.2} />
      <Audio src={staticFile("music/2026-12-16-the-ground.mp3")} volume={(fr) => {
        const near = LINES.some((l) => fr >= l.from - 6 && fr <= l.to + 8);
        return (near ? 0.13 : 0.24) * Math.min(1, fr / 20) * Math.min(1, (GROUND_DURATION - fr) / 30);
      }} />
    </AbsoluteFill>
  );
};

export const GROUND_COVER = 40;

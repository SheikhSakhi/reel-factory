import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { VoiceOver, loadTake, progress, wordFrame } from "../../kit";
import { CinemaGrade } from "../../kit/CinemaGrade";
import { BRAND } from "../../brand/brand";
import takeJson from "../../../public/vo/2026-12-07-the-radio-room/take.json";

// Formats lab F7 (animated flipped explainer), on the recipe of the-checklist. A 1912 wireless room at night: deep navy,
// cream line art, Marconigram forms, Morse dots, a deck plan from the radio room to the bridge, one red for the ice.
// The flip ("Medicine has radio rooms too") brings the first teal: the deck plan becomes a care path, inbox to patient.
// Sources: British Wreck Commissioner's Inquiry (Mesaba 9.40 p.m., not delivered; collision 11.40 p.m.);
// Casalino et al., Arch Intern Med 2009 (7.1% of abnormal results, no record the patient was told).

const TAKE = loadTake(takeJson);
const TAIL = 70;
export const RADIO_DURATION = TAKE.totalFrames + TAIL;
type Line = { id: string; from: number; to: number };
const LINES = (takeJson as unknown as { scenes: Line[] }).scenes;
const L = (id: string) => LINES.find((l) => l.id === id)!;
const W = (id: string, word: string, n = 0) => wordFrame(TAKE, id, word, n);

const SERIF = BRAND.theme.fontDisplay;
const SANS = BRAND.theme.fontBody;
const TYPE = "'Courier New', Courier, monospace";
const C = { navy: "#0C1626", navy2: "#14223A", line: "#E9E1CC", dim: "#7F8796", red: "#E0503F", teal: "#3FBFA6", paper: "#EFE6D0", ink: "#2A2622" };

const fadeIn = (f: number, at: number, d = 10) => progress(f, at, d);

// ---------- shared pieces ----------

const Night: React.FC<{ frame: number }> = ({ frame }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse 120% 80% at 50% 20%, ${C.navy2} 0%, ${C.navy} 70%)` }}>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      {Array.from({ length: 60 }).map((_, i) => {
        const x = (i * 197) % 1080, y = (i * 131) % 900;
        return <circle key={i} cx={x} cy={y} r={i % 5 === 0 ? 2.4 : 1.4} fill={C.line} opacity={0.25 + 0.25 * Math.sin(frame / 20 + i)} />;
      })}
    </svg>
  </AbsoluteFill>
);

const Sea: React.FC<{ frame: number; y?: number }> = ({ frame, y = 1240 }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    {Array.from({ length: 9 }).map((_, i) => {
      const yy = y + i * 70;
      const ph = frame / 18 + i;
      const d = Array.from({ length: 28 }).map((__, k) => `${k ? "L" : "M"} ${k * 40} ${yy + Math.sin(ph + k * 0.6) * (4 + i)}`).join(" ");
      return <path key={i} d={d} stroke={C.line} strokeWidth={2} fill="none" opacity={0.5 - i * 0.04} />;
    })}
  </svg>
);

// a liner in profile, line art, four funnels
const Liner: React.FC<{ x: number; y: number; s: number; color?: string }> = ({ x, y, s, color = C.line }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={color} strokeWidth={3 / s} fill="none" strokeLinejoin="round">
    <path d="M 0 0 L 900 0 L 860 90 L 40 90 Z" fill={C.navy} />
    <path d="M 120 0 L 120 -40 L 780 -40 L 780 0" fill={C.navy} />
    {[220, 360, 500, 640].map((fx) => <path key={fx} d={`M ${fx} -40 L ${fx + 6} -150 L ${fx + 66} -150 L ${fx + 60} -40`} fill={C.navy} />)}
    <line x1={60} y1={-30} x2={60} y2={-230} /><line x1={840} y1={-30} x2={840} y2={-230} />
    <line x1={60} y1={-225} x2={840} y2={-225} strokeDasharray={`${8 / s} ${10 / s}`} />
    {Array.from({ length: 30 }).map((_, i) => <circle key={i} cx={70 + i * 26} cy={30} r={4} fill={color} stroke="none" opacity={0.8} />)}
  </g>
);

const Form: React.FC<{ x: number; y: number; w: number; r?: number; op?: number; children: React.ReactNode }> = ({ x, y, w, r = 0, op = 1, children }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, background: C.paper, padding: "40px 44px", borderRadius: 4, transform: `rotate(${r}deg)`,
    boxShadow: "18px 28px 50px #00000099", opacity: op, color: C.ink }}>
    <div style={{ fontFamily: SERIF, fontSize: 40, letterSpacing: "0.08em", textAlign: "center", borderBottom: `3px double ${C.ink}`, paddingBottom: 12 }}>MARCONIGRAM</div>
    {children}
  </div>
);

const Typed: React.FC<{ text: string; frame: number; at: number; cps?: number; style?: React.CSSProperties }> = ({ text, frame, at, cps = 1.6, style }) => {
  const n = Math.max(0, Math.floor((frame - at) * cps));
  return <div style={{ fontFamily: TYPE, fontWeight: 700, ...style }}>{text.slice(0, n)}{n > 0 && n < text.length ? "▌" : ""}</div>;
};

const Caption: React.FC<{ frame: number; at: number; top: number; children: React.ReactNode; color?: string; size?: number }> = ({ frame, at, top, children, color = C.line, size = 64 }) => (
  <div style={{ position: "absolute", left: 70, right: 70, top, textAlign: "center", fontFamily: SERIF, fontSize: size, lineHeight: 1.18, color,
    opacity: fadeIn(frame, at, 12), transform: `translateY(${(1 - fadeIn(frame, at, 12)) * 20}px)` }}>{children}</div>
);

// ---------- scenes ----------

const S1Scene: React.FC<{ f: number }> = ({ f }) => {
  const sends = W("S1", "sends");
  const mesaba = W("S1", "mesaba");
  const t = progress(f, sends, 40);
  return (
    <>
      <Night frame={f} />
      <Sea frame={f} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <Liner x={300} y={1170} s={0.78} />
        {/* the Mesaba, far off on the left */}
        <g opacity={fadeIn(f, mesaba - 6, 12)}><Liner x={-40} y={1060} s={0.22} /></g>
        {/* morse dots crossing to the Titanic */}
        {Array.from({ length: 9 }).map((_, i) => {
          const p = Math.min(1, Math.max(0, t * 1.4 - i * 0.05));
          const x = 120 + p * 540, y = 940 - Math.sin(p * Math.PI) * 260;
          return p > 0 && p < 1 ? <rect key={i} x={x} y={y} width={i % 3 === 0 ? 34 : 12} height={12} rx={6} fill={C.line} /> : null;
        })}
      </svg>
      <div style={{ position: "absolute", left: 70, top: 200, fontFamily: TYPE, fontWeight: 700, fontSize: 54, color: C.line, letterSpacing: "0.04em" }}>
        <div>14 APRIL 1912</div>
        <div style={{ opacity: fadeIn(f, W("S1", "nine") - 4, 8), color: C.dim }}>9.40 P.M.</div>
      </div>
      <div style={{ position: "absolute", left: 70, top: 1560, fontFamily: SERIF, fontSize: 56, color: C.line, opacity: fadeIn(f, W("S1", "titanic") - 4, 10) }}>R.M.S. Titanic</div>
    </>
  );
};

const S2Scene: React.FC<{ f: number }> = ({ f }) => {
  const s = L("S2").from;
  const heading = W("S2", "right") - 4;
  return (
    <>
      <Night frame={f} />
      <Form x={90} y={280} w={900} r={-1.5}>
        <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 30, marginTop: 24, display: "flex", justifyContent: "space-between" }}><span>FROM: MESABA</span><span>TO: TITANIC</span></div>
        <div style={{ fontFamily: TYPE, fontSize: 26, color: "#6A6254", marginTop: 6 }}>RECEIVED 9.40 P.M.</div>
        <Typed text="SAW MUCH HEAVY PACK ICE AND GREAT NUMBER LARGE ICEBERGS. ALSO FIELD ICE." frame={f} at={s} cps={1.9}
          style={{ fontSize: 52, lineHeight: 1.3, marginTop: 40, color: C.ink }} />
        <div style={{ height: 8, background: C.red, marginTop: 10, width: `${100 * progress(f, W("S2", "icebergs") - 4, 14)}%` }} />
      </Form>
      {/* the chart: the course runs into the ice */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: fadeIn(f, heading, 12) }}>
        <rect x={110} y={1170} width={860} height={520} fill="none" stroke={C.dim} strokeWidth={2} />
        {[1,2,3].map((i) => <line key={i} x1={110 + i * 215} y1={1170} x2={110 + i * 215} y2={1690} stroke={C.dim} strokeWidth={1} opacity={0.5} />)}
        <g opacity={0.9}>{Array.from({ length: 22 }).map((_, i) => <line key={i} x1={640 + i * 14} y1={1220} x2={590 + i * 14} y2={1640} stroke={C.red} strokeWidth={4} />)}</g>
        <text x={780} y={1210} textAnchor="middle" fontFamily={TYPE} fontWeight={700} fontSize={30} fill={C.red}>ICE</text>
        <path d={`M 160 1560 L ${160 + 460 * progress(f, heading, 40)} ${1560 - 130 * progress(f, heading, 40)}`} stroke={C.line} strokeWidth={6} strokeDasharray="18 12" />
      </svg>
    </>
  );
};

const PILE = ["TO CAPE RACE", "TO NEW YORK", "TO CAPE RACE", "TO BOSTON", "TO CAPE RACE"];
const S3Scene: React.FC<{ f: number }> = ({ f }) => {
  const busy = W("S3", "busy") - 4;
  return (
    <>
      <Night frame={f} />
      {/* the desk and the key */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1300, bottom: 0, background: "#2A1E16", borderTop: `3px solid ${C.line}` }} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }} stroke={C.line} strokeWidth={4} fill="none">
        <rect x={110} y={1380} width={300} height={60} rx={8} />
        <line x1={160} y1={1380} x2={360} y2={1350 + (Math.floor(f / 5) % 2) * 14} strokeWidth={8} />
        <circle cx={370} cy={1350 + (Math.floor(f / 5) % 2) * 14} r={22} fill={C.line} />
        <path d="M 720 1210 Q 720 1100 820 1100 Q 920 1100 920 1210" strokeWidth={10} />
        <rect x={690} y={1200} width={60} height={90} rx={20} fill={C.navy} /><rect x={890} y={1200} width={60} height={90} rx={20} fill={C.navy} />
      </svg>
      <Form x={150} y={420} w={680} r={-3}>
        <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 28, marginTop: 20 }}>FROM: MESABA</div>
        <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 40, marginTop: 20, color: C.red }}>HEAVY PACK ICE ...</div>
      </Form>
      {PILE.map((t, i) => {
        const at = busy + i * 9;
        const p = progress(f, at, 10);
        return (
          <div key={i} style={{ position: "absolute", left: 140 + (i % 2) * 40, top: 380 + i * 34 - (1 - p) * 200, width: 700, opacity: p,
            transform: `rotate(${i % 2 ? 3 : -2}deg)` }}>
            <Form x={0} y={0} w={700}>
              <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 30, marginTop: 20 }}>{t}</div>
              <div style={{ fontFamily: TYPE, fontSize: 30, marginTop: 14, color: "#6A6254" }}>PASSENGER MESSAGE</div>
            </Form>
          </div>
        );
      })}
      <Caption frame={f} at={W("S3", "radio") - 4} top={170} size={58}>The radio room</Caption>
    </>
  );
};

// deck plan: radio room to bridge (or inbox to patient after the flip)
const Plan: React.FC<{ f: number; labelA: string; labelB: string; broken?: number; teal?: number; path?: number; y?: number }> = ({ f, labelA, labelB, broken = 0, teal = 0, path = 0, y = 760 }) => {
  const col = teal > 0 ? C.teal : C.line;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <rect x={90} y={y} width={360} height={260} rx={10} fill={C.navy2} stroke={C.line} strokeWidth={4} />
      <rect x={630} y={y} width={360} height={260} rx={10} fill={C.navy2} stroke={teal ? C.teal : C.line} strokeWidth={teal ? 6 : 4} />
      <text x={270} y={y + 145} textAnchor="middle" fontFamily={TYPE} fontWeight={700} fontSize={38} fill={C.line}>{labelA}</text>
      <text x={810} y={y + 145} textAnchor="middle" fontFamily={TYPE} fontWeight={700} fontSize={38} fill={teal ? C.teal : C.line}>{labelB}</text>
      {/* the dashed path that should connect them */}
      <line x1={450} y1={y + 130} x2={630} y2={y + 130} stroke={C.dim} strokeWidth={5} strokeDasharray="14 12" opacity={1 - path} />
      {broken > 0 ? (
        <g opacity={broken} stroke={C.red} strokeWidth={10} strokeLinecap="round">
          <line x1={510} y1={y + 90} x2={570} y2={y + 170} /><line x1={570} y1={y + 90} x2={510} y2={y + 170} />
        </g>
      ) : null}
      {path > 0 ? <line x1={450} y1={y + 130} x2={450 + 180 * path} y2={y + 130} stroke={col} strokeWidth={12} strokeLinecap="round" /> : null}
      {path >= 1 ? <circle cx={450 + 180 * ((f % 40) / 40)} cy={y + 130} r={12} fill={C.line} /> : null}
    </svg>
  );
};

const S4Scene: React.FC<{ f: number }> = ({ f }) => {
  const never = W("S4", "never") - 2;
  const two = W("S4", "two") - 4;
  const ice = W("S4", "ice") - 6;
  const clock = progress(f, two, 30);
  const mins = 9 * 60 + 40 + clock * 120;
  const hh = Math.floor(mins / 60), mm = Math.floor(mins % 60);
  return (
    <>
      <Night frame={f} />
      {f < two ? (
        <>
          <Plan f={f} labelA="RADIO ROOM" labelB="BRIDGE" broken={progress(f, never, 8)} />
          <Caption frame={f} at={never} top={1180} size={62}>The warning never left the radio room.</Caption>
        </>
      ) : (
        <>
          <Sea frame={f} y={1280} />
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
            <g opacity={fadeIn(f, ice, 14)}>
              <path d="M 640 1290 L 720 1040 L 790 1110 L 860 980 L 960 1290 Z" fill={C.navy2} stroke={C.line} strokeWidth={4} />
            </g>
            <Liner x={60 + clock * 120} y={1220} s={0.55} />
          </svg>
          <div style={{ position: "absolute", left: 0, right: 0, top: 330, textAlign: "center", fontFamily: TYPE, fontWeight: 700, fontSize: 150, color: f >= ice ? C.red : C.line }}>
            {hh - 12 > 0 ? hh - 12 : hh}.{String(mm).padStart(2, "0")}
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 520, textAlign: "center", fontFamily: TYPE, fontSize: 44, color: C.dim }}>P.M.</div>
        </>
      )}
    </>
  );
};

const S5Scene: React.FC<{ f: number }> = ({ f }) => (
  <>
    <Night frame={f} />
    <Caption frame={f} at={L("S5").from} top={620} size={70}>A warning doesn't save anyone<br />when it's sent.</Caption>
    <Caption frame={f} at={W("S5", "saves") - 4} top={960} size={70}>It saves them when it reaches<br />the person who can act.</Caption>
    <div style={{ position: "absolute", left: 340, right: 340, top: 900, height: 4, background: C.line, opacity: 0.4 * fadeIn(f, W("S5", "saves") - 4) }} />
  </>
);

const S6Scene: React.FC<{ f: number }> = ({ f }) => {
  const flip = W("S6", "medicine") - 2;
  const m = progress(f, W("S6", "rooms") - 4, 14);
  return (
    <>
      <Night frame={f} />
      <Plan f={f} labelA={m < 0.5 ? "RADIO ROOM" : "RESULTS"} labelB={m < 0.5 ? "BRIDGE" : "PATIENT"} teal={m} />
      <Caption frame={f} at={flip} top={420} size={66} color={C.teal}>Medicine has radio rooms too.</Caption>
      <Caption frame={f} at={W("S6", "especially") - 4} top={1150} size={56}>Especially between visits.</Caption>
    </>
  );
};

const S7Scene: React.FC<{ f: number }> = ({ f }) => {
  const one = W("S7", "one", 1) - 4;
  const fourteen = W("S7", "fourteen") - 4;
  const never = W("S7", "told") - 6;
  return (
    <>
      <Night frame={f} />
      <div style={{ position: "absolute", left: 80, right: 80, top: 230, fontFamily: TYPE, fontSize: 28, color: C.dim, letterSpacing: "0.08em" }}>ARCHIVES OF INTERNAL MEDICINE · 2009</div>
      <div style={{ position: "absolute", left: 80, right: 80, top: 290, fontFamily: SERIF, fontSize: 56, lineHeight: 1.15, color: C.line, opacity: fadeIn(f, W("S7", "twenty-three") - 4) }}>
        23 primary care practices<br />1,889 abnormal test results
      </div>
      <div style={{ position: "absolute", left: 120, top: 600, width: 840, display: "flex", flexWrap: "wrap", gap: 26 }}>
        {Array.from({ length: 14 }).map((_, i) => {
          const odd = i === 9;
          const p = progress(f, one + i * 2, 8);
          return (
            <div key={i} style={{ width: 140, height: 180, background: C.paper, borderRadius: 4, opacity: p, padding: 16, position: "relative",
              outline: odd && f >= fourteen ? `6px solid ${C.red}` : "none" }}>
              {Array.from({ length: 5 }).map((__, k) => <div key={k} style={{ height: 6, marginTop: 12, width: `${60 + ((k * 23 + i * 7) % 35)}%`, background: "#C9BFA9" }} />)}
              <div style={{ position: "absolute", right: 12, bottom: 10, fontFamily: SANS, fontWeight: 800, fontSize: 40, color: odd ? C.red : C.teal,
                opacity: progress(f, fourteen + (odd ? 10 : 0), 8) }}>{odd ? "?" : "✓"}</div>
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1300, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 110, color: C.red, opacity: fadeIn(f, fourteen) }}>1 in 14</div>
      <Caption frame={f} at={never} top={1450} size={52}>no record the patient was ever told</Caption>
      <div style={{ position: "absolute", left: 80, right: 80, top: 1640, textAlign: "center", fontFamily: TYPE, fontSize: 26, color: C.dim, opacity: fadeIn(f, never) }}>7.1% · Casalino et al., Arch Intern Med 2009</div>
    </>
  );
};

const S8Scene: React.FC<{ f: number }> = ({ f }) => {
  const didnt = W("S8", "didn't") - 4;
  return (
    <>
      <Night frame={f} />
      <Plan f={f} labelA="RESULTS" labelB="PATIENT" teal={1} broken={progress(f, didnt, 8)} />
      <div style={{ position: "absolute", left: 150, top: 640, width: 240, height: 110, background: C.paper, borderRadius: 4, transform: "rotate(-4deg)",
        fontFamily: TYPE, fontWeight: 700, fontSize: 28, color: C.red, padding: 18, opacity: fadeIn(f, W("S8", "arrived") - 4) }}>ABNORMAL</div>
      <Caption frame={f} at={W("S8", "arrived") - 2} top={1180} size={62}>The result arrived.</Caption>
      <Caption frame={f} at={W("S8", "path") - 2} top={1290} size={62} color={C.red}>The path didn't.</Caption>
    </>
  );
};

const S9Scene: React.FC<{ f: number }> = ({ f }) => (
  <>
    <Night frame={f} />
    <Plan f={f} labelA="RESULTS" labelB="PATIENT" teal={1} path={progress(f, W("S9", "travelling") - 4, 24)} />
    <Caption frame={f} at={L("S9").from} top={420} size={60}>Every warning, straight to the bridge.</Caption>
  </>
);

const S10Scene: React.FC<{ f: number }> = ({ f }) => {
  const beats: [string, number][] = [["Who sees it.", W("S10", "who")], ["By when.", W("S10", "by")], ["What happens next.", W("S10", "what")]];
  return (
    <>
      <Night frame={f} />
      {beats.map(([t, at], i) => (
        <div key={t} style={{ position: "absolute", left: 110, right: 110, top: 560 + i * 260, padding: "44px 50px", borderLeft: `12px solid ${C.teal}`,
          background: C.navy2, fontFamily: SERIF, fontSize: 70, color: C.line, opacity: fadeIn(f, at - 4, 8), transform: `translateX(${(1 - fadeIn(f, at - 4, 8)) * 60}px)` }}>{t}</div>
      ))}
    </>
  );
};

const S11Scene: React.FC<{ f: number }> = ({ f }) => {
  const path = progress(f, W("S11", "path") - 4, 24);
  const every = W("S11", "every") - 4;
  return (
    <>
      <Night frame={f} />
      <Sea frame={f} y={1420} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}><Liner x={140} y={1380} s={0.6} /></svg>
      <Plan f={f} labelA="RADIO ROOM" labelB="BRIDGE" path={path} teal={path > 0 ? 1 : 0} y={600} />
      <Caption frame={f} at={W("S11", "path") - 2} top={330} size={62}>A path to the bridge.</Caption>
      <Caption frame={f} at={every} top={960} size={66} color={C.teal}>So does every patient.</Caption>
    </>
  );
};

const sceneFor = (f: number) => {
  const order: [string, React.FC<{ f: number }>][] = [
    ["S1", S1Scene], ["S2", S2Scene], ["S3", S3Scene], ["S4", S4Scene], ["S5", S5Scene], ["S6", S6Scene],
    ["S7", S7Scene], ["S8", S8Scene], ["S9", S9Scene], ["S10", S10Scene], ["S11", S11Scene],
  ];
  for (let i = order.length - 1; i >= 0; i--) if (f >= L(order[i][0]).from) return order[i][1];
  return S1Scene;
};

const SPEECH = LINES.map((l) => [l.from, l.to] as const);
const musicVolume = (f: number) => {
  const near = SPEECH.some(([a, b]) => f >= a - 6 && f <= b + 8);
  return (near ? 0.13 : 0.24) * Math.min(1, f / 20) * Math.min(1, (RADIO_DURATION - f) / 30);
};

export const TheRadioRoom: React.FC = () => {
  const f = useCurrentFrame();
  const Scene = sceneFor(f);
  const push = 1 + Math.min(1, f / RADIO_DURATION) * 0.05;
  return (
    <AbsoluteFill style={{ background: C.navy }}>
      <AbsoluteFill style={{ transform: `scale(${push})`, transformOrigin: "50% 45%" }}>
        <Scene f={f} />
      </AbsoluteFill>
      <CinemaGrade haze={0.02} grain={0.07} vignette={0.38} glow="#9FB4D0" />
      <AbsoluteFill style={{ background: "#05080E", opacity: progress(f, RADIO_DURATION - 26, 24) }} />
      <VoiceOver take={TAKE} volume={1.2} />
      <Audio src={staticFile("music/2026-12-07-the-radio-room.mp3")} volume={(fr) => musicVolume(fr)} />
    </AbsoluteFill>
  );
};

export const RADIO_COVER = 30;

import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { VoiceOver, loadTake, progress, wordFrame } from "../../kit";
import { CinemaGrade } from "../../kit/CinemaGrade";
import { BRAND } from "../../brand/brand";
import takeJson from "../../../public/vo/2026-12-09-the-piano-tuner/take.json";

// Formats lab F2 (faceless parable), linocut-print version: warm cream paper, carved black shapes with ink grain and
// gouge marks, one terracotta. An old piano tuner and a young doctor in his workshop; the metaphor object is the piano's
// open interior (strings, pins) and a pitch line that drifts between concerts. Bridge rule: her case first, his question,
// then the fact (Margolis et al., JAMA 2013). Ambient bed, no SFX. No product name, no CTA.

const TAKE = loadTake(takeJson);
const TAIL = 70;
export const PIANO_DURATION = TAKE.totalFrames + TAIL;
type Line = { id: string; speaker: string; from: number; to: number };
const LINES = (takeJson as unknown as { scenes: Line[] }).scenes;
const L = (id: string) => LINES.find((l) => l.id === id)!;
const W = (id: string, word: string, n = 0) => wordFrame(TAKE, id, word, n);

const SERIF = BRAND.theme.fontDisplay;
const MONO = BRAND.theme.fontMono;
const C = { paper: "#EFE6D2", paper2: "#E6DAC1", ink: "#1E1A17", terra: "#C4562F", soft: "#B9AC92" };

const fin = (f: number, at: number, d = 10) => progress(f, at, d);

// ink grain + rough carved edges for everything drawn in the print
const PrintDefs: React.FC = () => (
  <defs>
    <filter id="carve" x="-5%" y="-5%" width="110%" height="110%">
      <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="3" result="n" />
      <feDisplacementMap in="SourceGraphic" in2="n" scale="7" result="d" />
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="1" seed="8" result="g" />
      <feColorMatrix in="g" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -0.5 1.25" result="speck" />
      <feComposite in="d" in2="speck" operator="in" />
    </filter>
  </defs>
);

const Paper: React.FC = () => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse 100% 80% at 50% 40%, ${C.paper} 0%, ${C.paper2} 100%)` }}>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: 0.35 }}>
      <filter id="fib"><feTurbulence type="fractalNoise" baseFrequency="0.6" numOctaves="2" seed="2" /><feColorMatrix type="saturate" values="0" /></filter>
      <rect width={1080} height={1920} filter="url(#fib)" opacity={0.25} />
    </svg>
  </AbsoluteFill>
);

// gouge marks: short carved strokes that give the background its linocut texture
const Gouges: React.FC<{ y0: number; y1: number; seed?: number }> = ({ y0, y1, seed = 1 }) => (
  <g stroke={C.ink} strokeWidth={5} strokeLinecap="round" opacity={0.85}>
    {Array.from({ length: 70 }).map((_, i) => {
      const x = ((i * 157 + seed * 61) % 1040) + 20;
      const y = y0 + ((i * 89 + seed * 37) % Math.max(1, y1 - y0));
      const len = 16 + ((i * 13) % 30);
      return <line key={i} x1={x} y1={y} x2={x + len} y2={y + ((i % 3) - 1) * 3} />;
    })}
  </g>
);

// ---------- the people (faceless) ----------

const Tuner: React.FC<{ x: number; y: number; s?: number; arm?: number }> = ({ x, y, s = 1, arm = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={-330} rx={70} ry={84} fill={C.paper} stroke={C.ink} strokeWidth={10} />
    <path d="M -60 -300 Q 0 -200 60 -300 Q 50 -230 0 -210 Q -50 -230 -60 -300 Z" fill={C.ink} />
    <path d="M -120 -220 Q 0 -260 120 -220 L 150 120 L -150 120 Z" fill={C.ink} />
    <path d="M -70 -180 L 70 -180 L 90 110 L -90 110 Z" fill={C.paper} stroke={C.ink} strokeWidth={8} />
    {[0, 1, 2, 3].map((i) => <line key={i} x1={-50 + i * 30} y1={-150} x2={-60 + i * 34} y2={90} stroke={C.ink} strokeWidth={3} opacity={0.5} />)}
    <g transform={`rotate(${-20 - arm * 40} 110 -180)`}>
      <path d="M 100 -190 L 130 -190 L 140 40 L 110 40 Z" fill={C.ink} />
      <rect x={100} y={30} width={60} height={22} fill={C.terra} />
    </g>
  </g>
);

const Doctor: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={-330} rx={62} ry={78} fill={C.paper} stroke={C.ink} strokeWidth={10} />
    <circle cx={10} cy={-418} r={36} fill={C.ink} />
    <path d="M -62 -350 Q -40 -420 30 -410 Q 70 -390 62 -340 Q 20 -380 -62 -350 Z" fill={C.ink} />
    <path d="M -130 -220 Q 0 -255 130 -220 L 150 120 L -150 120 Z" fill={C.paper} stroke={C.ink} strokeWidth={10} />
    <path d="M -30 -235 L 0 -120 L 30 -235" fill="none" stroke={C.ink} strokeWidth={8} />
    <path d="M -50 -200 Q -80 -100 -20 -60" fill="none" stroke={C.ink} strokeWidth={8} />
    <circle cx={-20} cy={-56} r={14} fill={C.terra} />
    <line x1={0} y1={-120} x2={0} y2={110} stroke={C.ink} strokeWidth={6} />
  </g>
);

const Piano: React.FC<{ x: number; y: number; s?: number; open?: number }> = ({ x, y, s = 1, open = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={0} y={0} width={620} height={560} fill={C.ink} />
    <rect x={20} y={-30} width={580} height={40} fill={C.ink} transform={`rotate(${-open * 20} 20 -10)`} />
    <rect x={60} y={60} width={500} height={220} fill={C.paper} stroke={C.ink} strokeWidth={6} />
    {/* carved panel pattern */}
    {Array.from({ length: 9 }).map((_, i) => <line key={i} x1={90 + i * 55} y1={80} x2={90 + i * 55} y2={260} stroke={C.ink} strokeWidth={4} opacity={open ? 0.9 : 0.35} />)}
    <rect x={-20} y={300} width={660} height={36} fill={C.ink} />
    <rect x={0} y={336} width={620} height={70} fill={C.paper} stroke={C.ink} strokeWidth={6} />
    {Array.from({ length: 21 }).map((_, i) => <line key={i} x1={i * 29.5} y1={336} x2={i * 29.5} y2={406} stroke={C.ink} strokeWidth={3} />)}
    {Array.from({ length: 20 }).map((_, i) => [1, 2, 4, 5, 6].includes(i % 7) ? <rect key={i} x={i * 29.5 + 18} y={336} width={20} height={42} fill={C.ink} /> : null)}
    <rect x={30} y={406} width={40} height={150} fill={C.ink} /><rect x={550} y={406} width={40} height={150} fill={C.ink} />
  </g>
);

const Workshop: React.FC<{ f: number; arm?: number; doctor?: boolean; note?: number }> = ({ f, arm = 0, doctor = false, note = 0 }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    <PrintDefs />
    <g filter="url(#carve)">
      {/* window with a carved sun */}
      <rect x={640} y={190} width={340} height={430} fill={C.ink} />
      <rect x={660} y={210} width={300} height={390} fill={C.paper} />
      <circle cx={810} cy={360} r={70} fill={C.terra} />
      {Array.from({ length: 10 }).map((_, i) => <line key={i} x1={680} y1={420 + i * 16} x2={940} y2={420 + i * 16} stroke={C.ink} strokeWidth={4} opacity={0.6} />)}
      <line x1={810} y1={210} x2={810} y2={600} stroke={C.ink} strokeWidth={10} />
      {/* floor */}
      <rect x={0} y={1500} width={1080} height={420} fill={C.ink} />
      <Gouges y0={1520} y1={1900} />
      <Piano x={doctor ? 80 : 230} y={940} s={doctor ? 0.85 : 0.95} />
      <Tuner x={doctor ? 660 : 840} y={1500} s={0.95} arm={arm} />
      {doctor ? <Doctor x={900} y={1500} s={0.8} /> : null}
      {/* a single note rising when he plays */}
      {note > 0 ? (
        <g transform={`translate(${doctor ? 400 : 540} ${900 - note * 360})`} opacity={Math.min(1, note * 3) * (1 - Math.max(0, note - 0.7) / 0.3)}>
          <ellipse cx={0} cy={0} rx={34} ry={26} fill={C.terra} transform="rotate(-20)" />
          <rect x={26} y={-150} width={10} height={150} fill={C.terra} />
        </g>
      ) : null}
    </g>
    <g opacity={0.25 + 0.05 * Math.sin(f / 30)} />
  </svg>
);

const Say: React.FC<{ f: number; at: number; top?: number; size?: number; color?: string; children: React.ReactNode }> = ({ f, at, top = 280, size = 66, color = C.ink, children }) => (
  <div style={{ position: "absolute", left: 70, right: 70, top, textAlign: "center", fontFamily: SERIF, fontSize: size, lineHeight: 1.15, color,
    opacity: fin(f, at, 12), transform: `translateY(${(1 - fin(f, at, 12)) * 18}px)` }}>
    <span style={{ background: color === C.paper ? C.ink : "transparent", padding: color === C.paper ? "10px 26px" : 0,
      boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" }}>{children}</span></div>
);

// ---------- the pitch line: a staff with the true note in the middle ----------

const Drift: React.FC<{ f: number; start: number; mode: "drift" | "tuned"; concert?: number }> = ({ f, start, mode, concert = 0 }) => {
  const t = Math.max(0, Math.min(1, (f - start) / 120));
  const N = 52;
  const pts = Array.from({ length: Math.max(2, Math.floor(N * t)) }).map((_, i) => {
    const x = 90 + (i / N) * 900;
    let off: number;
    if (mode === "drift") off = Math.pow(i / N, 1.6) * 260 + Math.sin(i * 1.3) * 6;
    else off = ((i % 6) / 6) * 46 - 8 + Math.sin(i * 1.3) * 4;
    return [x, 960 + off] as const;
  });
  const d = pts.map(([x, y], i) => `${i ? "L" : "M"} ${x} ${y}`).join(" ");
  const last = pts[pts.length - 1];
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <PrintDefs />
      <g filter="url(#carve)">
        {[880, 920, 960, 1000, 1040].map((y) => <line key={y} x1={90} x2={990} y1={y} y2={y} stroke={C.soft} strokeWidth={3} />)}
        {mode === "tuned" ? <rect x={90} y={940} width={900} height={60} fill={C.terra} opacity={0.18} /> : null}
        <line x1={90} x2={990} y1={960} y2={960} stroke={C.ink} strokeWidth={5} strokeDasharray="14 10" />
        <path d={d} fill="none" stroke={mode === "drift" ? C.terra : C.ink} strokeWidth={12} strokeLinejoin="round" strokeLinecap="round" />
        <circle cx={last[0]} cy={last[1]} r={18} fill={mode === "drift" ? C.terra : C.ink} />
        {Array.from({ length: 12 }).map((_, i) => (
          <text key={i} x={90 + i * 80} y={1300} fontFamily={MONO} fontSize={24} fill={C.ink} opacity={0.6}>{`W${i + 1}`}</text>
        ))}
        {concert > 0 ? (
          <g opacity={concert}>
            <rect x={840} y={1180} width={150} height={60} fill={C.ink} />
            <text x={915} y={1222} textAnchor="middle" fontFamily={MONO} fontSize={26} fill={C.paper}>CONCERT</text>
          </g>
        ) : null}
      </g>
      <text x={90} y={850} fontFamily={MONO} fontSize={28} fill={C.ink} opacity={0.7}>IN TUNE</text>
    </svg>
  );
};

// ---------- scenes ----------

const Calendar: React.FC<{ f: number }> = ({ f }) => {
  const four = W("S6", "four") - 4;
  const rest = W("S7", "rest") - 4;
  const visits = [1, 4, 7, 10];
  return (
    <>
      <Paper />
      <div style={{ position: "absolute", left: 90, right: 90, top: 380, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 26 }}>
        {["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"].map((m, i) => {
          const visit = visits.includes(i);
          const stamp = fin(f, four + visits.indexOf(i) * 5, 8);
          const unknown = !visit && f >= rest ? fin(f, rest + i * 2, 8) : 0;
          return (
            <div key={m} style={{ height: 200, border: `6px solid ${C.ink}`, background: C.paper, position: "relative", padding: 14 }}>
              <div style={{ fontFamily: MONO, fontSize: 30, color: C.ink }}>{m}</div>
              {visit ? <div style={{ position: "absolute", left: "50%", top: 70, width: 90, height: 90, marginLeft: -45, borderRadius: 45, background: C.terra,
                opacity: stamp, transform: `scale(${0.6 + 0.4 * stamp})` }} /> : null}
              {!visit ? <div style={{ position: "absolute", left: 30, right: 30, top: 60, bottom: 24, opacity: unknown,
                background: `repeating-linear-gradient(45deg, ${C.ink} 0 6px, transparent 6px 16px)` }} /> : null}
            </div>
          );
        })}
      </div>
      <Say f={f} at={four} top={1400} size={60}>4 visits a year</Say>
      <Say f={f} at={rest} top={1490} size={60} color={C.terra}>The rest: unheard</Say>
    </>
  );
};

const Trial: React.FC<{ f: number }> = ({ f }) => {
  const s = L("S9").from;
  const twice = W("S9", "twice") - 4;
  const fifty = W("S9", "fifty-seven") - 4;
  const thirty = W("S9", "thirty") - 4;
  const bar = (pct: number, at: number) => 700 * (pct / 100) * progress(f, at, 20);
  return (
    <>
      <Paper />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <PrintDefs />
        <g filter="url(#carve)">
          <rect x={80} y={240} width={920} height={1360} fill="none" stroke={C.ink} strokeWidth={10} />
          {/* home -> pharmacist arrows, drawn on "readings" and "adjusted" */}
          <g opacity={fin(f, W("S9", "readings") - 4)}>
            <path d="M 180 640 L 280 560 L 380 640 L 380 760 L 180 760 Z" fill={C.ink} />
            <rect x={255} y={680} width={50} height={80} fill={C.paper} />
            <line x1={420} y1={690} x2={620} y2={690} stroke={C.ink} strokeWidth={10} strokeDasharray="20 14" strokeDashoffset={-f * 2} />
            <path d="M 620 660 L 670 690 L 620 720 Z" fill={C.ink} />
          </g>
          <g opacity={fin(f, W("S9", "adjusted") - 4)}>
            <circle cx={800} cy={620} r={50} fill={C.paper} stroke={C.ink} strokeWidth={10} />
            <path d="M 720 780 Q 800 680 880 780 Z" fill={C.ink} />
            <path d="M 870 560 L 920 520" stroke={C.terra} strokeWidth={14} strokeLinecap="round" />
          </g>
          <g opacity={fin(f, twice)}>
            <rect x={160} y={1000} width={bar(57.2, fifty)} height={110} fill={C.terra} />
            <rect x={160} y={1210} width={bar(30.0, thirty)} height={110} fill={C.ink} />
          </g>
        </g>
        <text x={140} y={330} fontFamily={MONO} fontSize={28} fill={C.ink}>JAMA · 2013 · 450 ADULTS · 16 CLINICS</text>
        <text x={140} y={420} fontFamily={SERIF} fontSize={56} fill={C.ink} opacity={fin(f, s)}>Home readings, adjusted</text>
        <text x={140} y={482} fontFamily={SERIF} fontSize={56} fill={C.ink} opacity={fin(f, s)}>between visits</text>
        <text x={160} y={980} fontFamily={MONO} fontSize={28} fill={C.ink} opacity={fin(f, twice)}>BP CONTROLLED AT 6 AND 12 MONTHS</text>
        <text x={180 + bar(57.2, fifty)} y={1075} fontFamily={SERIF} fontSize={76} fill={C.terra} opacity={fin(f, fifty)}>57%</text>
        <text x={160} y={1150} fontFamily={MONO} fontSize={26} fill={C.ink} opacity={fin(f, fifty)}>readings sent home → team</text>
        <text x={180 + bar(30.0, thirty)} y={1285} fontFamily={SERIF} fontSize={76} fill={C.ink} opacity={fin(f, thirty)}>30%</text>
        <text x={160} y={1360} fontFamily={MONO} fontSize={26} fill={C.ink} opacity={fin(f, thirty)}>usual care</text>
        <text x={140} y={1560} fontFamily={MONO} fontSize={22} fill={C.ink} opacity={0.7}>Margolis et al., JAMA 2013;310(1):46-56</text>
      </svg>
    </>
  );
};

const Strings: React.FC<{ f: number }> = ({ f }) => {
  const small = W("S10", "small") - 4;
  const turn = Math.sin(Math.max(0, f - small) / 8) * 10 * (f >= small ? 1 : 0);
  return (
    <>
      <Paper />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <PrintDefs />
        <g filter="url(#carve)">
          <rect x={60} y={300} width={960} height={1200} fill={C.ink} />
          {Array.from({ length: 18 }).map((_, i) => {
            const x = 140 + i * 46;
            const vib = i === 8 ? Math.sin(f / 2) * 3 * (f >= small ? 1 : 0.3) : 0;
            return <path key={i} d={`M ${x} 420 Q ${x + vib} 900 ${x + 40} 1420`} stroke={i === 8 ? C.terra : C.paper} strokeWidth={i === 8 ? 7 : 4} fill="none" />;
          })}
          {Array.from({ length: 18 }).map((_, i) => (
            <g key={i} transform={`translate(${140 + i * 46} 400) rotate(${i === 8 ? turn : 0})`}>
              <rect x={-12} y={-12} width={24} height={24} fill={C.paper} />
            </g>
          ))}
          {/* the tuning hammer on pin 9 */}
          <g transform={`translate(${140 + 8 * 46} 400) rotate(${turn - 35})`} opacity={fin(f, L("S10").from)}>
            <rect x={-16} y={-260} width={32} height={260} fill={C.paper2} stroke={C.ink} strokeWidth={6} />
            <rect x={-60} y={-300} width={120} height={50} fill={C.terra} />
          </g>
        </g>
      </svg>
      <Say f={f} at={W("S10", "between") - 4} top={1560} size={60}>Listen between concerts.</Say>
      <Say f={f} at={small} top={1650} size={60} color={C.terra}>Small turns, often.</Say>
    </>
  );
};

const HomeLine: React.FC<{ f: number }> = ({ f }) => (
  <>
    <Paper />
    <Drift f={f} start={L("S11").from} mode="tuned" />
    <Say f={f} at={W("S11", "readings") - 4} top={360} size={58}>Readings from home</Say>
    <Say f={f} at={W("S11", "small") - 4} top={1420} size={58} color={C.terra}>Small changes, before it drifts far</Say>
  </>
);

const scene = (f: number): React.ReactNode => {
  if (f < L("S3").from) return (
    <><Paper /><Workshop f={f} arm={Math.max(0, Math.sin(f / 14))} />
      <Say f={f} at={0} top={1640} size={64} color={C.paper}>No piano goes out of tune in one day.</Say></>
  );
  if (f < L("S4").from) return (
    <><Paper /><Drift f={f} start={L("S3").from} mode="drift" concert={fin(f, W("S3", "concert") - 6)} />
      <Say f={f} at={W("S3", "drifts") - 4} top={360} size={66}>It drifts.</Say>
      <Say f={f} at={W("S3", "little") - 4} top={450} size={50}>A little, every week.</Say></>
  );
  if (f < L("S6").from) return (
    <><Paper /><Workshop f={f} doctor />
      <Say f={f} at={W("S4", "fine") - 4} top={1640} size={54} color={C.paper}>“Fine every time I see him.”</Say></>
  );
  if (f < L("S9").from) return (
    <>{f < L("S8").from ? <Calendar f={f} /> : (<><Paper /><Workshop f={f} doctor />
      <Say f={f} at={L("S8").from} top={1640} size={58} color={C.paper}>“I don't know.”</Say></>)}</>
  );
  if (f < L("S10").from) return <Trial f={f} />;
  if (f < L("S11").from) return <Strings f={f} />;
  if (f < L("S12").from) return <HomeLine f={f} />;
  const at = L("S12").from;
  return (
    <><Paper /><Workshop f={f} doctor note={progress(f, at, 70)} />
      <Say f={f} at={W("S12", "holds") - 4} top={1640} size={64} color={C.paper}>Then it holds its tune.</Say></>
  );
};

const SPEECH = LINES.map((l) => [l.from, l.to] as const);
const musicVolume = (f: number) => {
  const near = SPEECH.some(([a, b]) => f >= a - 6 && f <= b + 8);
  return (near ? 0.13 : 0.25) * Math.min(1, f / 20) * Math.min(1, (PIANO_DURATION - f) / 30);
};

export const ThePianoTuner: React.FC = () => {
  const f = useCurrentFrame();
  const push = 1 + Math.min(1, f / PIANO_DURATION) * 0.05;
  return (
    <AbsoluteFill style={{ background: C.paper }}>
      <AbsoluteFill style={{ transform: `scale(${push})`, transformOrigin: "50% 50%" }}>{scene(f)}</AbsoluteFill>
      <CinemaGrade haze={0.02} grain={0.05} vignette={0.22} glow="#F2C9A0" />
      <AbsoluteFill style={{ background: C.ink, opacity: progress(f, PIANO_DURATION - 26, 24) }} />
      <VoiceOver take={TAKE} volume={1.2} />
      <Audio src={staticFile("music/2026-12-09-the-piano-tuner.mp3")} volume={(fr) => musicVolume(fr)} />
    </AbsoluteFill>
  );
};

export const PIANO_COVER = 20;

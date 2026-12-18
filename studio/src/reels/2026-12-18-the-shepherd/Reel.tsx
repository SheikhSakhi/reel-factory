import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { VoiceOver, loadTake, progress, wordFrame } from "../../kit";
import { CinemaGrade } from "../../kit/CinemaGrade";
import { BRAND } from "../../brand/brand";
import takeJson from "../../../public/vo/2026-12-18-the-shepherd/take.json";

// Formats lab F2 (faceless parable), stained-glass version: jewel-tone panes (cobalt sky, emerald hills, amber lantern,
// one ruby for the missing sheep) inside dark lead lines, with light shining through and shifting slowly. An old shepherd
// and a young doctor. Bridge rule: her case, his question, then the fact (Dantas et al., Health Policy 2018).
// Calm ambient bed, no SFX. Faceless figures. No product, no CTA.

const TAKE = loadTake(takeJson);
const TAIL = 66;
export const SHEP_DURATION = TAKE.totalFrames + TAIL;
type Line = { id: string; from: number; to: number };
const LINES = (takeJson as unknown as { scenes: Line[] }).scenes;
const L = (id: string) => LINES.find((l) => l.id === id)!;
const W = (id: string, word: string, n = 0) => wordFrame(TAKE, id, word, n);

const SERIF = BRAND.theme.fontDisplay;
const MONO = BRAND.theme.fontMono;
const LEAD = "#16140F";
const G = { cobalt: ["#1F3F8F", "#2B55B0", "#18357A", "#3463C0"], emerald: ["#1E7A4C", "#2A9460", "#176640", "#35A56C"],
  amber: "#F2A93B", ruby: "#C2223A", pearl: "#EDE6D6", violet: "#4B3A8C" };

const fin = (f: number, at: number, d = 10) => progress(f, at, d);
const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// a jittered triangle mosaic: sky above the horizon, hills below
const Mosaic: React.FC<{ f: number; horizon?: number; night?: number }> = ({ f, horizon = 1150, night = 0 }) => {
  const cols = 7, rows = 13, cw = 1080 / (cols - 1), rh = 1920 / (rows - 1);
  const P = (c: number, r: number) => {
    const edge = c === 0 || c === cols - 1 || r === 0 || r === rows - 1;
    return [c * cw + (edge ? 0 : (rnd(c * 31 + r) - 0.5) * cw * 0.7), r * rh + (edge ? 0 : (rnd(c * 17 + r * 7) - 0.5) * rh * 0.7)] as const;
  };
  const tris: React.ReactNode[] = [];
  for (let r = 0; r < rows - 1; r++) for (let c = 0; c < cols - 1; c++) {
    const a = P(c, r), b = P(c + 1, r), d = P(c, r + 1), e = P(c + 1, r + 1);
    [[a, b, e], [a, e, d]].forEach((t, k) => {
      const cy = (t[0][1] + t[1][1] + t[2][1]) / 3;
      const pal = cy < horizon ? G.cobalt : G.emerald;
      const i = Math.floor(rnd(r * 13 + c * 5 + k) * pal.length);
      const lit = 0.78 + 0.22 * Math.sin(f / 40 + c * 0.9 + r * 0.6 + k);
      tris.push(<polygon key={`${r}-${c}-${k}`} points={t.map((p) => p.join(",")).join(" ")} fill={pal[i]} opacity={lit * (1 - night * 0.35)} stroke={LEAD} strokeWidth={9} strokeLinejoin="round" />);
    });
  }
  return <g>{tris}</g>;
};

// glass shapes: fill + lead outline
const Glass: React.FC<{ d: string; fill: string; o?: number; glow?: boolean }> = ({ d, fill, o = 1, glow }) => (
  <path d={d} fill={fill} stroke={LEAD} strokeWidth={10} strokeLinejoin="round" opacity={o} style={glow ? { filter: `drop-shadow(0 0 24px ${fill})` } : undefined} />
);

const Sheep: React.FC<{ x: number; y: number; s?: number; missing?: number }> = ({ x, y, s = 1, missing = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {missing > 0 ? (
      <path d="M -60 0 Q -60 -45 -10 -45 Q 40 -50 60 -10 Q 70 30 20 35 L -40 35 Q -65 30 -60 0 Z" fill={G.ruby} opacity={0.25 + 0.65 * missing}
        stroke={LEAD} strokeWidth={8} strokeDasharray="14 10" />
    ) : (
      <>
        <path d="M -60 0 Q -60 -45 -10 -45 Q 40 -50 60 -10 Q 70 30 20 35 L -40 35 Q -65 30 -60 0 Z" fill={G.pearl} stroke={LEAD} strokeWidth={8} />
        <ellipse cx={66} cy={-14} rx={18} ry={14} fill="#3A332A" stroke={LEAD} strokeWidth={6} />
        <line x1={-30} y1={35} x2={-30} y2={60} stroke={LEAD} strokeWidth={8} /><line x1={20} y1={35} x2={20} y2={60} stroke={LEAD} strokeWidth={8} />
      </>
    )}
  </g>
);

const FLOCK: [number, number][] = Array.from({ length: 16 }).map((_, i) => [140 + (i % 6) * 150 + (Math.floor(i / 6) % 2) * 70, 1330 + Math.floor(i / 6) * 120]);

const Shepherd: React.FC<{ x: number; y: number; s?: number; lantern?: number }> = ({ x, y, s = 1, lantern = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Glass d="M -70 0 L -40 -300 L 40 -300 L 70 0 Z" fill="#6B4A2E" />
    <Glass d="M -46 -300 Q 0 -400 46 -300 Z" fill="#7C5A3A" />
    <ellipse cx={0} cy={-350} rx={42} ry={50} fill={G.pearl} stroke={LEAD} strokeWidth={10} />
    <Glass d="M -50 -370 Q 0 -440 50 -370 Q 0 -395 -50 -370 Z" fill="#5A4030" />
    <path d="M 90 0 L 90 -380 Q 90 -440 140 -430 Q 170 -420 160 -390" stroke={LEAD} strokeWidth={14} fill="none" />
    {lantern > 0 ? (
      <g opacity={lantern}>
        <circle cx={-90} cy={-150} r={120} fill={G.amber} opacity={0.25} style={{ filter: "blur(20px)" }} />
        <Glass d="M -115 -190 L -65 -190 L -60 -110 L -120 -110 Z" fill={G.amber} glow />
      </g>
    ) : null}
  </g>
);

const Doctor: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Glass d="M -60 0 L -45 -240 L 45 -240 L 60 0 Z" fill={G.pearl} />
    <Glass d="M -10 -240 L 0 -150 L 10 -240 Z" fill={G.cobalt[0]} />
    <ellipse cx={0} cy={-290} rx={38} ry={46} fill={G.pearl} stroke={LEAD} strokeWidth={10} />
    <circle cx={8} cy={-345} r={24} fill="#2A2018" stroke={LEAD} strokeWidth={6} />
    <path d="M -38 -300 Q -20 -350 30 -336 Q 44 -320 38 -296 Q 0 -320 -38 -300 Z" fill="#2A2018" />
  </g>
);

const Cap: React.FC<{ f: number; at: number; top?: number; size?: number; color?: string; children: React.ReactNode }> = ({ f, at, top = 1700, size = 60, color = "#FFF6E4", children }) => (
  <div style={{ position: "absolute", left: 60, right: 60, top, textAlign: "center", opacity: fin(f, at, 12), transform: `translateY(${(1 - fin(f, at, 12)) * 16}px)` }}>
    <span style={{ fontFamily: SERIF, fontSize: size, lineHeight: 1.25, color, background: `${LEAD}E6`, padding: "10px 28px", boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" }}>{children}</span>
  </div>
);

// arched window pane (an appointment)
const Arch: React.FC<{ x: number; y: number; w: number; h: number; fill: string; o?: number; label?: string; glow?: boolean }> = ({ x, y, w, h, fill, o = 1, label, glow }) => (
  <g opacity={o}>
    <path d={`M ${x} ${y + h} L ${x} ${y + w / 2} A ${w / 2} ${w / 2} 0 0 1 ${x + w} ${y + w / 2} L ${x + w} ${y + h} Z`} fill={fill} stroke={LEAD} strokeWidth={12}
      style={glow ? { filter: `drop-shadow(0 0 28px ${fill})` } : undefined} />
    <line x1={x + w / 2} y1={y + 20} x2={x + w / 2} y2={y + h} stroke={LEAD} strokeWidth={8} />
    <line x1={x} y1={y + h * 0.6} x2={x + w} y2={y + h * 0.6} stroke={LEAD} strokeWidth={8} />
    {label ? <text x={x + w / 2} y={y + h + 60} textAnchor="middle" fontFamily={MONO} fontSize={30} fill="#FFF6E4">{label}</text> : null}
  </g>
);

// ---------- scenes ----------

const Hills: React.FC<{ f: number; missingAt?: number; lantern?: number; doctor?: boolean; all?: boolean }> = ({ f, missingAt = 99999, lantern = 0, doctor = true, all = false }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    <Mosaic f={f} />
    <circle cx={820} cy={330} r={110} fill={G.pearl} stroke={LEAD} strokeWidth={12} opacity={0.95} />
    {FLOCK.map(([x, y], i) => <Sheep key={i} x={x} y={y} s={0.9} missing={!all && i === 9 ? fin(f, missingAt, 12) : 0} />)}
    <Shepherd x={250} y={1240} s={0.95} lantern={lantern} />
    {doctor ? <Doctor x={820} y={1240} s={0.9} /> : null}
  </svg>
);

const Missed: React.FC<{ f: number }> = ({ f }) => {
  const one = W("S3", "one") - 4;
  const another = W("S3", "another") - 4;
  const nobody = W("S3", "nobody") - 4;
  const er = W("S5", "emergency") - 4;
  return (
    <>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <Mosaic f={f} horizon={2000} night={0.5} />
        <Arch x={90} y={420} w={260} h={460} fill={G.amber} label="VISIT" glow />
        <Arch x={410} y={420} w={260} h={460} fill={f >= one ? "#2A2A33" : G.amber} label={f >= one ? "MISSED" : "VISIT"} />
        <Arch x={730} y={420} w={260} h={460} fill={f >= another ? "#2A2A33" : G.amber} label={f >= another ? "MISSED" : "VISIT"} o={fin(f, L("S3").from + 10)} />
        {/* the phone that never rang */}
        <g opacity={fin(f, nobody)}>
          <rect x={430} y={1080} width={220} height={380} rx={40} fill="#3A3A44" stroke={LEAD} strokeWidth={12} />
          <rect x={460} y={1130} width={160} height={260} rx={14} fill="#22222A" stroke={LEAD} strokeWidth={8} />
        </g>
        {f >= er ? (
          <g opacity={fin(f, er)}>
            <rect x={240} y={1000} width={600} height={600} fill={LEAD} />
            <path d="M 470 1080 L 610 1080 L 610 1230 L 760 1230 L 760 1370 L 610 1370 L 610 1520 L 470 1520 L 470 1370 L 320 1370 L 320 1230 L 470 1230 Z" fill={G.ruby} stroke={LEAD} strokeWidth={12}
              style={{ filter: `drop-shadow(0 0 30px ${G.ruby})` }} />
          </g>
        ) : null}
      </svg>
      <Cap f={f} at={nobody} top={1640}>Nobody called.</Cap>
      {f >= L("S4").from ? <Cap f={f} at={L("S4").from} top={1740} size={52} color={G.amber}>“And when did you notice?”</Cap> : null}
    </>
  );
};

const Gap: React.FC<{ f: number }> = ({ f }) => (
  <>
    <Hills f={f} missingAt={L("S6").from} doctor={false} />
    <Cap f={f} at={W("S6", "gap") - 4} top={1720} size={66} color="#FFD3D9">The gap does.</Cap>
  </>
);

const Study: React.FC<{ f: number }> = ({ f }) => {
  const four = W("S7", "four") - 4;
  const sign = W("S7", "sign") - 4;
  return (
    <>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <Mosaic f={f} horizon={2000} night={0.6} />
        <rect x={60} y={200} width={960} height={1400} fill={`${LEAD}CC`} />
        {[0, 1, 2, 3].map((i) => (
          <Arch key={i} x={110 + i * 225} y={520} w={180} h={360} fill={i === 2 && f >= four ? "#2A2A33" : G.amber} glow={!(i === 2 && f >= four)} o={fin(f, W("S7", "average") - 4 + i * 3, 6)} />
        ))}
        <text x={540} y={1040} textAnchor="middle" fontFamily={SERIF} fontSize={110} fill={G.amber} opacity={fin(f, four)}>≈ 1 in 4 missed</text>
        <text x={540} y={1120} textAnchor="middle" fontFamily={MONO} fontSize={30} fill="#FFF6E4" opacity={fin(f, four)}>AVERAGE NO-SHOW RATE ≈ 23%</text>
        <g opacity={fin(f, sign)}>
          <Arch x={250} y={1210} w={140} h={220} fill="#2A2A33" />
          <path d="M 430 1330 L 620 1330 M 590 1300 L 630 1330 L 590 1360" stroke={G.ruby} strokeWidth={14} fill="none" strokeLinecap="round" />
          <Arch x={680} y={1210} w={140} h={220} fill={G.ruby} glow />
          <text x={540} y={1520} textAnchor="middle" fontFamily={MONO} fontSize={28} fill="#FFF6E4">PAST NO-SHOW → NEXT NO-SHOW</text>
        </g>
      </svg>
      <div style={{ position: "absolute", left: 100, right: 100, top: 260, fontFamily: MONO, fontSize: 28, color: "#FFF6E4", letterSpacing: "0.1em", textAlign: "center", opacity: fin(f, L("S7").from) }}>
        HEALTH POLICY · 2018 · 105 STUDIES
      </div>
      <div style={{ position: "absolute", left: 100, right: 100, top: 1640, fontFamily: MONO, fontSize: 22, color: "#BDB5A4", textAlign: "center" }}>Dantas et al., Health Policy 2018</div>
    </>
  );
};

const Walk: React.FC<{ f: number }> = ({ f }) => {
  const t = progress(f, L("S8").from, 100);
  return (
    <>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <Mosaic f={f} night={0.7} />
        <path d="M 120 1700 Q 400 1500 560 1450 T 980 1250" stroke={G.amber} strokeWidth={10} strokeDasharray="20 18" fill="none" opacity={0.7} />
        <Shepherd x={180 + t * 560} y={1700 - t * 330} s={0.8} lantern={1} />
        <Sheep x={940} y={1200} s={0.8} />
      </svg>
      <Cap f={f} at={W("S8", "walk") - 4} top={300} size={66} color={G.amber}>Walk the hills.</Cap>
    </>
  );
};

const Call: React.FC<{ f: number }> = ({ f }) => {
  const calls = W("S9", "calls") - 4;
  const week = W("S9", "week") - 4;
  return (
    <>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <Mosaic f={f} horizon={2000} night={0.4} />
        <Arch x={110} y={480} w={300} h={520} fill="#2A2A33" label="MISSED VISIT" />
        <path d={`M 450 760 L ${450 + 170 * fin(f, W("S9", "signal") - 4, 14)} 760`} stroke={G.amber} strokeWidth={16} strokeLinecap="round" />
        <g opacity={fin(f, calls)}>
          <rect x={680} y={480} width={280} height={520} rx={50} fill={G.emerald[1]} stroke={LEAD} strokeWidth={12} style={{ filter: `drop-shadow(0 0 30px ${G.emerald[3]})` }} />
          <path d="M 760 640 Q 760 600 800 600 L 830 640 L 810 670 Q 830 720 870 740 L 900 720 L 930 750 Q 930 790 890 790 Q 780 780 760 640 Z" fill={G.pearl} stroke={LEAD} strokeWidth={6} />
          <text x={820} y={1060} textAnchor="middle" fontFamily={MONO} fontSize={30} fill="#FFF6E4">CALL</text>
        </g>
      </svg>
      <Cap f={f} at={week} top={1280} size={66} color={G.amber}>That same week.</Cap>
      <Cap f={f} at={W("S9", "asks") - 4} top={1400} size={54}>“What's in the way?”</Cap>
    </>
  );
};

const End: React.FC<{ f: number }> = ({ f }) => (
  <>
    <Hills f={f} all lantern={1} />
    <Cap f={f} at={W("S10", "lost") - 4} top={1720} size={66}>None lost quietly.</Cap>
  </>
);

const scene = (f: number): React.ReactNode => {
  if (f < L("S3").from) return (
    <>
      <Hills f={f} missingAt={W("S1", "missing") - 2} />
      <Cap f={f} at={0} top={140} size={58}>300 sheep. Which one is missing?</Cap>
      {f >= W("S2", "watch") - 4 ? <Cap f={f} at={W("S2", "watch") - 4} top={1720} size={52} color="#FFD3D9">Watch for the one that doesn't come.</Cap> : null}
    </>
  );
  if (f < L("S6").from) return <Missed f={f} />;
  if (f < L("S7").from) return <Gap f={f} />;
  if (f < L("S8").from) return <Study f={f} />;
  if (f < L("S9").from) return <Walk f={f} />;
  if (f < L("S10").from) return <Call f={f} />;
  return <End f={f} />;
};

export const TheShepherd: React.FC = () => {
  const f = useCurrentFrame();
  const push = 1 + Math.min(1, f / SHEP_DURATION) * 0.05;
  return (
    <AbsoluteFill style={{ background: LEAD }}>
      <AbsoluteFill style={{ transform: `scale(${push})`, transformOrigin: "50% 50%" }}>{scene(f)}</AbsoluteFill>
      {/* light pouring through the glass */}
      <AbsoluteFill style={{ mixBlendMode: "screen", opacity: 0.18, background: `linear-gradient(${150 + Math.sin(f / 90) * 10}deg, #FFF3D0 0%, transparent 45%)` }} />
      <CinemaGrade haze={0.02} grain={0.05} vignette={0.3} glow="#F2A93B" />
      <AbsoluteFill style={{ background: "#000", opacity: progress(f, SHEP_DURATION - 26, 24) }} />
      <VoiceOver take={TAKE} volume={1.2} />
      <Audio src={staticFile("music/2026-12-18-the-shepherd.mp3")} volume={(fr) => {
        const near = LINES.some((l) => fr >= l.from - 6 && fr <= l.to + 8);
        return (near ? 0.13 : 0.24) * Math.min(1, fr / 20) * Math.min(1, (SHEP_DURATION - fr) / 30);
      }} />
    </AbsoluteFill>
  );
};

export const SHEP_COVER = 104;

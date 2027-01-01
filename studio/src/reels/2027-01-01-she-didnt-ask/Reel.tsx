import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { VoiceOver, loadTake, pop, progress, wordFrame } from "../../kit";
import { CinemaGrade, Graded } from "../../kit/CinemaGrade";
import { BRAND } from "../../brand/brand";
import takeJson from "../../../public/vo/2027-01-01-she-didnt-ask/take.json";

// Formats lab F4 (chat drama), late-afternoon kitchen counter, top-down: speckled terrazzo, a fruit bowl, house keys, a
// folded tea towel, a long window shadow raking across. The daughter's phone (light-mode chat with Dad). Cutaways on
// the same counter: bathroom tiles, the study card (Bergen MMWR 2016; Stevens AJPM 2012), three marks on a calendar,
// a check-in card. Warm ambient bed, no SFX. No product, no CTA.

const TAKE = loadTake(takeJson);
const TAIL = 64;
export const ASK_DURATION = TAKE.totalFrames + TAIL;
type Line = { id: string; speaker: string; text: string; from: number; to: number };
const LINES = (takeJson as unknown as { scenes: Line[] }).scenes;
const L = (id: string) => LINES.find((l) => l.id === id)!;
const W = (id: string, word: string, n = 0) => wordFrame(TAKE, id, word, n);

const SANS = BRAND.theme.fontBody;
const SERIF = BRAND.theme.fontDisplay;
const MONO = BRAND.theme.fontMono;
const C = { stone: "#E9E3DA", chip1: "#B8AFA3", chip2: "#8E847A", chip3: "#C98E6B", me: "#2F7DF6", them: "#E9E9EE", ink: "#1C1C22", muted: "#8A8A93",
  paper: "#FFFDF8", red: "#D9483B", teal: "#2E9E8A", sun: "#FFD29A" };
const P = (f: number, at: number, d = 10) => progress(f, at, d);

// ---------- the set ----------
const CHIPS = Array.from({ length: 220 }).map((_, i) => {
  const r = (n: number) => { const x = Math.sin(i * 91.3 + n * 17.7) * 43758.5; return x - Math.floor(x); };
  return { x: r(1) * 1080, y: r(2) * 1920, s: 4 + r(3) * 12, c: [C.chip1, C.chip2, C.chip3][Math.floor(r(4) * 3)], a: r(5) * 180 };
});
const Counter: React.FC<{ frame: number }> = ({ frame }) => (
  <AbsoluteFill style={{ background: C.stone }}>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      {CHIPS.map((c, i) => <rect key={i} x={c.x} y={c.y} width={c.s} height={c.s * 0.7} fill={c.c} opacity={0.8} transform={`rotate(${c.a} ${c.x} ${c.y})`} rx={2} />)}
    </svg>
    {/* fruit bowl */}
    <div style={{ position: "absolute", left: 760, top: -90, width: 420, height: 420, borderRadius: 210, background: "radial-gradient(circle at 45% 40%, #FFFFFF, #E6E0D6 70%)", boxShadow: "20px 30px 40px #00000044" }}>
      {[[120, 140, "#E8A33D"], [220, 180, "#D9583B"], [150, 250, "#9DBB4E"], [250, 280, "#E8A33D"]].map(([x, y, c], i) => (
        <div key={i} style={{ position: "absolute", left: x as number, top: y as number, width: 110, height: 110, borderRadius: 55, background: `radial-gradient(circle at 35% 30%, #ffffff66, ${c} 45%)`, boxShadow: "6px 10px 14px #00000033" }} />
      ))}
    </div>
    {/* keys */}
    <svg width={260} height={160} style={{ position: "absolute", left: 60, top: 1600, transform: "rotate(-20deg)" }}>
      <circle cx={50} cy={80} r={36} fill="none" stroke="#9A9AA2" strokeWidth={8} />
      <path d="M 86 80 L 230 80 L 230 100 M 200 80 L 200 96" stroke="#C9A24A" strokeWidth={16} fill="none" />
    </svg>
    {/* tea towel */}
    <div style={{ position: "absolute", left: -80, top: 120, width: 300, height: 520, background: "#FFFFFF", transform: "rotate(8deg)", boxShadow: "10px 16px 24px #00000033",
      backgroundImage: "repeating-linear-gradient(90deg, transparent 0 40px, #2E6FB533 40px 52px), repeating-linear-gradient(0deg, transparent 0 40px, #2E6FB533 40px 52px)" }} />
    {/* window light and shadow bars */}
    <AbsoluteFill style={{ mixBlendMode: "soft-light", opacity: 0.8, background: `linear-gradient(120deg, ${C.sun} 0%, transparent 55%)` }} />
    <AbsoluteFill style={{ opacity: 0.16, backgroundImage: "repeating-linear-gradient(120deg, transparent 0 260px, #3A2A1A 260px 300px)", backgroundPosition: `${frame * 0.15}px 0` }} />
  </AbsoluteFill>
);

// ---------- phone ----------
const PHONE_W = 820, PHONE_H = 1500;
const CHAT = LINES.filter((l) => l.speaker !== "NARRATOR");
const Bubble: React.FC<{ line: Line }> = ({ line }) => {
  const me = line.speaker === "DAUGHTER";
  return (
    <div style={{ display: "flex", justifyContent: me ? "flex-end" : "flex-start", marginBottom: 14 }}>
      <div style={{ maxWidth: 590, padding: "18px 26px", borderRadius: 32, fontFamily: SANS, fontSize: 39, lineHeight: 1.25, background: me ? C.me : C.them, color: me ? "#fff" : C.ink,
        borderBottomRightRadius: me ? 10 : 32, borderBottomLeftRadius: me ? 32 : 10 }}>{line.text}</div>
    </div>
  );
};
const Chat: React.FC<{ frame: number }> = ({ frame }) => (
  <div style={{ position: "absolute", left: 0, right: 0, bottom: 150, padding: "0 28px", display: "flex", flexDirection: "column" }}>
    {CHAT.filter((l) => frame >= l.from - 4).map((l) => (
      <div key={l.id} style={{ opacity: Math.min(1, pop(frame, l.from - 4, 14) * 1.4), transform: `translateY(${(1 - pop(frame, l.from - 4, 14)) * 24}px)` }}><Bubble line={l} /></div>
    ))}
  </div>
);
const Phone: React.FC<{ frame: number }> = ({ frame }) => (
  <div style={{ position: "absolute", left: (1080 - PHONE_W) / 2, top: 230, width: PHONE_W, height: PHONE_H, borderRadius: 96, background: "#151518", padding: 22, boxShadow: "30px 50px 70px #00000066", transform: "rotate(2deg)" }}>
    <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 76, overflow: "hidden", background: "#FFFFFF" }}>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 200, background: "#F7F7F9", borderBottom: "2px solid #E6E6EB", textAlign: "center" }}>
        <div style={{ width: 76, height: 76, borderRadius: 38, background: "#7C9BC8", margin: "56px auto 0" }} />
        <div style={{ fontFamily: SANS, fontSize: 26, color: C.ink, marginTop: 6 }}>Dad</div>
      </div>
      <div style={{ position: "absolute", top: 200, left: 0, right: 0, bottom: 0, overflow: "hidden" }}><Chat frame={frame} /></div>
      <div style={{ position: "absolute", left: 30, right: 30, bottom: 34, height: 80, borderRadius: 40, border: "2px solid #E0E0E6", fontFamily: SANS, fontSize: 28, color: "#B4B4BC", padding: "22px 30px" }}>Message</div>
    </div>
  </div>
);

const Big: React.FC<{ f: number; at: number; top: number; color?: string; size?: number; children: React.ReactNode }> = ({ f, at, top, color = "#FFFFFF", size = 76, children }) => (
  <div style={{ position: "absolute", left: 60, right: 60, top, textAlign: "center", fontFamily: SERIF, fontSize: size, color, opacity: P(f, at, 10) }}><span style={{ background: "#1C1C22E6", padding: "8px 26px", borderRadius: 8, boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" }}>{children}</span></div>
);

// ---------- cutaways ----------
const Tiles: React.FC<{ frame: number }> = ({ frame }) => (
  <AbsoluteFill style={{ background: "#DCE3E6" }}>
    <AbsoluteFill style={{ backgroundImage: "linear-gradient(#B9C3C8 4px, transparent 4px), linear-gradient(90deg, #B9C3C8 4px, transparent 4px)", backgroundSize: "180px 180px" }} />
    <div style={{ position: "absolute", left: 180, top: 700, width: 720, height: 260, borderRadius: 30, background: "#F4F1EA", transform: "rotate(-12deg)", boxShadow: "14px 20px 30px #00000033", opacity: 0.9 }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #00000000, #00000055)" }} />
    <Big f={frame} at={W("S3", "bathroom") - 4} top={1250}>Tuesday. The bathroom floor.</Big>
    <Big f={frame} at={W("S4", "myself") - 4} top={1370} size={56} color="#FFE3D6">“Got up by myself.”</Big>
  </AbsoluteFill>
);

const Study: React.FC<{ frame: number }> = ({ frame }) => {
  const a = W("S7", "four") - 4, b = W("S7", "four", 1) - 4;
  const People: React.FC<{ n: number; lit: number; color: string; on: boolean }> = ({ n, lit, color, on }) => (
    <div style={{ display: "flex", gap: 30, justifyContent: "center", margin: "20px 0" }}>
      {Array.from({ length: n }).map((_, i) => (
        <svg key={i} width={120} height={200} viewBox="0 0 60 100"><circle cx={30} cy={18} r={16} fill={i < lit && on ? color : "#CFC8BA"} /><path d="M 6 98 L 6 56 Q 6 38 30 38 Q 54 38 54 56 L 54 98 Z" fill={i < lit && on ? color : "#CFC8BA"} /></svg>
      ))}
    </div>
  );
  return (
    <>
      <Counter frame={frame} />
      <div style={{ position: "absolute", left: 90, top: 280, width: 900, height: 1320, background: C.paper, borderRadius: 12, padding: "60px 56px", transform: "rotate(-1deg)", boxShadow: "24px 36px 60px #00000066" }}>
        <div style={{ fontFamily: MONO, fontSize: 24, letterSpacing: "0.14em", color: C.muted }}>US SURVEY DATA · ADULTS 65+</div>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 100, color: C.red, marginTop: 30, opacity: P(frame, a, 8) }}>1 in 4+</div>
        <div style={{ fontFamily: SANS, fontSize: 40, color: C.ink, opacity: P(frame, a, 8) }}>reported a fall in a year (28.7%)</div>
        <People n={4} lit={1} color={C.red} on={frame >= a} />
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 100, color: C.teal, marginTop: 30, opacity: P(frame, b, 8) }}>~1 in 4</div>
        <div style={{ fontFamily: SANS, fontSize: 40, color: C.ink, opacity: P(frame, b, 8) }}>older men who fell talked with a provider about it (24.3%)</div>
        <People n={4} lit={1} color={C.teal} on={frame >= b} />
        <div style={{ fontFamily: MONO, fontSize: 20, color: C.muted, marginTop: 20 }}>Bergen et al., MMWR 2016 · Stevens et al., Am J Prev Med 2012</div>
      </div>
    </>
  );
};

const CheckIn: React.FC<{ frame: number }> = ({ frame }) => {
  return (
    <>
      <Counter frame={frame} />
      <div style={{ position: "absolute", left: 110, top: 460, width: 860, background: "#FFFFFF", borderRadius: 30, overflow: "hidden", boxShadow: "24px 36px 60px #00000066", transform: "rotate(-1deg)" }}>
        <div style={{ background: C.teal, color: "#fff", padding: "34px 46px", fontFamily: MONO, fontSize: 24, letterSpacing: "0.14em" }}>CHECK-IN · EVERY TIME</div>
        {[["Any falls since we last spoke?", W("S10", "falls") - 4], ["Any near-misses or dizziness?", W("S10", "every") - 2], ["Anything harder at home?", W("S10", "time") - 2]].map(([q, t]) => (
          <div key={q as string} style={{ padding: "30px 46px", borderTop: "2px solid #F0F0F2", fontFamily: SANS, fontSize: 42, fontWeight: 600, color: C.ink, opacity: 0.15 + 0.85 * P(frame, t as number, 8) }}>{q}</div>
        ))}
      </div>
      <Big f={frame} at={W("S10", "rarely") - 4} top={1320} size={64}>People rarely volunteer them.</Big>
    </>
  );
};

const cutaway = (f: number): React.ReactNode | null => {
  if (f >= W("S3", "bathroom") - 8 && f < L("S5").from) return <Tiles frame={f} />;
  if (f >= L("S7").from - 2 && f < L("S8").from) return <Study frame={f} />;
  if (f >= L("S10").from - 2) return <CheckIn frame={f} />;
  return null;
};

export const SheDidntAsk: React.FC = () => {
  const f = useCurrentFrame();
  const cut = cutaway(f);
  const push = 1 + Math.min(1, f / ASK_DURATION) * 0.06;
  return (
    <AbsoluteFill style={{ background: C.stone }}>
      <Graded warmth={0.03} contrast={1.03} brightness={1.0}>
        <AbsoluteFill style={{ transform: `scale(${push})`, transformOrigin: "50% 55%" }}>
          {cut ? cut : (<><Counter frame={f} /><Phone frame={f} /></>)}
        </AbsoluteFill>
      </Graded>
      <CinemaGrade haze={0.02} grain={0.05} vignette={0.28} glow="#FFD29A" />
      <AbsoluteFill style={{ background: "#0B0E12", opacity: progress(f, ASK_DURATION - 26, 24) }} />
      <VoiceOver take={TAKE} volume={1.5} />
      <Audio src={staticFile("music/2027-01-01-she-didnt-ask.mp3")} volume={(fr) => {
        const near = LINES.some((l) => fr >= l.from - 6 && fr <= l.to + 8);
        return (near ? 0.12 : 0.22) * Math.min(1, fr / 20) * Math.min(1, (ASK_DURATION - fr) / 30);
      }} />
    </AbsoluteFill>
  );
};

export const ASK_COVER = 670;

import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { VoiceOver, loadTake, pop, progress, wordFrame } from "../../kit";
import { CinemaGrade, Graded } from "../../kit/CinemaGrade";
import { BRAND } from "../../brand/brand";
import takeJson from "../../../public/vo/2026-12-04-six-pages/take.json";

// Formats lab F4 (chat drama), golden-hour taxi version. Top-down on the back seat of a moving car: Mum is going home
// after a hospital visit with a discharge folder, a pharmacy bag and her phone. Her daughter texts; two voices read the
// messages. Warm light bars sweep across the seat as the car moves. Cutaways on the same seat: the coffee, the memory
// study, the six pages, the search for "when to call", the comprehension study, the one-page plan. Ambient bed, no SFX.

const TAKE = loadTake(takeJson);
const TAIL = 66;
export const SIX_DURATION = TAKE.totalFrames + TAIL;
type Line = { id: string; speaker: string; text: string; from: number; to: number };
const LINES = (takeJson as unknown as { scenes: Line[] }).scenes;
const L = (id: string) => LINES.find((l) => l.id === id)!;
const W = (id: string, word: string, n = 0) => wordFrame(TAKE, id, word, n);

const SANS = BRAND.theme.fontBody;
const SERIF = BRAND.theme.fontDisplay;
const MONO = BRAND.theme.fontMono;
const C = {
  seat: "#3A3F47", seatDark: "#2A2E35", seatLight: "#4B515B", belt: "#23262B", buckle: "#B9BEC6",
  me: "#2F7DF6", them: "#E9E9EE", ink: "#1C1C22", muted: "#8A8A93", paper: "#FBF8F2", line: "#D9D4CA",
  red: "#D9483B", teal: "#2E9E8A", gold: "#FFC27A", kraft: "#C9A676",
};

// ---------- the set: the back seat, top-down ----------

const Seat: React.FC<{ frame: number; sun?: number }> = ({ frame, sun = 0 }) => {
  // light bars from street gaps passing over the seat while the car moves
  const sweep = (frame * 9) % 2600;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 90% 70% at 50% 40%, ${C.seatLight} 0%, ${C.seat} 55%, ${C.seatDark} 100%)` }}>
      {/* woven fabric */}
      <AbsoluteFill style={{ opacity: 0.5, background: "repeating-linear-gradient(45deg, transparent 0 3px, #FFFFFF08 3px 5px), repeating-linear-gradient(-45deg, transparent 0 3px, #00000012 3px 5px)" }} />
      {/* stitched seams of the cushion */}
      {[300, 1620].map((y) => (
        <div key={y} style={{ position: "absolute", left: -20, right: -20, top: y, height: 26, background: C.seatDark, borderRadius: 13,
          boxShadow: "inset 0 4px 6px #00000055", borderTop: "2px dashed #5A606A" }} />
      ))}
      {/* the seatbelt lying across */}
      <div style={{ position: "absolute", left: -200, top: 1720, width: 1600, height: 90, background: C.belt, transform: "rotate(-24deg)",
        boxShadow: "0 18px 30px #00000066", backgroundImage: "repeating-linear-gradient(90deg, transparent 0 6px, #FFFFFF07 6px 8px)" }} />
      {/* golden hour: a steady warm side light, plus passing bars */}
      <AbsoluteFill style={{ mixBlendMode: "soft-light", opacity: 0.9, background: `linear-gradient(250deg, ${C.gold} 0%, transparent 55%)` }} />
      <AbsoluteFill style={{ mixBlendMode: "screen", opacity: 0.16 + 0.1 * sun,
        background: `linear-gradient(110deg, transparent ${sweep / 26 - 30}%, ${C.gold} ${sweep / 26 - 22}%, transparent ${sweep / 26 - 12}%)` }} />
      <AbsoluteFill style={{ mixBlendMode: "screen", opacity: 0.1 + 0.25 * sun, background: `radial-gradient(ellipse 70% 50% at 85% 15%, ${C.gold}, transparent 70%)` }} />
    </AbsoluteFill>
  );
};

const Folder: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 620, height: 820, transform: `rotate(${r}deg)` }}>
    {[3, 2, 1].map((i) => (
      <div key={i} style={{ position: "absolute", left: i * 10, top: i * 8, width: 600, height: 800, background: C.paper, borderRadius: 6,
        boxShadow: "6px 10px 20px #00000044", transform: `rotate(${i * 1.4}deg)` }} />
    ))}
    <div style={{ position: "absolute", inset: "0 20px 20px 0", background: "#7FA9B8", borderRadius: 10, boxShadow: "14px 24px 40px #00000077" }}>
      <div style={{ position: "absolute", left: 50, top: 60, fontFamily: MONO, fontSize: 26, letterSpacing: "0.16em", color: "#F4F8FA" }}>DISCHARGE INFORMATION</div>
      <div style={{ position: "absolute", left: 50, top: 110, width: 300, height: 6, background: "#F4F8FA", opacity: 0.6 }} />
    </div>
  </div>
);

const Bag: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 380, height: 520, transform: `rotate(${r}deg)`, background: C.kraft, borderRadius: 8,
    boxShadow: "16px 26px 40px #00000077", backgroundImage: "repeating-linear-gradient(0deg, transparent 0 40px, #00000010 40px 42px)" }}>
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 60, background: "#B89463", borderRadius: "8px 8px 0 0" }} />
    <div style={{ position: "absolute", left: 60, top: 150, width: 260, height: 160, background: "#FFFFFF", borderRadius: 6, padding: 20 }}>
      <div style={{ width: 60, height: 60, borderRadius: 8, background: C.teal, color: "#fff", fontFamily: SANS, fontWeight: 800, fontSize: 48, textAlign: "center", lineHeight: "60px" }}>+</div>
      <div style={{ marginTop: 14, height: 8, width: 180, background: C.line }} />
      <div style={{ marginTop: 10, height: 8, width: 140, background: C.line }} />
    </div>
  </div>
);

// ---------- the phone ----------

const PHONE_W = 820, PHONE_H = 1560;

const Bubble: React.FC<{ line: Line; me: boolean }> = ({ line, me }) => (
  <div style={{ display: "flex", justifyContent: me ? "flex-end" : "flex-start", marginBottom: 18 }}>
    <div style={{ maxWidth: 600, padding: "22px 28px", borderRadius: 34, fontFamily: SANS, fontSize: 41, lineHeight: 1.25,
      background: me ? C.me : C.them, color: me ? "#FFFFFF" : C.ink, borderBottomRightRadius: me ? 10 : 34, borderBottomLeftRadius: me ? 34 : 10 }}>
      {line.text}
    </div>
  </div>
);

const Typing: React.FC<{ frame: number }> = ({ frame }) => (
  <div style={{ display: "flex", justifyContent: "flex-start", marginBottom: 18 }}>
    <div style={{ padding: "24px 28px", borderRadius: 34, background: C.them, display: "flex", gap: 10 }}>
      {[0, 1, 2].map((i) => <div key={i} style={{ width: 16, height: 16, borderRadius: 8, background: C.muted, opacity: 0.4 + 0.6 * Math.abs(Math.sin(frame / 6 + i)) }} />)}
    </div>
  </div>
);

const Chat: React.FC<{ frame: number }> = ({ frame }) => {
  const shown = LINES.filter((l) => frame >= l.from - 4);
  const next = LINES.find((l) => l.speaker === "DAUGHTER" && frame < l.from - 4 && frame >= l.from - 24);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 150, padding: "0 30px", display: "flex", flexDirection: "column" }}>
      {shown.map((l) => (
        <div key={l.id} style={{ opacity: Math.min(1, pop(frame, l.from - 4, 14) * 1.4), transform: `translateY(${(1 - pop(frame, l.from - 4, 14)) * 24}px)` }}>
          <Bubble line={l} me={l.speaker === "MUM"} />
        </div>
      ))}
      {next ? <Typing frame={frame} /> : null}
    </div>
  );
};

const Banner: React.FC<{ frame: number; at: number; from: string; time: string; text: string; top?: number }> = ({ frame, at, from, time, text, top = 180 }) => (
  <div style={{ position: "absolute", top, left: 50, right: 50, padding: "28px 34px", borderRadius: 40, background: "#FFFFFFEE",
    boxShadow: "0 20px 50px #0A101866", opacity: progress(frame, at, 8), transform: `translateY(${(1 - pop(frame, at, 14)) * -50}px)` }}>
    <div style={{ display: "flex", justifyContent: "space-between", fontFamily: SANS, fontSize: 28, color: C.muted }}><span>{from}</span><span>{time}</span></div>
    <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 44, lineHeight: 1.2, color: C.ink, marginTop: 8 }}>{text}</div>
  </div>
);

const Phone: React.FC<{ frame: number }> = ({ frame }) => {
  const clinic = W("S12", "clinic") - 4;
  return (
    <div style={{ position: "absolute", left: (1080 - PHONE_W) / 2, top: (1920 - PHONE_H) / 2 + 30, width: PHONE_W, height: PHONE_H, borderRadius: 96,
      background: "#141418", padding: 22, boxShadow: "30px 50px 70px #00000088, 6px 10px 18px #00000066", transform: "rotate(-2deg)" }}>
      <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 76, overflow: "hidden", background: "#FFFFFF" }}>
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 210, background: "#F7F7F9", borderBottom: "2px solid #E6E6EB", textAlign: "center" }}>
          <div style={{ width: 84, height: 84, borderRadius: 42, background: "#C58F6E", margin: "70px auto 0", fontFamily: SANS, fontWeight: 700, fontSize: 40, color: "#fff", lineHeight: "84px" }}>A</div>
          <div style={{ fontFamily: SANS, fontSize: 26, color: C.ink, marginTop: 6 }}>Anya</div>
        </div>
        <div style={{ position: "absolute", top: 210, left: 0, right: 0, bottom: 0, overflow: "hidden" }}>
          <Chat frame={frame} />
        </div>
        <div style={{ position: "absolute", left: 30, right: 30, bottom: 34, height: 80, borderRadius: 40, border: "2px solid #E0E0E6", fontFamily: SANS, fontSize: 28, color: "#B4B4BC", padding: "22px 30px" }}>Message</div>
        {frame >= clinic ? <Banner frame={frame} at={clinic} from="Your care team" time="now" text="Your one-page plan is ready. We'll check in on day 2." top={60} /> : null}
      </div>
    </div>
  );
};

// ---------- hook: the seat with everything on it ----------

const SeatWide: React.FC<{ frame: number; sun?: number; onePage?: number }> = ({ frame, sun = 0, onePage = 0 }) => (
  <>
    <Seat frame={frame} sun={sun} />
    <Folder x={80} y={420} r={-8} />
    <Bag x={640} y={260} r={9} />
    {/* the phone, face up, lock screen */}
    <div style={{ position: "absolute", left: 560, top: 960, width: 400, height: 780, borderRadius: 54, background: "#141418", padding: 12,
      transform: "rotate(12deg)", boxShadow: "20px 34px 50px #00000088" }}>
      <div style={{ width: "100%", height: "100%", borderRadius: 44, background: "linear-gradient(160deg, #2B3A55, #6B5A7A 60%, #C98F6E)" }} />
    </div>
    {onePage > 0 ? (
      <div style={{ position: "absolute", left: 150, top: 560, width: 560, height: 720, background: "#FFFFFF", borderRadius: 8, padding: "50px 46px",
        transform: `rotate(${-3 + 5 * (1 - onePage)}deg) translateY(${(1 - onePage) * 120}px)`, opacity: onePage, boxShadow: "18px 30px 50px #00000077" }}>
        <div style={{ fontFamily: MONO, fontSize: 22, letterSpacing: "0.14em", color: C.teal }}>YOUR PLAN · ONE PAGE</div>
        {["What to watch", "When to call", "Day 2: we check in"].map((t, i) => (
          <div key={t} style={{ fontFamily: SERIF, fontSize: 46, color: C.ink, marginTop: i ? 50 : 40, borderLeft: `8px solid ${i === 2 ? C.teal : C.line}`, paddingLeft: 22 }}>{t}</div>
        ))}
      </div>
    ) : null}
  </>
);

const Hook: React.FC<{ frame: number }> = ({ frame }) => (
  <>
    <div style={{ position: "absolute", inset: 0, transform: `scale(${1.05 + frame * 0.001})`, transformOrigin: "60% 60%" }}><SeatWide frame={frame} /></div>
    <Banner frame={frame} at={0} from="Anya" time="5:48 PM" text="Mum, what did the doctor say?" top={160} />
  </>
);

const End: React.FC<{ frame: number; at: number }> = ({ frame, at }) => {
  const t = progress(frame, at, 40);
  return (
    <>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${1.1 - t * 0.05})`, transformOrigin: "40% 50%" }}><SeatWide frame={frame} sun={t} onePage={t} /></div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1470, textAlign: "center", fontFamily: SERIF, fontSize: 66, color: "#FFF4E2",
        textShadow: "0 4px 20px #000000AA", opacity: progress(frame, W("S13", "nobody") - 2, 14) }}>Nobody has to remember.</div>
    </>
  );
};

// ---------- cutaways ----------

const Coffee: React.FC<{ frame: number }> = ({ frame }) => (
  <>
    <Seat frame={frame} />
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <circle cx={540} cy={900} r={300} fill="#00000055" transform="translate(30 50)" />
      <circle cx={540} cy={900} r={300} fill="#F1ECE3" />
      <circle cx={540} cy={900} r={262} fill="#E2DACB" />
      <circle cx={540} cy={900} r={250} fill="#4A3022" />
      <ellipse cx={500} cy={850} rx={120} ry={60} fill="#6B4A36" opacity={0.6} />
      <circle cx={540} cy={900} r={250} fill="none" stroke="#2E1C12" strokeWidth={10} opacity={0.6} />
    </svg>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1300, textAlign: "center", fontFamily: SERIF, fontSize: 60, color: "#FFF4E2",
      opacity: progress(frame, W("S4", "terrible") - 4, 10) }}>Remembered: the coffee.</div>
  </>
);

const Card: React.FC<{ children: React.ReactNode; r?: number }> = ({ children, r = 1 }) => (
  <div style={{ position: "absolute", left: 100, top: 330, width: 880, height: 1200, background: C.paper, borderRadius: 10, padding: "70px 64px",
    boxShadow: "24px 36px 60px #00000099", transform: `rotate(${r}deg)` }}>{children}</div>
);

const MemoryCard: React.FC<{ frame: number }> = ({ frame }) => {
  const most = W("S5", "most");
  const away = W("S5", "away");
  return (
    <>
      <Seat frame={frame} />
      <Card r={-1.2}>
        <div style={{ fontFamily: MONO, fontSize: 24, letterSpacing: "0.14em", color: C.muted }}>J R SOC MED · 2003 · REVIEW</div>
        <div style={{ fontFamily: SERIF, fontSize: 58, lineHeight: 1.1, color: C.ink, marginTop: 20 }}>Patients' memory for medical information</div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 18, marginTop: 70, justifyContent: "center", width: 700, marginLeft: "auto", marginRight: "auto" }}>
          {Array.from({ length: 10 }).map((_, i) => {
            const fade = i >= 2 ? progress(frame, most + (i - 2) * 3, 10) : 0;
            const partial = i >= 2 && i < 8 ? 0.65 : 1;
            return <div key={i} style={{ width: 110, height: 110, borderRadius: 55, background: C.teal, opacity: 1 - fade * (i < 2 ? 0 : partial === 1 ? 0.85 : 0.85) }} />;
          })}
        </div>
        <div style={{ textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 104, color: C.red, marginTop: 50, opacity: progress(frame, most - 2, 8) }}>40–80%</div>
        <div style={{ textAlign: "center", fontFamily: SANS, fontSize: 42, color: C.ink, opacity: progress(frame, most + 4, 8) }}>forgotten almost immediately</div>
        <div style={{ margin: "56px auto 0", width: 680, padding: "26px 30px", borderRadius: 20, border: `4px solid ${C.red}`, textAlign: "center",
          fontFamily: SANS, fontWeight: 600, fontSize: 38, lineHeight: 1.3, color: C.ink, opacity: progress(frame, away - 2, 10) }}>
          And almost half of what is remembered is wrong
        </div>
      </Card>
    </>
  );
};

const PAGES = 6;
const Page: React.FC<{ i: number; frame: number; at: number; hunt?: boolean }> = ({ i, frame, at, hunt }) => {
  const t = pop(frame, at + i * 5, 14);
  const col = i % 3, row = Math.floor(i / 3);
  return (
    <div style={{ position: "absolute", left: 60 + col * 330, top: 420 + row * 520 + (1 - t) * 80, width: 300, height: 450, background: C.paper, borderRadius: 4,
      padding: "28px 24px", transform: `rotate(${(i % 2 ? 2 : -2) + col - 1}deg)`, opacity: t, boxShadow: "8px 14px 26px #00000077" }}>
      <div style={{ fontFamily: MONO, fontSize: 14, color: C.muted }}>PAGE {i + 1} OF {PAGES}</div>
      {Array.from({ length: 24 }).map((_, k) => (
        <div key={k} style={{ height: 5, marginTop: 10, width: `${60 + ((k * 37 + i * 11) % 40)}%`, background: hunt && frame % 40 < 20 && (k + i) % 7 === 0 ? "#F6D98A" : C.line }} />
      ))}
    </div>
  );
};

const SixPages: React.FC<{ frame: number }> = ({ frame }) => {
  const at = W("S6", "six") - 10;
  return (
    <>
      <Seat frame={frame} />
      {Array.from({ length: PAGES }).map((_, i) => <Page key={i} i={i} frame={frame} at={at} />)}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1500, textAlign: "center", fontFamily: SERIF, fontSize: 64, color: "#FFF4E2",
        opacity: progress(frame, W("S6", "small") - 4, 10) }}>Six pages. Very small print.</div>
    </>
  );
};

const Hunt: React.FC<{ frame: number }> = ({ frame }) => {
  const s = L("S8").from;
  const t = (frame - s) / 60;
  const lx = 300 + Math.sin(t * 2.4) * 300, ly = 900 + Math.cos(t * 1.7) * 380;
  const cant = W("S8", "can't") - 2;
  return (
    <>
      <Seat frame={frame} />
      {Array.from({ length: PAGES }).map((_, i) => <Page key={i} i={i} frame={frame} at={-100} hunt />)}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <circle cx={lx + 120} cy={ly} r={130} fill="#FFFFFF22" stroke="#1C1C22" strokeWidth={18} />
        <line x1={lx + 210} y1={ly + 90} x2={lx + 330} y2={ly + 210} stroke="#1C1C22" strokeWidth={30} strokeLinecap="round" />
      </svg>
      <div style={{ position: "absolute", left: 140, right: 140, top: 210, padding: "22px 30px", borderRadius: 18, background: "#FFFFFF", textAlign: "center",
        fontFamily: SANS, fontWeight: 700, fontSize: 46, color: frame >= cant ? C.red : C.ink, boxShadow: "0 16px 40px #00000066" }}>
        {frame >= cant ? "“When to call”: not found" : "Looking for: when to call"}
      </div>
    </>
  );
};

const StudyCard: React.FC<{ frame: number }> = ({ frame }) => {
  const pct = W("S9", "seventy-eight");
  const never = W("S9", "never");
  const p = progress(frame, pct - 4, 30);
  const R = 200, CIRC = 2 * Math.PI * R;
  return (
    <>
      <Seat frame={frame} />
      <Card>
        <div style={{ fontFamily: MONO, fontSize: 24, letterSpacing: "0.14em", color: C.muted }}>ANNALS OF EMERGENCY MEDICINE · 2009</div>
        <div style={{ fontFamily: SERIF, fontSize: 56, lineHeight: 1.1, color: C.ink, marginTop: 20 }}>140 patients, interviewed after leaving the emergency department</div>
        <svg width={560} height={480} viewBox="0 0 560 480" style={{ display: "block", margin: "40px auto 0" }}>
          <circle cx={280} cy={240} r={R} fill="none" stroke="#E6E0D4" strokeWidth={46} />
          <circle cx={280} cy={240} r={R} fill="none" stroke={C.red} strokeWidth={46} strokeDasharray={CIRC} strokeDashoffset={CIRC * (1 - 0.78 * p)}
            transform="rotate(-90 280 240)" strokeLinecap="butt" />
          <text x={280} y={270} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={110} fill={C.red}>{Math.round(78 * p)}%</text>
        </svg>
        <div style={{ textAlign: "center", fontFamily: SANS, fontSize: 40, color: C.ink, opacity: progress(frame, pct + 10, 8) }}>missed part of what they were told</div>
        <div style={{ margin: "40px auto 0", width: 640, padding: "26px 30px", borderRadius: 20, border: `4px solid ${C.red}`, textAlign: "center",
          fontFamily: SANS, fontWeight: 600, fontSize: 40, lineHeight: 1.3, color: C.ink, opacity: progress(frame, never - 4, 10) }}>
          Most of them didn't know
        </div>
      </Card>
    </>
  );
};

const PlanCard: React.FC<{ frame: number }> = ({ frame }) => {
  const rows: [string, string, number][] = [
    ["1", "What to watch", W("S12", "watch")],
    ["2", "When to call", W("S12", "call")],
    ["Day 2", "We check in with you", W("S12", "day")],
  ];
  return (
    <>
      <Seat frame={frame} />
      <div style={{ position: "absolute", left: 110, top: 360, width: 860, background: "#FFFFFF", borderRadius: 30, overflow: "hidden",
        boxShadow: "24px 36px 60px #00000099", transform: "rotate(-1deg)" }}>
        <div style={{ background: C.teal, color: "#fff", padding: "40px 50px" }}>
          <div style={{ fontFamily: MONO, fontSize: 24, letterSpacing: "0.14em", opacity: 0.85 }}>FROM YOUR CARE TEAM</div>
          <div style={{ fontFamily: SERIF, fontSize: 72, marginTop: 8 }}>One page</div>
        </div>
        {rows.map(([a, b, at], i) => (
          <div key={a} style={{ padding: "50px 50px", borderTop: i ? "2px solid #F0F0F2" : "none", display: "flex", gap: 34, alignItems: "center",
            opacity: 0.15 + 0.85 * progress(frame, at - 4, 8), background: frame >= at - 4 && (i === 2 || frame < rows[i + 1][2] - 4) ? "#EAF6F3" : "transparent" }}>
            <div style={{ fontFamily: MONO, fontSize: 34, color: C.teal, width: 130 }}>{a}</div>
            <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 52, color: C.ink }}>{b}</div>
          </div>
        ))}
      </div>
    </>
  );
};

const cutaway = (f: number): React.ReactNode | null => {
  if (f < L("S2").from - 2) return <Hook frame={f} />;
  if (f >= L("S4").from - 2 && f < L("S4").to) return <Coffee frame={f} />;
  if (f >= W("S5", "people") - 4 && f < L("S5").to) return <MemoryCard frame={f} />;
  if (f >= W("S6", "six") - 10 && f < L("S7").from) return <SixPages frame={f} />;
  if (f >= L("S8").from - 2 && f < L("S8").to) return <Hunt frame={f} />;
  if (f >= W("S9", "in") - 4 && f < L("S9").to) return <StudyCard frame={f} />;
  if (f >= W("S12", "one") - 4 && f < L("S12").to) return <PlanCard frame={f} />;
  if (f >= L("S13").from - 2) return <End frame={f} at={L("S13").from - 2} />;
  return null;
};

const SPEECH = LINES.map((l) => [l.from, l.to] as const);
const musicVolume = (f: number) => {
  const near = SPEECH.some(([a, b]) => f >= a - 6 && f <= b + 8);
  return (near ? 0.14 : 0.26) * Math.min(1, f / 20) * Math.min(1, (SIX_DURATION - f) / 30);
};

export const SixPagesReel: React.FC = () => {
  const f = useCurrentFrame();
  const cut = cutaway(f);
  const push = 1 + Math.min(1, f / SIX_DURATION) * 0.06;
  // a gentle sway: the car is moving
  const sway = Math.sin(f / 37) * 3 + Math.sin(f / 13) * 0.8;
  return (
    <AbsoluteFill style={{ background: C.seat }}>
      <Graded warmth={0.06} contrast={1.04} brightness={1.03}>
        <AbsoluteFill style={{ transform: `scale(${push}) translate(${sway}px, ${-f * 0.012}px)`, transformOrigin: "50% 55%" }}>
          {cut ? cut : (<><Seat frame={f} /><Phone frame={f} /></>)}
        </AbsoluteFill>
      </Graded>
      <CinemaGrade rays haze={0.03} grain={0.06} vignette={0.32} glow="#FFC27A" />
      <AbsoluteFill style={{ background: "#120E0A", opacity: progress(f, SIX_DURATION - 26, 24) }} />
      <VoiceOver take={TAKE} volume={1.2} />
      <Audio src={staticFile("music/2026-12-04-six-pages.mp3")} volume={(fr) => musicVolume(fr)} />
    </AbsoluteFill>
  );
};

export const SIX_COVER = 20;

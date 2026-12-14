import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { VoiceOver, loadTake, pop, progress, wordFrame } from "../../kit";
import { CinemaGrade, Graded } from "../../kit/CinemaGrade";
import { BRAND } from "../../brand/brand";
import takeJson from "../../../public/vo/2026-12-14-three-lists/take.json";

// Formats lab F4 (chat drama), hospital waiting room at night, top-down: a row of teal moulded plastic chairs, speckled
// vinyl floor, cold fluorescent light, one warm glow from a vending machine. The sister's phone (a family group chat)
// lies on the seat next to her bag. Cutaways on the same chairs: three medicine lists, the pill-box photo, the study
// card (Tam et al., CMAJ 2005), one shared list. Twist: Dad joins the chat. Ambient bed, no SFX. No product, no CTA.

const TAKE = loadTake(takeJson);
const TAIL = 66;
export const LISTS_DURATION = TAKE.totalFrames + TAIL;
type Line = { id: string; speaker: string; text: string; from: number; to: number };
const LINES = (takeJson as unknown as { scenes: Line[] }).scenes;
const L = (id: string) => LINES.find((l) => l.id === id)!;
const W = (id: string, word: string, n = 0) => wordFrame(TAKE, id, word, n);

const SANS = BRAND.theme.fontBody;
const SERIF = BRAND.theme.fontDisplay;
const MONO = BRAND.theme.fontMono;
const C = {
  floor: "#8C9396", floorDark: "#6F7679", chair: "#2F8C8A", chairDark: "#226866", chairLight: "#46A6A3", metal: "#AEB4B8",
  me: "#2F7DF6", them: "#E9E9EE", ink: "#1C1C22", muted: "#8A8A93", paper: "#FBFAF6", line: "#DAD6CC", red: "#D9483B",
  teal: "#2E9E8A", cold: "#DDEBF5", warm: "#FFB36B",
};

// ---------- the set: waiting-room chairs, top-down ----------

const Chair: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 560, height: 520, borderRadius: 70, background: `radial-gradient(ellipse 80% 70% at 45% 40%, ${C.chairLight}, ${C.chair} 60%, ${C.chairDark})`,
    boxShadow: "0 30px 40px #00000055, inset 0 -18px 0 #00000022" }}>
    {/* moulded back lip */}
    <div style={{ position: "absolute", left: 30, right: 30, top: -60, height: 90, borderRadius: 45, background: C.chairDark, boxShadow: "0 10px 16px #00000044" }} />
    {Array.from({ length: 5 }).map((_, i) => (
      <div key={i} style={{ position: "absolute", left: 110 + i * 75, top: 120, width: 18, height: 280, borderRadius: 9, background: "#00000018" }} />
    ))}
  </div>
);

const Room: React.FC<{ frame: number; warm?: number }> = ({ frame, warm = 0 }) => (
  <AbsoluteFill style={{ background: C.floor }}>
    {/* speckled vinyl */}
    <AbsoluteFill style={{ opacity: 0.5, backgroundImage: "radial-gradient(#5B6164 1.5px, transparent 1.8px), radial-gradient(#C3C8CA 1.2px, transparent 1.5px)",
      backgroundSize: "23px 23px, 31px 31px", backgroundPosition: "0 0, 11px 7px" }} />
    {/* metal beam holding the chair row */}
    <div style={{ position: "absolute", left: -40, right: -40, top: 1300, height: 40, background: C.metal, boxShadow: "0 16px 20px #00000055" }} />
    <Chair x={-380} y={500} />
    <Chair x={260} y={500} />
    <Chair x={900} y={500} />
    {/* her bag on the next seat */}
    <div style={{ position: "absolute", left: 930, top: 620, width: 300, height: 260, borderRadius: 40, background: "#5A3E34", boxShadow: "0 20px 30px #00000066", transform: "rotate(-10deg)" }} />
    {/* cold fluorescent from above, a warm vending glow from the right */}
    <AbsoluteFill style={{ mixBlendMode: "soft-light", opacity: 0.9, background: `linear-gradient(180deg, ${C.cold} 0%, transparent 60%)` }} />
    <AbsoluteFill style={{ mixBlendMode: "screen", opacity: 0.16 + 0.2 * warm + 0.03 * Math.sin(frame / 9) * (Math.sin(frame / 97) > 0.8 ? 1 : 0),
      background: `radial-gradient(ellipse 50% 70% at 105% 60%, ${C.warm}, transparent 70%)` }} />
  </AbsoluteFill>
);

// ---------- the phone: a family group chat ----------

const PHONE_W = 820, PHONE_H = 1560;
const NAMES: Record<string, string> = { BROTHER: "Arjun", DAD: "Dad" };

const Bubble: React.FC<{ line: Line }> = ({ line }) => {
  const me = line.speaker === "SISTER";
  const dad = line.speaker === "DAD";
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: me ? "flex-end" : "flex-start", marginBottom: 16 }}>
      {!me ? <div style={{ fontFamily: SANS, fontSize: 24, color: dad ? C.red : C.muted, margin: "0 0 4px 20px" }}>{NAMES[line.speaker]}</div> : null}
      <div style={{ maxWidth: 600, padding: "20px 26px", borderRadius: 32, fontFamily: SANS, fontSize: 39, lineHeight: 1.25,
        background: me ? C.me : dad ? "#FFF1D6" : C.them, color: me ? "#FFFFFF" : C.ink, borderBottomRightRadius: me ? 10 : 32, borderBottomLeftRadius: me ? 32 : 10 }}>
        {line.text}
      </div>
    </div>
  );
};

const Chat: React.FC<{ frame: number }> = ({ frame }) => {
  const shown = LINES.filter((l) => frame >= l.from - 4);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 150, padding: "0 30px", display: "flex", flexDirection: "column" }}>
      {shown.map((l) => (
        <div key={l.id} style={{ opacity: Math.min(1, pop(frame, l.from - 4, 14) * 1.4), transform: `translateY(${(1 - pop(frame, l.from - 4, 14)) * 24}px)` }}>
          <Bubble line={l} />
        </div>
      ))}
    </div>
  );
};

const Phone: React.FC<{ frame: number }> = ({ frame }) => (
  <div style={{ position: "absolute", left: (1080 - PHONE_W) / 2, top: (1920 - PHONE_H) / 2 + 20, width: PHONE_W, height: PHONE_H, borderRadius: 96,
    background: "#141418", padding: 22, boxShadow: "30px 50px 70px #00000077, 6px 10px 18px #00000055", transform: "rotate(1.5deg)" }}>
    <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 76, overflow: "hidden", background: "#FFFFFF" }}>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 210, background: "#F7F7F9", borderBottom: "2px solid #E6E6EB", textAlign: "center" }}>
        <div style={{ display: "flex", justifyContent: "center", marginTop: 66 }}>
          {["#7C9BC8", "#C58F6E", "#8FA58A"].map((c, i) => (
            <div key={c} style={{ width: 70, height: 70, borderRadius: 35, background: c, marginLeft: i ? -18 : 0, border: "4px solid #F7F7F9" }} />
          ))}
        </div>
        <div style={{ fontFamily: SANS, fontSize: 26, color: C.ink, marginTop: 6 }}>Family</div>
      </div>
      <div style={{ position: "absolute", top: 210, left: 0, right: 0, bottom: 0, overflow: "hidden" }}><Chat frame={frame} /></div>
      <div style={{ position: "absolute", left: 30, right: 30, bottom: 34, height: 80, borderRadius: 40, border: "2px solid #E0E0E6", fontFamily: SANS, fontSize: 28, color: "#B4B4BC", padding: "22px 30px" }}>Message</div>
    </div>
  </div>
);

// ---------- cutaways ----------

const LIST_DATA: [string, string, string[], string][] = [
  ["Cardiology", "March", ["Heart tablet A  · morning", "Water tablet · morning", "Blue tablet · evening"], "S2"],
  ["Kidney clinic", "June", ["Heart tablet A  · morning", "Water tablet · STOP", "New tablet B · morning"], "S3"],
  ["Family doctor", "Last week", ["Heart tablet A · morning", "Blue tablet · evening", "New tablet C · night"], "S4"],
];

const ListCard: React.FC<{ data: (typeof LIST_DATA)[number]; i: number; frame: number; at: number }> = ({ data, i, frame, at }) => {
  const p = pop(frame, at, 16);
  const [who, when, rows] = data;
  return (
    <div style={{ position: "absolute", left: 90 + i * 40, top: 300 + i * 420 + (1 - p) * 80, width: 820, padding: "34px 40px", background: C.paper, borderRadius: 10,
      boxShadow: "18px 28px 44px #00000066", transform: `rotate(${[-3, 2, -1][i]}deg)`, opacity: p }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontFamily: MONO, fontSize: 24, letterSpacing: "0.1em", color: C.muted }}>
        <span>{who.toUpperCase()}</span><span>{when.toUpperCase()}</span>
      </div>
      {rows.map((r) => (
        <div key={r} style={{ fontFamily: SANS, fontSize: 38, color: r.includes("STOP") ? C.red : C.ink, marginTop: 14, borderBottom: `2px solid ${C.line}`, paddingBottom: 8 }}>{r}</div>
      ))}
    </div>
  );
};

const Lists: React.FC<{ frame: number }> = ({ frame }) => {
  const q = W("S5", "true") - 4;
  return (
    <>
      <Room frame={frame} />
      {LIST_DATA.map((d, i) => <ListCard key={d[0]} data={d} i={i} frame={frame} at={L(d[3]).from - 2} />)}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1600, textAlign: "center", fontFamily: SERIF, fontSize: 70, color: "#FFFFFF",
        textShadow: "0 4px 20px #000000AA", opacity: progress(frame, W("S5", "three", 1) - 4, 10) }}>
        3 doctors. 3 lists.{frame >= q ? <span style={{ color: "#FFB0A6" }}> Which one?</span> : null}
      </div>
    </>
  );
};

const PILLS = ["#FFFFFF", "#F2C14E", "#5B8BD9", "#E07A5F"];
const PillBox: React.FC<{ frame: number }> = ({ frame }) => {
  const white = W("S7", "white") - 4;
  return (
    <>
      <Room frame={frame} />
      <div style={{ position: "absolute", left: 110, top: 420, width: 860, height: 760, background: "#FFFFFF", borderRadius: 16, padding: 24, transform: "rotate(-2deg)",
        boxShadow: "18px 28px 44px #00000077" }}>
        <div style={{ fontFamily: MONO, fontSize: 22, color: C.muted, marginBottom: 12 }}>PHOTO · 21:14</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 12, background: "#E7ECEF", padding: 16, borderRadius: 12 }}>
          {["M", "T", "W", "T", "F", "S", "S"].map((d, di) => (
            <div key={di} style={{ height: 560, borderRadius: 12, background: "#CFE3F2", display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 16, gap: 18 }}>
              <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 30, color: C.ink }}>{d}</div>
              {PILLS.map((c, k) => (
                <div key={k} style={{ width: k === 0 ? 46 : 54, height: k === 0 ? 46 : 28, borderRadius: 24, background: c, border: "2px solid #00000022",
                  outline: k === 0 && frame >= white ? `5px solid ${C.red}` : "none", outlineOffset: 6 }} />
              ))}
            </div>
          ))}
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1320, textAlign: "center", fontFamily: SERIF, fontSize: 64, color: "#FFFFFF",
        textShadow: "0 4px 20px #000000AA", opacity: progress(frame, white, 10) }}>On none of the lists.</div>
    </>
  );
};

const StudyCard: React.FC<{ frame: number }> = ({ frame }) => {
  const two = W("S8", "two") - 4;
  return (
    <>
      <Room frame={frame} />
      <div style={{ position: "absolute", left: 100, top: 330, width: 880, height: 1200, background: C.paper, borderRadius: 10, padding: "70px 64px",
        boxShadow: "24px 36px 60px #00000088", transform: "rotate(1deg)" }}>
        <div style={{ fontFamily: MONO, fontSize: 24, letterSpacing: "0.14em", color: C.muted }}>CMAJ · 2005 · SYSTEMATIC REVIEW</div>
        <div style={{ fontFamily: SERIF, fontSize: 56, lineHeight: 1.1, color: C.ink, marginTop: 20, opacity: progress(frame, W("S8", "twenty-two") - 4, 8) }}>22 studies of medicine lists taken at hospital admission</div>
        <div style={{ display: "flex", gap: 40, marginTop: 80, justifyContent: "center" }}>
          {[0, 1, 2].map((i) => (
            <svg key={i} width={170} height={300} viewBox="0 0 60 130">
              <circle cx={30} cy={22} r={20} fill={i < 2 && frame >= two ? C.red : "#CFC8BA"} />
              <path d="M 4 128 L 4 70 Q 4 48 30 48 Q 56 48 56 70 L 56 128 Z" fill={i < 2 && frame >= two ? C.red : "#CFC8BA"} />
            </svg>
          ))}
        </div>
        <div style={{ textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 96, color: C.red, marginTop: 30, opacity: progress(frame, two, 8) }}>up to 2 in 3</div>
        <div style={{ textAlign: "center", fontFamily: SANS, fontSize: 40, color: C.ink, opacity: progress(frame, W("S8", "admissions") - 4, 8) }}>admissions with an error in the medicine list</div>
      </div>
    </>
  );
};

const OneList: React.FC<{ frame: number }> = ({ frame }) => {
  const rows: [string, number][] = [["Heart tablet A · morning", W("S10", "one") - 2], ["New tablet B · morning", W("S10", "current") - 2], ["New tablet C · night", W("S10", "current") + 4]];
  const sees = W("S10", "sees") - 4;
  const upd = W("S10", "updates") - 4;
  return (
    <>
      <Room frame={frame} warm={0.6} />
      <div style={{ position: "absolute", left: 100, top: 360, width: 880, background: "#FFFFFF", borderRadius: 30, overflow: "hidden", boxShadow: "24px 36px 60px #00000088", transform: "rotate(-1deg)" }}>
        <div style={{ background: C.teal, color: "#fff", padding: "38px 50px" }}>
          <div style={{ fontFamily: MONO, fontSize: 24, letterSpacing: "0.14em", opacity: 0.85 }}>ONE LIST · {frame >= upd ? "UPDATED TODAY" : "CURRENT"}</div>
          <div style={{ fontFamily: SERIF, fontSize: 70, marginTop: 8 }}>Dad's medicines</div>
        </div>
        {rows.map(([t, at]) => (
          <div key={t} style={{ padding: "30px 50px", borderTop: "2px solid #F0F0F2", fontFamily: SANS, fontWeight: 600, fontSize: 42, color: C.ink, opacity: 0.15 + 0.85 * progress(frame, at, 8) }}>{t}</div>
        ))}
        <div style={{ padding: "30px 50px", borderTop: "2px solid #F0F0F2", fontFamily: SANS, fontSize: 40, color: C.red, textDecoration: "line-through", opacity: progress(frame, upd, 8) }}>Water tablet · stopped in June</div>
        <div style={{ display: "flex", gap: 18, padding: "30px 50px 40px", opacity: progress(frame, sees, 10) }}>
          {["Heart", "Kidney", "Family doctor"].map((d) => (
            <div key={d} style={{ padding: "12px 22px", borderRadius: 30, background: "#EAF6F3", fontFamily: SANS, fontSize: 30, color: C.teal }}>✓ {d}</div>
          ))}
        </div>
      </div>
    </>
  );
};

const End: React.FC<{ frame: number; at: number }> = ({ frame, at }) => (
  <>
    <div style={{ position: "absolute", inset: 0, transform: `scale(${1.08 - progress(frame, at, 60) * 0.05})` }}><Room frame={frame} warm={1} /></div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 820, textAlign: "center", fontFamily: SERIF, fontSize: 84, color: "#FFFFFF", textShadow: "0 6px 24px #000000AA",
      opacity: progress(frame, W("S12", "exactly") - 2, 14) }}>One list.</div>
  </>
);

const cutaway = (f: number): React.ReactNode | null => {
  if (f >= L("S2").from - 2 && f < L("S6").from) return <Lists frame={f} />;
  if (f >= W("S6", "photo") - 4 && f < L("S8").from) return <PillBox frame={f} />;
  if (f >= L("S8").from - 2 && f < L("S9").from) return <StudyCard frame={f} />;
  if (f >= L("S10").from - 2 && f < L("S11").from) return <OneList frame={f} />;
  if (f >= W("S12", "exactly") - 6) return <End frame={f} at={W("S12", "exactly") - 6} />;
  return null;
};

export const ThreeLists: React.FC = () => {
  const f = useCurrentFrame();
  const cut = cutaway(f);
  const push = 1 + Math.min(1, f / LISTS_DURATION) * 0.06;
  return (
    <AbsoluteFill style={{ background: C.floor }}>
      <Graded warmth={-0.02} contrast={1.04} brightness={1.02}>
        <AbsoluteFill style={{ transform: `scale(${push}) translateY(${-f * 0.012}px)`, transformOrigin: "50% 55%" }}>
          {cut ? cut : (<><Room frame={f} /><Phone frame={f} /></>)}
        </AbsoluteFill>
      </Graded>
      <CinemaGrade haze={0.02} grain={0.06} vignette={0.3} glow="#DDEBF5" />
      <AbsoluteFill style={{ background: "#0B0E12", opacity: progress(f, LISTS_DURATION - 26, 24) }} />
      <VoiceOver take={TAKE} volume={1.2} />
      <Audio src={staticFile("music/2026-12-14-three-lists.mp3")} volume={(fr) => {
        const near = LINES.some((l) => fr >= l.from - 6 && fr <= l.to + 8);
        return (near ? 0.13 : 0.24) * Math.min(1, fr / 20) * Math.min(1, (LISTS_DURATION - fr) / 30);
      }} />
    </AbsoluteFill>
  );
};

export const LISTS_COVER = 40;

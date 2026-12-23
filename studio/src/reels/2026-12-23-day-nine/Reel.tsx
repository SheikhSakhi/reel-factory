import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { VoiceOver, loadTake, pop, progress, wordFrame } from "../../kit";
import { CinemaGrade, Graded } from "../../kit/CinemaGrade";
import { BRAND } from "../../brand/brand";
import takeJson from "../../../public/vo/2026-12-23-day-nine/take.json";

// Formats lab F4 (chat drama), 3 a.m. nursery, top-down on a bedside nightstand: muted sage wood, a muslin cloth, a
// baby bottle, the green glow of a baby monitor, a warm salt-lamp pool of light. The new mum's phone lies face up.
// Cutaways on the same nightstand: warning-signs card (CDC Hear Her), the six-week appointment card, the study card
// (Petersen et al., MMWR 2019), morning light with check-ins across the first weeks. Night bed, no SFX. No CTA.

const TAKE = loadTake(takeJson);
const TAIL = 66;
export const NINE_DURATION = TAKE.totalFrames + TAIL;
type Line = { id: string; speaker: string; text: string; from: number; to: number };
const LINES = (takeJson as unknown as { scenes: Line[] }).scenes;
const L = (id: string) => LINES.find((l) => l.id === id)!;
const W = (id: string, word: string, n = 0) => wordFrame(TAKE, id, word, n);

const SANS = BRAND.theme.fontBody;
const SERIF = BRAND.theme.fontDisplay;
const MONO = BRAND.theme.fontMono;
const C = {
  wood: "#7E8F7A", woodDark: "#66766A", woodLight: "#93A38D", muslin: "#EFE7DA", lamp: "#FFB574", monitor: "#6CFFB0",
  me: "#2F7DF6", them: "#E9E9EE", ink: "#1C1C22", muted: "#8A8A93", paper: "#FBF8F2", red: "#D9483B", rose: "#E08A7A", teal: "#2E9E8A",
};

// ---------- the set: nightstand, top-down ----------
const Stand: React.FC<{ frame: number; morning?: number }> = ({ frame, morning = 0 }) => (
  <AbsoluteFill style={{ background: C.wood }}>
    {/* wood grain */}
    <AbsoluteFill style={{ opacity: 0.35, backgroundImage: `repeating-linear-gradient(92deg, ${C.woodDark} 0 3px, transparent 3px 38px), repeating-linear-gradient(88deg, ${C.woodLight} 0 2px, transparent 2px 71px)` }} />
    {/* muslin cloth, top-left */}
    <div style={{ position: "absolute", left: -120, top: -80, width: 560, height: 420, background: C.muslin, borderRadius: 40, transform: "rotate(-14deg)",
      boxShadow: "14px 20px 30px #00000055", backgroundImage: "repeating-linear-gradient(0deg, #00000008 0 2px, transparent 2px 9px), repeating-linear-gradient(90deg, #00000008 0 2px, transparent 2px 9px)" }} />
    {/* baby bottle, top-right */}
    <div style={{ position: "absolute", left: 800, top: 40, width: 150, height: 360, transform: "rotate(18deg)" }}>
      <div style={{ position: "absolute", left: 10, top: 90, width: 130, height: 270, borderRadius: 40, background: "#F4F7FAcc", boxShadow: "16px 20px 26px #00000055" }} />
      <div style={{ position: "absolute", left: 20, top: 60, width: 110, height: 50, borderRadius: 14, background: "#BFD7E8" }} />
      <div style={{ position: "absolute", left: 48, top: 0, width: 54, height: 70, borderRadius: "30px 30px 10px 10px", background: "#E9C79F" }} />
    </div>
    {/* baby monitor, bottom-left, green glow */}
    <div style={{ position: "absolute", left: 40, top: 1560, width: 250, height: 170, borderRadius: 30, background: "#2A2E33", boxShadow: "14px 20px 26px #00000066" }}>
      <div style={{ position: "absolute", left: 24, top: 24, width: 150, height: 110, borderRadius: 12, background: "#10291E", boxShadow: `0 0 ${30 + 10 * Math.sin(frame / 20)}px ${C.monitor}66` }} />
      {[0, 1, 2, 3].map((i) => <div key={i} style={{ position: "absolute", left: 196, top: 110 - i * 24, width: 24, height: 14, borderRadius: 4, background: i < 1 + ((frame / 25) % 3) ? C.monitor : "#3A4A40" }} />)}
    </div>
    {/* salt lamp light pool + monitor spill */}
    <AbsoluteFill style={{ mixBlendMode: "screen", opacity: 0.38 * (1 - morning), background: `radial-gradient(ellipse 70% 55% at 95% 100%, ${C.lamp}, transparent 70%)` }} />
    <AbsoluteFill style={{ mixBlendMode: "screen", opacity: 0.18 * (1 - morning), background: `radial-gradient(ellipse 40% 25% at 10% 85%, ${C.monitor}, transparent 70%)` }} />
    <AbsoluteFill style={{ background: "#060A12", opacity: 0.38 * (1 - morning) }} />
    {/* morning: cool daylight from the left window */}
    <AbsoluteFill style={{ mixBlendMode: "screen", opacity: 0.5 * morning, background: "linear-gradient(110deg, #FFF6E2 0%, transparent 60%)" }} />
  </AbsoluteFill>
);

// ---------- phone ----------
const PHONE_W = 820, PHONE_H = 1500;
const CHAT = LINES.filter((l) => l.speaker !== "NARRATOR");

const Bubble: React.FC<{ line: Line }> = ({ line }) => {
  const me = line.speaker === "MUM";
  return (
    <div style={{ display: "flex", justifyContent: me ? "flex-end" : "flex-start", marginBottom: 14 }}>
      <div style={{ maxWidth: 590, padding: "18px 26px", borderRadius: 32, fontFamily: SANS, fontSize: 39, lineHeight: 1.25,
        background: me ? C.me : "#2C2C32", color: "#FFFFFF", borderBottomRightRadius: me ? 10 : 32, borderBottomLeftRadius: me ? 32 : 10 }}>{line.text}</div>
    </div>
  );
};

const Chat: React.FC<{ frame: number }> = ({ frame }) => {
  const shown = CHAT.filter((l) => frame >= l.from - 4);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 150, padding: "0 28px", display: "flex", flexDirection: "column" }}>
      {shown.map((l) => (
        <React.Fragment key={l.id}>
          {l.id === "S11" ? <div style={{ textAlign: "center", fontFamily: SANS, fontSize: 24, color: "#8E8E98", margin: "18px 0 16px" }}>Today 07:40</div> : null}
          <div style={{ opacity: Math.min(1, pop(frame, l.from - 4, 14) * 1.4), transform: `translateY(${(1 - pop(frame, l.from - 4, 14)) * 24}px)` }}><Bubble line={l} /></div>
        </React.Fragment>
      ))}
    </div>
  );
};

const Phone: React.FC<{ frame: number }> = ({ frame }) => (
  <div style={{ position: "absolute", left: (1080 - PHONE_W) / 2, top: 230, width: PHONE_W, height: PHONE_H, borderRadius: 96, background: "#111114", padding: 22,
    boxShadow: "30px 50px 70px #00000088", transform: "rotate(-1.5deg)" }}>
    <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 76, overflow: "hidden", background: "#0B0B0E" }}>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 200, background: "#17171B", borderBottom: "2px solid #26262C", textAlign: "center" }}>
        <div style={{ width: 76, height: 76, borderRadius: 38, background: "#C58F6E", margin: "56px auto 0" }} />
        <div style={{ fontFamily: SANS, fontSize: 26, color: "#EDEDF2", marginTop: 6 }}>Sis</div>
      </div>
      <div style={{ position: "absolute", top: 200, left: 0, right: 0, bottom: 0, overflow: "hidden" }}><Chat frame={frame} /></div>
      <div style={{ position: "absolute", left: 30, right: 30, bottom: 34, height: 80, borderRadius: 40, border: "2px solid #2E2E35", fontFamily: SANS, fontSize: 28, color: "#5C5C66", padding: "22px 30px" }}>Message</div>
    </div>
  </div>
);

const Clock: React.FC<{ text: string }> = ({ text }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: 70, textAlign: "center", fontFamily: MONO, fontSize: 40, letterSpacing: "0.2em", color: "#FFE3C8", textShadow: "0 0 20px #FFB57466" }}>{text}</div>
);

// ---------- cutaways ----------
const Signs: React.FC<{ frame: number }> = ({ frame }) => {
  const rows: [string, number][] = [["Headache that won't go away", L("S7").from], ["Changes in your vision", W("S7", "signs") - 2], ["Swelling of the face or hands", W("S7", "birth") - 4]];
  return (
    <>
      <Stand frame={frame} />
      <div style={{ position: "absolute", left: 110, top: 420, width: 860, background: C.paper, borderRadius: 14, padding: "54px 56px", transform: "rotate(-1.5deg)", boxShadow: "24px 36px 60px #00000088" }}>
        <div style={{ fontFamily: MONO, fontSize: 24, letterSpacing: "0.14em", color: C.muted }}>URGENT WARNING SIGNS · CDC</div>
        <div style={{ fontFamily: SERIF, fontSize: 60, color: C.ink, margin: "16px 0 26px" }}>Get care right away</div>
        {rows.map(([t, at]) => (
          <div key={t} style={{ display: "flex", alignItems: "center", gap: 24, padding: "22px 0", borderTop: "2px solid #E8E1D5", opacity: progress(frame, at, 8) }}>
            <div style={{ width: 48, height: 48, borderRadius: 24, background: C.red, color: "#fff", fontFamily: SANS, fontWeight: 800, fontSize: 32, textAlign: "center", lineHeight: "48px" }}>!</div>
            <div style={{ fontFamily: SANS, fontSize: 42, color: C.ink }}>{t}</div>
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1330, textAlign: "center", fontFamily: SERIF, fontSize: 80, color: "#FFFFFF", textShadow: "0 4px 24px #000000CC",
        opacity: progress(frame, W("S7", "call") - 4, 10) }}>Call. Now.</div>
    </>
  );
};

const Appointment: React.FC<{ frame: number }> = ({ frame }) => (
  <>
    <Stand frame={frame} />
    <div style={{ position: "absolute", left: 170, top: 560, width: 740, padding: "50px 56px", background: "#FFFFFF", borderRadius: 12, transform: "rotate(3deg)", boxShadow: "24px 36px 60px #00000088" }}>
      <div style={{ fontFamily: MONO, fontSize: 24, letterSpacing: "0.14em", color: C.muted }}>APPOINTMENT</div>
      <div style={{ fontFamily: SERIF, fontSize: 64, color: C.ink, marginTop: 12 }}>Postnatal check</div>
      <div style={{ fontFamily: SANS, fontSize: 40, color: C.ink, marginTop: 14 }}>6 weeks after birth</div>
      <div style={{ display: "flex", gap: 10, marginTop: 40 }}>
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} style={{ flex: 1, height: 90, borderRadius: 10, background: i === 1 ? C.red : i === 5 ? C.teal : "#ECE8E1", color: i === 1 || i === 5 ? "#fff" : C.muted,
            fontFamily: MONO, fontSize: 22, textAlign: "center", lineHeight: "90px" }}>{i === 1 ? "NOW" : `W${i + 1}`}</div>
        ))}
      </div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1240, textAlign: "center", fontFamily: SERIF, fontSize: 72, color: "#FFFFFF", textShadow: "0 4px 24px #000000CC",
      opacity: progress(frame, W("S8", "five") - 4, 10) }}>Five more weeks.</div>
  </>
);

const Study: React.FC<{ frame: number }> = ({ frame }) => {
  const segs: [string, number, string][] = [["Pregnancy", 31.3, "#CFC8BA"], ["Birth day", 16.9, "#CFC8BA"], ["Days 1-6", 18.6, "#CFC8BA"], ["Week 1 to year 1", 33.1, C.red]];
  const third = W("S10", "three") - 4;
  const prev = W("S10", "preventable") - 6;
  return (
    <>
      <Stand frame={frame} />
      <div style={{ position: "absolute", left: 90, top: 330, width: 900, height: 1240, background: C.paper, borderRadius: 12, padding: "64px 60px", transform: "rotate(1deg)", boxShadow: "24px 36px 60px #00000088" }}>
        <div style={{ fontFamily: MONO, fontSize: 24, letterSpacing: "0.14em", color: C.muted }}>MMWR · 2019 · US DATA</div>
        <div style={{ fontFamily: SERIF, fontSize: 52, lineHeight: 1.12, color: C.ink, marginTop: 16 }}>When pregnancy-related deaths happened</div>
        <div style={{ position: "relative", height: 110, marginTop: 60, display: "flex", borderRadius: 12, overflow: "hidden" }}>
          {segs.map(([n, v, c], i) => { return <div key={n} style={{ width: `${v}%`, background: c, opacity: progress(frame, L("S10").from + i * 8, 8), borderRight: "4px solid #FBF8F2" }} />; })}
        </div>
        <div style={{ display: "flex", fontFamily: SANS, fontSize: 24, color: C.muted, marginTop: 10 }}>
          {segs.map(([n, v]) => <div key={n} style={{ width: `${v}%` }}>{n}</div>)}
        </div>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 110, color: C.red, marginTop: 70, opacity: progress(frame, third, 8) }}>1 in 3</div>
        <div style={{ fontFamily: SANS, fontSize: 40, color: C.ink, opacity: progress(frame, third, 8) }}>a week or more after the birth</div>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 110, color: C.teal, marginTop: 60, opacity: progress(frame, prev, 8) }}>3 in 5</div>
        <div style={{ fontFamily: SANS, fontSize: 40, color: C.ink, opacity: progress(frame, prev, 8) }}>judged preventable</div>
        <div style={{ fontFamily: MONO, fontSize: 20, color: C.muted, marginTop: 50 }}>Petersen et al., MMWR 2019 · timing: 2011-2015 · preventability: 13 states, 2013-2017</div>
      </div>
    </>
  );
};

const Weeks: React.FC<{ frame: number }> = ({ frame }) => {
  const at = L("S12").from;
  return (
    <>
      <Stand frame={frame} morning={1} />
      {/* hospital wristband */}
      <div style={{ position: "absolute", left: 180, top: 380, width: 720, height: 110, borderRadius: 55, background: "#F2F5F8", boxShadow: "14px 20px 30px #00000044", transform: "rotate(-6deg)" }}>
        <div style={{ position: "absolute", left: 60, top: 28, width: 340, height: 54, borderRadius: 8, background: "#FFFFFF", fontFamily: MONO, fontSize: 22, color: C.muted, padding: "14px 18px" }}>MATERNITY · ADMITTED</div>
      </div>
      <div style={{ position: "absolute", left: 90, top: 700, width: 900, display: "flex", gap: 14 }}>
        {Array.from({ length: 6 }).map((_, i) => {
          const p = progress(frame, W("S12", "checking") - 10 + i * 5, 8);
          return (
            <div key={i} style={{ flex: 1, height: 300, borderRadius: 16, background: "#FFFFFFE6", boxShadow: "10px 16px 24px #00000033", padding: "20px 0", textAlign: "center" }}>
              <div style={{ fontFamily: MONO, fontSize: 24, color: C.muted }}>WEEK {i + 1}</div>
              <div style={{ width: 70, height: 70, borderRadius: 35, margin: "60px auto 0", background: C.teal, opacity: p, transform: `scale(${0.6 + 0.4 * p})`, color: "#fff", fontSize: 40, lineHeight: "70px", fontFamily: SANS }}>✓</div>
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 90, right: 90, top: 1100, height: 300, background: "#FBF8F2", borderRadius: 14, boxShadow: "14px 20px 30px #00000033", opacity: progress(frame, at, 12) }} />
      <div style={{ position: "absolute", left: 60, right: 60, top: 1140, textAlign: "center", fontFamily: SERIF, fontSize: 76, lineHeight: 1.15, color: "#1C1C22", opacity: progress(frame, at, 12) }}>Someone checking in.</div>
      <div style={{ position: "absolute", left: 60, right: 60, top: 1260, textAlign: "center", fontFamily: SERIF, fontSize: 76, color: C.red, opacity: progress(frame, W("S12", "not") - 4, 12) }}>Not just at six weeks.</div>
    </>
  );
};

const cutaway = (f: number): React.ReactNode | null => {
  if (f >= W("S7", "warning") - 6 && f < L("S8").from) return <Signs frame={f} />;
  if (f >= L("S8").from && f < L("S9").from) return <Appointment frame={f} />;
  if (f >= L("S10").from - 2 && f < L("S11").from) return <Study frame={f} />;
  if (f >= L("S12").from - 2) return <Weeks frame={f} />;
  return null;
};

export const DayNine: React.FC = () => {
  const f = useCurrentFrame();
  const cut = cutaway(f);
  const morning = f >= L("S11").from - 4 ? progress(f, L("S11").from - 4, 20) : 0;
  const push = 1 + Math.min(1, f / NINE_DURATION) * 0.06;
  return (
    <AbsoluteFill style={{ background: C.wood }}>
      <Graded warmth={0.02} contrast={1.04} brightness={1.0}>
        <AbsoluteFill style={{ transform: `scale(${push})`, transformOrigin: "50% 55%" }}>
          {cut ? cut : (<><Stand frame={f} morning={morning} /><Phone frame={f} /><Clock text={morning > 0 ? "07:40" : "03:12"} /></>)}
        </AbsoluteFill>
      </Graded>
      <CinemaGrade haze={0.02} grain={0.06} vignette={0.32} glow="#FFB574" />
      <AbsoluteFill style={{ background: "#0B0E12", opacity: progress(f, NINE_DURATION - 26, 24) }} />
      <VoiceOver take={TAKE} volume={1.2} />
      <Audio src={staticFile("music/2026-12-23-day-nine.mp3")} volume={(fr) => {
        const near = LINES.some((l) => fr >= l.from - 6 && fr <= l.to + 8);
        return (near ? 0.12 : 0.22) * Math.min(1, fr / 20) * Math.min(1, (NINE_DURATION - fr) / 30);
      }} />
    </AbsoluteFill>
  );
};

export const NINE_COVER = 520;

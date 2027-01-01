import type React from "react";
import { DemoReel, DEMO_DURATION } from "./demo/Reel";
import { Ep01ForgottenPlan, EP01_COVER, EP01_DURATION } from "./ep01-forgotten-plan/Reel";
import { MidnightQuestion, MIDNIGHT_COVER, MIDNIGHT_DURATION } from "./2026-10-26-midnight-question/Reel";
import { ScribeEvening, SCRIBE_COVER, SCRIBE_DURATION } from "./2026-10-28-scribe-evening/Reel";
import { MonitorNotPlan, MONITOR_COVER, MONITOR_DURATION } from "./2026-10-30-monitor-not-plan/Reel";
import { Ep02AlertNobodyOwned, EP02_COVER, EP02_DURATION } from "./ep02-alert-nobody-owned/Reel";
import { Ep02Soft, EP02_SOFT_COVER, EP02_SOFT_DURATION } from "./ep02-soft/Reel";
import { WhoComesBack, WHO_BACK_COVER, WHO_BACK_DURATION } from "./2026-10-31-who-comes-back/Reel";
import { S1E4Dark, S1E4_COVER, S1E4_DURATION } from "../edits/s1e4-dark/Reel";
import { TheGardener, GARDENER_COVER, GARDENER_DURATION } from "./2026-11-02-the-gardener/Reel";
import { SevenDoctors, SEVEN_COVER, SEVEN_DURATION } from "./2026-11-04-seven-doctors/Reel";
import { CallFromApril, APRIL_COVER, APRIL_DURATION } from "./2026-11-06-the-call-from-april/Reel";
import { AllFineIThink, FINE_COVER, FINE_DURATION } from "./2026-11-09-all-fine-i-think/Reel";
import { TheLighthouse, LIGHTHOUSE_COVER, LIGHTHOUSE_DURATION } from "./2026-11-11-the-lighthouse/Reel";
import { WhyAreYouHere, WHY_COVER, WHY_DURATION } from "./2026-11-13-why-are-you-here/Reel";
import { AsBelowSoAbove, ABOVE_COVER, ABOVE_DURATION } from "./2026-11-13-as-below-so-above/Reel";
import { ThePeak, PEAK_COVER, PEAK_DURATION } from "./2026-11-15-the-peak/Reel";
import { OnePercent, ONE_COVER, ONE_DURATION } from "./2026-11-16-one-percent/Reel";
import { FullPillBox, PILLBOX_COVER, PILLBOX_DURATION } from "./2026-11-18-the-full-pill-box/Reel";
import { TheChair, CHAIR_COVER, CHAIR_DURATION } from "./2026-11-27-the-chair/Reel";
import { TheBarometer, BARO_COVER, BARO_DURATION } from "./2026-11-30-the-barometer/Reel";
import { The27HourDay, DAY27_COVER, DAY27_DURATION } from "./2026-12-02-the-27-hour-day/Reel";
import { SixPagesReel, SIX_COVER, SIX_DURATION } from "./2026-12-04-six-pages/Reel";
import { TheRadioRoom, RADIO_COVER, RADIO_DURATION } from "./2026-12-07-the-radio-room/Reel";
import { ThePianoTuner, PIANO_COVER, PIANO_DURATION } from "./2026-12-09-the-piano-tuner/Reel";
import { TheWatchNoticed, WATCH_COVER, WATCH_DURATION } from "./2026-12-11-the-watch-noticed/Reel";
import { ThreeLists, LISTS_COVER, LISTS_DURATION } from "./2026-12-14-three-lists/Reel";
import { TheGround, GROUND_COVER, GROUND_DURATION } from "./2026-12-16-the-ground/Reel";
import { TheShepherd, SHEP_COVER, SHEP_DURATION } from "./2026-12-18-the-shepherd/Reel";
import { PerfectAtTheVisit, PATV_COVER, PATV_DURATION } from "./2026-12-21-perfect-at-the-visit/Reel";
import { DayNine, NINE_COVER, NINE_DURATION } from "./2026-12-23-day-nine/Reel";
import { TheStormCone, CONE_COVER, CONE_DURATION } from "./2026-12-25-the-storm-cone/Reel";
import { TheBeekeeper, BEE_COVER, BEE_DURATION } from "./2026-12-28-the-beekeeper/Reel";
import { RoundTrip, TRIP_COVER, TRIP_DURATION } from "./2026-12-30-round-trip/Reel";
import { SheDidntAsk, ASK_COVER, ASK_DURATION } from "./2027-01-01-she-didnt-ask/Reel";
import { LookUp, LOOKUP_COVER, LOOKUP_DURATION } from "./2026-11-19-look-up/Reel";
import { TheClockmaker, CLOCK_COVER, CLOCK_DURATION } from "./2026-11-20-the-clockmaker/Reel";
import { ResultsAreReady, RESULTS_COVER, RESULTS_DURATION } from "./2026-11-23-results-are-ready/Reel";
import { TheChecklist, CHECKLIST_COVER, CHECKLIST_DURATION } from "./2026-11-25-the-checklist/Reel";
import { SeriesDemoReel, SERIES_DEMO_COVER, SERIES_DEMO_DURATION } from "./series-demo/Reel";

export type ReelEntry = {
  readonly id: string;
  readonly component: React.FC;
  readonly durationInFrames: number;
  /** Frame used as the grid cover (`<id>-cover` still). Pick a frame where the hook headline is fully on screen. */
  readonly coverFrame?: number;
};

// The animator agent appends one line per new reel.
export const REELS: readonly ReelEntry[] = [
  { id: "demo", component: DemoReel, durationInFrames: DEMO_DURATION, coverFrame: 75 },
  { id: "series-demo", component: SeriesDemoReel, durationInFrames: SERIES_DEMO_DURATION, coverFrame: SERIES_DEMO_COVER },
  { id: "ep01-forgotten-plan", component: Ep01ForgottenPlan, durationInFrames: EP01_DURATION, coverFrame: EP01_COVER },
  { id: "2026-10-26-midnight-question", component: MidnightQuestion, durationInFrames: MIDNIGHT_DURATION, coverFrame: MIDNIGHT_COVER },
  { id: "2026-10-28-scribe-evening", component: ScribeEvening, durationInFrames: SCRIBE_DURATION, coverFrame: SCRIBE_COVER },
  { id: "2026-10-30-monitor-not-plan", component: MonitorNotPlan, durationInFrames: MONITOR_DURATION, coverFrame: MONITOR_COVER },
  { id: "ep02-alert-nobody-owned", component: Ep02AlertNobodyOwned, durationInFrames: EP02_DURATION, coverFrame: EP02_COVER },
  { id: "ep02-soft", component: Ep02Soft, durationInFrames: EP02_SOFT_DURATION, coverFrame: EP02_SOFT_COVER },
  { id: "2026-10-31-who-comes-back", component: WhoComesBack, durationInFrames: WHO_BACK_DURATION, coverFrame: WHO_BACK_COVER },
  { id: "2026-11-02-the-gardener", component: TheGardener, durationInFrames: GARDENER_DURATION, coverFrame: GARDENER_COVER },
  { id: "2026-11-04-seven-doctors", component: SevenDoctors, durationInFrames: SEVEN_DURATION, coverFrame: SEVEN_COVER },
  { id: "2026-11-06-the-call-from-april", component: CallFromApril, durationInFrames: APRIL_DURATION, coverFrame: APRIL_COVER },
  { id: "2026-11-09-all-fine-i-think", component: AllFineIThink, durationInFrames: FINE_DURATION, coverFrame: FINE_COVER },
  { id: "2026-11-11-the-lighthouse", component: TheLighthouse, durationInFrames: LIGHTHOUSE_DURATION, coverFrame: LIGHTHOUSE_COVER },
  { id: "2026-11-13-why-are-you-here", component: WhyAreYouHere, durationInFrames: WHY_DURATION, coverFrame: WHY_COVER },
  { id: "2026-11-13-as-below-so-above", component: AsBelowSoAbove, durationInFrames: ABOVE_DURATION, coverFrame: ABOVE_COVER },
  { id: "2026-11-15-the-peak", component: ThePeak, durationInFrames: PEAK_DURATION, coverFrame: PEAK_COVER },
  { id: "2026-11-16-one-percent", component: OnePercent, durationInFrames: ONE_DURATION, coverFrame: ONE_COVER },
  { id: "2026-11-18-the-full-pill-box", component: FullPillBox, durationInFrames: PILLBOX_DURATION, coverFrame: PILLBOX_COVER },
  { id: "2026-11-27-the-chair", component: TheChair, durationInFrames: CHAIR_DURATION, coverFrame: CHAIR_COVER },
  { id: "2026-11-30-the-barometer", component: TheBarometer, durationInFrames: BARO_DURATION, coverFrame: BARO_COVER },
  { id: "2026-12-02-the-27-hour-day", component: The27HourDay, durationInFrames: DAY27_DURATION, coverFrame: DAY27_COVER },
  { id: "2026-12-04-six-pages", component: SixPagesReel, durationInFrames: SIX_DURATION, coverFrame: SIX_COVER },
  { id: "2026-12-07-the-radio-room", component: TheRadioRoom, durationInFrames: RADIO_DURATION, coverFrame: RADIO_COVER },
  { id: "2026-12-09-the-piano-tuner", component: ThePianoTuner, durationInFrames: PIANO_DURATION, coverFrame: PIANO_COVER },
  { id: "2026-12-11-the-watch-noticed", component: TheWatchNoticed, durationInFrames: WATCH_DURATION, coverFrame: WATCH_COVER },
  { id: "2026-12-14-three-lists", component: ThreeLists, durationInFrames: LISTS_DURATION, coverFrame: LISTS_COVER },
  { id: "2026-12-16-the-ground", component: TheGround, durationInFrames: GROUND_DURATION, coverFrame: GROUND_COVER },
  { id: "2026-12-18-the-shepherd", component: TheShepherd, durationInFrames: SHEP_DURATION, coverFrame: SHEP_COVER },
  { id: "2026-12-21-perfect-at-the-visit", component: PerfectAtTheVisit, durationInFrames: PATV_DURATION, coverFrame: PATV_COVER },
  { id: "2026-12-23-day-nine", component: DayNine, durationInFrames: NINE_DURATION, coverFrame: NINE_COVER },
  { id: "2026-12-25-the-storm-cone", component: TheStormCone, durationInFrames: CONE_DURATION, coverFrame: CONE_COVER },
  { id: "2026-12-28-the-beekeeper", component: TheBeekeeper, durationInFrames: BEE_DURATION, coverFrame: BEE_COVER },
  { id: "2026-12-30-round-trip", component: RoundTrip, durationInFrames: TRIP_DURATION, coverFrame: TRIP_COVER },
  { id: "2027-01-01-she-didnt-ask", component: SheDidntAsk, durationInFrames: ASK_DURATION, coverFrame: ASK_COVER },
  { id: "2026-11-19-look-up", component: LookUp, durationInFrames: LOOKUP_DURATION, coverFrame: LOOKUP_COVER },
  { id: "2026-11-20-the-clockmaker", component: TheClockmaker, durationInFrames: CLOCK_DURATION, coverFrame: CLOCK_COVER },
  { id: "2026-11-23-results-are-ready", component: ResultsAreReady, durationInFrames: RESULTS_DURATION, coverFrame: RESULTS_COVER },
  { id: "2026-11-25-the-checklist", component: TheChecklist, durationInFrames: CHECKLIST_DURATION, coverFrame: CHECKLIST_COVER },
  { id: "nvidia-s1e4-dark", component: S1E4Dark, durationInFrames: S1E4_DURATION, coverFrame: S1E4_COVER },
];

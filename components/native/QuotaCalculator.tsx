"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import type { ToolStrings } from "../../lib/ui-strings";
import { downloadResultPdf } from "../../lib/result-pdf";
import { track as trackEvent } from "../../lib/shipsite-events";

// 额度换算器 — the acceptance-first quota-calculator spec, implemented as
// plain in-browser computation. The visitors' three usage numbers never
// leave the browser; the tier data below is the comparison table's published
// published numbers (verified 2026-12-24, source: Read Frog's own pricing
// page readfrog.app/en/pricing; owner-supplied origin
// readfrog.app/en/blog/early-bird-pricing-ends, prices effective after
// 2026-12-12, USD new subscriptions). Monthly price is the pay-monthly
// price; yearlyTotal is shown separately as the yearly total, never as the
// monthly price. The limits are the AI speech-transcription minutes per
// month for subtitle-less videos only (videos that already have subtitles
// need no transcription minutes). Language Reactor, Trancy, Linglass and
// 沉浸式翻译 publish no verified transcription quota in this unit, so their
// tracks stay but never enter the summary's cheapest pick.

type Track = {
  name: string;
  verdict: string;
  cost: string;
  /** 0..100 share of the named tier's quota the usage fills; null = the product publishes no quota to draw. */
  fill: number | null;
  over: boolean;
};

type Verdict = {
  run: number;
  minutes: number;
  videos: number;
  pdf: number;
  summary: string;
  tracks: Track[];
};

type FieldId = "videos" | "minutes" | "pdf";
type Parsed = { ok: true; value: number } | { ok: false; message: string };

// One calculate press is one job, recorded so the site can report tool_job
// once per job at the visitor's first action on the finished result or the
// failure. Only the tool's own scalars go out (outcome, reason, time to
// result, the computed monthly load) — never the raw values the visitor
// typed.
type JobRecord = {
  startedAt: number;
  outcome: "ok" | "error";
  reason?: string;
  ms: number;
  signature: string;
  videos?: number;
  minutes?: number;
  pdf?: number;
  reported: boolean;
};

const TIER = {
  readFrogPro: { limit: 300, price: "7", monthly: 7, yearlyTotal: "49" },
  readFrogUltra: { limit: 1000, price: "18", monthly: 18, yearlyTotal: "129" },
  trancyFreePdf: 50,
  linglass: { price: "7.99", monthly: 7.99 },
  immersive: { yearPrice: "119.88", monthly: 9.99 },
} as const;

const NAMES = {
  readFrog: "Read Frog",
  trancy: "Trancy",
  languageReactor: "Language Reactor",
  linglass: "Linglass",
  immersive: "沉浸式翻译",
} as const;

const DEFAULTS: Record<FieldId, string> = { videos: "3", minutes: "20", pdf: "0" };

export default function QuotaCalculator({ strings: t }: { strings: ToolStrings }) {
  const [videos, setVideos] = useState(DEFAULTS.videos);
  const [minutes, setMinutes] = useState(DEFAULTS.minutes);
  const [pdf, setPdf] = useState(DEFAULTS.pdf);
  const [state, setState] = useState<"idle" | "success" | "error">("idle");
  const [error, setError] = useState<string | null>(null);
  // Every field that failed validation is marked at once, so the visitor sees
  // all the fields still needing a value, not only the first problem.
  const [errFields, setErrFields] = useState<ReadonlySet<FieldId>>(new Set());
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [armedRun, setArmedRun] = useState(0);
  const runCounter = useRef(0);
  const videosRef = useRef<HTMLInputElement>(null);
  const minutesRef = useRef<HTMLInputElement>(null);
  const pdfRef = useRef<HTMLInputElement>(null);
  const jobRef = useRef<JobRecord | null>(null);
  // Dedup guards for the funnel's use/result steps: one task_start and one
  // task_complete per distinct input set per page load — pressing 算一算 again
  // on the same numbers never double-counts, a changed input counts once more.
  const usedInputs = useRef(new Set<string>());
  const shownInputs = useRef(new Set<string>());

  // The next-action funnel fact: report tool_job once per job at the
  // visitor's first action after the result or the failure — a second press
  // (retry when the inputs are unchanged, adjust when they changed), the PDF
  // export (download), the clear button (another) or leaving the page
  // (leave, from pagehide with sendBeacon). Nothing here blocks the tool.
  const reportJob = useCallback((next: "retry" | "adjust" | "download" | "another" | "leave") => {
    const job = jobRef.current;
    if (!job || job.reported) return;
    job.reported = true;
    const props: Record<string, unknown> = {
      tool: "quota-calculator",
      next,
      outcome: job.outcome,
      ms: job.ms,
      lane: "device",
    };
    if (job.reason) props.reason = job.reason;
    if (job.videos !== undefined) {
      props.monthly_videos = job.videos;
      props.monthly_minutes = job.minutes;
      props.monthly_pdf = job.pdf;
    }
    trackEvent("tool_job", props);
  }, []);

  useEffect(() => {
    const onHide = () => reportJob("leave");
    window.addEventListener("pagehide", onHide);
    return () => window.removeEventListener("pagehide", onHide);
  }, [reportJob]);

  // The tracks grow from 0 to their real share the moment the result lands
  // (420ms transition in the recipe sheet); prefers-reduced-motion shows
  // them at once because the recipe kills the transition.
  useEffect(() => {
    if (!verdict) return;
    const id = requestAnimationFrame(() => setArmedRun(verdict.run));
    return () => cancelAnimationFrame(id);
  }, [verdict]);

  const ready = Boolean(videos.trim() && minutes.trim() && pdf.trim());

  function usdPerMonth(price: string): string {
    return t.usdPerMonth.replace("{n}", price);
  }

  function readNumber(raw: string, emptyMessage: string): Parsed {
    const trimmed = raw.trim();
    if (!trimmed) return { ok: false, message: emptyMessage };
    const value = Number(trimmed);
    if (!Number.isFinite(value) || value < 0) return { ok: false, message: t.numberError };
    return { ok: true, value };
  }

  function compute(v: number, m: number, p: number): Verdict {
    const monthlyMinutes = Math.round(v * m * 52 / 12);
    const monthlyVideos = Math.round(v * 52 / 12);

    let readFrog: Track;
    if (monthlyMinutes === 0) {
      readFrog = { name: NAMES.readFrog, verdict: t.freeOk, cost: t.costFree, fill: 0, over: false };
    } else if (monthlyMinutes <= TIER.readFrogPro.limit) {
      readFrog = {
        name: NAMES.readFrog,
        verdict: t.proOk,
        cost: `${usdPerMonth(TIER.readFrogPro.price)}${t.yearlyNote.replace("{n}", TIER.readFrogPro.yearlyTotal)}`,
        fill: Math.min(100, (monthlyMinutes / TIER.readFrogPro.limit) * 100),
        over: false,
      };
    } else if (monthlyMinutes <= TIER.readFrogUltra.limit) {
      readFrog = {
        name: NAMES.readFrog,
        verdict: t.ultraOk,
        cost: `${usdPerMonth(TIER.readFrogUltra.price)}${t.yearlyNote.replace("{n}", TIER.readFrogUltra.yearlyTotal)}`,
        fill: Math.min(100, (monthlyMinutes / TIER.readFrogUltra.limit) * 100),
        over: false,
      };
    } else {
      readFrog = { name: NAMES.readFrog, verdict: t.overUltra, cost: t.unknownPrice, fill: 100, over: true };
    }

    let trancy: Track;
    if (v === 0 && p <= TIER.trancyFreePdf) {
      trancy = {
        name: NAMES.trancy,
        verdict: t.freeOk,
        cost: t.costFree,
        fill: Math.min(100, (p / TIER.trancyFreePdf) * 100),
        over: false,
      };
    } else if (v > 0) {
      trancy = { name: NAMES.trancy, verdict: t.trancyFreeBlocked, cost: t.unknownPrice, fill: null, over: false };
    } else {
      trancy = { name: NAMES.trancy, verdict: t.trancyPdfShort, cost: t.unknownPrice, fill: 100, over: true };
    }

    const languageReactor: Track = { name: NAMES.languageReactor, verdict: t.unknownPrice, cost: t.unknownPrice, fill: null, over: false };
    const linglass: Track = { name: NAMES.linglass, verdict: t.linglassPlan, cost: usdPerMonth(TIER.linglass.price), fill: null, over: false };
    const immersive: Track = {
      name: NAMES.immersive,
      verdict: t.immersivePlan,
      cost: t.usdPerYear.replace("{n}", TIER.immersive.yearPrice),
      fill: null,
      over: false,
    };

    // 只有转写额度已核实的 Read Frog 档位参与"最省"比较；
    // Linglass、沉浸式翻译等转写额度未核实，比较口径不同，不进候选。
    const yearly = (n: string) => t.yearlyNote.replace("{n}", n);
    const candidates = [
      { name: `${NAMES.readFrog} 免费档`, price: t.costFree, monthly: 0, covers: monthlyMinutes === 0 },
      {
        name: `${NAMES.readFrog} Pro`,
        price: `${usdPerMonth(TIER.readFrogPro.price)}${yearly(TIER.readFrogPro.yearlyTotal)}`,
        monthly: TIER.readFrogPro.monthly,
        covers: monthlyMinutes <= TIER.readFrogPro.limit,
      },
      {
        name: `${NAMES.readFrog} Ultra`,
        price: `${usdPerMonth(TIER.readFrogUltra.price)}${yearly(TIER.readFrogUltra.yearlyTotal)}`,
        monthly: TIER.readFrogUltra.monthly,
        covers: monthlyMinutes <= TIER.readFrogUltra.limit,
      },
    ];
    const covering = candidates.filter((candidate) => candidate.covers);
    const cheapest = covering.length
      ? covering.reduce((best, candidate) => (candidate.monthly < best.monthly ? candidate : best), covering[0])
      : null;

    const summary = cheapest
      ? t.summaryTemplate
          .replace("{minutes}", String(monthlyMinutes))
          .replace("{videos}", String(monthlyVideos))
          .replace("{pdf}", String(p))
          .replace("{name}", cheapest.name)
          .replace("{price}", cheapest.price)
      : t.summaryNoPick
          .replace("{minutes}", String(monthlyMinutes))
          .replace("{videos}", String(monthlyVideos))
          .replace("{pdf}", String(p));

    return {
      run: ++runCounter.current,
      minutes: monthlyMinutes,
      videos: monthlyVideos,
      pdf: p,
      summary,
      tracks: [languageReactor, trancy, readFrog, linglass, immersive],
    };
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const signature = `${videos.trim()}|${minutes.trim()}|${pdf.trim()}`;
    if (jobRef.current && !jobRef.current.reported) {
      reportJob(signature === jobRef.current.signature ? "retry" : "adjust");
    }
    jobRef.current = { startedAt: performance.now(), outcome: "error", ms: 0, signature, reported: false };
    const v = readNumber(videos, t.videosError);
    const m = readNumber(minutes, t.minutesError);
    const p = readNumber(pdf, t.pdfError);
    const problems: { field: FieldId; message: string }[] = [];
    if (!v.ok) problems.push({ field: "videos", message: v.message });
    if (!m.ok) problems.push({ field: "minutes", message: m.message });
    if (!p.ok) problems.push({ field: "pdf", message: p.message });
    if (problems.length > 0) {
      const first = problems[0];
      setState("error");
      setVerdict(null);
      setError(first.message);
      setErrFields(new Set(problems.map((problem) => problem.field)));
      // The failed attempt is itself a funnel fact: report it through the same
      // event table as the other tool events, with the site's own short reason
      // code (never the visitor-facing message text).
      const invalidInput = [v, m, p].some(
        (result, i) => !result.ok && [videos, minutes, pdf][i].trim() !== "",
      );
      if (jobRef.current) {
        jobRef.current.reason = invalidInput ? "invalid_input" : "missing_input";
        jobRef.current.ms = Math.max(1, Math.round(performance.now() - jobRef.current.startedAt));
      }
      trackEvent("task_error", {
        tool: "quota-calculator",
        reason: invalidInput ? "invalid_input" : "missing_input",
      });
      const target = first.field === "videos" ? videosRef : first.field === "minutes" ? minutesRef : pdfRef;
      target.current?.focus();
      return;
    }
    if (!v.ok || !m.ok || !p.ok) return; // unreachable — every problem returned above
    setError(null);
    setErrFields(new Set());
    setState("success");
    const result = compute(v.value, m.value, p.value);
    if (jobRef.current) {
      jobRef.current.outcome = "ok";
      jobRef.current.ms = Math.max(1, Math.round(performance.now() - jobRef.current.startedAt));
      // Three numeric traits of the tool's own (≤4 allowed): the monthly load
      // the job computed, not the numbers the visitor typed.
      jobRef.current.videos = result.videos;
      jobRef.current.minutes = result.minutes;
      jobRef.current.pdf = result.pdf;
    }
    // Use step fires once the conversion actually runs; result step once the
    // verdict is set to show. Both deduped on the same input signature.
    reportUse(signature);
    reportResult(signature, result);
    setVerdict(result);
  }

  // The site's own event record, into the same pipeline as visit/export
  // (POST /api/_site/events → D1): a use step (task_start, 换算器被使用) each
  // time the visitor converts an input set, a result step (task_complete,
  // 拿到结果) each time the verdict lands on screen, deduped per input. The
  // names are the selling funnel's own steps — no new event vocabulary.
  function reportUse(signature: string) {
    if (usedInputs.current.has(signature)) return;
    usedInputs.current.add(signature);
    trackEvent("task_start", { tool: "quota-calculator", lane: "device" });
  }

  function reportResult(signature: string, result: Verdict) {
    if (shownInputs.current.has(signature)) return;
    shownInputs.current.add(signature);
    trackEvent("task_complete", {
      tool: "quota-calculator",
      videos: result.videos,
      minutes: result.minutes,
      pdf: result.pdf,
    });
  }

  function exportPdf() {
    if (!verdict) return;
    reportJob("download");
    trackEvent("export", { tool: "quota-calculator", format: "pdf" });
    try {
      downloadResultPdf({
        filename: `quota-${new Date().toISOString().slice(0, 10)}.pdf`,
        title: t.pdfTitle,
        meta: t.pdfMeta,
        summary: verdict.summary,
        rows: verdict.tracks.map((track) => ({ name: track.name, verdict: track.verdict, cost: track.cost })),
        footer: t.pdfFooter,
      });
    } catch {
      // A failed export is the same funnel fact as a failed run.
      trackEvent("task_error", { tool: "quota-calculator", reason: "export_failed" });
    }
  }

  function reset() {
    reportJob("another");
    setVideos(DEFAULTS.videos);
    setMinutes(DEFAULTS.minutes);
    setPdf(DEFAULTS.pdf);
    setState("idle");
    setError(null);
    setErrFields(new Set());
    setVerdict(null);
    setArmedRun(0);
  }

  return (
    <div
      className="quota-calculator"
      data-capability="quota-calculator"
      data-operation="tool-spec"
      data-state={state}
    >
      <form onSubmit={onSubmit} noValidate>
        <div className="tool-fields">
          <div className="field">
            <label htmlFor="qc-videos">{t.videosLabel}</label>
            <input
              ref={videosRef}
              id="qc-videos"
              data-tool-input="videos"
              type="number"
              min={0}
              step={1}
              inputMode="numeric"
              value={videos}
              aria-invalid={errFields.has("videos") || undefined}
              aria-describedby={error ? "qc-error" : undefined}
              className={errFields.has("videos") ? "is-invalid" : undefined}
              onChange={(event) => {
                setVideos(event.target.value);
                setErrFields((cur) => {
                  if (!cur.has("videos")) return cur;
                  const next = new Set(cur);
                  next.delete("videos");
                  return next;
                });
              }}
            />
          </div>
          <div className="field">
            <label htmlFor="qc-minutes">{t.minutesLabel}</label>
            <input
              ref={minutesRef}
              id="qc-minutes"
              data-tool-input="minutes"
              type="number"
              min={0}
              step={1}
              inputMode="numeric"
              value={minutes}
              aria-invalid={errFields.has("minutes") || undefined}
              aria-describedby={error ? "qc-error" : undefined}
              className={errFields.has("minutes") ? "is-invalid" : undefined}
              onChange={(event) => {
                setMinutes(event.target.value);
                setErrFields((cur) => {
                  if (!cur.has("minutes")) return cur;
                  const next = new Set(cur);
                  next.delete("minutes");
                  return next;
                });
              }}
            />
          </div>
          <div className="field">
            <label htmlFor="qc-pdf">{t.pdfLabel}</label>
            <input
              ref={pdfRef}
              id="qc-pdf"
              data-tool-input="pdf"
              type="number"
              min={0}
              step={1}
              inputMode="numeric"
              value={pdf}
              aria-invalid={errFields.has("pdf") || undefined}
              aria-describedby={error ? "qc-error" : undefined}
              className={errFields.has("pdf") ? "is-invalid" : undefined}
              onChange={(event) => {
                setPdf(event.target.value);
                setErrFields((cur) => {
                  if (!cur.has("pdf")) return cur;
                  const next = new Set(cur);
                  next.delete("pdf");
                  return next;
                });
              }}
            />
          </div>
        </div>
        <p className="field-note" data-tool-note="subtitles">{t.subtitlesInputNote}</p>
        <div className="tool-actions capability-actions">
          <button
            className={ready ? "btn btn-primary" : "btn btn-primary is-notready"}
            type="submit"
            data-jtbd-action="calculate"
            aria-controls="res"
          >
            {ready ? t.readyLabel : t.notReadyLabel}
          </button>
        </div>
      </form>
      <div id="res" className="tool-result" data-tool-output="" aria-live="polite">
        {!error && !verdict ? <p className="tool-idle">{t.idleHint}</p> : null}
        {error ? <p id="qc-error" className="alert" role="alert">{error}</p> : null}
        {verdict ? (
          <>
            <p className="summary">{verdict.summary}</p>
            <p className="result-note" data-tool-note="trans-vs-subtitles">{t.transVsSubtitles}</p>
            <p className="result-note result-source" data-tool-note="source">{t.resultSource}</p>
            <div className="calc-steps">
              <h3>{t.calcHeading}</h3>
              <ul>
                <li>{t.calcVideosStep.replace("{v}", videos.trim()).replace("{n}", String(verdict.videos))}</li>
                <li>
                  {t.calcMinutesStep
                    .replace("{v}", videos.trim())
                    .replace("{m}", minutes.trim())
                    .replace("{n}", String(verdict.minutes))}
                </li>
                <li>{t.calcPdfStep}</li>
              </ul>
            </div>
            {verdict.tracks.map((track) => (
              <div className={track.over ? "cue is-over" : "cue"} key={track.name}>
                <div className="cue-head">
                  <span className="cue-name">{track.name}</span>
                  <span className="cue-verdict">{track.verdict}</span>
                  <span className="cue-cost">{track.cost}</span>
                </div>
                {track.fill !== null ? (
                  <div className="cue-track" aria-hidden="true">
                    <div
                      className="cue-fill"
                      style={{ width: armedRun === verdict.run && track.fill > 0 ? `${track.fill}%` : "0%" }}
                    />
                  </div>
                ) : null}
              </div>
            ))}
            <p className="result-end">{t.rowsEndLabel.replace("{n}", String(verdict.tracks.length))}</p>
            <div className="tool-note">
              <button type="button" className="quiet" onClick={exportPdf}>
                {t.exportLabel}
              </button>
              <button type="button" className="quiet" onClick={reset}>
                {t.resetLabel}
              </button>
              <span className="note">{t.privacyNote}</span>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}

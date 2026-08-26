import React, { useState } from "react";
import { Bold, Italic, Underline, Sparkles, Eye, Download, FlaskConical, ScanLine, Activity } from "lucide-react";
import { LabBadge } from "./ui-kit";
import { useEhrStore } from "../store/useEhrStore";

/* ---- Patient banner ---------------------------------------------- */

function Vital({ label, value, unit }: { label: string; value: string; unit?: string }) {
  return (
    <div className="flex flex-col">
      <span className="text-[10px] font-medium uppercase tracking-wider text-ink-subtle">
        {label}
      </span>
      <span className="text-sm font-semibold tabular-nums text-ink">
        {value}
        {unit && <span className="ml-0.5 text-xs font-medium text-ink-muted">{unit}</span>}
      </span>
    </div>
  );
}

function PatientBanner() {
  const patientId = useEhrStore((s) => s.patientId);
  return (
    <section className="rounded-xl border border-hairline bg-canvas px-4 py-3.5">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="inline-flex size-10 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
            JP
          </span>
          <div>
            <div className="flex items-baseline gap-2">
              <h3 className="text-base font-bold tracking-tight text-ink">Juan Pérez</h3>
              <span className="text-xs font-medium text-ink-muted">45 Y/O · M</span>
            </div>
            <div className="mt-0.5 flex items-center gap-2 text-xs text-ink-subtle">
              <span className="tabular-nums">ID {patientId}</span>
              <span className="size-1 rounded-full bg-hairline" />
              <span className="inline-flex items-center gap-1 font-semibold text-alert">
                <span className="size-1.5 rounded-full bg-alert" />O+
              </span>
            </div>
          </div>
        </div>
      </div>
      <div className="mt-3.5 flex items-center gap-6 border-t border-hairline pt-3">
        <Vital label="BP" value="120/80" unit="mmHg" />
        <Vital label="HR" value="72" unit="bpm" />
        <Vital label="Temp" value="36.7" unit="°C" />
        <Vital label="SpO₂" value="98" unit="%" />
      </div>
    </section>
  );
}

/* ---- SOAP rich-text editor cards --------------------------------- */

/**
 * Editable SOAP note. The physician can type freely, or press "AI auto-draft"
 * to inject a draft synthesized from the live store context (symptoms/diagnosis).
 */
function EditorCard({
  title,
  meta,
  value,
  onChange,
  onAiDraft,
}: {
  title: string;
  meta: string;
  value: string;
  onChange: (v: string) => void;
  onAiDraft: () => void;
}) {
  const [justDrafted, setJustDrafted] = useState(false);

  const handleDraft = () => {
    onAiDraft();
    setJustDrafted(true);
    setTimeout(() => setJustDrafted(false), 1400);
  };

  return (
    <section className="overflow-hidden rounded-xl border border-hairline bg-surface shadow-xs transition-colors focus-within:border-primary/30">
      <header className="flex items-center justify-between border-b border-hairline px-4 py-2.5">
        <h4 className="text-sm font-semibold tracking-tight text-ink">{title}</h4>
        <span className="text-[10px] font-medium uppercase tracking-wider text-ink-subtle">
          {meta}
        </span>
      </header>
      {/* Toolbar — formatting affordances + AI injection */}
      <div className="flex items-center gap-1 border-b border-hairline bg-canvas/60 px-3 py-1.5 text-ink-subtle">
        <button type="button" className="inline-flex size-6 items-center justify-center rounded hover:bg-slate-100 hover:text-ink">
          <Bold className="size-3.5" />
        </button>
        <button type="button" className="inline-flex size-6 items-center justify-center rounded hover:bg-slate-100 hover:text-ink">
          <Italic className="size-3.5" />
        </button>
        <button type="button" className="inline-flex size-6 items-center justify-center rounded hover:bg-slate-100 hover:text-ink">
          <Underline className="size-3.5" />
        </button>
        <span className="mx-1 h-4 w-px bg-hairline" />
        <button
          type="button"
          onClick={handleDraft}
          className="ml-auto inline-flex items-center gap-1 rounded px-2 py-1 text-[10px] font-semibold text-primary transition-colors hover:bg-primary/5"
        >
          <Sparkles className="size-3" />
          {justDrafted ? "Injected" : "AI auto-draft"}
        </button>
      </div>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={4}
        spellCheck={false}
        className="w-full resize-none bg-surface px-4 py-3.5 text-sm leading-relaxed text-ink placeholder:text-ink-subtle focus:outline-none"
        placeholder="Type the clinical note, or use AI auto-draft to inject from context…"
      />
    </section>
  );
}

/* ---- Historical Auxiliary Tests Viewer --------------------------- */

type TestCategory = "Laboratories" | "Imaging" | "Electrodiagnosis";

interface AuxTest {
  date: string;
  study: string;
  doctor: string;
  summary: string;
  status: "Normal" | "Abnormal";
  category: TestCategory;
}

const ALL_TESTS: AuxTest[] = [
  {
    date: "2026-08-10",
    study: "Lipid Profile",
    doctor: "Dr. Arrieta",
    summary: "Total Chol: 240 mg/dL — above threshold",
    status: "Abnormal",
    category: "Laboratories",
  },
  {
    date: "2026-07-22",
    study: "Abdominal Ultrasound",
    doctor: "Dr. Arrieta",
    summary: "Normal liver & gallbladder, no ascites",
    status: "Normal",
    category: "Imaging",
  },
  {
    date: "2026-05-14",
    study: "12-Lead ECG",
    doctor: "Dra. Gómez",
    summary: "Normal sinus rhythm, 70 bpm, no ST changes",
    status: "Normal",
    category: "Electrodiagnosis",
  },
];

const TAB_ICONS: Record<TestCategory, React.ReactNode> = {
  Laboratories: <FlaskConical className="size-3" />,
  Imaging: <ScanLine className="size-3" />,
  Electrodiagnosis: <Activity className="size-3" />,
};

function AuxiliaryTestsViewer() {
  const [active, setActive] = useState<TestCategory>("Laboratories");
  const filtered = ALL_TESTS.filter((t) => t.category === active);

  return (
    <section className="overflow-hidden rounded-xl border border-hairline bg-surface shadow-xs">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-hairline bg-canvas/60 px-4 py-3">
        <h4 className="text-[11px] font-semibold uppercase tracking-widest text-ink-muted">
          Historical Auxiliary Tests
        </h4>
        <span className="rounded-full border border-primary/20 bg-primary/5 px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-primary">
          HL7 / FHIR
        </span>
      </div>

      {/* Tab filter bar */}
      <div className="flex items-center gap-1.5 border-b border-hairline px-4 py-2.5">
        {(["Laboratories", "Imaging", "Electrodiagnosis"] as TestCategory[]).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActive(tab)}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
              active === tab
                ? "bg-primary text-white shadow-sm"
                : "bg-canvas text-ink-muted ring-1 ring-inset ring-hairline hover:bg-slate-100 hover:text-ink"
            }`}
          >
            {TAB_ICONS[tab]}
            {tab}
          </button>
        ))}
      </div>

      {/* Data table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-hairline bg-canvas/40 text-left text-[10px] font-semibold uppercase tracking-wider text-ink-subtle">
              <th className="px-4 py-2.5">Date</th>
              <th className="px-4 py-2.5">Study Name</th>
              <th className="px-4 py-2.5">Ordering Doctor</th>
              <th className="px-4 py-2.5">Summary / Findings</th>
              <th className="px-4 py-2.5">Status</th>
              <th className="px-4 py-2.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-hairline">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-xs text-ink-subtle">
                  No {active.toLowerCase()} records on file.
                </td>
              </tr>
            ) : (
              filtered.map((row) => (
                <tr
                  key={row.date + row.study}
                  className={`group transition-colors ${
                    row.status === "Abnormal"
                      ? "bg-rose-50/40 hover:bg-rose-50/70"
                      : "bg-surface hover:bg-canvas/50"
                  }`}
                >
                  <td className="whitespace-nowrap px-4 py-3 tabular-nums text-xs text-ink-muted">
                    {row.date}
                  </td>
                  <td className="px-4 py-3 font-semibold text-ink">{row.study}</td>
                  <td className="px-4 py-3 text-xs text-ink-muted">{row.doctor}</td>
                  <td className="px-4 py-3 text-xs leading-relaxed text-ink-subtle max-w-[180px]">
                    {row.summary}
                  </td>
                  <td className="px-4 py-3">
                    <LabBadge status={row.status} />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        title="View report"
                        className="inline-flex size-7 items-center justify-center rounded-lg border border-hairline bg-canvas text-ink-subtle transition-colors hover:border-primary/30 hover:bg-primary/5 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                      >
                        <Eye className="size-3.5" />
                      </button>
                      <button
                        type="button"
                        title="Download PDF"
                        className="inline-flex size-7 items-center justify-center rounded-lg border border-hairline bg-canvas text-ink-subtle transition-colors hover:border-primary/30 hover:bg-primary/5 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                      >
                        <Download className="size-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

/* ---- Column ------------------------------------------------------- */
// Notes are editable textareas; AI drafts are synthesized from live store context.

/* Join a symptom list into readable prose: "a, b and c". */
function toProse(labels: string[]) {
  if (labels.length === 0) return "no documented symptoms";
  if (labels.length === 1) return labels[0];
  return `${labels.slice(0, -1).join(", ")} and ${labels[labels.length - 1]}`;
}

export default function SoapColumn() {
  const allSymptoms = useEhrStore((s) => s.activeSymptoms);
  const diagnosis = useEhrStore((s) => s.activeDiagnosis);

  // Draft generators — synthesize a note from the live clinical context.
  const draftAnamnesis = () => {
    const list = toProse(
      allSymptoms.filter((x) => x.status !== "inactive").map((x) => x.label.toLowerCase()),
    );
    return `45 y/o male presents with a 3-week history of ${list}, worse postprandially and when supine. No hematemesis. Symptoms partially relieved by antacids. Known history of hypertension and type 2 diabetes.`;
  };

  const draftAnalysis = () => {
    const dx = diagnosis ? `${diagnosis.label} (${diagnosis.code})` : "a diagnosis pending workup";
    return `Clinical picture consistent with ${dx}, top-ranked differential at 85% match. Given the presentation, plan a targeted workup with risk stratification before confirming disposition. Reassess in 4 weeks; escalate promptly if red-flag symptoms emerge.`;
  };

  const [anamnesis, setAnamnesis] = useState(draftAnamnesis);
  const [analysis, setAnalysis] = useState(draftAnalysis);

  return (
    <div className="flex h-full flex-col">
      {/* ── Top 2/3 — Patient banner + SOAP editors, independent scroll ── */}
      <div className="flex min-h-0 flex-[2] flex-col gap-5 overflow-y-auto px-6 pb-6 pt-1">
        <PatientBanner />

        <EditorCard
          title="Anamnesis & Reason for Visit"
          meta="Subjective"
          value={anamnesis}
          onChange={setAnamnesis}
          onAiDraft={() => setAnamnesis(draftAnamnesis())}
        />

        <EditorCard
          title="Analysis & Clinical Evolution"
          meta="Assessment"
          value={analysis}
          onChange={setAnalysis}
          onAiDraft={() => setAnalysis(draftAnalysis())}
        />
      </div>

      {/* ── Bottom 1/3 — Historical Auxiliary Tests, isolated container ── */}
      <div className="flex min-h-0 flex-1 flex-col border-t border-hairline bg-surface">
        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-4">
          <AuxiliaryTestsViewer />
        </div>
      </div>
    </div>
  );
}

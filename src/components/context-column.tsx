import { useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Clock,
  ClipboardCopy,
  Download,
  Maximize2,
  Minimize2,
  Stethoscope,
} from "lucide-react";
import { NlpSearchBar, SymptomChip } from "./ui-kit";
import ExclusionModal from "./exclusion-modal";
import { useEhrStore } from "../store/useEhrStore";

/* ---- Helpers ----------------------------------------------------- */

function ChevronIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

/* ---- Differential data ------------------------------------------- */

type Differential = { name: string; code: string; match: number; rationale: string };

const DIFFERENTIALS_BY_SYMPTOM: Record<string, Differential[]> = {
  "1": [
    {
      name: "GERD / ERGE",
      code: "DA22",
      match: 85,
      rationale:
        "Postprandial epigastric burning strongly favors GERD. Empiric PPI trial for 8 weeks is first-line.",
    },
    {
      name: "Acute Esophagitis",
      code: "DA20",
      match: 42,
      rationale:
        "Mucosal inflammation possible; endoscopy warranted if PPI trial fails or dysphagia develops.",
    },
  ],
  "2": [
    {
      name: "Peptic Ulcer Disease",
      code: "DA63",
      match: 62,
      rationale:
        "Epigastric pain pattern consistent; absence of NSAID use and hematemesis lowers probability.",
    },
    {
      name: "Functional Dyspepsia",
      code: "DA93",
      match: 38,
      rationale:
        "Apply Rome IV criteria. Test and treat for H. pylori before structural workup.",
    },
  ],
  "3": [
    {
      name: "Drug-Induced Nausea",
      code: "NE61",
      match: 48,
      rationale:
        "Review current medications; Metformin is a frequent offender in this diabetic profile.",
    },
    {
      name: "Gastroparesis",
      code: "DA93.1",
      match: 31,
      rationale:
        "Consider gastric emptying study if nausea persists after medication review.",
    },
  ],
  "4": [
    {
      name: "GERD / ERGE",
      code: "DA22",
      match: 78,
      rationale:
        "Acid regurgitation is a cardinal GERD symptom; correlates strongly with heartburn presentation.",
    },
    {
      name: "Achalasia",
      code: "DA25.0",
      match: 18,
      rationale:
        "Progressive dysphagia would strengthen this differential; esophageal manometry if suspected.",
    },
  ],
  "5": [
    {
      name: "Upper GI Hemorrhage",
      code: "MD81",
      match: 91,
      rationale:
        "Melena is a red-flag finding for UGI bleed. Urgent endoscopy indicated. CBC, coagulation panel, type-and-screen.",
    },
    {
      name: "Peptic Ulcer Bleeding",
      code: "DA63.5",
      match: 74,
      rationale:
        "Most common cause of melena in adults. IV PPI bolus and urgent GI consult while pending scope.",
    },
  ],
};

function matchTone(match: number) {
  if (match >= 75) return { bar: "bg-primary", text: "text-primary" };
  if (match >= 50) return { bar: "bg-amber-500", text: "text-amber-600" };
  return { bar: "bg-slate-400", text: "text-ink-muted" };
}

/* ---- Differential row -------------------------------------------- */

function DifferentialRow({
  dx,
  onSelect,
}: {
  dx: Differential;
  onSelect: () => void;
}) {
  const override = useEhrStore((s) => s.scaleOverrides[dx.code]);
  const isRuledOut = !!override?.ruledOut;
  const displayMatch = override?.matchOverride ?? dx.match;
  const tone = matchTone(displayMatch);

  /* ── Ruled-Out state — rendered by GBS score 0 ── */
  if (isRuledOut) {
    return (
      <div className="w-full px-3 py-2.5 opacity-70">
        <div className="flex items-center gap-2">
          <span className="flex-1 truncate text-xs font-medium text-ink-muted line-through decoration-slate-300">
            {dx.name}
          </span>
          <span className="shrink-0 rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[9px] font-bold text-ink-subtle">
            ({dx.code})
          </span>
          <span className="shrink-0 rounded-full bg-emerald-50 px-2 py-0.5 text-[9px] font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-200">
            ✓ Ruled Out
          </span>
        </div>
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div className="h-full w-0 rounded-full" />
        </div>
        <p className="mt-1 text-[10px] text-ink-subtle italic">
          Excluded by Glasgow-Blatchford Score · GBS = 0
        </p>
      </div>
    );
  }

  /* ── Normal / boosted state ── */
  const boosted = override?.matchOverride !== undefined;
  return (
    <button
      type="button"
      onClick={onSelect}
      className="group w-full rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
    >
      {/* Label row: name + CIE-11 badge */}
      <div className="flex items-center gap-2">
        <span className="flex-1 truncate text-xs font-semibold text-ink transition-colors group-hover:text-primary">
          {dx.name}
        </span>
        {boosted && (
          <span className="shrink-0 rounded-full bg-primary/10 px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wide text-primary">
            GerdQ ↑
          </span>
        )}
        <span className="shrink-0 rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[9px] font-bold text-ink-muted">
          ({dx.code})
        </span>
      </div>
      {/* Progress bar row */}
      <div className="mt-2 flex items-center gap-2.5">
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
          <div
            className={`h-full rounded-full transition-all duration-500 ${tone.bar}`}
            style={{ width: `${displayMatch}%` }}
          />
        </div>
        <span className={`w-16 shrink-0 text-right text-[10px] font-semibold tabular-nums ${tone.text}`}>
          {displayMatch}% match
        </span>
      </div>
      {/* Rationale */}
      <p className="mt-1.5 text-[10px] leading-relaxed text-ink-subtle">{dx.rationale}</p>
    </button>
  );
}

/* ---- Symptom-driven accordion card ------------------------------- */

function SymptomCard({
  symptom,
  differentials,
  open,
  onToggle,
  onSelectDx,
}: {
  symptom: { id: string; label: string; status: "active" | "alert" | "inactive" };
  differentials: Differential[];
  open: boolean;
  onToggle: () => void;
  onSelectDx: (code: string, label: string) => void;
}) {
  const isAlert = symptom.status === "alert";
  const matchCount = differentials.length;

  return (
    <div
      className={`overflow-hidden rounded-xl border bg-surface transition-all duration-200 ${
        open
          ? isAlert
            ? "border-alert/40 shadow-md"
            : "border-primary/35 shadow-md"
          : "border-[#E5E7EB] shadow-xs hover:border-slate-300 hover:shadow-sm"
      }`}
    >
      {/* Accordion trigger */}
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex w-full items-center gap-3 px-3.5 py-3 text-left transition-colors hover:bg-slate-50/70"
      >
        {/* Active indicator dot */}
        <span
          className={`mt-px size-2 shrink-0 rounded-full ${
            isAlert ? "bg-alert animate-pulse" : open ? "bg-primary" : "bg-primary/50"
          }`}
        />

        <div className="min-w-0 flex-1">
          {/* Symptom name */}
          <div className="flex items-center gap-1.5">
            <span
              className={`text-sm font-semibold leading-tight ${
                isAlert ? "text-alert" : "text-ink"
              }`}
            >
              {symptom.label}
            </span>
            {isAlert && <AlertTriangle className="size-3.5 shrink-0 text-alert" />}
          </div>
          {/* Collapsed sub-label: match count */}
          {!open && (
            <p className="mt-0.5 text-[10px] text-ink-subtle">
              {matchCount}{" "}
              <span className="font-medium">{matchCount === 1 ? "Match" : "Matches"}</span>
            </p>
          )}
        </div>

        <ChevronIcon
          className={`size-4 shrink-0 text-ink-subtle transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* Expanded child area — nested diagnostic nodes */}
      <div
        className={`grid transition-all duration-200 ease-out ${
          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden">
          <div className="divide-y divide-[#E5E7EB] border-t border-[#E5E7EB]">
            {differentials.map((dx) => (
              <DifferentialRow
                key={dx.code}
                dx={dx}
                onSelect={() => onSelectDx(dx.code, dx.name)}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---- Allergy badge ----------------------------------------------- */

function AllergyBadge({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-md bg-red-50 px-2 py-1 text-[10px] font-semibold text-red-700 ring-1 ring-inset ring-alert/20">
      <AlertTriangle className="size-3 text-alert" />
      {label}
    </span>
  );
}

/* ================================================================== *
 * HISTORICAL RECORD INSPECTOR
 * ================================================================== */

type EncounterType = "Emergency" | "Outpatient" | "Inpatient";

interface HistoricalOrder {
  type: "CUPS" | "CUM";
  code: string;
  name: string;
  status: "completed" | "administered" | "prescribed";
}

interface HistoricalRecord {
  id: string;
  date: string;
  time: string;
  type: EncounterType;
  title: string;
  physician: string;
  specialty: string;
  vitals: { bp: string; hr: string; temp?: string; spo2?: string };
  anamnesis: string;
  diagnosis: { code: string; label: string };
  orders: HistoricalOrder[];
}

const HISTORICAL_RECORDS: HistoricalRecord[] = [
  {
    id: "1",
    date: "15 Jan 2026",
    time: "14:30",
    type: "Emergency",
    title: "ED Visit: Acute Chest Pain",
    physician: "Dr. Ramírez",
    specialty: "Emergency Medicine",
    vitals: { bp: "148/92", hr: "104", temp: "37.1", spo2: "96" },
    anamnesis:
      "Patient presents with sudden-onset retrosternal chest pain radiating to the left arm, onset 2 hours prior to arrival. Pain rated 8/10, associated with diaphoresis and mild dyspnea. Denies nausea or vomiting. PMH: Hypertension, Type 2 DM. Current medications: Metformin 850 mg, Enalapril 10 mg. 12-lead ECG on arrival showed no ST-segment elevation. Serial troponins pending at time of documentation.",
    diagnosis: { code: "BA80", label: "Unspecified Chest Pain" },
    orders: [
      { type: "CUPS", code: "895101", name: "12-Lead ECG", status: "completed" },
      { type: "CUPS", code: "903841", name: "Troponin I (serial x3)", status: "completed" },
      { type: "CUM", code: "1992834", name: "Aspirin 325 mg (stat)", status: "administered" },
      { type: "CUM", code: "2041892", name: "Nitroglycerin 0.5 mg SL", status: "administered" },
    ],
  },
  {
    id: "2",
    date: "20 Nov 2025",
    time: "09:15",
    type: "Outpatient",
    title: "Cardiology Consult: CV Risk Assessment",
    physician: "Dr. Gómez",
    specialty: "Cardiology",
    vitals: { bp: "138/86", hr: "78", temp: "36.8", spo2: "98" },
    anamnesis:
      "Referral from internal medicine for cardiovascular risk stratification. Patient reports mild exertional dyspnea over the past 3 months; no chest pain at rest. Framingham 10-year risk calculated at 18% (High). Fasting lipid panel: LDL 165 mg/dL, HDL 38 mg/dL, TG 210 mg/dL. Lifestyle counseling initiated; Mediterranean diet and aerobic exercise recommended. Echocardiogram requested to assess for structural changes.",
    diagnosis: { code: "BA00.0", label: "Essential Hypertension" },
    orders: [
      { type: "CUPS", code: "903841", name: "Fasting Lipid Panel", status: "completed" },
      { type: "CUPS", code: "903205", name: "Transthoracic Echocardiogram", status: "completed" },
      { type: "CUM", code: "2083421", name: "Atorvastatin 20 mg OD", status: "prescribed" },
    ],
  },
  {
    id: "3",
    date: "08 Mar 2025",
    time: "11:00",
    type: "Outpatient",
    title: "Internal Medicine: DM2 Follow-up",
    physician: "Dr. Arrieta",
    specialty: "Internal Medicine",
    vitals: { bp: "132/84", hr: "72", temp: "36.5", spo2: "99" },
    anamnesis:
      "Routine follow-up for Type 2 Diabetes Mellitus. HbA1c 7.8% — above target of 7.0%. Patient reports dietary non-compliance and predominantly sedentary lifestyle. No hypoglycemic episodes reported in the past 3 months. Foot examination: no ulcers, calluses, or sensory deficits. Microalbuminuria screening and annual dilated eye exam ordered as part of standard complications panel.",
    diagnosis: { code: "5A11", label: "Type 2 Diabetes Mellitus" },
    orders: [
      { type: "CUPS", code: "903710", name: "HbA1c (glycated hemoglobin)", status: "completed" },
      { type: "CUPS", code: "903712", name: "Microalbuminuria (spot urine)", status: "completed" },
      { type: "CUM", code: "2019834", name: "Metformin 850 mg BID", status: "prescribed" },
    ],
  },
  {
    id: "4",
    date: "12 Sep 2024",
    time: "10:45",
    type: "Outpatient",
    title: "Internal Medicine: Hypertension Diagnosis",
    physician: "Dr. Arrieta",
    specialty: "Internal Medicine",
    vitals: { bp: "148/92", hr: "80", temp: "36.6", spo2: "98" },
    anamnesis:
      "Patient referred for persistent elevated blood pressure. Three confirmed separate measurements meeting hypertension criteria (JNC 8). No secondary cause identified on initial workup. Family history positive: father with hypertension and MI at age 54. Patient counseled on DASH diet, sodium restriction (<2 g/day), and aerobic exercise. Pharmacotherapy initiated with Enalapril. Renal function and baseline ECG ordered.",
    diagnosis: { code: "BA00.0", label: "Essential Hypertension" },
    orders: [
      { type: "CUPS", code: "903850", name: "Renal Function Panel (BMP)", status: "completed" },
      { type: "CUPS", code: "895101", name: "Resting 12-Lead ECG", status: "completed" },
      { type: "CUM", code: "2041233", name: "Enalapril 10 mg OD", status: "prescribed" },
    ],
  },
];

const ENCOUNTER_STYLES: Record<EncounterType, { badge: string }> = {
  Emergency: { badge: "bg-red-50 text-alert ring-1 ring-inset ring-alert/25" },
  Outpatient: { badge: "bg-blue-50 text-primary ring-1 ring-inset ring-primary/25" },
  Inpatient: { badge: "bg-amber-50 text-amber-600 ring-1 ring-inset ring-amber-200" },
};

const ORDER_STATUS_STYLES: Record<string, string> = {
  completed: "bg-emerald-50 text-emerald-600 ring-1 ring-inset ring-emerald-200",
  administered: "bg-emerald-50 text-emerald-600 ring-1 ring-inset ring-emerald-200",
  prescribed: "bg-blue-50 text-primary ring-1 ring-inset ring-primary/20",
};

function EncounterBadge({ type, className = "" }: { type: EncounterType; className?: string }) {
  return (
    <span
      className={`rounded px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wide ${ENCOUNTER_STYLES[type].badge} ${className}`}
    >
      {type}
    </span>
  );
}

function VitalPill({ label, value, unit }: { label: string; value: string; unit: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-hairline bg-surface px-2.5 py-1 text-[10px] tabular-nums">
      <span className="font-medium text-ink-subtle">{label}</span>
      <span className="font-semibold text-ink">{value}</span>
      <span className="text-ink-subtle">{unit}</span>
    </span>
  );
}

function OrderStatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`shrink-0 rounded px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide ${
        ORDER_STATUS_STYLES[status] ?? "bg-canvas text-ink-muted ring-1 ring-inset ring-hairline"
      }`}
    >
      {status}
    </span>
  );
}

/* ---- Inspector: the self-contained slide-over -------------------- */

function HistoricalRecordInspector({
  expanded,
  onToggleExpand,
}: {
  expanded: boolean;
  onToggleExpand: () => void;
}) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [imported, setImported] = useState(false);

  const selectedRecord = selectedId
    ? (HISTORICAL_RECORDS.find((r) => r.id === selectedId) ?? null)
    : null;

  const handleImport = () => {
    setImported(true);
    setTimeout(() => setImported(false), 2200);
  };

  const avatarInitial = selectedRecord?.physician.split(" ").at(-1)?.charAt(0) ?? "?";

  return (
    <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden border-t border-hairline">

      {/* ══════════════════════════════════════════════════
          STATE A — Chronological history list
      ══════════════════════════════════════════════════ */}
      <div
        className={`absolute inset-0 flex flex-col transition-transform duration-300 ease-in-out ${
          selectedRecord ? "-translate-x-full" : "translate-x-0"
        }`}
      >
        {/* Section header */}
        <div className="flex flex-none items-center justify-between px-6 py-2.5">
          <div className="flex items-center gap-2">
            <Clock className="size-3.5 text-ink-subtle" />
            <p className="text-[11px] font-semibold uppercase tracking-widest text-ink-muted">
              Chronological History
            </p>
          </div>
          <button
            type="button"
            onClick={onToggleExpand}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[10px] font-semibold text-ink-muted transition-colors hover:bg-canvas hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
          >
            {expanded ? (
              <><Minimize2 className="size-3" />Collapse</>
            ) : (
              <><Maximize2 className="size-3" />Maximize</>
            )}
          </button>
        </div>

        {/* Event cards */}
        <div className="min-h-0 flex-1 space-y-2 overflow-y-auto px-6 pb-4 pt-0.5">
          {HISTORICAL_RECORDS.map((record) => (
            <button
              key={record.id}
              type="button"
              onClick={() => setSelectedId(record.id)}
              className="group w-full rounded-xl border border-hairline bg-surface px-3.5 py-3 text-left shadow-xs transition-all hover:border-primary/30 hover:shadow-sm active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
            >
              {/* Header row: date + badge + arrow */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-semibold tabular-nums text-ink-subtle">
                    {record.date}
                  </span>
                  <EncounterBadge type={record.type} />
                </div>
                <ArrowRight className="size-3.5 shrink-0 text-ink-subtle transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-primary" />
              </div>
              {/* Body: title + physician */}
              <p className="mt-1.5 text-xs font-semibold text-ink">{record.title}</p>
              <div className="mt-0.5 flex items-center gap-1.5">
                <Stethoscope className="size-3 shrink-0 text-ink-subtle" />
                <span className="text-[10px] text-ink-subtle">{record.physician}</span>
                <span className="text-[10px] text-hairline">·</span>
                <span className="text-[10px] text-ink-subtle">{record.specialty}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* ══════════════════════════════════════════════════
          STATE B — Inline record drawer
      ══════════════════════════════════════════════════ */}
      <div
        className={`absolute inset-0 flex flex-col bg-surface transition-transform duration-300 ease-in-out ${
          selectedRecord ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {selectedRecord && (
          <>
            {/* ── Sticky nav bar ── */}
            <div className="flex flex-none items-center gap-2 border-b border-hairline bg-surface px-4 py-2">
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-[11px] font-semibold text-primary transition-colors hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
              >
                <ArrowLeft className="size-3.5" />
                Back to Timeline
              </button>
              <span className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-hairline bg-canvas px-2.5 py-1 text-[10px] font-semibold tabular-nums text-ink-muted">
                <Clock className="size-3" />
                {selectedRecord.date} · {selectedRecord.time} HS
              </span>
            </div>

            {/* ── Scrollable body ── */}
            <div className="min-h-0 flex-1 overflow-y-auto">

              {/* Physician header */}
              <div className="flex items-center gap-2.5 border-b border-hairline px-4 py-3">
                <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                  {avatarInitial}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-ink">{selectedRecord.physician}</p>
                  <p className="text-[10px] text-ink-subtle">{selectedRecord.specialty}</p>
                </div>
                <EncounterBadge type={selectedRecord.type} />
              </div>

              {/* Section 1 — Past vitals & anamnesis */}
              <div className="border-b border-hairline px-4 py-3">
                <p className="mb-2 text-[10px] font-semibold uppercase tracking-widest text-ink-muted">
                  Past Vitals & Anamnesis
                </p>
                <div className="mb-2.5 flex flex-wrap gap-1.5">
                  <VitalPill label="BP" value={selectedRecord.vitals.bp} unit="mmHg" />
                  <VitalPill label="HR" value={selectedRecord.vitals.hr} unit="bpm" />
                  {selectedRecord.vitals.temp && (
                    <VitalPill label="Temp" value={selectedRecord.vitals.temp} unit="°C" />
                  )}
                  {selectedRecord.vitals.spo2 && (
                    <VitalPill label="SpO₂" value={selectedRecord.vitals.spo2} unit="%" />
                  )}
                </div>
                <div className="rounded-lg border border-hairline bg-canvas px-3 py-2.5">
                  <p className="text-[10px] leading-relaxed text-ink-muted">
                    {selectedRecord.anamnesis}
                  </p>
                </div>
              </div>

              {/* Section 2 — Historical diagnosis */}
              <div className="border-b border-hairline px-4 py-3">
                <p className="mb-2 text-[10px] font-semibold uppercase tracking-widest text-ink-muted">
                  Historical Diagnosis (CIE-11)
                </p>
                <div className="flex items-center gap-2.5 rounded-lg border border-hairline bg-canvas px-3 py-2.5">
                  <span className="shrink-0 rounded-md border border-primary/20 bg-primary/5 px-2 py-1 font-mono text-[11px] font-bold text-primary">
                    {selectedRecord.diagnosis.code}
                  </span>
                  <span className="text-xs font-semibold text-ink">
                    {selectedRecord.diagnosis.label}
                  </span>
                </div>
              </div>

              {/* Section 3 — Historical orders & prescriptions */}
              <div className="px-4 py-3">
                <p className="mb-2 text-[10px] font-semibold uppercase tracking-widest text-ink-muted">
                  Orders & Prescriptions
                </p>
                <div className="flex flex-col gap-1.5">
                  {selectedRecord.orders.map((order) => (
                    <div
                      key={order.type + order.code}
                      className="flex items-center justify-between gap-2 rounded-lg border border-hairline bg-canvas px-2.5 py-2"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-[11px] font-semibold text-ink">{order.name}</p>
                        <p className="font-mono text-[9px] tabular-nums text-ink-subtle">
                          {order.type}: {order.code}
                        </p>
                      </div>
                      <OrderStatusBadge status={order.status} />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* ── Sticky footer actions ── */}
            <div className="flex flex-none items-center gap-2 border-t border-hairline bg-surface px-4 py-2.5">
              <button
                type="button"
                onClick={handleImport}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-[11px] font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 ${
                  imported
                    ? "border-emerald-200 bg-emerald-50 text-emerald-600"
                    : "border-primary/25 bg-primary/5 text-primary hover:bg-primary/10 active:scale-[0.99]"
                }`}
              >
                <ClipboardCopy className="size-3.5 shrink-0" />
                {imported ? "Imported to SOAP ✓" : "Import text to current SOAP"}
              </button>
              <button
                type="button"
                title="Export as PDF"
                className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg border border-hairline bg-canvas text-ink-subtle transition-colors hover:border-primary/30 hover:bg-primary/5 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
              >
                <Download className="size-3.5" />
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/* ================================================================== *
 * REACTIVE ASSESSMENT — Scale-linked diagnostic output
 * ================================================================== */

type HeartRisk = "low" | "moderate" | "high";

interface ScaleProps {
  gerdqScore: number;
  melenaChecked: boolean;
  heartRisk: HeartRisk;
}

function ReactiveAssessment({ gerdqScore, melenaChecked, heartRisk }: ScaleProps) {
  const gerdMatch = gerdqScore >= 8 ? 90 : 65;

  const heartMeta: Record<HeartRisk, { bar: string; width: string; badge: string; label: string; note: string }> = {
    low: {
      bar: "bg-emerald-400",
      width: "8%",
      badge: "bg-emerald-50 text-emerald-700 ring-emerald-200",
      label: "Low MACE Risk · 1.7%",
      note: "HEART Score · Low Priority · Bottom of differential",
    },
    moderate: {
      bar: "bg-amber-400",
      width: "32%",
      badge: "bg-amber-50 text-amber-700 ring-amber-200",
      label: "Moderate MACE · 12%",
      note: "HEART Score · Monitor · Serial troponins",
    },
    high: {
      bar: "bg-alert",
      width: "72%",
      badge: "bg-red-50 text-alert ring-alert/25",
      label: "High MACE Risk · 65%",
      note: "HEART Score · Urgent evaluation · Admit",
    },
  };

  return (
    <div className="mt-3 overflow-hidden rounded-xl border border-[#E5E7EB] bg-white shadow-xs">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2">
        <p className="text-[10px] font-semibold uppercase tracking-widest text-ink-muted">
          Scale-Linked Differential
        </p>
        <span className="flex items-center gap-1.5 text-[9px] font-semibold text-primary">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary" />
          Live
        </span>
      </div>

      {/* GERD / ERGE row */}
      <div className="border-b border-[#E5E7EB] px-3.5 py-3">
        <div className="flex items-center gap-2">
          <span className="flex-1 text-xs font-semibold text-ink">GERD / ERGE</span>
          <span className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[9px] font-bold text-ink-muted">
            (DA22)
          </span>
          <span
            className={`rounded-full px-2 py-0.5 text-[9px] font-semibold ring-1 ring-inset transition-colors duration-300 ${
              gerdMatch >= 80
                ? "bg-blue-50 text-primary ring-primary/25"
                : "bg-slate-50 text-slate-500 ring-slate-200"
            }`}
          >
            {gerdMatch >= 80 ? "High Probability" : "Moderate"}
          </span>
        </div>
        <div className="mt-2 flex items-center gap-2">
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-primary transition-all duration-500"
              style={{ width: `${gerdMatch}%` }}
            />
          </div>
          <span className="w-12 shrink-0 text-right text-[10px] font-bold tabular-nums text-primary">
            {gerdMatch}%
          </span>
        </div>
        {gerdMatch === 90 && (
          <p className="mt-1 text-[9px] text-primary/60">GerdQ ≥ 8 · probability boosted by scale</p>
        )}
      </div>

      {/* Upper GI Hemorrhage row */}
      <div className="border-b border-[#E5E7EB] px-3.5 py-3">
        <div className="flex items-center gap-2">
          <span
            className={`flex-1 text-xs font-semibold transition-colors duration-300 ${
              melenaChecked ? "text-alert" : "text-ink-muted line-through decoration-slate-300"
            }`}
          >
            Upper GI Hemorrhage
          </span>
          <span className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[9px] font-bold text-ink-muted">
            (MD81)
          </span>
          {melenaChecked ? (
            <span className="rounded-full bg-red-50 px-2 py-0.5 text-[9px] font-semibold text-alert ring-1 ring-inset ring-alert/25">
              High Risk
            </span>
          ) : (
            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[9px] font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-200">
              ✓ Rule-Out
            </span>
          )}
        </div>
        {melenaChecked ? (
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100">
            <div className="h-full w-3/4 rounded-full bg-alert transition-all duration-500" />
          </div>
        ) : (
          <p className="mt-1.5 text-[9px] text-emerald-600">
            GBS = 0 · Low Risk / Outpatient management
          </p>
        )}
      </div>

      {/* Acute Coronary Syndrome row */}
      <div className="px-3.5 py-3">
        <div className="flex items-center gap-2">
          <span className="flex-1 text-xs font-semibold text-ink-muted">Acute Coronary Syndrome</span>
          <span className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[9px] font-bold text-ink-muted">
            (BA80)
          </span>
          <span
            className={`rounded-full px-2 py-0.5 text-[9px] font-semibold ring-1 ring-inset transition-colors duration-300 ${heartMeta[heartRisk].badge}`}
          >
            {heartMeta[heartRisk].label}
          </span>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100">
          <div
            className={`h-full rounded-full transition-all duration-500 ${heartMeta[heartRisk].bar}`}
            style={{ width: heartMeta[heartRisk].width }}
          />
        </div>
        <p className="mt-1 text-[9px] text-ink-subtle">{heartMeta[heartRisk].note}</p>
      </div>
    </div>
  );
}

/* ================================================================== *
 * COLUMN ROOT
 * ================================================================== */

export default function ContextColumn({ gerdqScore, melenaChecked, heartRisk }: ScaleProps) {
  const [openSymptomId, setOpenSymptomId] = useState<string | null>("1");
  const [timelineExpanded, setTimelineExpanded] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const symptoms = useEhrStore((s) => s.activeSymptoms);
  const toggleSymptom = useEhrStore((s) => s.toggleSymptom);
  const setDiagnosis = useEhrStore((s) => s.setDiagnosis);

  const visibleSymptoms = symptoms.filter((s) => s.status !== "inactive");

  return (
    <div className="flex h-full flex-col">

      {/* ── L-1 + L-2 zone — collapses when timeline is maximized ── */}
      <div className={`flex min-h-0 flex-[2] flex-col ${timelineExpanded ? "hidden" : ""}`}>

        {/* L-1 — Search, chips, allergy strip */}
        <div className="flex-none space-y-3 px-6 pb-3 pt-4">
          <NlpSearchBar placeholder="Add symptom or finding…" />
          <div className="flex flex-wrap gap-2">
            {symptoms.map((s) => (
              <SymptomChip
                key={s.id}
                label={s.label}
                status={s.status}
                onClick={() => toggleSymptom(s.id)}
              />
            ))}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-medium text-ink-subtle">Allergies:</span>
            <div className="flex flex-wrap gap-1.5">
              <AllergyBadge label="Penicillin" />
              <AllergyBadge label="Sulfa drugs" />
            </div>
          </div>
        </div>

        {/* L-2 — Symptom-driven differential accordions */}
        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-6 pb-4">

          {/* ── Section header ── */}
          <div className="mb-3 flex items-center gap-2">
            <p className="min-w-0 flex-1 text-[11px] font-bold uppercase leading-tight tracking-widest text-ink-muted">
              Differential Diagnoses by Symptom
            </p>
            {visibleSymptoms.length > 0 && (
              <span className="shrink-0 rounded-full bg-primary/10 px-2.5 py-0.5 text-[10px] font-semibold text-primary ring-1 ring-inset ring-primary/20">
                {visibleSymptoms.length} Active{" "}
                {visibleSymptoms.length === 1 ? "Symptom" : "Symptoms"}
              </span>
            )}
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex shrink-0 items-center gap-1 rounded px-1.5 py-1 text-[10px] font-semibold text-alert transition-colors hover:bg-red-50 hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-alert/30"
            >
              <AlertTriangle className="size-3 shrink-0" />
              Rule out ACS
            </button>
          </div>

          {/* ── Empty state ── */}
          {visibleSymptoms.length === 0 ? (
            <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/40 px-5 py-10">
              <p className="text-center text-xs leading-relaxed text-ink-subtle">
                Select or search symptoms above to calculate differential diagnoses.
              </p>
            </div>
          ) : (
            /* ── Accordion list ── */
            <div className="flex flex-col gap-2.5">
              {visibleSymptoms.map((symptom) => (
                <SymptomCard
                  key={symptom.id}
                  symptom={symptom}
                  differentials={DIFFERENTIALS_BY_SYMPTOM[symptom.id] ?? []}
                  open={openSymptomId === symptom.id}
                  onToggle={() =>
                    setOpenSymptomId(openSymptomId === symptom.id ? null : symptom.id)
                  }
                  onSelectDx={(code, label) => setDiagnosis(code, label)}
                />
              ))}
            </div>
          )}

          {/* ── Scale-linked reactive diagnoses ── */}
          <ReactiveAssessment
            gerdqScore={gerdqScore}
            melenaChecked={melenaChecked}
            heartRisk={heartRisk}
          />
        </div>
      </div>

      {/* ── L-3 — Historical Record Inspector ── */}
      <HistoricalRecordInspector
        expanded={timelineExpanded}
        onToggleExpand={() => setTimelineExpanded((v) => !v)}
      />

      {modalOpen && (
        <ExclusionModal
          onClose={() => setModalOpen(false)}
          onConfirm={() => {
            setDiagnosis("BA80", "Acute Coronary Syndrome");
            setModalOpen(false);
          }}
        />
      )}
    </div>
  );
}

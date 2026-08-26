import { useState } from "react";
import { XIcon, AlertTriangleIcon } from "./ui-kit";

function CheckboxRow({
  label,
  defaultChecked = false,
  critical = false,
}: {
  label: string;
  defaultChecked?: boolean;
  critical?: boolean;
}) {
  const [checked, setChecked] = useState(defaultChecked);
  const accent = critical ? "peer-checked:bg-alert peer-checked:border-alert" : "peer-checked:bg-primary peer-checked:border-primary";
  const ring = critical ? "focus-visible:ring-alert/30" : "focus-visible:ring-primary/30";
  return (
    <label className="group flex cursor-pointer items-center gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-black/[0.03]">
      <span className="relative inline-flex">
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => setChecked(e.target.checked)}
          className={`peer size-5 cursor-pointer appearance-none rounded-md border-2 border-hairline bg-surface transition-colors ${accent} focus-visible:outline-none focus-visible:ring-2 ${ring}`}
        />
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="white"
          strokeWidth={3}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="pointer-events-none absolute inset-0 m-auto size-3 opacity-0 peer-checked:opacity-100"
          aria-hidden="true"
        >
          <path d="m5 13 4 4L19 7" />
        </svg>
      </span>
      <span
        className={`text-sm transition-colors ${
          checked ? "font-medium text-ink" : "text-ink-muted"
        }`}
      >
        {label}
      </span>
    </label>
  );
}

export default function ExclusionModal({
  onClose,
  onConfirm,
}: {
  onClose: () => void;
  onConfirm?: () => void;
}) {
  return (
    <div className="fixed inset-0 z-40">
      {/* Semi-transparent dark backdrop over the full background layout */}
      <button
        type="button"
        aria-label="Close overlay"
        onClick={onClose}
        className="absolute inset-0 bg-ink/50 backdrop-blur-[1px] animate-[fadeIn_150ms_ease-out]"
      />

      {/* Anchor the card to the left 25% zone of the 1440 workspace */}
      <div className="pointer-events-none absolute inset-0 mx-auto flex w-full max-w-[1440px] items-start">
        <div className="pointer-events-none w-1/4 min-w-[300px] px-4 pt-20">
          {/* Modal — floats over the Left Column area */}
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="exclusion-title"
            className="pointer-events-auto relative z-10 flex max-h-[calc(100vh-8rem)] w-full flex-col overflow-hidden rounded-2xl border border-hairline bg-surface shadow-2xl shadow-ink/25 animate-[fadeIn_150ms_ease-out]"
          >
        {/* Header */}
        <header className="flex items-start gap-3 border-b border-hairline p-4">
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-primary">
              Diagnostic Criteria &amp; Risk Exclusion
            </p>
            <h2 id="exclusion-title" className="mt-1 text-sm font-bold leading-snug text-ink">
              Acute Coronary Syndrome
            </h2>
            <p className="mt-0.5 text-[11px] font-medium tabular-nums text-ink-subtle">
              CIE-11: BA80
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-ink-subtle transition-colors hover:bg-canvas hover:text-ink"
          >
            <XIcon className="size-4" />
          </button>
        </header>

        {/* Body */}
        <div className="min-h-0 flex-1 overflow-y-auto p-4">
          {/* Section 1 — signs & symptoms */}
          <section>
            <h3 className="mb-1 px-2 text-[11px] font-semibold uppercase tracking-widest text-ink-muted">
              Signs &amp; Symptoms
            </h3>
            <div className="flex flex-col">
              <CheckboxRow label="Retrosternal chest pain" defaultChecked />
              <CheckboxRow label="Radiation to left arm" />
              <CheckboxRow label="Diaphoresis" defaultChecked />
              <CheckboxRow label="Nausea / vomiting" />
            </div>
          </section>

          {/* Section 2 — red flags */}
          <section className="mt-4 rounded-xl border border-alert bg-[#FEF2F2] p-3">
            <div className="mb-1 flex items-center gap-2 px-1">
              <AlertTriangleIcon className="size-4 text-alert" />
              <h3 className="text-[11px] font-bold uppercase tracking-widest text-alert">
                Red Flags / Mandatory Exclusion
              </h3>
            </div>
            <div className="flex flex-col">
              <CheckboxRow label="Severe dyspnea" defaultChecked critical />
              <CheckboxRow label="Hemodynamic instability" critical />
              <CheckboxRow label="ST-segment elevation on ECG" critical />
            </div>
            <p className="mt-1 px-2 text-[10px] font-medium leading-relaxed text-alert-strong">
              All red flags must be reviewed before a diagnosis can be confirmed.
            </p>
          </section>
        </div>

        {/* Footer */}
        <footer className="flex items-center gap-2.5 border-t border-hairline p-4">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-lg border border-hairline bg-surface px-4 py-2.5 text-sm font-semibold text-ink-muted shadow-xs transition-all hover:border-slate-300 hover:bg-slate-50 hover:text-ink active:scale-[0.98]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm ?? onClose}
            className="flex-[1.7] rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-500/25 transition-all hover:bg-primary-strong hover:shadow-md hover:shadow-blue-500/30 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
          >
            Confirm Diagnosis &amp; Update SOAP Analysis
          </button>
        </footer>
          </div>
        </div>
      </div>
    </div>
  );
}

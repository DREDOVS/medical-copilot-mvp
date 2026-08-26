// EHR UI Kit — atomic components matching the clinical visual identity.
import React, { useState } from "react";
import { AlertTriangle, Check, Lock, Plus, Search } from "lucide-react";

/* ------------------------------------------------------------------ *
 * 1. Symptom Toggle Chip
 * ------------------------------------------------------------------ */

interface SymptomChipProps {
  label: string;
  status: "active" | "alert" | "inactive";
  onClick?: () => void;
}

export const SymptomChip: React.FC<SymptomChipProps> = ({ label, status, onClick }) => {
  const baseStyle =
    "px-4 py-2 rounded-full font-medium text-sm transition-all flex items-center gap-2 " +
    "cursor-pointer shadow-sm active:scale-[0.97] focus-visible:outline-none " +
    "focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-canvas";
  const styles: Record<SymptomChipProps["status"], string> = {
    inactive:
      "bg-gray-100 text-gray-600 border border-gray-300 hover:bg-gray-200 focus-visible:ring-gray-300",
    active: "bg-[#1B64F2] text-white hover:bg-blue-700 focus-visible:ring-[#1B64F2]",
    alert: "bg-[#EF4444] text-white hover:bg-red-600 animate-pulse focus-visible:ring-[#EF4444]",
  };

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={status !== "inactive"}
      className={`${baseStyle} ${styles[status]}`}
    >
      {status === "alert" && <AlertTriangle className="h-4 w-4 text-white" />}
      {label}
    </button>
  );
};

/* ------------------------------------------------------------------ *
 * 2. HL7/FHIR-compliant Lab Status Badge
 * ------------------------------------------------------------------ */

interface LabBadgeProps {
  status: "Normal" | "Abnormal";
}

export const LabBadge: React.FC<LabBadgeProps> = ({ status }) =>
  status === "Normal" ? (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-600">
      <span className="h-2 w-2 rounded-full bg-emerald-500" />
      Normal
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-600">
      <span className="h-2 w-2 rounded-full bg-rose-500" />
      Abnormal
    </span>
  );

/* ------------------------------------------------------------------ *
 * 3. Clinical Action Button (Order Approval & RIPS)
 * ------------------------------------------------------------------ */

interface ActionButtonProps {
  variant: "approve" | "approved" | "blocked" | "rips";
  label: string;
  onClick?: () => void;
  blockedReason?: string;
}

export const ActionButton: React.FC<ActionButtonProps> = ({
  variant,
  label,
  onClick,
  blockedReason,
}) => {
  if (variant === "approved") {
    return (
      <div className="flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-600">
        <Check className="h-4 w-4" /> Approved
      </div>
    );
  }

  if (variant === "blocked") {
    return (
      <div className="flex flex-col items-end gap-1">
        <div className="flex cursor-not-allowed items-center gap-1.5 rounded-lg border border-gray-200 bg-gray-100 px-3 py-1.5 text-xs font-semibold text-gray-400">
          <Lock className="h-3.5 w-3.5" /> Blocked
          <AlertTriangle className="h-3.5 w-3.5 text-rose-500" />
        </div>
        {blockedReason && (
          <span className="rounded bg-rose-500 px-2 py-0.5 text-[10px] font-bold uppercase text-white">
            {blockedReason}
          </span>
        )}
      </div>
    );
  }

  if (variant === "rips") {
    return (
      <button
        type="button"
        onClick={onClick}
        className="flex w-full flex-col items-center justify-center gap-0.5 rounded-xl bg-[#1B64F2] px-4 py-3 font-semibold text-white shadow-md transition-all hover:bg-blue-700 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B64F2] focus-visible:ring-offset-2"
      >
        <span className="flex items-center gap-2 text-sm">⚡ {label}</span>
        <span className="text-[10px] font-normal opacity-80">
          Auto-linked CIE-11 + CUPS + CUM payload · Res. 2275
        </span>
      </button>
    );
  }

  // variant === "approve"
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-1 rounded-lg bg-[#1B64F2] px-4 py-1.5 text-xs font-semibold text-white shadow-sm transition-all hover:bg-blue-700 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B64F2] focus-visible:ring-offset-2"
    >
      <Plus className="h-3.5 w-3.5" />
      {label}
    </button>
  );
};

/* ------------------------------------------------------------------ *
 * 4. NLP Search Bar
 * ------------------------------------------------------------------ */

export const NlpSearchBar: React.FC<{ placeholder?: string }> = ({
  placeholder = "Describe symptoms in plain language…",
}) => {
  const [value, setValue] = useState("");
  return (
    <div className="group flex items-center gap-3 rounded-xl border border-hairline bg-surface px-4 py-3 shadow-xs transition-all focus-within:border-[#1B64F2]/40 focus-within:ring-4 focus-within:ring-[#1B64F2]/10">
      <Search className="h-5 w-5 shrink-0 text-ink-subtle transition-colors group-focus-within:text-[#1B64F2]" />
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder}
        className="w-full bg-transparent text-sm text-ink placeholder:text-ink-subtle focus:outline-none"
      />
      <kbd className="hidden shrink-0 rounded border border-hairline bg-canvas px-1.5 py-0.5 text-[10px] font-medium text-ink-subtle sm:block">
        SNOMED-CT
      </kbd>
    </div>
  );
};

/* Backwards-compatible icon aliases used elsewhere in the app. */
export {
  AlertTriangle as AlertTriangleIcon,
  X as XIcon,
  Plus as PlusIcon,
  Search as SearchIcon,
  Lock as LockIcon,
} from "lucide-react";

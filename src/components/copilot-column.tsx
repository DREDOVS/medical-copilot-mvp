import { useEffect, useRef, useState } from "react";
import { AlertTriangle, Lock, Search, X } from "lucide-react";
import { ActionButton } from "./ui-kit";
import { useEhrStore } from "../store/useEhrStore";

/* ---- Helpers ----------------------------------------------------- */

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="mb-3 text-[11px] font-semibold uppercase tracking-widest text-ink-muted">
      {children}
    </h3>
  );
}

/* ---- Segmented control ------------------------------------------- */

type OrderTab = "suggested" | "confirmed";

function SegmentedControl({
  value,
  onChange,
}: {
  value: OrderTab;
  onChange: (v: OrderTab) => void;
}) {
  const tabs: { id: OrderTab; label: string }[] = [
    { id: "suggested", label: "AI Recommendations" },
    { id: "confirmed", label: "Confirmed Orders" },
  ];
  return (
    <div
      role="tablist"
      aria-label="Order source"
      className="relative grid grid-cols-2 gap-1 rounded-xl border border-hairline bg-canvas p-1"
    >
      {tabs.map((t) => {
        const active = value === t.id;
        return (
          <button
            key={t.id}
            role="tab"
            aria-selected={active}
            onClick={() => onChange(t.id)}
            className={`relative z-10 rounded-lg px-3 py-2 text-xs font-semibold transition-colors duration-150 ${
              active
                ? "bg-surface text-primary shadow-xs ring-1 ring-inset ring-hairline"
                : "text-ink-muted hover:text-ink"
            }`}
          >
            {t.label}
          </button>
        );
      })}
    </div>
  );
}

/* ---- Clinical Risk Scales (prop-driven, no store) ---------------- */

type HeartRisk = "low" | "moderate" | "high";

interface ScalePanelProps {
  gerdqScore: number;
  onGerdqChange: (v: number) => void;
  melenaChecked: boolean;
  onMelenaChange: (v: boolean) => void;
  heartRisk: HeartRisk;
  onHeartRiskChange: (v: HeartRisk) => void;
}

function ScaleInputPanel({
  gerdqScore,
  onGerdqChange,
  melenaChecked,
  onMelenaChange,
  heartRisk,
  onHeartRiskChange,
}: ScalePanelProps) {
  const gerdTier =
    gerdqScore >= 8
      ? { label: "High Likelihood", style: "bg-blue-50 text-primary ring-primary/20" }
      : gerdqScore >= 3
        ? { label: "Moderate Likelihood", style: "bg-amber-50 text-amber-700 ring-amber-200" }
        : { label: "Low Likelihood", style: "bg-slate-50 text-slate-500 ring-slate-200" };

  const heartInfo: Record<HeartRisk, { label: string; pct: string; style: string }> = {
    low: { label: "Low MACE Risk", pct: "1.7%", style: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
    moderate: { label: "Moderate MACE", pct: "12%", style: "bg-amber-50 text-amber-700 ring-amber-200" },
    high: { label: "High MACE Risk", pct: "65%", style: "bg-red-50 text-alert ring-alert/25" },
  };

  return (
    <section className="border-b border-hairline pb-4">
      <SectionHeading>Contextual Risk Scales</SectionHeading>

      <div className="flex flex-col gap-2.5">
        {/* GerdQ Slider */}
        <div className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-white shadow-xs">
          <div className="flex items-center justify-between border-b border-[#E5E7EB] px-3.5 py-2.5">
            <div>
              <p className="text-xs font-semibold text-ink">GerdQ Questionnaire</p>
              <p className="mt-0.5 text-[10px] text-ink-subtle">Symptom frequency · 0–18 pts</p>
            </div>
            <span className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[9px] font-bold text-ink-muted">
              K21.9
            </span>
          </div>
          <div className="px-3.5 py-3">
            <div className="flex items-center gap-3">
              <input
                type="range"
                min={0}
                max={18}
                step={1}
                value={gerdqScore}
                onChange={(e) => onGerdqChange(Number(e.target.value))}
                className="flex-1 cursor-pointer accent-[#1B64F2]"
              />
              <span className="w-7 shrink-0 rounded-lg border border-hairline bg-canvas py-0.5 text-center font-mono text-sm font-bold tabular-nums text-ink">
                {gerdqScore}
              </span>
            </div>
            <span
              className={`mt-2.5 inline-flex w-full justify-center rounded-lg px-2.5 py-1.5 text-[10px] font-semibold ring-1 ring-inset transition-colors duration-300 ${gerdTier.style}`}
            >
              {gerdqScore} Pts · {gerdTier.label}
            </span>
          </div>
        </div>

        {/* GBS Melena toggle */}
        <div className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-white shadow-xs">
          <div className="flex items-center justify-between border-b border-[#E5E7EB] px-3.5 py-2.5">
            <div>
              <p className="text-xs font-semibold text-ink">Glasgow-Blatchford Score</p>
              <p className="mt-0.5 text-[10px] text-ink-subtle">Upper GI bleeding risk</p>
            </div>
            <span className="rounded-full bg-red-50 px-2 py-0.5 text-[9px] font-semibold text-alert ring-1 ring-inset ring-alert/20">
              GI Bleed
            </span>
          </div>
          <div className="px-3.5 py-3">
            <label className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] px-2.5 py-2 transition-colors hover:bg-slate-50">
              <div>
                <p className="text-[11px] font-semibold text-ink">Melena / Active Bleed</p>
                <p className="text-[9px] text-ink-subtle">Present → +1 pt</p>
              </div>
              <div
                className={`relative h-5 w-9 rounded-full transition-colors duration-200 ${melenaChecked ? "bg-alert" : "bg-slate-200"}`}
                onClick={() => onMelenaChange(!melenaChecked)}
                role="switch"
                aria-checked={melenaChecked}
              >
                <div
                  className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-200 ${melenaChecked ? "translate-x-4" : "translate-x-0.5"}`}
                />
              </div>
            </label>
            <span
              className={`mt-2.5 inline-flex w-full justify-center rounded-lg px-2.5 py-1.5 text-[10px] font-semibold ring-1 ring-inset transition-colors duration-300 ${
                melenaChecked
                  ? "bg-red-50 text-alert ring-alert/25"
                  : "bg-emerald-50 text-emerald-700 ring-emerald-200"
              }`}
            >
              {melenaChecked ? "1 Pt · Moderate Risk / Admit" : "0 Pts · Low Risk / Outpatient"}
            </span>
          </div>
        </div>

        {/* HEART Score segment */}
        <div className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-white shadow-xs">
          <div className="flex items-center justify-between border-b border-[#E5E7EB] px-3.5 py-2.5">
            <div>
              <p className="text-xs font-semibold text-ink">HEART Score for MACE</p>
              <p className="mt-0.5 text-[10px] text-ink-subtle">ACS rule-out · 30-day events</p>
            </div>
            <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[9px] font-semibold text-amber-700 ring-1 ring-inset ring-amber-200">
              ACS
            </span>
          </div>
          <div className="px-3.5 py-3">
            <div className="grid grid-cols-3 gap-1 rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] p-1">
              {(["low", "moderate", "high"] as const).map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => onHeartRiskChange(level)}
                  className={`rounded-lg py-1.5 text-[10px] font-semibold transition-colors duration-150 ${
                    heartRisk === level
                      ? level === "low"
                        ? "bg-white text-emerald-600 shadow-xs ring-1 ring-inset ring-emerald-200"
                        : level === "moderate"
                          ? "bg-white text-amber-600 shadow-xs ring-1 ring-inset ring-amber-200"
                          : "bg-white text-alert shadow-xs ring-1 ring-inset ring-alert/25"
                      : "text-ink-muted hover:text-ink"
                  }`}
                >
                  {level === "low" ? "Low" : level === "moderate" ? "Moderate" : "High"}
                </button>
              ))}
            </div>
            <span
              className={`mt-2.5 inline-flex w-full justify-center rounded-lg px-2.5 py-1.5 text-[10px] font-semibold ring-1 ring-inset transition-colors duration-300 ${heartInfo[heartRisk].style}`}
            >
              {heartInfo[heartRisk].label} · {heartInfo[heartRisk].pct} MACE
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ================================================================== *
 * ORDERS WORKSPACE — Quick-add search, filter, and product cards
 * ================================================================== */

type FilterCategory = "All" | "Drugs" | "Labs/Studies" | "Referrals";
type ReferralPriority = "elective" | "urgent";

interface CatalogItem {
  id: string;
  category: Exclude<FilterCategory, "All">;
  title: string;
  code: string;
  status: "approved" | "blocked" | "active";
  blockedReason?: string;
  note?: string;
}

const CATALOG: CatalogItem[] = [
  {
    id: "cum-omeprazole",
    category: "Drugs",
    title: "Omeprazole 20mg Cap",
    code: "CUM: 1992834",
    status: "approved",
  },
  {
    id: "cum-amoxicillin",
    category: "Drugs",
    title: "Amoxicillin 500mg Tab",
    code: "CUM: 201142",
    status: "blocked",
    blockedReason: "PENICILLIN ALLERGY",
  },
  {
    id: "cups-endoscopy",
    category: "Labs/Studies",
    title: "Upper Endoscopy / EVDA",
    code: "CUPS: 441101",
    status: "approved",
    note: "GERD Alarm Symptoms",
  },
  {
    id: "ref-gastro",
    category: "Referrals",
    title: "Specialist Referral — Gastroenterology",
    code: "REF",
    status: "active",
  },
  {
    id: "cups-lipid",
    category: "Labs/Studies",
    title: "Fasting Lipid Panel",
    code: "CUPS: 903841",
    status: "approved",
  },
  {
    id: "cum-metformin",
    category: "Drugs",
    title: "Metformin 850mg Tab",
    code: "CUM: 2019834",
    status: "approved",
  },
  {
    id: "ref-cardio",
    category: "Referrals",
    title: "Specialist Referral — Cardiology",
    code: "REF",
    status: "active",
  },
];

const INITIAL_IDS = ["cum-omeprazole", "cum-amoxicillin", "cups-endoscopy", "ref-gastro"];

const CATEGORY_PILL: Record<Exclude<FilterCategory, "All">, string> = {
  Drugs: "bg-emerald-50 text-emerald-700 border-emerald-200",
  "Labs/Studies": "bg-blue-50 text-primary border-primary/25",
  Referrals: "bg-purple-50 text-purple-700 border-purple-200",
};

const CATEGORY_LABEL: Record<Exclude<FilterCategory, "All">, string> = {
  Drugs: "CUM",
  "Labs/Studies": "CUPS",
  Referrals: "REF",
};

function StatusBadge({
  item,
  priority,
}: {
  item: CatalogItem;
  priority?: ReferralPriority;
}) {
  if (item.status === "blocked") {
    return (
      <span className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide bg-red-50 text-alert ring-1 ring-inset ring-alert/25">
        <Lock className="size-2.5" />
        Blocked
      </span>
    );
  }
  if (item.category === "Referrals") {
    const isUrgent = priority === "urgent";
    return (
      <span
        className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[9px] font-semibold ring-1 ring-inset ${
          isUrgent
            ? "bg-amber-50 text-amber-700 ring-amber-200"
            : "bg-purple-50 text-purple-700 ring-purple-200"
        }`}
      >
        <span className="size-1.5 rounded-full bg-current" />
        {isUrgent ? "Urgent Referral" : "Referral Active"}
      </span>
    );
  }
  if (item.category === "Labs/Studies") {
    return (
      <span className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[9px] font-semibold bg-blue-50 text-primary ring-1 ring-inset ring-primary/25">
        <span className="size-1.5 rounded-full bg-current" />
        Approved
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[9px] font-semibold bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200">
      <span className="size-1.5 rounded-full bg-current" />
      Approved
    </span>
  );
}

function OrderCard({
  item,
  dosage,
  onDosageChange,
  priority,
  onPriorityChange,
  onRemove,
}: {
  item: CatalogItem;
  dosage: string;
  onDosageChange: (v: string) => void;
  priority: ReferralPriority;
  onPriorityChange: (v: ReferralPriority) => void;
  onRemove: () => void;
}) {
  const isBlocked = item.status === "blocked";

  return (
    <div
      className={`overflow-hidden rounded-xl border border-[#E5E7EB] bg-white shadow-xs transition-opacity ${
        isBlocked ? "opacity-50" : ""
      }`}
      style={isBlocked ? { cursor: "not-allowed" } : undefined}
    >
      {/* Card header */}
      <div className="flex items-start gap-2 px-3.5 pt-3 pb-2.5">
        {/* Type pill */}
        <span
          className={`mt-px shrink-0 rounded border px-1.5 py-0.5 font-mono text-[9px] font-bold ${
            CATEGORY_PILL[item.category]
          }`}
        >
          {CATEGORY_LABEL[item.category]}
        </span>

        {/* Title + code */}
        <div className="min-w-0 flex-1">
          <p
            className={`text-[11px] font-semibold leading-tight ${
              isBlocked ? "text-ink-muted line-through decoration-slate-300" : "text-ink"
            }`}
          >
            {item.title}
          </p>
          <p className="mt-0.5 font-mono text-[9px] text-ink-subtle">{item.code}</p>
        </div>

        {/* Remove button */}
        {!isBlocked && (
          <button
            type="button"
            onClick={onRemove}
            className="shrink-0 inline-flex size-5 items-center justify-center rounded text-ink-subtle transition-colors hover:bg-slate-100 hover:text-ink"
          >
            <X className="size-3" />
          </button>
        )}
      </div>

      {/* Status badge row */}
      <div className="flex items-center justify-between px-3.5 pb-2.5">
        <StatusBadge item={item} priority={priority} />
      </div>

      {/* Card body — type-specific */}
      {!isBlocked && (
        <div className="border-t border-[#E5E7EB] px-3.5 py-2.5">
          {item.category === "Drugs" && (
            <label className="flex items-center gap-2">
              <span className="shrink-0 text-[10px] font-medium text-ink-subtle">Dosage</span>
              <input
                type="text"
                value={dosage}
                onChange={(e) => onDosageChange(e.target.value)}
                className="min-w-0 flex-1 rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] px-2 py-1 text-[11px] font-medium text-ink placeholder:text-ink-subtle focus:border-primary/40 focus:outline-none focus:ring-2 focus:ring-primary/10"
                placeholder="e.g. 1 cap / 24h × 30 days"
              />
            </label>
          )}

          {item.category === "Labs/Studies" && item.note && (
            <div className="flex items-start gap-1.5">
              <span className="mt-px shrink-0 text-[10px] font-medium text-ink-subtle">Note</span>
              <span className="text-[11px] font-medium text-ink">{item.note}</span>
            </div>
          )}

          {item.category === "Referrals" && (
            <div className="flex items-center gap-2">
              <span className="shrink-0 text-[10px] font-medium text-ink-subtle">Priority</span>
              <div className="flex flex-1 gap-1 rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] p-0.5">
                {(["elective", "urgent"] as const).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => onPriorityChange(p)}
                    className={`flex-1 rounded-md py-1 text-[10px] font-semibold capitalize transition-colors ${
                      priority === p
                        ? p === "elective"
                          ? "bg-white text-purple-600 shadow-xs ring-1 ring-inset ring-purple-200"
                          : "bg-white text-amber-600 shadow-xs ring-1 ring-inset ring-amber-200"
                        : "text-ink-muted hover:text-ink"
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Blocked strip */}
      {isBlocked && (
        <div className="flex items-center gap-1.5 border-t border-alert/20 bg-red-50/60 px-3.5 py-2">
          <AlertTriangle className="size-3 shrink-0 text-alert" />
          <span className="text-[9px] font-bold uppercase tracking-wide text-alert">
            Blocked — {item.blockedReason}
          </span>
        </div>
      )}
    </div>
  );
}

function OrdersWorkspace() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<FilterCategory>("All");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [addedIds, setAddedIds] = useState<string[]>(INITIAL_IDS);
  const [dosages, setDosages] = useState<Record<string, string>>({
    "cum-omeprazole": "1 cap / 24h × 30 days",
    "cum-metformin": "1 tab / 12h × 30 days",
  });
  const [priorities, setPriorities] = useState<Record<string, ReferralPriority>>({
    "ref-gastro": "elective",
    "ref-cardio": "elective",
  });

  const searchRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    function onOutside(e: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, []);

  const addedItems = CATALOG.filter((c) => addedIds.includes(c.id));

  // Items not yet added — shown in dropdown
  const catalogSuggestions = CATALOG.filter(
    (c) =>
      !addedIds.includes(c.id) &&
      (search === "" || c.title.toLowerCase().includes(search.toLowerCase()) || c.code.toLowerCase().includes(search.toLowerCase())),
  );

  // Filter and search the added items
  const visibleItems = addedItems.filter((c) => {
    const matchCategory = filter === "All" || c.category === filter;
    const query = search.toLowerCase();
    const matchSearch =
      !query ||
      c.title.toLowerCase().includes(query) ||
      c.code.toLowerCase().includes(query);
    return matchCategory && matchSearch;
  });

  const handleAdd = (id: string) => {
    setAddedIds((prev) => [...prev, id]);
    setSearch("");
    setDropdownOpen(false);
  };

  const handleRemove = (id: string) => {
    setAddedIds((prev) => prev.filter((x) => x !== id));
  };

  const filters: FilterCategory[] = ["All", "Drugs", "Labs/Studies", "Referrals"];

  const filterCount = (cat: FilterCategory) => {
    if (cat === "All") return addedItems.length;
    return addedItems.filter((c) => c.category === cat).length;
  };

  return (
    <section className="border-t border-hairline pt-4">
      <SectionHeading>Orders, Prescriptions & Referrals</SectionHeading>

      {/* ── Fast-Add Search Bar ── */}
      <div className="relative mb-3" ref={searchRef}>
        <div className="flex items-center gap-2 rounded-xl border border-[#E5E7EB] bg-white px-3 py-2 shadow-xs transition-all focus-within:border-primary/40 focus-within:ring-2 focus-within:ring-primary/10">
          <Search className="size-3.5 shrink-0 text-ink-subtle" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setDropdownOpen(e.target.value.length > 0);
            }}
            onFocus={() => search.length > 0 && setDropdownOpen(true)}
            placeholder="Search drug, procedure, or referral…"
            className="flex-1 bg-transparent text-[11px] text-ink placeholder:text-ink-subtle focus:outline-none"
          />
          {search && (
            <button
              type="button"
              onClick={() => { setSearch(""); setDropdownOpen(false); }}
              className="shrink-0 text-ink-subtle hover:text-ink"
            >
              <X className="size-3.5" />
            </button>
          )}
        </div>

        {/* Dropdown — catalog suggestions */}
        {dropdownOpen && (
          <div className="absolute left-0 right-0 top-full z-20 mt-1 overflow-hidden rounded-xl border border-[#E5E7EB] bg-white shadow-lg">
            {catalogSuggestions.length === 0 ? (
              <p className="px-3.5 py-3 text-center text-[11px] text-ink-subtle">
                No items to add matching "{search}"
              </p>
            ) : (
              <ul>
                {catalogSuggestions.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => handleAdd(item.id)}
                      className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left transition-colors hover:bg-[#F8FAFC]"
                    >
                      <span
                        className={`shrink-0 rounded border px-1.5 py-0.5 font-mono text-[9px] font-bold ${CATEGORY_PILL[item.category]}`}
                      >
                        {CATEGORY_LABEL[item.category]}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[11px] font-semibold text-ink">{item.title}</p>
                        <p className="font-mono text-[9px] text-ink-subtle">{item.code}</p>
                      </div>
                      <span className="shrink-0 text-[10px] font-semibold text-primary">+ Add</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      {/* ── Filter Chips ── */}
      <div className="mb-3 flex items-center gap-1.5 overflow-x-auto pb-0.5">
        {filters.map((cat) => {
          const active = filter === cat;
          const count = filterCount(cat);
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-semibold transition-colors ${
                active
                  ? "bg-ink text-white"
                  : "bg-canvas text-ink-muted ring-1 ring-inset ring-[#E5E7EB] hover:bg-slate-100 hover:text-ink"
              }`}
            >
              {cat}
              <span
                className={`inline-flex items-center justify-center rounded-full px-1 py-px text-[8px] font-bold ${
                  active ? "bg-white/20 text-white" : "bg-slate-200 text-ink-muted"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* ── Order Cards ── */}
      {visibleItems.length === 0 ? (
        <div className="flex items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/40 py-8">
          <p className="text-center text-[11px] text-ink-subtle">
            {search ? `No orders match "${search}"` : "No orders in this category."}
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {visibleItems.map((item) => (
            <OrderCard
              key={item.id}
              item={item}
              dosage={dosages[item.id] ?? ""}
              onDosageChange={(v) => setDosages((prev) => ({ ...prev, [item.id]: v }))}
              priority={priorities[item.id] ?? "elective"}
              onPriorityChange={(v) => setPriorities((prev) => ({ ...prev, [item.id]: v }))}
              onRemove={() => handleRemove(item.id)}
            />
          ))}
        </div>
      )}
    </section>
  );
}

/* ---- RIPS finalization ------------------------------------------- */

function RipsFinalization() {
  const generateRipsPayload = useEhrStore((s) => s.generateRipsPayload);

  const handleClose = () => {
    const payload = generateRipsPayload();
    console.log("RIPS payload (Res. 2275):", payload);
  };

  return (
    <section className="border-t border-hairline pt-4">
      <ActionButton
        variant="rips"
        label="Close Consultation & Generate RIPS"
        onClick={handleClose}
      />
    </section>
  );
}

/* ---- Column root ------------------------------------------------- */

export default function CopilotColumn({
  gerdqScore,
  onGerdqChange,
  melenaChecked,
  onMelenaChange,
  heartRisk,
  onHeartRiskChange,
}: ScalePanelProps) {
  const [tab, setTab] = useState<OrderTab>("suggested");

  return (
    <div className="flex flex-col gap-4">
      {/* 1 — Tab filter */}
      <SegmentedControl value={tab} onChange={setTab} />

      {/* 2 — Risk scales (top 1/3) */}
      <ScaleInputPanel
        gerdqScore={gerdqScore}
        onGerdqChange={onGerdqChange}
        melenaChecked={melenaChecked}
        onMelenaChange={onMelenaChange}
        heartRisk={heartRisk}
        onHeartRiskChange={onHeartRiskChange}
      />

      {/* 3 — Orders workspace (middle 1/3) */}
      <OrdersWorkspace />

      {/* 4 — RIPS close & generate (bottom) */}
      <RipsFinalization />
    </div>
  );
}

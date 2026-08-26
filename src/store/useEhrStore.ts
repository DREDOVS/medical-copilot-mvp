// Global EHR state — reactivity across all 3 columns (Context / SOAP / Copilot).
import { create } from "zustand";

export interface Symptom {
  id: string;
  label: string;
  status: "active" | "alert" | "inactive";
}

export interface Order {
  id: string;
  code: string; // CUPS or CUM
  name: string;
  type: "CUPS" | "CUM";
  status: "pending" | "approved" | "blocked";
  blockedReason?: string;
}

export interface RipsPayload {
  patient_id: string;
  primary_diagnosis: { code: string; label: string } | null;
  cups_procedures: Order[];
  cum_medications: Order[];
  timestamp: string;
}

/** Bayesian override applied by a clinical risk scale to a differential. */
export interface ScaleResult {
  matchOverride?: number;  // absolute % to display instead of the static score
  ruledOut?: boolean;      // flag with green "Ruled Out" badge
  rankLast?: boolean;      // push to bottom of the differential stack
}

interface EhrState {
  patientId: string;
  activeSymptoms: Symptom[];
  activeDiagnosis: { code: string; label: string } | null;
  orders: Order[];
  scaleOverrides: Record<string, ScaleResult>;

  // Actions
  toggleSymptom: (id: string) => void;
  setDiagnosis: (code: string, label: string) => void;
  approveOrder: (id: string) => void;
  generateRipsPayload: () => RipsPayload;
  applyScaleOverride: (code: string, result: ScaleResult | null) => void;
}

export const useEhrStore = create<EhrState>((set, get) => ({
  patientId: "1.024.887.301",
  scaleOverrides: {},
  activeSymptoms: [
    { id: "1", label: "Heartburn", status: "active" },
    { id: "2", label: "Epigastric Pain", status: "active" },
    { id: "3", label: "Nausea", status: "active" },
    { id: "4", label: "Regurgitation", status: "active" },
    { id: "5", label: "Melena", status: "alert" },
  ],
  activeDiagnosis: { code: "K21.9", label: "GERD" },
  orders: [
    { id: "101", code: "895101", name: "Electrocardiogram", type: "CUPS", status: "approved" },
    { id: "102", code: "903841", name: "Lipid Panel", type: "CUPS", status: "pending" },
    { id: "201", code: "1992834", name: "Aspirin 100 mg", type: "CUM", status: "approved" },
    {
      id: "202",
      code: "201142",
      name: "Amoxicillin 500 mg",
      type: "CUM",
      status: "blocked",
      blockedReason: "BLOCKED — ALLERGY RISK",
    },
  ],

  toggleSymptom: (id) =>
    set((state) => ({
      activeSymptoms: state.activeSymptoms.map((s) =>
        s.id === id ? { ...s, status: s.status === "active" ? "inactive" : "active" } : s,
      ),
    })),

  setDiagnosis: (code, label) => set({ activeDiagnosis: { code, label } }),

  // Safety interlock: a blocked order (e.g. allergy collision) can never be approved.
  approveOrder: (id) =>
    set((state) => ({
      orders: state.orders.map((o) =>
        o.id === id && o.status !== "blocked" ? { ...o, status: "approved" } : o,
      ),
    })),

  applyScaleOverride: (code, result) =>
    set((state) => {
      const next = { ...state.scaleOverrides };
      if (result === null) {
        delete next[code];
      } else {
        next[code] = result;
      }
      return { scaleOverrides: next };
    }),

  // Resolution 2275 — Tríada Normativa (CIE-11 + CUPS + CUM)
  generateRipsPayload: () => {
    const { patientId, activeDiagnosis, orders } = get();
    return {
      patient_id: patientId,
      primary_diagnosis: activeDiagnosis,
      cups_procedures: orders.filter((o) => o.type === "CUPS" && o.status === "approved"),
      cum_medications: orders.filter((o) => o.type === "CUM" && o.status === "approved"),
      timestamp: new Date().toISOString(),
    };
  },
}));

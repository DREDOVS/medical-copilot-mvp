import { useState } from "react";
import ContextColumn from "./components/context-column";
import SoapColumn from "./components/soap-column";
import CopilotColumn from "./components/copilot-column";

type HeartRisk = "low" | "moderate" | "high";

function Column({
  width,
  surface,
  label,
  hint,
  children,
  rawLayout = false,
}: {
  width: string;
  surface: boolean;
  label: string;
  hint: string;
  children?: React.ReactNode;
  rawLayout?: boolean;
}) {
  return (
    <div
      className={`flex h-full flex-col ${surface ? "bg-surface" : "bg-canvas"}`}
      style={{ width }}
    >
      {/* Column header — quiet zone label */}
      <div className="flex items-baseline justify-between px-6 pb-3 pt-5">
        <h2 className="text-xs font-semibold uppercase tracking-widest text-ink-muted">{label}</h2>
        <span className="text-[10px] font-medium text-ink-subtle">{hint}</span>
      </div>
      {rawLayout ? (
        <div className="min-h-0 flex-1 flex flex-col">{children}</div>
      ) : (
        <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-6">{children}</div>
      )}
    </div>
  );
}

export default function App() {
  const [gerdqScore, setGerdqScore] = useState(10);
  const [melenaChecked, setMelenaChecked] = useState(false);
  const [heartRisk, setHeartRisk] = useState<HeartRisk>("low");

  return (
    <div className="flex h-full flex-col bg-canvas">
      {/* Top app bar */}
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-hairline bg-surface px-6">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex size-6 items-center justify-center rounded-md bg-primary text-white">
            <svg viewBox="0 0 24 24" className="size-3.5" fill="currentColor" aria-hidden="true">
              <path d="M13 2v6h6l-8 14v-6H5L13 2Z" />
            </svg>
          </span>
          <span className="text-sm font-semibold tracking-tight text-ink">Clinical Copilot</span>
          <span className="ml-1 rounded-full bg-canvas px-2 py-0.5 text-[10px] font-medium text-ink-muted">
            CDSS
          </span>
        </div>
        <div className="flex items-center gap-3 text-xs text-ink-muted">
          <span className="tabular-nums">Encounter · #A-2048</span>
          <span className="size-1 rounded-full bg-hairline" />
          <span className="inline-flex size-7 items-center justify-center rounded-full bg-canvas text-[11px] font-semibold text-ink-muted">
            MD
          </span>
        </div>
      </header>

      {/* Workspace — strict 3-column grid, 25 / 50 / 25 */}
      <main className="mx-auto flex min-h-0 w-full max-w-[1440px] flex-1 divide-x divide-hairline">
        <Column width="25%" surface={false} rawLayout label="Context" hint="Inputs · Differentials">
          <ContextColumn gerdqScore={gerdqScore} melenaChecked={melenaChecked} heartRisk={heartRisk} />
        </Column>
        <Column width="50%" surface rawLayout label="SOAP Workspace" hint="Legal record · Past labs">
          <SoapColumn />
        </Column>
        <Column width="25%" surface={false} label="Copilot" hint="Orders · Risk scales">
          <CopilotColumn
            gerdqScore={gerdqScore}
            onGerdqChange={setGerdqScore}
            melenaChecked={melenaChecked}
            onMelenaChange={setMelenaChecked}
            heartRisk={heartRisk}
            onHeartRiskChange={setHeartRisk}
          />
        </Column>
      </main>
    </div>
  );
}

"use client";

import { createContext, useContext, useId, useState, type ReactNode } from "react";
import type { Measure } from "@/lib/projects";

// "Show how every number was measured": one switch opens every conditions note
// on the page; each number can also be opened on its own.
const ShowAll = createContext<{ all: boolean; setAll: (v: boolean) => void }>({ all: false, setAll: () => {} });

export function ConditionsProvider({ children }: { children: ReactNode }) {
  const [all, setAll] = useState(false);
  return <ShowAll.Provider value={{ all, setAll }}>{children}</ShowAll.Provider>;
}

export function ConditionsToggle() {
  const { all, setAll } = useContext(ShowAll);
  return (
    <button type="button" className="conditions-toggle" aria-pressed={all} onClick={() => setAll(!all)}>
      <span className="switch" aria-hidden="true" />
      Show how each number was measured
    </button>
  );
}

function MeasureItem({ m, compact }: { m: Measure; compact?: boolean }) {
  const { all } = useContext(ShowAll);
  const [own, setOwn] = useState<boolean | null>(null);
  const open = own ?? all;
  const id = useId();
  return (
    <li className={compact ? "measure compact" : "measure"}>
      <span className="value">{m.value}</span>
      <span className="label">{m.label}</span>
      <button type="button" className="how" aria-expanded={open} aria-controls={id} onClick={() => setOwn(!open)}>
        {open ? "Hide conditions" : "How it was measured"}
      </button>
      <p id={id} className="conditions" hidden={!open}>
        {m.conditions}
      </p>
    </li>
  );
}

export function MeasureList({ measures, compact }: { measures: Measure[]; compact?: boolean }) {
  return (
    <ul className="measures">
      {measures.map((m) => (
        <MeasureItem key={m.label} m={m} compact={compact} />
      ))}
    </ul>
  );
}

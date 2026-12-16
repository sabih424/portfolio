import type { CSSProperties } from "react";
import type { Stage } from "@/lib/projects";

/** A project's data path, left to right (top to bottom on narrow screens). */
export function Flow({ stages, label, thumb }: { stages: Stage[]; label: string; thumb?: boolean }) {
  return (
    <ol className={thumb ? "flow thumb" : "flow"} aria-label={label} style={{ "--stages": stages.length } as CSSProperties}>
      {stages.map((s) => (
        <li key={s.name}>
          <span className="stage">{s.name}</span>
          <span className="detail">{s.detail}</span>
        </li>
      ))}
    </ol>
  );
}

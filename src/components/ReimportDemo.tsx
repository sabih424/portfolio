"use client";

import { useState } from "react";
import { formatCents, keyInputs, parseRows, sha256Hex, type RowError } from "@/lib/ledger";

const SAMPLE = [
  "2026-11-28,TIM HORTONS #102,-2.10",
  "2026-11-28,TIM HORTONS #102,-2.10",
  "2026-11-28,UBER EATS TORONTO,-48.77",
  "2026-11-29,PAYROLL DEPOSIT,1250.00",
  "2026-11-29,RENT,(1450.00)",
  "2026-11-30,CINEPLEX #888,-17.525",
].join("\n");

type Outcome = {
  run: number;
  rows: { line: number; date: string; description: string; cents: number; key: string; added: boolean }[];
  errors: RowError[];
};

export function ReimportDemo() {
  const [text, setText] = useState(SAMPLE);
  const [stored, setStored] = useState<Set<string>>(new Set());
  const [last, setLast] = useState<Outcome | null>(null);
  const [runs, setRuns] = useState(0);

  async function runImport() {
    const { rows, errors } = parseRows(text);
    const inputs = keyInputs(rows);
    const keys = await Promise.all(inputs.map(sha256Hex));
    const next = new Set(stored);
    const out = rows.map((r, i) => {
      const added = !next.has(keys[i]);
      next.add(keys[i]);
      return { ...r, key: keys[i], added };
    });
    setStored(next);
    setRuns((n) => n + 1);
    setLast({ run: runs + 1, rows: out, errors });
  }

  function clear() {
    setStored(new Set());
    setLast(null);
    setRuns(0);
  }

  const added = last?.rows.filter((r) => r.added).length ?? 0;
  const skipped = (last?.rows.length ?? 0) - added;

  return (
    <section id="reimport" className="toy" aria-labelledby="reimport-title">
      <h2 id="reimport-title">Import the same bank file twice</h2>
      <p className="intro">
        LedgerLite gives every row a SHA-256 key made from its date, lowercase description, amount in cents, and how many
        identical rows came before it in the same file. Import this file once and every valid row is added, including both
        $2.10 coffees. Import it again and every row is skipped. Edit the rows to try your own; the format is date,
        description, amount.
      </p>

      <label className="visually-hidden" htmlFor="reimport-csv">
        Bank file rows
      </label>
      <textarea id="reimport-csv" rows={7} spellCheck={false} value={text} onChange={(e) => setText(e.target.value)} />

      <div className="actions">
        <button type="button" className="button" onClick={runImport}>
          Import file
        </button>
        <button type="button" className="button secondary" onClick={clear} disabled={stored.size === 0}>
          Empty the ledger
        </button>
      </div>

      {last ? (
        <>
          <p className="verdict ok" role="status">
            Import {last.run}: {added} added, {skipped} skipped as already imported
            {last.errors.length ? `, ${last.errors.length} rejected` : ""}. The ledger now holds {stored.size} rows.
          </p>
          <div className="table-scroll">
            <table className="ledger-table">
              <thead>
                <tr>
                  <th scope="col">Line</th>
                  <th scope="col">Result</th>
                  <th scope="col">Date</th>
                  <th scope="col">Description</th>
                  <th scope="col" className="num">
                    Amount
                  </th>
                  <th scope="col">Key (first 12 characters)</th>
                </tr>
              </thead>
              <tbody>
                {last.rows.map((r) => (
                  <tr key={r.line}>
                    <td>{r.line}</td>
                    <td>
                      <span className={r.added ? "tag added" : "tag skipped"}>{r.added ? "Added" : "Skipped"}</span>
                    </td>
                    <td>{r.date}</td>
                    <td>{r.description}</td>
                    <td className="num">{formatCents(r.cents)}</td>
                    <td>
                      <code title={r.key}>{r.key.slice(0, 12)}</code>
                    </td>
                  </tr>
                ))}
                {last.errors.map((e) => (
                  <tr key={`e${e.line}`}>
                    <td>{e.line}</td>
                    <td>
                      <span className="tag error">Rejected</span>
                    </td>
                    <td colSpan={4}>{e.message}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : null}
    </section>
  );
}

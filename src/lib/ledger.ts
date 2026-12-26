// LedgerLite's amount parser and re-import key, ported from the Java API
// (ingest/Money.java and ingest/ImportHasher.java) for the playground.

/** Parses a bank-export amount into integer cents. Accepts "12.34", "-$1,234.56" and "(12.34)". */
export function parseCents(raw: string): number {
  let s = raw.trim();
  if (!s) throw new Error("amount is missing");
  let negative = false;
  if (s.startsWith("(") && s.endsWith(")")) {
    negative = true;
    s = s.slice(1, -1).trim();
  }
  if (s.startsWith("-")) {
    negative = !negative;
    s = s.slice(1).trim();
  } else if (s.startsWith("+")) {
    s = s.slice(1).trim();
  }
  if (s.startsWith("$")) s = s.slice(1).trim();
  s = s.replaceAll(",", "");
  const m = /^(\d+)(?:\.(\d{1,2}))?$/.exec(s);
  if (!m) throw new Error(`not a valid amount: "${raw.trim()}"`);
  // Whole dollars and cents are combined as integers, so no floating-point rounding happens.
  const cents = Number(m[1]) * 100 + Number((m[2] ?? "").padEnd(2, "0"));
  if (!Number.isSafeInteger(cents)) throw new Error(`amount is too large: "${raw.trim()}"`);
  return negative ? -cents : cents;
}

export function formatCents(cents: number): string {
  const sign = cents < 0 ? "-" : "";
  const abs = Math.abs(cents);
  return `${sign}$${Math.floor(abs / 100).toLocaleString("en-CA")}.${String(abs % 100).padStart(2, "0")}`;
}

export type Row = { line: number; date: string; description: string; cents: number };
export type RowError = { line: number; message: string };

/** Date.parse accepts 2026-02-30 and rolls it into March, so check that the date survives a round trip. */
function isRealDate(s: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(s);
}

/** Reads "date,description,amount" lines. Keeps it simple: no quoted commas in the playground. */
export function parseRows(text: string): { rows: Row[]; errors: RowError[] } {
  const rows: Row[] = [];
  const errors: RowError[] = [];
  text.split(/\r?\n/).forEach((raw, i) => {
    const line = i + 1;
    if (!raw.trim()) return;
    const parts = raw.split(",");
    if (parts.length !== 3) {
      errors.push({ line, message: "needs exactly 3 columns: date, description, amount" });
      return;
    }
    const [date, description, amount] = parts.map((p) => p.trim());
    if (!isRealDate(date)) {
      errors.push({ line, message: `"${date}" is not a date like 2026-11-28` });
      return;
    }
    if (!description) {
      errors.push({ line, message: "description is empty" });
      return;
    }
    try {
      rows.push({ line, date, description, cents: parseCents(amount) });
    } catch (e) {
      errors.push({ line, message: (e as Error).message });
    }
  });
  return { rows, errors };
}

/**
 * The text each row's SHA-256 key is made from: date | lowercase description | cents | occurrence.
 * The occurrence number counts identical rows within one file, so two real $2.10 coffees on the
 * same day stay two transactions, while importing the same file twice adds them only once.
 */
export function keyInputs(rows: Row[]): string[] {
  const seen = new Map<string, number>();
  return rows.map((r) => {
    const base = `${r.date}|${r.description.toLowerCase()}|${r.cents}`;
    const n = (seen.get(base) ?? 0) + 1;
    seen.set(base, n);
    return `${base}|${n}`;
  });
}

export async function sha256Hex(text: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

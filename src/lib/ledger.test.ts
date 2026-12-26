import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { formatCents, keyInputs, parseCents, parseRows, sha256Hex } from "./ledger";

describe("parseCents (port of LedgerLite's Money.parseCents)", () => {
  it.each([
    ["12.34", 1234],
    ["-12.34", -1234],
    ["1,234.56", 123456],
    ["$12.34", 1234],
    ["-$12.34", -1234],
    ["(12.34)", -1234],
    ["+7", 700],
    ["0.1", 10],
    ["0.07", 7],
  ])("%s -> %i cents", (raw, cents) => {
    expect(parseCents(raw)).toBe(cents);
  });

  it.each(["", "12.345", "abc", "1.2.3", "$", "12,34.5x"])("rejects %j", (raw) => {
    expect(() => parseCents(raw)).toThrow();
  });
});

describe("formatCents", () => {
  it("formats negatives and thousands", () => {
    expect(formatCents(-123456)).toBe("-$1,234.56");
    expect(formatCents(7)).toBe("$0.07");
  });
});

describe("re-import keys (port of LedgerLite's ImportHasher)", () => {
  const csv = ["2026-11-28,TIM HORTONS #102,-2.10", "2026-11-28,Tim Hortons #102,-2.10", "2026-11-29,RENT,-1450.00"].join("\n");

  it("numbers identical rows so two same-day purchases stay two", () => {
    const { rows, errors } = parseRows(csv);
    expect(errors).toEqual([]);
    expect(keyInputs(rows)).toEqual([
      "2026-11-28|tim hortons #102|-210|1",
      "2026-11-28|tim hortons #102|-210|2",
      "2026-11-29|rent|-145000|1",
    ]);
  });

  it("gives the same keys when the same file is read again", () => {
    expect(keyInputs(parseRows(csv).rows)).toEqual(keyInputs(parseRows(csv).rows));
  });

  it("hashes with SHA-256 like the Java API", async () => {
    const text = "2026-11-28|tim hortons #102|-210|1";
    expect(await sha256Hex(text)).toBe(createHash("sha256").update(text, "utf8").digest("hex"));
  });

  it("reports bad rows by line number", () => {
    const { rows, errors } = parseRows("2026-13-45,X,1\n\n2026-11-01,Coffee,abc\n2026-11-01,Coffee,4.50\n2026-02-30,X,1");
    expect(rows).toHaveLength(1);
    expect(errors.map((e) => e.line)).toEqual([1, 3, 5]);
  });
});

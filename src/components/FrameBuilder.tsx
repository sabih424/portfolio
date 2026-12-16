"use client";

import { useMemo, useState } from "react";
import { checkFrame, encodeFrame, encodeReading, FIELDS, TYPE_READING } from "@/lib/frame";

type Inputs = { tempC: string; pressureHpa: string; humidityPct: string; seq: string; tsMs: string };

const START: Inputs = { tempC: "22.5", pressureHpa: "1013.25", humidityPct: "45", seq: "7", tsMs: "1234" };

const LABELS: Record<keyof Inputs, string> = {
  tempC: "Temperature (°C)",
  pressureHpa: "Pressure (hPa)",
  humidityPct: "Humidity (%RH)",
  seq: "Sequence number",
  tsMs: "Board time (ms)",
};

function hex(b: number) {
  return b.toString(16).padStart(2, "0").toUpperCase();
}

export function FrameBuilder() {
  const [inputs, setInputs] = useState<Inputs>(START);
  // Bytes the reader has flipped, by index; cleared when the inputs change.
  const [flipped, setFlipped] = useState<Set<number>>(new Set());

  const clean = useMemo(() => {
    const n = (v: string) => (Number.isFinite(Number(v)) ? Number(v) : 0);
    const payload = encodeReading({
      tempC: n(inputs.tempC),
      pressureHpa: n(inputs.pressureHpa),
      humidityPct: n(inputs.humidityPct),
      fwDropped: 0,
    });
    return encodeFrame(TYPE_READING, n(inputs.seq), n(inputs.tsMs), payload);
  }, [inputs]);

  const received = useMemo(() => {
    const out = clean.slice();
    for (const i of flipped) out[i] ^= 0x01;
    return out;
  }, [clean, flipped]);

  const result = checkFrame(received);

  function update(key: keyof Inputs, value: string) {
    setInputs((s) => ({ ...s, [key]: value }));
    setFlipped(new Set());
  }

  function toggle(i: number) {
    setFlipped((s) => {
      const next = new Set(s);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
  }

  return (
    <section id="frame" className="toy" aria-labelledby="frame-title">
      <h2 id="frame-title">Build a sensor frame, then break it</h2>
      <p className="intro">
        This is the 28-byte frame my STM32 firmware sends for every BME280 reading, built here with the same encoder and
        CRC-16 the gateway uses. Change a value to see which bytes move. Then click any byte to flip its lowest bit, the way
        noise on a serial line would, and see whether the gateway would accept the frame.
      </p>

      <div className="fields">
        {(Object.keys(LABELS) as (keyof Inputs)[]).map((k) => (
          <div className="field" key={k}>
            <label htmlFor={`frame-${k}`}>{LABELS[k]}</label>
            <input id={`frame-${k}`} inputMode="decimal" value={inputs[k]} onChange={(e) => update(k, e.target.value)} />
          </div>
        ))}
      </div>

      <ul className="bytes" aria-label="Frame bytes, grouped by field">
        {FIELDS.map((f) => (
          <li className="byte-group" key={f.name}>
            <span className="name">{f.name}</span>
            <span className="cells">
              {Array.from({ length: f.end - f.start }, (_, k) => {
                const i = f.start + k;
                const isFlipped = flipped.has(i);
                return (
                  <button
                    key={i}
                    type="button"
                    className="byte"
                    data-group={f.name}
                    data-flipped={isFlipped}
                    aria-pressed={isFlipped}
                    aria-label={`Byte ${i}, ${f.name}, value ${hex(received[i])}${isFlipped ? ", flipped" : ""}`}
                    onClick={() => toggle(i)}
                  >
                    {hex(received[i])}
                  </button>
                );
              })}
            </span>
          </li>
        ))}
      </ul>

      <p className={result.ok ? "verdict ok" : "verdict bad"} role="status">
        {result.ok
          ? flipped.size === 0
            ? "Accepted. The CRC over bytes 2 to 25 matches the last two bytes."
            : "Accepted. The flips cancelled out, so the frame is back to a valid one."
          : result.expected || result.got
            ? `Rejected: ${result.reason}. Computed CRC ${hex(result.expected >> 8)}${hex(result.expected & 0xff)}, frame says ${hex(result.got >> 8)}${hex(result.got & 0xff)}.`
            : `Rejected: ${result.reason}.`}
      </p>

      <div className="actions">
        <button type="button" className="button secondary" onClick={() => setFlipped(new Set())} disabled={flipped.size === 0}>
          Undo flips
        </button>
        <button
          type="button"
          className="button secondary"
          onClick={() => {
            setInputs(START);
            setFlipped(new Set());
          }}
        >
          Reset to the test frame
        </button>
      </div>
    </section>
  );
}

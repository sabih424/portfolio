import { describe, expect, it } from "vitest";
import { checkFrame, crc16, encodeFrame, encodeReading, FIELDS, FRAME_LEN, toHex, TYPE_READING } from "./frame";

// The same golden bytes the firmware's C tests and the gateway's Python tests assert
// (stm32-sensor-dashboard: firmware/test/test_main.c, gateway/tests/test_protocol.py).
const GOLDEN = "aa550e0107000000d2040000ca080000149c9a00c8af00000300172e";

describe("STM32 frame protocol port", () => {
  it("matches the CRC-16/CCITT-FALSE check value", () => {
    expect(crc16(new TextEncoder().encode("123456789"))).toBe(0x29b1);
  });

  it("builds the golden frame byte for byte", () => {
    const payload = encodeReading({ tempC: 22.5, pressureHpa: 1013.25, humidityPct: 45, fwDropped: 3 });
    const frame = encodeFrame(TYPE_READING, 7, 1234, payload);
    expect(toHex(frame)).toBe(GOLDEN);
    expect(frame.length).toBe(FRAME_LEN);
  });

  it("encodes negative temperatures as signed integers", () => {
    const payload = encodeReading({ tempC: -12.34, pressureHpa: 990, humidityPct: 0, fwDropped: 0 });
    expect(new DataView(payload.buffer).getInt32(0, true)).toBe(-1234);
  });

  it("accepts the golden frame and rejects every single-bit flip after the sync bytes", () => {
    const good = Uint8Array.from(GOLDEN.match(/../g)!.map((h) => parseInt(h, 16)));
    expect(checkFrame(good).ok).toBe(true);
    for (let i = 2; i < good.length; i++) {
      for (let bit = 0; bit < 8; bit++) {
        const bad = good.slice();
        bad[i] ^= 1 << bit;
        expect(checkFrame(bad).ok).toBe(false);
      }
    }
  });

  it("labels every byte of the frame exactly once", () => {
    const covered = FIELDS.flatMap((f) => Array.from({ length: f.end - f.start }, (_, i) => f.start + i));
    expect(covered).toEqual(Array.from({ length: FRAME_LEN }, (_, i) => i));
  });
});

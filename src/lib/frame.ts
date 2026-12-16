// The STM32 sensor node's wire protocol, ported from the project's gateway
// (sensor_gateway/protocol.py) so the playground builds the same bytes the
// firmware sends.
//
// off size field
// 0   2    sync  AA 55
// 2   1    len   payload length (14 for a reading)
// 3   1    type  0x01 = reading
// 4   4    seq   u32 little-endian
// 8   4    ts_ms u32 little-endian
// 12  14   payload: temp i32 (0.01 C), pressure u32 (0.01 Pa),
//                   humidity u32 (0.001 %RH), fw_dropped u16
// 26  2    crc   CRC-16/CCITT-FALSE over bytes 2..25, little-endian

export const SYNC = [0xaa, 0x55] as const;
export const TYPE_READING = 0x01;
export const READING_LEN = 14;
export const FRAME_LEN = 2 + 10 + READING_LEN + 2;

/** CRC-16/CCITT-FALSE: poly 0x1021, init 0xFFFF, no reflection. Check value for "123456789" is 0x29B1. */
export function crc16(data: Uint8Array, crc = 0xffff): number {
  for (const byte of data) {
    crc ^= byte << 8;
    for (let i = 0; i < 8; i++) {
      crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
    }
  }
  return crc;
}

export type Reading = {
  tempC: number;
  pressureHpa: number;
  humidityPct: number;
  fwDropped: number;
};

export function encodeReading(r: Reading): Uint8Array {
  const buf = new DataView(new ArrayBuffer(READING_LEN));
  buf.setInt32(0, Math.round(r.tempC * 100), true);
  buf.setUint32(4, Math.round(r.pressureHpa * 10000), true);
  buf.setUint32(8, Math.round(r.humidityPct * 1000), true);
  buf.setUint16(12, r.fwDropped & 0xffff, true);
  return new Uint8Array(buf.buffer);
}

export function encodeFrame(type: number, seq: number, tsMs: number, payload: Uint8Array): Uint8Array {
  const body = new DataView(new ArrayBuffer(10 + payload.length));
  body.setUint8(0, payload.length);
  body.setUint8(1, type);
  body.setUint32(2, seq >>> 0, true);
  body.setUint32(6, tsMs >>> 0, true);
  const bodyBytes = new Uint8Array(body.buffer);
  bodyBytes.set(payload, 10);
  const crc = crc16(bodyBytes);
  const out = new Uint8Array(2 + bodyBytes.length + 2);
  out.set(SYNC, 0);
  out.set(bodyBytes, 2);
  out[out.length - 2] = crc & 0xff;
  out[out.length - 1] = crc >> 8;
  return out;
}

export type Field = { name: string; start: number; end: number };

/** Byte ranges of each field in a reading frame, for labelling. */
export const FIELDS: Field[] = [
  { name: "sync", start: 0, end: 2 },
  { name: "length", start: 2, end: 3 },
  { name: "type", start: 3, end: 4 },
  { name: "sequence", start: 4, end: 8 },
  { name: "board time", start: 8, end: 12 },
  { name: "temperature", start: 12, end: 16 },
  { name: "pressure", start: 16, end: 20 },
  { name: "humidity", start: 20, end: 24 },
  { name: "dropped", start: 24, end: 26 },
  { name: "CRC", start: 26, end: 28 },
];

export type Check = { ok: true } | { ok: false; reason: string; expected: number; got: number };

/** Checks a received frame the way the gateway does: sync bytes, then the CRC over bytes 2..25. */
export function checkFrame(frame: Uint8Array): Check {
  if (frame[0] !== SYNC[0] || frame[1] !== SYNC[1]) {
    return { ok: false, reason: "sync bytes are wrong, so the decoder skips a byte and looks for AA 55 again", expected: 0, got: 0 };
  }
  const body = frame.subarray(2, frame.length - 2);
  const expected = crc16(body);
  const got = frame[frame.length - 2] | (frame[frame.length - 1] << 8);
  if (expected !== got) {
    return { ok: false, reason: "CRC does not match, so the decoder drops one byte and rescans", expected, got };
  }
  return { ok: true };
}

export function toHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

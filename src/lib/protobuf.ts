/** Codificador mínimo de Protocol Buffers para publicar GTFS Realtime sin dependencias. */

export type Kind = "string" | "uint" | "int" | "float" | "msg";
/** nombre del campo → [número, tipo, esquema del submensaje] */
export type Schema = { [field: string]: readonly [number, Kind, Schema?] };

function varint(out: number[], value: number | bigint) {
  // Los negativos van en complemento a dos de 64 bits, como manda el formato.
  let v = BigInt.asUintN(64, BigInt(value));
  while (v > 127n) {
    out.push(Number(v & 127n) | 128);
    v >>= 7n;
  }
  out.push(Number(v));
}

function writeField(out: number[], num: number, kind: Kind, value: unknown, schema: Schema | undefined) {
  if (kind === "msg") {
    const body = encodeMessage(schema ?? {}, value as Record<string, unknown>);
    varint(out, (num << 3) | 2);
    varint(out, body.length);
    for (const b of body) out.push(b);
  } else if (kind === "string") {
    const bytes = new TextEncoder().encode(String(value));
    varint(out, (num << 3) | 2);
    varint(out, bytes.length);
    for (const b of bytes) out.push(b);
  } else if (kind === "float") {
    const view = new DataView(new ArrayBuffer(4));
    view.setFloat32(0, Number(value), true);
    varint(out, (num << 3) | 5);
    for (let i = 0; i < 4; i++) out.push(view.getUint8(i));
  } else {
    varint(out, num << 3);
    varint(out, Math.trunc(Number(value)));
  }
}

/** Codifica un objeto siguiendo `schema`. Las listas se escriben como campos repetidos; null y undefined se omiten. */
export function encodeMessage(schema: Schema, message: Record<string, unknown>): number[] {
  const out: number[] = [];
  for (const [name, [num, kind, sub]] of Object.entries(schema)) {
    const value = message[name];
    if (value === undefined || value === null) continue;
    for (const item of Array.isArray(value) ? value : [value]) writeField(out, num, kind, item, sub);
  }
  return out;
}

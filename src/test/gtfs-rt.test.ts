import { describe, expect, it } from "vitest";

import { encodeFeed, matchTrips, tripUpdatesFeed, vehiclePositionsFeed } from "@/lib/gtfs-rt";
import { encodeMessage } from "@/lib/protobuf";

const at = (iso: string) => new Date(iso).getTime();

describe("GTFS Realtime para Google Transit", () => {
  // Miércoles laborable: el viaje L1 sale de la parada 1 a las 07:00:50 y pasa por la 5 a las 07:06:50.
  const now = new Date("2026-12-23T07:02:00+01:00");
  const live = [
    { stop: "5", dir: "ida" as const, time: at("2026-12-23T07:09:50+01:00"), trip: "buscyl-1" },
    { stop: "6", dir: "ida" as const, time: at("2026-12-23T07:14:50+01:00"), trip: "buscyl-1" },
  ];

  it("traduce un viaje en vivo al trip_id del GTFS con su retraso", () => {
    const [match, ...rest] = matchTrips(live, now);
    expect(rest).toHaveLength(0);
    expect(match).toMatchObject({ tripId: "L1", routeId: "L01", startDate: "20261223" });
    expect(match?.updates).toEqual([
      { stopId: "5", stopSequence: 5, time: live[0]!.time, delay: 180 },
      { stopId: "6", stopSequence: 6, time: live[1]!.time, delay: 180 },
    ]);
  });

  it("no inventa un viaje si la previsión no se parece a ningún horario del sentido", () => {
    // A las 03:00 de un miércoles no hay ningún viaje programado.
    expect(matchTrips([{ stop: "5", dir: "ida", time: at("2026-12-23T03:00:00+01:00"), trip: "x" }], new Date("2026-12-23T02:50:00+01:00"))).toEqual([]);
  });

  it("asocia el bus al viaje de su sentido y lo publica en los dos feeds", () => {
    const data = { ok: true, ts: now.getTime(), arrivals: live, vehicles: [{ id: "318", lat: 41.6162, lon: -4.72648, dir: "ida" as const, ts: now.getTime() }] };
    const updates = tripUpdatesFeed(data, now);
    const positions = vehiclePositionsFeed(data, now);
    expect(updates.entity[0]).toMatchObject({ tripUpdate: { trip: { tripId: "L1" }, vehicle: { id: "318" } } });
    expect(positions.entity[0]).toMatchObject({ vehicle: { trip: { tripId: "L1", routeId: "L01" }, vehicle: { id: "318" } } });
    expect(encodeFeed(updates).length).toBeGreaterThan(20);
  });

  it("codifica protobuf como manda el formato", () => {
    // Ejemplos de la documentación de Protocol Buffers: 150 → 08 96 01; "testing" en el campo 2 → 12 07 …
    expect(encodeMessage({ a: [1, "uint"] }, { a: 150 })).toEqual([0x08, 0x96, 0x01]);
    expect(encodeMessage({ b: [2, "string"] }, { b: "testing" })).toEqual([0x12, 0x07, 0x74, 0x65, 0x73, 0x74, 0x69, 0x6e, 0x67]);
    // Un retraso negativo (int32) ocupa diez bytes en complemento a dos.
    expect(encodeMessage({ d: [1, "int"] }, { d: -1 })).toEqual([0x08, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0x01]);
  });
});

import { describe, expect, it } from "vitest";

import { mergeArrivals } from "@/lib/realtime";
import { isNoticeActive } from "@/lib/notice-schema";
import { planTrips, upcomingAtStop, type Departure } from "@/lib/schedule";
import { madridDay, serviceForDay } from "@/lib/time";

const FALLBACK = { headsign: { ida: "Laguna de Duero", vuelta: "Valladolid" }, line: "L01" as const };

describe("calendario del servicio", () => {
  it("usa el horario de viernes los viernes y el de domingos en festivos", () => {
    expect(serviceForDay(madridDay(new Date("2026-12-18T12:00:00+01:00")))).toBe("viernes");
    expect(serviceForDay(madridDay(new Date("2026-12-23T12:00:00+01:00")))).toBe("laborales");
    // 25 de diciembre de 2026 cae en viernes, pero es festivo.
    expect(serviceForDay(madridDay(new Date("2026-12-25T12:00:00+01:00")))).toBe("domingos_y_festivos");
  });
});

describe("horario programado", () => {
  it("el primer bus de un día laborable sale de Filipinos a las 07:00:50", () => {
    const now = new Date("2026-12-23T06:55:00+01:00");
    const first = upcomingAtStop("1", now).find((d) => d.dir === "ida");
    expect(first?.time).toBe(new Date("2026-12-23T07:00:50+01:00").getTime());
    expect(first?.headsign).toBe("Laguna de Duero");
  });

  it("los viajes del Búho de madrugada pertenecen al servicio del día anterior", () => {
    // Sábado 26 → 25:00:50 = domingo 27 a las 01:00:50.
    const now = new Date("2026-12-27T00:50:00+01:00");
    const buho = upcomingAtStop("1", now).find((d) => d.line === "L02");
    expect(buho?.time).toBe(new Date("2026-12-27T01:00:50+01:00").getTime());
  });

  it("solo propone viajes directos en el sentido correcto", () => {
    const now = new Date("2026-12-23T06:55:00+01:00");
    const toLaguna = planTrips("1", "13", now);
    expect(toLaguna[0]?.dir).toBe("ida");
    expect(toLaguna[0]?.arrival).toBe(new Date("2026-12-23T07:18:20+01:00").getTime());
    expect(planTrips("13", "1", now)).toHaveLength(0);
  });
});

describe("mezcla de horario y tiempo real", () => {
  const now = Date.parse("2026-12-23T10:00:00+01:00");
  const dep = (min: number, dir: "ida" | "vuelta"): Departure => ({
    line: "L01",
    dir,
    headsign: FALLBACK.headsign[dir],
    time: now + min * 60_000,
    ends: false,
  });

  it("una previsión en vivo sustituye al paso programado más cercano del mismo sentido", () => {
    const merged = mergeArrivals([dep(5, "ida"), dep(25, "ida"), dep(6, "vuelta")], [{ dir: "ida", time: now + 8 * 60_000 }], now, FALLBACK);
    expect(merged.map((a) => [a.dir, Math.round((a.time - now) / 60_000), a.live, a.delay])).toEqual([
      ["vuelta", 6, false, null],
      ["ida", 8, true, 3],
      ["ida", 25, false, null],
    ]);
  });

  it("muestra una previsión en vivo aunque no haya horario que emparejar", () => {
    const merged = mergeArrivals([dep(40, "ida")], [{ dir: "ida", time: now + 4 * 60_000 }], now, FALLBACK);
    expect(merged).toHaveLength(2);
    expect(merged[0]).toMatchObject({ live: true, delay: null, headsign: "Laguna de Duero" });
  });
});

describe("avisos", () => {
  const now = Date.parse("2026-12-23T10:00:00Z");
  it("solo se muestran publicados y dentro de su periodo", () => {
    const base = { published: true, starts_at: "2026-12-23T09:00:00Z", ends_at: null };
    expect(isNoticeActive(base, now)).toBe(true);
    expect(isNoticeActive({ ...base, published: false }, now)).toBe(false);
    expect(isNoticeActive({ ...base, starts_at: "2026-12-24T09:00:00Z" }, now)).toBe(false);
    expect(isNoticeActive({ ...base, ends_at: "2026-12-23T09:30:00Z" }, now)).toBe(false);
  });
});

describe("tarjeta Buscyl", () => {
  it("el número escrito a mano son exactamente 6 cifras", async () => {
    const { normalizeCardContent } = await import("@/lib/cards");
    expect(normalizeCardContent(" 123456 ", "number")).toBe("123456");
    expect(normalizeCardContent("12345", "number")).toBeNull();
    expect(normalizeCardContent("1234567", "number")).toBeNull();
    expect(normalizeCardContent("12a456", "number")).toBeNull();
    // Lo leído de un QR se guarda tal cual, sea cual sea su formato.
    expect(normalizeCardContent("BUSCYL:abc-123", "qr")).toBe("BUSCYL:abc-123");
    expect(normalizeCardContent("   ", "qr")).toBeNull();
  });
});

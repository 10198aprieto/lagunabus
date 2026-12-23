import { getDirection, lines, trips, SERVICE_ORDER, type DirId, type LineId, type ServiceId } from "@/lib/gtfs";
import { madridDay, serviceForDay } from "@/lib/time";

export type Departure = {
  line: LineId;
  dir: DirId;
  headsign: string;
  /** instante previsto (ms) */
  time: number;
  /** true si el bus termina aquí su recorrido */
  ends: boolean;
};

const DAY = 86_400_000;

/**
 * Los tres días de servicio que pueden tener buses circulando alrededor de `now`.
 * Con `holidays: false` se sigue solo el calendario del GTFS (lo que ve Google Transit).
 */
export function serviceDays(now: Date, { holidays = true }: { holidays?: boolean } = {}) {
  const today = madridDay(now);
  return [-1, 0, 1].map((offset) => {
    // Mediodía del día buscado: evita los saltos del cambio de hora.
    const day = madridDay(new Date(today.midnight + offset * DAY + DAY / 2));
    return { midnight: day.midnight, ymd: day.ymd, service: serviceForDay(day, holidays) };
  });
}

/** Próximos pasos programados por una parada, ordenados por hora. */
export function upcomingAtStop(stopId: string, now: Date, limit = 8): Departure[] {
  const out: Departure[] = [];
  const from = now.getTime() - 60_000;
  const until = now.getTime() + DAY;
  for (const day of serviceDays(now)) {
    for (const trip of trips) {
      if (trip.s !== day.service) continue;
      const dir = getDirection(trip.l, trip.d);
      if (!dir) continue;
      const index = dir.stops.indexOf(stopId);
      const secs = trip.t[index];
      if (index < 0 || secs === undefined) continue;
      const time = day.midnight + secs * 1000;
      if (time < from || time > until) continue;
      out.push({ line: trip.l, dir: trip.d, headsign: dir.headsign, time, ends: index === dir.stops.length - 1 });
    }
  }
  return out.sort((a, b) => a.time - b.time).slice(0, limit);
}

export type PlannedTrip = { line: LineId; dir: DirId; headsign: string; departure: number; arrival: number; stops: number };

/** Viajes directos entre dos paradas a partir de `now`. */
export function planTrips(fromId: string, toId: string, now: Date, limit = 4): PlannedTrip[] {
  const out: PlannedTrip[] = [];
  const earliest = now.getTime() - 30_000;
  for (const day of serviceDays(now)) {
    for (const trip of trips) {
      if (trip.s !== day.service) continue;
      const dir = getDirection(trip.l, trip.d);
      if (!dir) continue;
      const a = dir.stops.indexOf(fromId);
      const b = dir.stops.indexOf(toId);
      const dep = trip.t[a];
      const arr = trip.t[b];
      if (a < 0 || b <= a || dep === undefined || arr === undefined) continue;
      const departure = day.midnight + dep * 1000;
      if (departure < earliest) continue;
      out.push({ line: trip.l, dir: trip.d, headsign: dir.headsign, departure, arrival: day.midnight + arr * 1000, stops: b - a });
    }
  }
  return out.sort((x, y) => x.departure - y.departure).slice(0, limit);
}

/** ¿Hay algún viaje directo entre dos paradas, sea cual sea el día? */
export function hasDirectRoute(fromId: string, toId: string): boolean {
  return lines.some((line) =>
    line.dirs.some((dir) => {
      const a = dir.stops.indexOf(fromId);
      return a >= 0 && dir.stops.indexOf(toId) > a;
    }),
  );
}

/** Horas de paso (segundos desde medianoche) de un sentido por una parada en un tipo de día. */
export function dayTimes(line: LineId, dir: DirId, service: ServiceId, stopIndex = 0): number[] {
  const out: number[] = [];
  for (const trip of trips) {
    if (trip.l !== line || trip.d !== dir || trip.s !== service) continue;
    const secs = trip.t[stopIndex];
    if (secs !== undefined) out.push(secs);
  }
  return out.sort((a, b) => a - b);
}

export type ServiceSummary = { service: ServiceId; trips: number; first: number | null; last: number | null };

/** Resumen por tipo de día: nº de viajes y primer y último paso por cualquier parada. */
export function lineSummary(line: LineId): ServiceSummary[] {
  return SERVICE_ORDER.map((service) => {
    const own = trips.filter((t) => t.l === line && t.s === service);
    const firsts = own.map((t) => t.t[0]).filter((n): n is number => n !== undefined);
    const lasts = own.map((t) => t.t[t.t.length - 1]).filter((n): n is number => n !== undefined);
    return {
      service,
      trips: own.length,
      first: firsts.length ? Math.min(...firsts) : null,
      last: lasts.length ? Math.max(...lasts) : null,
    };
  });
}

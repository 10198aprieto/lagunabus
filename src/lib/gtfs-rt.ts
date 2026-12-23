import { agency, distanceMeters, getDirection, getStop, trips, type DirId, type LineId } from "@/lib/gtfs";
import type { Notice } from "@/lib/notice-schema";
import { encodeMessage, type Schema } from "@/lib/protobuf";
import type { LiveArrival, LiveVehicle, RealtimeData } from "@/lib/realtime";
import { serviceDays } from "@/lib/schedule";

/** Una previsión en vivo solo se asigna a un viaje del horario si difiere menos de esto. */
const MAX_MATCH_MS = 20 * 60_000;
/** Un bus solo se asocia a un viaje si está a menos de esto de su próxima parada. */
const MAX_VEHICLE_M = 2500;

export type MatchedTrip = {
  /** trip_id y route_id del GTFS estático */
  tripId: string;
  routeId: string;
  line: LineId;
  dir: DirId;
  /** día de servicio, AAAAMMDD */
  startDate: string;
  /** identificador del viaje en la fuente en vivo */
  source: string;
  updates: { stopId: string; stopSequence: number; time: number; delay: number }[];
};

/**
 * Asigna cada viaje en vivo (que llega con identificadores de Buscyl) al viaje del GTFS
 * del mismo sentido cuyas horas programadas más se le parecen. Cada viaje del horario
 * se usa una sola vez. Sigue el calendario del GTFS, sin festivos, igual que Google Transit.
 */
export function matchTrips(arrivals: LiveArrival[], now: Date): MatchedTrip[] {
  const groups = new Map<string, LiveArrival[]>();
  for (const a of arrivals) {
    const key = `${a.trip}|${a.dir}`;
    groups.set(key, [...(groups.get(key) ?? []), a]);
  }

  const candidates: { key: string; score: number; match: MatchedTrip }[] = [];
  for (const day of serviceDays(now, { holidays: false })) {
    for (const trip of trips) {
      if (trip.s !== day.service) continue;
      const dir = getDirection(trip.l, trip.d);
      if (!dir) continue;
      for (const [key, group] of groups) {
        if (group[0]?.dir !== trip.d) continue;
        const updates: MatchedTrip["updates"] = [];
        for (const a of group) {
          const index = dir.stops.indexOf(a.stop);
          const secs = trip.t[index];
          if (index < 0 || secs === undefined) continue;
          const scheduled = day.midnight + secs * 1000;
          updates.push({ stopId: a.stop, stopSequence: index + 1, time: a.time, delay: Math.round((a.time - scheduled) / 1000) });
        }
        if (updates.length === 0) continue;
        const diffs = updates.map((u) => Math.abs(u.delay) * 1000).sort((x, y) => x - y);
        const score = diffs[Math.floor(diffs.length / 2)] ?? Infinity;
        if (score > MAX_MATCH_MS) continue;
        updates.sort((x, y) => x.stopSequence - y.stopSequence);
        candidates.push({
          key,
          score,
          match: {
            tripId: trip.id,
            routeId: dir.route,
            line: trip.l,
            dir: trip.d,
            startDate: day.ymd.replaceAll("-", ""),
            source: group[0]?.trip ?? key,
            updates,
          },
        });
      }
    }
  }

  const usedGroups = new Set<string>();
  const usedTrips = new Set<string>();
  const out: MatchedTrip[] = [];
  for (const c of candidates.sort((a, b) => a.score - b.score)) {
    const tripKey = `${c.match.tripId}|${c.match.startDate}`;
    if (usedGroups.has(c.key) || usedTrips.has(tripKey)) continue;
    usedGroups.add(c.key);
    usedTrips.add(tripKey);
    out.push(c.match);
  }
  return out.sort((a, b) => a.tripId.localeCompare(b.tripId, "es", { numeric: true }));
}

/** Viaje que está haciendo un bus: el de su sentido cuya próxima parada le queda más cerca. */
export function tripForVehicle(vehicle: LiveVehicle, matched: MatchedTrip[], taken: Set<string>): MatchedTrip | undefined {
  let best: { trip: MatchedTrip; meters: number } | undefined;
  for (const trip of matched) {
    if (trip.dir !== vehicle.dir || taken.has(trip.tripId)) continue;
    const stop = getStop(trip.updates[0]?.stopId ?? "");
    if (!stop) continue;
    const meters = distanceMeters(vehicle.lat, vehicle.lon, stop.lat, stop.lon);
    if (meters <= MAX_VEHICLE_M && (!best || meters < best.meters)) best = { trip, meters };
  }
  return best?.trip;
}

// --- Mensajes GTFS Realtime (gtfs-realtime.proto) ---

const TRIP: Schema = { tripId: [1, "string"], startDate: [3, "string"], routeId: [5, "string"] };
const VEHICLE_DESC: Schema = { id: [1, "string"], label: [2, "string"] };
const EVENT: Schema = { delay: [1, "int"], time: [2, "int"] };
const STOP_TIME_UPDATE: Schema = { stopSequence: [1, "uint"], arrival: [2, "msg", EVENT], stopId: [4, "string"] };
const TRIP_UPDATE: Schema = {
  trip: [1, "msg", TRIP],
  stopTimeUpdate: [2, "msg", STOP_TIME_UPDATE],
  vehicle: [3, "msg", VEHICLE_DESC],
  timestamp: [4, "uint"],
};
const POSITION: Schema = { latitude: [1, "float"], longitude: [2, "float"] };
const VEHICLE_POSITION: Schema = {
  trip: [1, "msg", TRIP],
  position: [2, "msg", POSITION],
  timestamp: [5, "uint"],
  vehicle: [8, "msg", VEHICLE_DESC],
};
const TRANSLATED: Schema = { translation: [1, "msg", { text: [1, "string"], language: [2, "string"] }] };
const ALERT: Schema = {
  activePeriod: [1, "msg", { start: [1, "uint"], end: [2, "uint"] }],
  informedEntity: [5, "msg", { agencyId: [1, "string"], routeId: [2, "string"] }],
  cause: [6, "uint"],
  effect: [7, "uint"],
  headerText: [10, "msg", TRANSLATED],
  descriptionText: [11, "msg", TRANSLATED],
};
const FEED: Schema = {
  header: [1, "msg", { gtfsRealtimeVersion: [1, "string"], incrementality: [2, "uint"], timestamp: [3, "uint"] }],
  entity: [2, "msg", { id: [1, "string"], tripUpdate: [3, "msg", TRIP_UPDATE], vehicle: [4, "msg", VEHICLE_POSITION], alert: [5, "msg", ALERT] }],
};

export type Feed = { header: Record<string, unknown>; entity: Record<string, unknown>[] };

function feed(timestampMs: number, entity: Record<string, unknown>[]): Feed {
  // incrementality 0 = FULL_DATASET
  return { header: { gtfsRealtimeVersion: "2.0", incrementality: 0, timestamp: Math.floor(timestampMs / 1000) }, entity };
}

function tripDescriptor(t: MatchedTrip) {
  return { tripId: t.tripId, startDate: t.startDate, routeId: t.routeId };
}

/** Empareja buses y viajes una sola vez para que los dos feeds cuenten lo mismo. */
function link(data: RealtimeData, now: Date) {
  const matched = matchTrips(data.arrivals, now);
  const taken = new Set<string>();
  const byVehicle = new Map<string, MatchedTrip>();
  for (const v of data.vehicles) {
    const trip = tripForVehicle(v, matched, taken);
    if (trip) {
      taken.add(trip.tripId);
      byVehicle.set(v.id, trip);
    }
  }
  return { matched, byVehicle };
}

export function tripUpdatesFeed(data: RealtimeData, now: Date): Feed {
  const { matched, byVehicle } = link(data, now);
  const vehicleOf = new Map([...byVehicle].map(([id, trip]) => [trip.tripId, id]));
  return feed(
    data.ts || now.getTime(),
    matched.map((t) => {
      const bus = vehicleOf.get(t.tripId);
      return {
        id: `${t.tripId}-${t.startDate}`,
        tripUpdate: {
          trip: tripDescriptor(t),
          ...(bus ? { vehicle: { id: bus, label: bus } } : {}),
          stopTimeUpdate: t.updates.map((u) => ({
            stopSequence: u.stopSequence,
            stopId: u.stopId,
            arrival: { delay: u.delay, time: Math.floor(u.time / 1000) },
          })),
          timestamp: Math.floor((data.ts || now.getTime()) / 1000),
        },
      };
    }),
  );
}

export function vehiclePositionsFeed(data: RealtimeData, now: Date): Feed {
  const { byVehicle } = link(data, now);
  return feed(
    data.ts || now.getTime(),
    data.vehicles.map((v) => {
      const trip = byVehicle.get(v.id);
      return {
        id: `bus-${v.id}`,
        vehicle: {
          ...(trip ? { trip: tripDescriptor(trip) } : {}),
          position: { latitude: v.lat, longitude: v.lon },
          timestamp: Math.floor((v.ts || data.ts || now.getTime()) / 1000),
          vehicle: { id: v.id, label: v.id },
        },
      };
    }),
  );
}

/** Avisos publicados en la web, como alertas de servicio. */
export function alertsFeed(notices: Pick<Notice, "id" | "title" | "body" | "line" | "starts_at" | "ends_at">[], now: Date): Feed {
  const text = (value: string) => ({ translation: [{ text: value, language: "es" }] });
  return feed(
    now.getTime(),
    notices.map((n) => {
      const routes = n.line === "L01" || n.line === "L02" ? (["ida", "vuelta"] as const).map((d) => getDirection(n.line as LineId, d)?.route) : [];
      return {
        id: `aviso-${n.id}`,
        alert: {
          activePeriod: [
            { start: Math.floor(Date.parse(n.starts_at) / 1000), ...(n.ends_at ? { end: Math.floor(Date.parse(n.ends_at) / 1000) } : {}) },
          ],
          informedEntity: routes.length ? routes.filter(Boolean).map((routeId) => ({ routeId })) : [{ agencyId: agency.id }],
          cause: 1, // UNKNOWN_CAUSE
          effect: 8, // UNKNOWN_EFFECT
          headerText: text(n.title),
          ...(n.body ? { descriptionText: text(n.body) } : {}),
        },
      };
    }),
  );
}

export function encodeFeed(message: Feed) {
  const bytes = encodeMessage(FEED, message);
  const out = new Uint8Array(new ArrayBuffer(bytes.length));
  out.set(bytes);
  return out;
}

/** Respuesta en protobuf (lo que lee Google Transit) o en JSON con ?format=json. */
export function feedResponse(request: Request, message: Feed, ok = true): Response {
  const headers = { "cache-control": "public, max-age=10", "access-control-allow-origin": "*" };
  const status = ok ? 200 : 503;
  if (new URL(request.url).searchParams.get("format") === "json") return Response.json(message, { status, headers });
  return new Response(encodeFeed(message), { status, headers: { ...headers, "content-type": "application/x-protobuf" } });
}

import { rt, type DirId } from "@/lib/gtfs";
import type { LiveArrival, LiveVehicle, RealtimeData } from "@/lib/realtime";

const BASE = "https://buscyl-gtfs.lovable.app/api/public/gtfs-rt";
const CACHE_MS = 10_000;
const STALE_MS = 120_000;

let cache: RealtimeData | undefined;
let cachedAt = 0;
let pending: Promise<RealtimeData> | undefined;

type Feed = { entity?: FeedEntity[] };
type FeedEntity = {
  id?: string;
  vehicle?: {
    position?: { latitude?: number; longitude?: number };
    timestamp?: number | string;
    vehicle?: { id?: string; label?: string };
  };
  tripUpdate?: {
    trip?: { tripId?: string; routeId?: string };
    stopTimeUpdate?: { stopId?: string; arrival?: { time?: number | string }; departure?: { time?: number | string } }[];
  };
};

async function getFeed(path: string): Promise<Feed> {
  const res = await fetch(`${BASE}/${path}`, { signal: AbortSignal.timeout(8000), headers: { accept: "application/json" } });
  if (!res.ok) throw new Error(`GTFS-RT ${res.status}`);
  return (await res.json()) as Feed;
}

function toVehicles(feed: Feed): LiveVehicle[] {
  const out: LiveVehicle[] = [];
  for (const e of feed.entity ?? []) {
    const lat = e.vehicle?.position?.latitude;
    const lon = e.vehicle?.position?.longitude;
    if (typeof lat !== "number" || typeof lon !== "number") continue;
    // El id de la entidad es "<patrón de trayecto>:<vehículo>"; el patrón da el sentido.
    const pattern = (e.id ?? "").split(":")[0] ?? "";
    out.push({
      id: e.vehicle?.vehicle?.label ?? e.vehicle?.vehicle?.id ?? e.id ?? "bus",
      lat,
      lon,
      dir: rt.patterns[pattern] ?? null,
      ts: Number(e.vehicle?.timestamp ?? 0) * 1000,
    });
  }
  return out;
}

function toArrivals(feed: Feed): LiveArrival[] {
  const out: LiveArrival[] = [];
  for (const e of feed.entity ?? []) {
    const update = e.tripUpdate;
    if (!update || update.trip?.routeId !== rt.route) continue;
    const mapped: { stop: string; dir: DirId | "both"; time: number }[] = [];
    for (const stu of update.stopTimeUpdate ?? []) {
      const known = stu.stopId ? rt.stops[stu.stopId] : undefined;
      const time = Number(stu.arrival?.time ?? stu.departure?.time ?? 0) * 1000;
      if (known && time > 0) mapped.push({ stop: known.s, dir: known.d, time });
    }
    const first = mapped[0];
    if (!first) continue;
    // El sentido lo da la primera parada que solo pertenece a uno; si el bus solo
    // tiene por delante una cabecera, es que está llegando a ella.
    const explicit = mapped.find((m) => m.dir !== "both")?.dir;
    const dir: DirId = explicit === "ida" || explicit === "vuelta" ? explicit : first.stop === "13" ? "ida" : "vuelta";
    const trip = update.trip?.tripId ?? e.id ?? "";
    for (const m of mapped) out.push({ stop: m.stop, dir, time: m.time, trip });
  }
  return out;
}

async function load(): Promise<RealtimeData> {
  const stopIds = Object.keys(rt.stops).join(",");
  const [vehicles, updates] = await Promise.allSettled([
    getFeed(`vehicle-positions?format=json&line=${rt.route}`),
    getFeed(`trip-updates?format=json&stops=${stopIds}`),
  ]);
  if (vehicles.status === "rejected" && updates.status === "rejected") throw vehicles.reason;
  return {
    ok: true,
    ts: Date.now(),
    vehicles: vehicles.status === "fulfilled" ? toVehicles(vehicles.value) : (cache?.vehicles ?? []),
    arrivals: updates.status === "fulfilled" ? toArrivals(updates.value) : [],
  };
}

/** Posiciones y previsiones en vivo, ya traducidas a las paradas del GTFS de Laguna de Duero. */
export async function readRealtime(): Promise<RealtimeData> {
  const now = Date.now();
  if (cache && now - cachedAt < CACHE_MS) return cache;
  pending ??= load()
    .then((data) => {
      cache = data;
      cachedAt = Date.now();
      return data;
    })
    .catch((error: unknown) => {
      console.error("[realtime]", error);
      const fresh = cache && Date.now() - cachedAt < STALE_MS;
      return { ok: false, ts: cache?.ts ?? 0, vehicles: fresh ? cache!.vehicles : [], arrivals: fresh ? cache!.arrivals : [] };
    })
    .finally(() => {
      pending = undefined;
    });
  return pending;
}

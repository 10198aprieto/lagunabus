import raw from "@/data/gtfs.json";

export type LineId = "L01" | "L02";
export type DirId = "ida" | "vuelta";
export type ServiceId = "laborales" | "viernes" | "sabados" | "domingos_y_festivos";

export type Stop = {
  id: string;
  name: string;
  lat: number;
  lon: number;
  slug: string;
  town: string;
};

export type Direction = {
  id: DirId;
  /** route_id de este sentido en el GTFS */
  route: string;
  headsign: string;
  stops: string[];
  shape: [number, number][];
};

export type Line = {
  id: LineId;
  name: string;
  night: boolean;
  color: string;
  url: string;
  dirs: Direction[];
};

export type Trip = { id: string; l: LineId; d: DirId; s: ServiceId; t: number[] };

type RtStop = { s: string; d: DirId | "both" };

type Gtfs = {
  agency: { id: string; name: string; url: string; phone: string; email: string };
  stops: Stop[];
  lines: Line[];
  services: Record<ServiceId, number[]>;
  trips: Trip[];
  rt: { route: string; stops: Record<string, RtStop>; patterns: Record<string, DirId> };
};

const data = raw as unknown as Gtfs;

export const agency = data.agency;
export const stops = data.stops;
export const lines = data.lines;
export const services = data.services;
export const trips = data.trips;
export const rt = data.rt;

export const SERVICE_ORDER: ServiceId[] = ["laborales", "viernes", "sabados", "domingos_y_festivos"];
export const SERVICE_LABEL: Record<ServiceId, string> = {
  laborales: "Lunes a jueves",
  viernes: "Viernes",
  sabados: "Sábados",
  domingos_y_festivos: "Domingos y festivos",
};

const stopById = new Map(stops.map((s) => [s.id, s]));
const stopBySlug = new Map(stops.map((s) => [s.slug, s]));

export function getStop(id: string): Stop | undefined {
  return stopById.get(id);
}

export function getStopBySlug(slug: string): Stop | undefined {
  return stopBySlug.get(slug);
}

export function getLine(id: string): Line | undefined {
  return lines.find((l) => l.id === id);
}

export function getDirection(line: LineId, dir: DirId): Direction | undefined {
  return getLine(line)?.dirs.find((d) => d.id === dir);
}

export function lineLabel(id: LineId): string {
  return id === "L02" ? "Búho" : "L01";
}

/** Líneas y sentidos que pasan por una parada. */
export function servicesAtStop(stopId: string): { line: Line; dir: Direction; index: number }[] {
  const out: { line: Line; dir: Direction; index: number }[] = [];
  for (const line of lines) {
    for (const dir of line.dirs) {
      const index = dir.stops.indexOf(stopId);
      if (index >= 0) out.push({ line, dir, index });
    }
  }
  return out;
}

/** Distancia en metros entre dos puntos. */
export function distanceMeters(aLat: number, aLon: number, bLat: number, bLon: number): number {
  const x = ((bLon - aLon) * Math.PI) / 180 * Math.cos((((aLat + bLat) / 2) * Math.PI) / 180);
  const y = ((bLat - aLat) * Math.PI) / 180;
  return 6371000 * Math.hypot(x, y);
}

export function nearestStop(lat: number, lon: number): { stop: Stop; meters: number } | undefined {
  let best: { stop: Stop; meters: number } | undefined;
  for (const stop of stops) {
    const meters = distanceMeters(lat, lon, stop.lat, stop.lon);
    if (!best || meters < best.meters) best = { stop, meters };
  }
  return best;
}

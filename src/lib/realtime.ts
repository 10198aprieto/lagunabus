import type { DirId, LineId } from "@/lib/gtfs";
import type { Departure } from "@/lib/schedule";

export type LiveVehicle = { id: string; lat: number; lon: number; dir: DirId | null; ts: number };
export type LiveArrival = { stop: string; dir: DirId; time: number; trip: string };

export type RealtimeData = {
  /** false si la fuente de tiempo real no ha respondido */
  ok: boolean;
  /** instante (ms) de la última lectura correcta */
  ts: number;
  vehicles: LiveVehicle[];
  arrivals: LiveArrival[];
};

export type Arrival = Departure & {
  /** true si la hora viene de la posición real del bus */
  live: boolean;
  /** minutos de diferencia con el horario (positivo = retraso); null si no se pudo emparejar */
  delay: number | null;
};

const MATCH_WINDOW = 15 * 60_000;

/**
 * Combina el horario programado de una parada con las previsiones en vivo.
 * Cada previsión sustituye al paso programado más cercano del mismo sentido
 * (hasta 15 minutos de diferencia); el resto se muestra como «Horario».
 */
export function mergeArrivals(
  scheduled: Departure[],
  live: Pick<LiveArrival, "dir" | "time">[],
  now: number,
  fallback: { headsign: Record<DirId, string>; line: LineId; endsFor?: DirId | null },
): Arrival[] {
  const pool = scheduled.map((s) => ({ ...s, used: false }));
  const out: Arrival[] = [];

  for (const item of [...live].sort((a, b) => a.time - b.time)) {
    if (item.time < now - 30_000) continue;
    let best: (typeof pool)[number] | undefined;
    for (const candidate of pool) {
      if (candidate.used || candidate.dir !== item.dir) continue;
      const diff = Math.abs(candidate.time - item.time);
      if (diff <= MATCH_WINDOW && (!best || diff < Math.abs(best.time - item.time))) best = candidate;
    }
    if (best) {
      best.used = true;
      out.push({
        line: best.line,
        dir: best.dir,
        headsign: best.headsign,
        ends: best.ends,
        time: item.time,
        live: true,
        delay: Math.round((item.time - best.time) / 60_000),
      });
    } else {
      out.push({
        line: fallback.line,
        dir: item.dir,
        headsign: fallback.headsign[item.dir],
        ends: fallback.endsFor === item.dir,
        time: item.time,
        live: true,
        delay: null,
      });
    }
  }

  for (const s of pool) {
    if (s.used || s.time < now - 30_000) continue;
    out.push({ line: s.line, dir: s.dir, headsign: s.headsign, ends: s.ends, time: s.time, live: false, delay: null });
  }

  return out.sort((a, b) => a.time - b.time);
}

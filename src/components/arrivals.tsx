import { Radio } from "lucide-react";
import { useMemo } from "react";
import { LineBadge } from "@/components/line-badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useNow } from "@/hooks/use-now";
import { useRealtime } from "@/hooks/use-realtime";
import { getDirection } from "@/lib/gtfs";
import { mergeArrivals, type Arrival } from "@/lib/realtime";
import { upcomingAtStop } from "@/lib/schedule";
import { formatClock, minutesUntil } from "@/lib/time";
import { cn } from "@/lib/utils";

const HEADSIGN = { ida: "Laguna de Duero", vuelta: "Valladolid" } as const;

/** Próximos buses de una parada: tiempo real cuando lo hay y horario en el resto. null mientras carga. */
export function useStopArrivals(stopId: string | undefined, limit = 6): { arrivals: Arrival[] | null; now: number } {
  const now = useNow();
  const realtime = useRealtime();
  const live = realtime.data?.arrivals;
  const arrivals = useMemo(() => {
    if (!now || !stopId) return null;
    const scheduled = upcomingAtStop(stopId, now, limit + 8);
    const endsFor = (["ida", "vuelta"] as const).find((d) => getDirection("L01", d)?.stops.at(-1) === stopId) ?? null;
    const own = (live ?? []).filter((a) => a.stop === stopId);
    return mergeArrivals(scheduled, own, now.getTime(), { headsign: HEADSIGN, line: "L01", endsFor }).slice(0, limit);
  }, [now, stopId, live, limit]);
  return { arrivals, now: now?.getTime() ?? 0 };
}

export function ArrivalRow({ arrival, now }: { arrival: Arrival; now: number }) {
  const minutes = minutesUntil(arrival.time, now);
  const soon = minutes < 60;
  return (
    <li className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 py-3">
      <LineBadge line={arrival.line} />
      <div className="min-w-0">
        <p className="truncate font-semibold">
          {arrival.ends ? "Fin de trayecto" : `Hacia ${arrival.headsign}`}
        </p>
        <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
          {arrival.live ? (
            <span className="inline-flex items-center gap-1 font-semibold text-foreground">
              <span className="live-dot" aria-hidden /> En vivo
            </span>
          ) : (
            <span>Horario</span>
          )}
          {arrival.live && arrival.delay !== null ? (
            <span>
              {arrival.delay > 1 ? `${arrival.delay} min de retraso` : arrival.delay < -1 ? `${-arrival.delay} min antes` : "a su hora"}
            </span>
          ) : null}
        </p>
      </div>
      <div className="text-right">
        <p className={cn("text-2xl font-bold tabular-nums leading-none", arrival.live && "text-primary")}>
          {soon ? (minutes === 0 ? "Ya" : minutes) : formatClock(arrival.time)}
          {soon && minutes > 0 ? <span className="ml-1 text-sm font-semibold">min</span> : null}
        </p>
        {soon ? <p className="mt-1 text-xs tabular-nums text-muted-foreground">{formatClock(arrival.time)}</p> : null}
      </div>
    </li>
  );
}

export function ArrivalsList({ stopId, limit = 6, className }: { stopId: string; limit?: number; className?: string }) {
  const { arrivals, now } = useStopArrivals(stopId, limit);
  if (!arrivals) {
    return (
      <div className={cn("space-y-3 py-3", className)} aria-busy="true" aria-label="Cargando próximos buses">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-11 w-full" />
        ))}
      </div>
    );
  }
  if (arrivals.length === 0) {
    return <p className={cn("py-6 text-sm text-muted-foreground", className)}>No hay más buses previstos en las próximas 24 horas.</p>;
  }
  return (
    <ul className={cn("divide-y", className)} aria-live="polite">
      {arrivals.map((a, i) => (
        <ArrivalRow key={`${a.line}-${a.dir}-${a.time}-${i}`} arrival={a} now={now} />
      ))}
    </ul>
  );
}

/** Estado de la conexión con el tiempo real. */
export function LiveStatus({ className }: { className?: string }) {
  const { data, isPending } = useRealtime();
  if (isPending) return <span className={cn("text-xs text-muted-foreground", className)}>Conectando con el tiempo real…</span>;
  if (!data?.ok) {
    return (
      <span className={cn("inline-flex items-center gap-1.5 text-xs text-muted-foreground", className)}>
        <Radio className="size-3.5" aria-hidden /> Sin datos en vivo ahora mismo · se muestran los horarios
      </span>
    );
  }
  const n = data.vehicles.length;
  return (
    <span className={cn("inline-flex items-center gap-2 text-xs font-medium", className)}>
      <span className="live-dot" aria-hidden />
      {n === 0 ? "En vivo · ningún bus transmitiendo posición" : `En vivo · ${n} ${n === 1 ? "bus" : "buses"} en circulación`}
    </span>
  );
}

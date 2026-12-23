import { useNow } from "@/hooks/use-now";
import type { DirId, LineId, ServiceId } from "@/lib/gtfs";
import { dayTimes } from "@/lib/schedule";
import { formatSecs, madridDay, serviceForDay } from "@/lib/time";
import { cn } from "@/lib/utils";

/** Horas de paso de un sentido por una parada, con el próximo paso de hoy resaltado. */
export function Timetable({ line, dir, service, stopIndex = 0 }: { line: LineId; dir: DirId; service: ServiceId; stopIndex?: number }) {
  const now = useNow(30_000);
  const times = dayTimes(line, dir, service, stopIndex);
  if (times.length === 0) return <p className="text-sm text-muted-foreground">No hay servicio este tipo de día.</p>;
  const today = now ? madridDay(now) : null;
  const nextSecs = today && serviceForDay(today) === service ? times.find((t) => t >= today.secs) : undefined;
  return (
    <ul className="grid grid-cols-[repeat(auto-fill,minmax(4.25rem,1fr))] gap-1.5">
      {times.map((t, i) => (
        <li
          key={`${t}-${i}`}
          className={cn(
            "rounded-md border bg-card py-1.5 text-center text-sm font-medium tabular-nums",
            t === nextSecs && "border-primary bg-primary font-bold text-primary-foreground",
          )}
          {...(t === nextSecs ? { "aria-current": "time" as const } : {})}
        >
          {formatSecs(t)}
        </li>
      ))}
    </ul>
  );
}

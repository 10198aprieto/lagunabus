import { ArrowDownUp, ArrowRight, LocateFixed } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { LineBadge } from "@/components/line-badge";
import { StopSelect } from "@/components/stop-select";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useGeolocation } from "@/hooks/use-geolocation";
import { useNow } from "@/hooks/use-now";
import { getStop, nearestStop } from "@/lib/gtfs";
import { hasDirectRoute, planTrips } from "@/lib/schedule";
import { formatClock, minutesUntil } from "@/lib/time";

/** «¿A dónde vas?»: próximos viajes directos entre dos paradas. */
export function TripPlanner() {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const now = useNow();
  const { state, locate } = useGeolocation();

  useEffect(() => {
    if (state.status !== "ready") return;
    const near = nearestStop(state.lat, state.lon);
    if (near) setFrom(near.stop.id);
  }, [state]);

  const results = useMemo(() => (now && from && to ? planTrips(from, to, now, 4) : null), [now, from, to]);
  const direct = from && to ? hasDirectRoute(from, to) : true;

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:items-end">
        <div className="space-y-1.5">
          <Label htmlFor="planner-from">Desde</Label>
          <StopSelect id="planner-from" value={from} onChange={setFrom} placeholder="Parada de salida" />
        </div>
        <Button
          variant="outline"
          size="icon"
          className="mx-auto size-11 sm:mb-0"
          aria-label="Intercambiar salida y destino"
          onClick={() => {
            setFrom(to);
            setTo(from);
          }}
        >
          <ArrowDownUp className="size-4 sm:rotate-90" />
        </Button>
        <div className="space-y-1.5">
          <Label htmlFor="planner-to">Destino</Label>
          <StopSelect id="planner-to" value={to} onChange={setTo} placeholder="Parada de destino" />
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1">
        <Button variant="ghost" size="sm" onClick={locate} disabled={state.status === "loading"} className="-ml-2">
          <LocateFixed className="size-4" /> {state.status === "loading" ? "Buscando…" : "Salir desde mi ubicación"}
        </Button>
        {state.status === "error" ? <p className="text-xs text-destructive">{state.message}</p> : null}
        {state.status === "ready" && from ? (
          <p className="text-xs text-muted-foreground">Tu parada más cercana: {getStop(from)?.name}</p>
        ) : null}
      </div>

      {from && to ? (
        <div className="mt-5 border-t pt-4" aria-live="polite">
          {from === to ? (
            <p className="text-sm text-muted-foreground">Elige dos paradas distintas.</p>
          ) : !direct ? (
            <p className="text-sm text-muted-foreground">
              No hay bus directo entre esas dos paradas en ese sentido. Prueba con la parada de enfrente o intercambia
              salida y destino.
            </p>
          ) : !results ? (
            <p className="text-sm text-muted-foreground">Calculando…</p>
          ) : results.length === 0 ? (
            <p className="text-sm text-muted-foreground">No hay más viajes programados en las próximas horas.</p>
          ) : (
            <ul className="divide-y">
              {results.map((trip) => (
                <li key={`${trip.line}-${trip.departure}`} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 py-3">
                  <LineBadge line={trip.line} />
                  <p className="flex min-w-0 flex-wrap items-center gap-x-2 text-lg font-bold tabular-nums">
                    {formatClock(trip.departure)} <ArrowRight className="size-4 text-muted-foreground" aria-label="llega a las" />{" "}
                    {formatClock(trip.arrival)}
                    <span className="text-xs font-normal text-muted-foreground">
                      {Math.round((trip.arrival - trip.departure) / 60000)} min · {trip.stops} {trip.stops === 1 ? "parada" : "paradas"}
                    </span>
                  </p>
                  <p className="text-right text-sm font-semibold text-primary">
                    {now && minutesUntil(trip.departure, now.getTime()) < 60
                      ? `en ${minutesUntil(trip.departure, now.getTime())} min`
                      : "Horario"}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}
    </div>
  );
}

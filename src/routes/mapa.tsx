import { createFileRoute } from "@tanstack/react-router";
import { LocateFixed } from "lucide-react";
import { LiveStatus } from "@/components/arrivals";
import { LiveMap } from "@/components/live-map";
import { Button } from "@/components/ui/button";
import { useGeolocation } from "@/hooks/use-geolocation";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/mapa")({
  head: () =>
    seo(
      "Mapa en vivo — LagunaBus",
      "Mapa con la posición en tiempo real de los autobuses entre Laguna de Duero y Valladolid, el recorrido y todas las paradas.",
    ),
  component: MapPage,
});

function MapPage() {
  const { state, locate } = useGeolocation();
  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-3">
        <div className="min-w-0">
          <h1 className="font-display text-4xl sm:text-5xl">Mapa en vivo</h1>
          <LiveStatus className="mt-2" />
        </div>
        <Button variant="outline" onClick={locate} disabled={state.status === "loading"}>
          <LocateFixed className="size-4" /> <span className="hidden sm:inline">Mi ubicación</span>
        </Button>
      </div>
      {state.status === "error" ? <p className="mt-2 text-sm text-destructive">{state.message}</p> : null}
      <LiveMap className="mt-4 h-[calc(100vh-15rem)] min-h-[420px]" wheelZoom me={state.status === "ready" ? state : null} />
      <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
        <li className="flex items-center gap-2">
          <span className="h-1.5 w-8 rounded-full bg-line-l01" aria-hidden /> L01 · Valladolid – Laguna de Duero
        </li>
        <li className="flex items-center gap-2">
          <span className="h-1.5 w-8 rounded-full bg-line-l02" aria-hidden /> Búho (noches)
        </li>
        <li className="flex items-center gap-2">
          <span className="map-bus !size-6 !rounded-md text-[9px]" aria-hidden>
            318
          </span>{" "}
          Autobús con su número
        </li>
      </ul>
      <p className="mt-3 text-xs text-muted-foreground">
        Las posiciones se actualizan cada 15 segundos. Toca una parada para ver sus próximos buses.
      </p>
    </div>
  );
}

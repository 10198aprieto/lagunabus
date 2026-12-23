import { Link } from "@tanstack/react-router";
import { ArrowLeft, ChevronRight, ExternalLink, MapPin, Search, Star } from "lucide-react";
import { useEffect, useState } from "react";
import { ArrivalsList, LiveStatus } from "@/components/arrivals";
import { LineBadge } from "@/components/line-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useFavorites } from "@/hooks/use-favorites";
import { useGeolocation } from "@/hooks/use-geolocation";
import { distanceMeters, servicesAtStop, stops, type Stop } from "@/lib/gtfs";
import { cn } from "@/lib/utils";

function normalize(text: string) {
  return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

function formatDistance(meters: number) {
  return meters < 1000 ? `${Math.max(10, Math.round(meters / 10) * 10)} m` : `${(meters / 1000).toFixed(1)} km`;
}

/** Lista de paradas de la app: con permiso de ubicación, la más cercana va primero. */
export function StopsTab() {
  const [query, setQuery] = useState("");
  const { state, locate } = useGeolocation();

  // La app pide la ubicación al abrirse para ordenar las paradas por cercanía.
  useEffect(() => {
    locate();
  }, [locate]);

  const q = normalize(query.trim());
  let list = stops
    .filter((s) => !q || normalize(`${s.name} ${s.town} ${s.id}`).includes(q))
    .map((stop) => ({ stop, meters: state.status === "ready" ? distanceMeters(state.lat, state.lon, stop.lat, stop.lon) : null }));
  if (state.status === "ready") list = [...list].sort((a, b) => (a.meters ?? 0) - (b.meters ?? 0));

  return (
    <div>
      <div className="sticky top-[4.5rem] z-20 bg-background/90 px-4 pb-3 pt-1 backdrop-blur-md">
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar parada por nombre o número"
            aria-label="Buscar parada"
            className="h-12 rounded-2xl bg-card pl-11 text-base shadow-card"
          />
        </div>
        <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground" aria-live="polite">
          <MapPin className="size-3.5" aria-hidden />
          {state.status === "ready" ? (
            "Ordenadas por cercanía: la primera es tu parada más cercana"
          ) : state.status !== "error" ? (
            "Buscando tu ubicación…"
          ) : (
            <>
              {state.message} Se muestran por número.{" "}
              <button type="button" onClick={locate} className="font-semibold text-primary">
                Reintentar
              </button>
            </>
          )}
        </p>
      </div>

      {list.length === 0 ? (
        <p className="px-4 py-10 text-center text-sm text-muted-foreground">Ninguna parada coincide con «{query}».</p>
      ) : (
        <ul className="divide-y px-4">
          {list.map(({ stop, meters }, i) => (
            <li key={stop.id}>
              <Link
                to="/app"
                search={{ parada: stop.slug }}
                aria-label={`Parada ${stop.id}, ${stop.name}`}
                className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 py-3"
              >
                <span className="flex size-12 items-center justify-center rounded-2xl bg-primary text-lg font-extrabold text-primary-foreground shadow-card">
                  {stop.id}
                </span>
                <span className="min-w-0">
                  <span className="block truncate font-bold">{stop.name}</span>
                  <span className="block truncate text-sm text-muted-foreground">
                    {stop.town}
                    {meters !== null ? ` · a ${formatDistance(meters)}` : ""}
                    {meters !== null && i === 0 && !q ? " · la más cercana" : ""}
                  </span>
                </span>
                <ChevronRight className="size-5 text-muted-foreground" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Ficha de una parada dentro de la app: cuánto falta para los próximos buses. */
export function StopDetail({ stop }: { stop: Stop }) {
  const { isFavorite, toggle } = useFavorites();
  const fav = isFavorite(stop.id);
  const passing = servicesAtStop(stop.id);
  return (
    <div className="px-4 pb-6">
      <Link to="/app" className="inline-flex items-center gap-1.5 py-2 text-sm font-semibold text-primary">
        <ArrowLeft className="size-4" aria-hidden /> Paradas
      </Link>
      <p className="mt-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
        Parada {stop.id} · {stop.town}
      </p>
      <h2 className="mt-1 text-2xl font-extrabold leading-tight">{stop.name}</h2>
      <div className="mt-3 flex flex-wrap gap-2">
        {passing.map((p) => (
          <span key={`${p.line.id}-${p.dir.id}`} className="inline-flex items-center gap-1.5 rounded-full border py-0.5 pl-0.5 pr-2.5 text-xs">
            <LineBadge line={p.line.id} className="h-6" />
            {p.index === p.dir.stops.length - 1 ? "fin de trayecto" : `hacia ${p.dir.headsign}`}
          </span>
        ))}
      </div>

      <section aria-labelledby="app-llegadas" className="mt-5 rounded-3xl border bg-card p-4 shadow-card">
        <h3 id="app-llegadas" className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
          Próximos buses
        </h3>
        <ArrivalsList stopId={stop.id} limit={6} />
        <div className="border-t pt-3">
          <LiveStatus />
        </div>
      </section>

      <div className="mt-4 grid gap-2">
        <Button variant={fav ? "secondary" : "default"} className="h-12 rounded-2xl font-bold" onClick={() => toggle(stop.id)} aria-pressed={fav}>
          <Star className={cn("size-4", fav && "fill-current")} /> {fav ? "Guardada en tus lugares" : "Guardar en tus lugares"}
        </Button>
        <Button asChild variant="outline" className="h-12 rounded-2xl font-semibold">
          <Link to="/parada/$slug" params={{ slug: stop.slug }}>
            Horario completo en la web <ExternalLink className="size-4" />
          </Link>
        </Button>
      </div>
    </div>
  );
}

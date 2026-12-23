import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronRight, LocateFixed, Search, Star } from "lucide-react";
import { z } from "zod";
import { LineBadge } from "@/components/line-badge";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useFavorites } from "@/hooks/use-favorites";
import { useGeolocation } from "@/hooks/use-geolocation";
import { distanceMeters, servicesAtStop, stops } from "@/lib/gtfs";
import { seo } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/paradas")({
  validateSearch: z.object({ q: z.string().optional() }),
  head: () =>
    seo(
      "Paradas de autobús de Laguna de Duero — LagunaBus",
      "Todas las paradas del autobús entre Laguna de Duero y Valladolid, con sus próximos buses en tiempo real.",
    ),
  component: StopsPage,
});

function normalize(text: string) {
  return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

function StopsPage() {
  const { q = "" } = Route.useSearch();
  const navigate = Route.useNavigate();
  const { state, locate } = useGeolocation();
  const { isFavorite, toggle } = useFavorites();

  const query = normalize(q.trim());
  let list = stops
    .filter((s) => !query || normalize(`${s.name} ${s.town} ${s.id}`).includes(query))
    .map((s) => ({ stop: s, meters: state.status === "ready" ? distanceMeters(state.lat, state.lon, s.lat, s.lon) : null }));
  if (state.status === "ready") list = [...list].sort((a, b) => (a.meters ?? 0) - (b.meters ?? 0));

  return (
    <>
      <PageHeader kicker="Paradas" title="Paradas">
        Número oficial de cada parada según el horario publicado. Toca una para ver cuánto falta para el próximo bus.
      </PageHeader>
      <div className="mx-auto max-w-3xl px-4 py-8">
        <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
            <Input
              type="search"
              value={q}
              onChange={(e) =>
                void navigate({ to: ".", search: e.target.value ? { q: e.target.value } : {}, replace: true, resetScroll: false })
              }
              placeholder="Buscar parada por nombre o número"
              aria-label="Buscar parada"
              className="h-11 bg-card pl-9"
            />
          </div>
          <Button variant="outline" className="h-11" onClick={locate} disabled={state.status === "loading"}>
            <LocateFixed className="size-4" /> {state.status === "ready" ? "Ordenadas por cercanía" : state.status === "loading" ? "Buscando…" : "Usar mi ubicación"}
          </Button>
        </div>
        {state.status === "error" ? <p className="mt-2 text-sm text-destructive">{state.message}</p> : null}
        <p className="mt-4 text-sm text-muted-foreground" aria-live="polite">
          {list.length} de {stops.length} paradas
        </p>

        {list.length === 0 ? (
          <p className="mt-6 rounded-2xl border border-dashed p-6 text-center text-sm text-muted-foreground">
            Ninguna parada coincide con «{q}».
          </p>
        ) : (
          <ul className="mt-3 divide-y rounded-2xl border bg-card">
            {list.map(({ stop, meters }) => {
              const lineIds = [...new Set(servicesAtStop(stop.id).map((s) => s.line.id))];
              const fav = isFavorite(stop.id);
              return (
                <li key={stop.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center">
                  <Link
                    to="/parada/$slug"
                    params={{ slug: stop.slug }}
                    className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-4 py-3.5 hover:bg-accent/50"
                  >
                    <span className="font-display flex size-10 items-center justify-center rounded-xl bg-ink text-lg text-ink-foreground">
                      {stop.id}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate font-semibold">{stop.name}</span>
                      <span className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                        {stop.town}
                        {meters !== null ? ` · a ${meters < 1000 ? `${Math.round(meters / 10) * 10} m` : `${(meters / 1000).toFixed(1)} km`}` : ""}
                        {lineIds.map((id) => (
                          <LineBadge key={id} line={id} className="h-5 min-w-0 px-1.5 text-[10px]" />
                        ))}
                      </span>
                    </span>
                    <ChevronRight className="size-4 text-muted-foreground" aria-hidden />
                  </Link>
                  <button
                    type="button"
                    onClick={() => toggle(stop.id)}
                    aria-pressed={fav}
                    aria-label={fav ? `Quitar ${stop.name} de favoritas` : `Guardar ${stop.name} como favorita`}
                    className="mr-2 flex size-11 items-center justify-center rounded-full hover:bg-accent"
                  >
                    <Star className={cn("size-5", fav ? "fill-warning text-warning" : "text-muted-foreground")} />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </>
  );
}

import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, Navigation, Star } from "lucide-react";
import { useState } from "react";
import { ArrivalsList, LiveStatus } from "@/components/arrivals";
import { DayTabs } from "@/components/day-tabs";
import { LineBadge } from "@/components/line-badge";
import { LiveMap } from "@/components/live-map";
import { NoticesPreview } from "@/components/notice-card";
import { Timetable } from "@/components/timetable";
import { Button } from "@/components/ui/button";
import { useFavorites } from "@/hooks/use-favorites";
import { useNow } from "@/hooks/use-now";
import { distanceMeters, getStopBySlug, servicesAtStop, stops, type ServiceId } from "@/lib/gtfs";
import { seo } from "@/lib/seo";
import { madridDay, serviceForDay } from "@/lib/time";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/parada/$slug")({
  loader: ({ params }) => {
    const stop = getStopBySlug(params.slug);
    if (!stop) throw notFound();
    return { name: stop.name, town: stop.town, id: stop.id };
  },
  head: ({ loaderData }) =>
    loaderData
      ? seo(
          `${loaderData.name} (parada ${loaderData.id}) — LagunaBus`,
          `Próximos autobuses en tiempo real y horario completo de la parada ${loaderData.name}, en ${loaderData.town}.`,
        )
      : seo("Parada — LagunaBus", "Parada de autobús de Laguna de Duero.", { noindex: true }),
  component: StopPage,
  notFoundComponent: () => (
    <div className="mx-auto max-w-3xl px-4 py-20 text-center">
      <h1 className="font-display text-4xl">Esa parada no existe</h1>
      <Link to="/paradas" className="mt-4 inline-block font-semibold text-primary">
        Ver todas las paradas
      </Link>
    </div>
  ),
  errorComponent: () => <p className="mx-auto max-w-3xl px-4 py-20 text-center">No se ha podido cargar la parada.</p>,
});

function StopPage() {
  const { slug } = Route.useParams();
  const stop = getStopBySlug(slug);
  const { isFavorite, toggle } = useFavorites();
  const now = useNow(60_000);
  const [picked, setPicked] = useState<ServiceId | null>(null);
  if (!stop) return null;

  const fav = isFavorite(stop.id);
  const passing = servicesAtStop(stop.id);
  const departing = passing.filter((p) => p.index < p.dir.stops.length - 1);
  const service: ServiceId = picked ?? (now ? serviceForDay(madridDay(now)) : "laborales");
  const nearby = stops
    .filter((s) => s.id !== stop.id)
    .map((s) => ({ stop: s, meters: distanceMeters(stop.lat, stop.lon, s.lat, s.lon) }))
    .filter((s) => s.meters <= 350)
    .sort((a, b) => a.meters - b.meters)
    .slice(0, 4);

  return (
    <>
      <div className="bg-ink text-ink-foreground">
        <div className="mx-auto max-w-6xl px-4 py-10">
          <Link to="/paradas" className="inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink-foreground">
            <ArrowLeft className="size-4" aria-hidden /> Paradas
          </Link>
          <p className="mt-4 text-xs font-semibold uppercase tracking-[0.2em] text-primary">
            Parada {stop.id} · {stop.town}
          </p>
          <h1 className="font-display mt-2 text-4xl sm:text-5xl">{stop.name}</h1>
          <div className="mt-5 flex flex-wrap items-center gap-2">
            {passing.map((p) => (
              <span key={`${p.line.id}-${p.dir.id}`} className="inline-flex items-center gap-2 rounded-full border border-ink-foreground/20 py-1 pl-1 pr-3 text-sm">
                <LineBadge line={p.line.id} className="h-6" />
                {p.index === p.dir.stops.length - 1 ? "fin de trayecto" : `hacia ${p.dir.headsign}`}
              </span>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap gap-2">
            <Button onClick={() => toggle(stop.id)} aria-pressed={fav} className="font-bold">
              <Star className={cn("size-4", fav && "fill-current")} /> {fav ? "Guardada en tus lugares" : "Guardar en tus lugares"}
            </Button>
            <Button
              asChild
              variant="outline"
              className="border-ink-foreground/30 bg-transparent text-ink-foreground hover:bg-ink-foreground/10 hover:text-ink-foreground"
            >
              <a href={`https://www.google.com/maps/dir/?api=1&destination=${stop.lat},${stop.lon}&travelmode=walking`} target="_blank" rel="noreferrer">
                <Navigation className="size-4" /> Cómo llegar a pie
              </a>
            </Button>
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="space-y-8">
          <section aria-labelledby="llegadas" className="rounded-3xl border bg-card p-5 shadow-card sm:p-7">
            <h2 id="llegadas" className="font-display text-3xl">
              Próximos buses
            </h2>
            <ArrivalsList stopId={stop.id} limit={8} className="mt-2" />
            <div className="mt-3 border-t pt-4">
              <LiveStatus />
              <p className="mt-2 text-xs text-muted-foreground">
                «En vivo» se calcula con la posición real del autobús; «Horario» es la hora programada.
              </p>
            </div>
          </section>
          <NoticesPreview limit={2} />
        </div>

        <div className="space-y-8">
          <LiveMap focusStopId={stop.id} className="h-[360px]" />
          {nearby.length > 0 ? (
            <section aria-labelledby="cercanas">
              <h2 id="cercanas" className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                Paradas cercanas
              </h2>
              <ul className="mt-3 divide-y rounded-2xl border bg-card">
                {nearby.map(({ stop: other, meters }) => (
                  <li key={other.id}>
                    <Link
                      to="/parada/$slug"
                      params={{ slug: other.slug }}
                      className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 hover:bg-accent/50"
                    >
                      <span className="truncate font-medium">{other.name}</span>
                      <span className="text-xs tabular-nums text-muted-foreground">a {Math.max(10, Math.round(meters / 10) * 10)} m</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>
      </div>

      {departing.length > 0 ? (
        <section aria-labelledby="horario" className="mx-auto max-w-6xl px-4 pb-4">
          <h2 id="horario" className="font-display text-3xl">
            Horario en esta parada
          </h2>
          <div className="mt-4">
            <DayTabs value={service} onChange={setPicked} />
          </div>
          <div className="mt-6 space-y-8">
            {departing.map((p) => (
              <div key={`${p.line.id}-${p.dir.id}`}>
                <h3 className="mb-3 flex items-center gap-2 font-semibold">
                  <LineBadge line={p.line.id} /> Hacia {p.dir.headsign}
                </h3>
                <Timetable line={p.line.id} dir={p.dir.id} service={service} stopIndex={p.index} />
              </div>
            ))}
          </div>
        </section>
      ) : null}
    </>
  );
}

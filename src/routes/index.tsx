import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BookOpen, HelpCircle, Info, LocateFixed, MapPin, Route as RouteIcon, Smartphone, Star } from "lucide-react";
import { useEffect, useState } from "react";
import { ArrivalsList, LiveStatus, useStopArrivals } from "@/components/arrivals";
import { LiveMap } from "@/components/live-map";
import { NoticesPreview } from "@/components/notice-card";
import { RouteArt } from "@/components/route-art";
import { StopSelect } from "@/components/stop-select";
import { TripPlanner } from "@/components/trip-planner";
import { Button } from "@/components/ui/button";
import { useFavorites } from "@/hooks/use-favorites";
import { useGeolocation } from "@/hooks/use-geolocation";
import { useNow } from "@/hooks/use-now";
import { useRealtime } from "@/hooks/use-realtime";
import { getStop, lines, nearestStop, stops } from "@/lib/gtfs";
import { seo } from "@/lib/seo";
import { formatClock, madridDay, minutesUntil } from "@/lib/time";

// La portada no declara og:image para que el alojamiento ponga la vista previa del proyecto.
export const Route = createFileRoute("/")({
  head: () =>
    seo(
      "LagunaBus — Autobuses de Laguna de Duero en tiempo real",
      "Sigue en tiempo real los autobuses entre Laguna de Duero y Valladolid: llegadas por parada, mapa en vivo, horarios y avisos del servicio.",
    ),
  component: Index,
});

const DEFAULT_STOP = "8";

function greeting(now: Date): string {
  const hour = Math.floor(madridDay(now).secs / 3600);
  if (hour >= 6 && hour < 13) return "Buenos días";
  if (hour >= 13 && hour < 21) return "Buenas tardes";
  return "Buenas noches";
}

function Hero() {
  const { data } = useRealtime();
  const stats = [
    { value: data ? (data.ok ? String(data.vehicles.length) : "—") : "…", label: "Buses en circulación" },
    { value: String(stops.length), label: "Paradas" },
    { value: String(lines.length), label: "Líneas" },
  ];
  return (
    <section className="relative overflow-hidden bg-ink text-ink-foreground">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 pb-28 pt-12 sm:pt-16 lg:grid-cols-[minmax(0,1fr)_240px]">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-ink-foreground/20 px-3 py-1 text-xs font-semibold uppercase tracking-widest">
            <span className="live-dot" aria-hidden /> Datos en tiempo real
          </p>
          <h1 className="font-display mt-6 text-5xl sm:text-7xl lg:text-8xl">
            Tu bus entre <span className="text-primary">Laguna de Duero</span> y Valladolid, al minuto.
          </h1>
          <p className="mt-6 max-w-xl text-lg text-ink-muted">
            Mira cuánto falta para que llegue a tu parada, dónde está cada autobús y si hay algún aviso antes de salir de casa.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg" className="h-12 px-6 text-base font-bold">
              <Link to="/app">
                <Smartphone className="size-4" /> Abrir app
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="h-12 border-ink-foreground/30 bg-transparent px-6 text-base font-bold text-ink-foreground hover:bg-ink-foreground/10 hover:text-ink-foreground"
            >
              <Link to="/mapa">
                Ver mapa en vivo <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="h-12 border-ink-foreground/30 bg-transparent px-6 text-base font-bold text-ink-foreground hover:bg-ink-foreground/10 hover:text-ink-foreground"
            >
              <Link to="/paradas">Buscar mi parada</Link>
            </Button>
          </div>
          <dl className="mt-12 grid max-w-lg grid-cols-3 gap-4">
            {stats.map((s) => (
              <div key={s.label} className="border-l-2 border-primary pl-3">
                <dd className="font-display text-4xl sm:text-5xl">{s.value}</dd>
                <dt className="mt-1 text-xs font-medium uppercase tracking-wider text-ink-muted">{s.label}</dt>
              </div>
            ))}
          </dl>
        </div>
        <RouteArt className="hidden h-[520px] w-full lg:block" />
      </div>
    </section>
  );
}

function NextBusesCard() {
  const now = useNow(1000 * 20);
  const { favorites } = useFavorites();
  const { state, locate } = useGeolocation();
  const [picked, setPicked] = useState<string | null>(null);

  useEffect(() => {
    if (state.status !== "ready") return;
    const near = nearestStop(state.lat, state.lon);
    if (near) setPicked(near.stop.id);
  }, [state]);

  const stopId = picked ?? favorites[0] ?? DEFAULT_STOP;
  const stop = getStop(stopId);

  return (
    <section aria-labelledby="proximos" className="rounded-3xl border bg-card p-5 shadow-card sm:p-7">
      <p className="text-sm text-muted-foreground">
        {now ? (
          <>
            {greeting(now)} 👋 · Laguna de Duero · <span className="tabular-nums">{formatClock(now.getTime())}</span>
          </>
        ) : (
          "Laguna de Duero"
        )}
      </p>
      <h2 id="proximos" className="font-display mt-2 text-3xl">
        Tus próximos buses
      </h2>
      <div className="mt-4 grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto]">
        <StopSelect value={stopId} onChange={setPicked} placeholder="Elige una parada" />
        <Button variant="outline" className="h-11" onClick={locate} disabled={state.status === "loading"}>
          <LocateFixed className="size-4" /> {state.status === "loading" ? "Buscando…" : "Más cercana"}
        </Button>
      </div>
      {state.status === "error" ? <p className="mt-2 text-xs text-destructive">{state.message}</p> : null}
      <ArrivalsList stopId={stopId} limit={4} className="mt-2" />
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t pt-4">
        <LiveStatus />
        {stop ? (
          <Link to="/parada/$slug" params={{ slug: stop.slug }} className="inline-flex items-center gap-1 text-sm font-semibold text-primary">
            Ver parada completa <ArrowRight className="size-4" />
          </Link>
        ) : null}
      </div>
    </section>
  );
}

function FavoriteCard({ stopId }: { stopId: string }) {
  const stop = getStop(stopId);
  const { arrivals, now } = useStopArrivals(stopId, 2);
  if (!stop) return null;
  const next = arrivals?.find((a) => !a.ends) ?? arrivals?.[0];
  return (
    <Link
      to="/parada/$slug"
      params={{ slug: stop.slug }}
      className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border bg-card p-4 transition-colors hover:border-primary"
    >
      <div className="min-w-0">
        <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
          <Star className="size-3.5 fill-warning text-warning" aria-hidden /> Parada {stop.id}
        </p>
        <p className="mt-1 truncate font-semibold">{stop.name}</p>
        <p className="truncate text-xs text-muted-foreground">{next ? `Hacia ${next.headsign}` : "Sin buses previstos"}</p>
      </div>
      {next ? (
        <p className="text-right text-2xl font-bold tabular-nums text-primary">
          {minutesUntil(next.time, now) < 60 ? (
            <>
              {minutesUntil(next.time, now)}
              <span className="ml-1 text-sm">min</span>
            </>
          ) : (
            formatClock(next.time)
          )}
        </p>
      ) : null}
    </Link>
  );
}

const CONTENT = [
  { to: "/lineas", icon: RouteIcon, title: "Líneas", text: "Recorrido, paradas y horario de la L01 y del Búho." },
  { to: "/paradas", icon: MapPin, title: "Paradas", text: "Las 22 paradas, con sus próximos buses." },
  { to: "/guias", icon: BookOpen, title: "Guías", text: "Cómo moverte, el Búho, horarios y tiempo real." },
  { to: "/preguntas-frecuentes", icon: HelpCircle, title: "Preguntas frecuentes", text: "Lo que más nos preguntan." },
  { to: "/sobre-nosotros", icon: Info, title: "Sobre LagunaBus", text: "Quién está detrás y de dónde salen los datos." },
] as const;

function Index() {
  const { favorites } = useFavorites();
  return (
    <>
      <Hero />
      <div className="mx-auto -mt-20 max-w-6xl space-y-16 px-4">
        <div className="relative grid gap-5 lg:grid-cols-2">
          <NextBusesCard />
          <section aria-labelledby="planner" className="rounded-3xl border bg-card p-5 shadow-card sm:p-7">
            <p className="text-sm text-muted-foreground">Viajes directos con el horario de hoy</p>
            <h2 id="planner" className="font-display mb-4 mt-2 text-3xl">
              ¿A dónde vas?
            </h2>
            <TripPlanner />
          </section>
        </div>

        <section aria-labelledby="lugares">
          <h2 id="lugares" className="font-display text-3xl">
            Tus lugares
          </h2>
          {favorites.length === 0 ? (
            <p className="mt-4 rounded-2xl border border-dashed p-5 text-sm text-muted-foreground">
              Guarda tus paradas favoritas con la estrella ⭐ y aparecerán aquí con los minutos del próximo bus.
            </p>
          ) : (
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {favorites.map((id) => (
                <FavoriteCard key={id} stopId={id} />
              ))}
            </div>
          )}
        </section>

        <section aria-labelledby="avisos">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 id="avisos" className="font-display text-3xl">
              Avisos y alertas
            </h2>
            <Link to="/avisos" className="inline-flex items-center gap-1 text-sm font-semibold text-primary">
              Ver todos <ArrowRight className="size-4" />
            </Link>
          </div>
          <div className="mt-4">
            <NoticesPreview limit={3} />
          </div>
        </section>

        <section aria-labelledby="mapa-titulo" id="mapa" className="scroll-mt-20">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="mapa-titulo" className="font-display text-3xl">Mapa en vivo</h2>
              <LiveStatus className="mt-2" />
            </div>
            <Link to="/mapa" className="inline-flex items-center gap-1 text-sm font-semibold text-primary">
              Abrir a pantalla completa <ArrowRight className="size-4" />
            </Link>
          </div>
          <LiveMap className="mt-4 h-[460px]" />
        </section>

        <section aria-labelledby="contenido-titulo">
          <h2 id="contenido-titulo" className="font-display text-3xl">
            Todo sobre el bus de Laguna
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {CONTENT.map((c) => (
              <Link key={c.to} to={c.to} className="group rounded-2xl border bg-card p-5 transition-colors hover:border-primary">
                <c.icon className="size-6 text-primary" aria-hidden />
                <h3 className="mt-3 font-bold">{c.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{c.text}</p>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}

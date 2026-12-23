import { createFileRoute, Link } from "@tanstack/react-router";
import { Bus } from "lucide-react";
import { z } from "zod";
import { LiveStatus } from "@/components/arrivals";
import { CardsTab } from "@/components/app/cards-tab";
import { StopDetail, StopsTab } from "@/components/app/stops-tab";
import { APP_TABS, AppTabBar, type AppTab } from "@/components/app/tab-bar";
import { LiveMap } from "@/components/live-map";
import { getStopBySlug, stops } from "@/lib/gtfs";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/app")({
  validateSearch: z.object({ tab: z.string().optional(), parada: z.string().optional() }),
  head: () =>
    seo(
      "LagunaBus App — Paradas, tarjeta Buscyl y mapa",
      "La app de LagunaBus: tu parada más cercana con los minutos que faltan, tu tarjeta Buscyl guardada en el móvil y el mapa en vivo.",
    ),
  component: AppPage,
});

const SUBTITLE: Record<AppTab, string> = {
  paradas: `${stops.length} paradas · tiempo real`,
  buscyl: "Tus tarjetas Buscyl",
  mapa: "Mapa en vivo",
};

function AppPage() {
  const search = Route.useSearch();
  const tab: AppTab = APP_TABS.find((t) => t.id === search.tab)?.id ?? "paradas";
  const stop = tab === "paradas" && search.parada ? getStopBySlug(search.parada) : undefined;

  return (
    <div className="mx-auto flex w-full max-w-lg flex-1 flex-col bg-background">
      <header className="sticky top-0 z-30 grid h-[4.5rem] grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 bg-linear-to-r from-accent via-background to-accent/60 px-4 backdrop-blur-md">
        <span className="flex size-11 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-card">
          <Bus className="size-5" aria-hidden />
        </span>
        <div className="min-w-0">
          <h1 className="truncate text-xl font-extrabold leading-tight">LagunaBus</h1>
          <p className="truncate text-sm text-muted-foreground">{SUBTITLE[tab]}</p>
        </div>
        <Link to="/" className="text-sm font-bold text-primary">
          Ir a la web
        </Link>
      </header>

      {tab === "mapa" ? (
        <div className="flex flex-1 flex-col">
          <LiveStatus className="px-4 py-2" />
          <LiveMap wheelZoom className="h-[calc(100dvh-7rem)] rounded-none border-x-0" />
        </div>
      ) : (
        <div className="flex-1 pb-28">
          {tab === "buscyl" ? <CardsTab /> : stop ? <StopDetail stop={stop} /> : <StopsTab />}
        </div>
      )}

      <AppTabBar active={tab} />
    </div>
  );
}

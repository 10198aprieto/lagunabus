import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { LineBadge } from "@/components/line-badge";
import { PageHeader } from "@/components/page-header";
import { lines, SERVICE_LABEL } from "@/lib/gtfs";
import { lineSummary } from "@/lib/schedule";
import { seo } from "@/lib/seo";
import { formatSecs } from "@/lib/time";

export const Route = createFileRoute("/lineas")({
  head: () =>
    seo(
      "Líneas de autobús de Laguna de Duero — LagunaBus",
      "Las líneas de autobús entre Laguna de Duero y Valladolid: L01 y el Búho nocturno, con su recorrido, paradas y horario.",
    ),
  component: LinesPage,
});

function LinesPage() {
  return (
    <>
      <PageHeader kicker="Líneas" title="Líneas de autobús de Laguna de Duero">
        El servicio entre Laguna de Duero y Valladolid tiene dos líneas. Elige una para ver su recorrido, sus paradas y su horario.
      </PageHeader>
      <div className="mx-auto grid max-w-6xl gap-5 px-4 py-10 md:grid-cols-2">
        {lines.map((line) => {
          const days = lineSummary(line.id).filter((d) => d.trips > 0);
          const stopCount = new Set(line.dirs.flatMap((d) => d.stops)).size;
          return (
            <Link
              key={line.id}
              to="/linea/$lineId"
              params={{ lineId: line.id }}
              className="group flex flex-col rounded-3xl border bg-card p-6 shadow-card transition-colors hover:border-primary"
            >
              <LineBadge line={line.id} className="h-8 self-start px-3 text-sm" />
              <h2 className="font-display mt-4 text-3xl">{line.name}</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                {stopCount} paradas · {line.night ? "servicio nocturno" : "servicio diario"}
              </p>
              <dl className="mt-5 space-y-1.5 text-sm">
                {days.map((d) => (
                  <div key={d.service} className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 border-b border-dashed pb-1.5">
                    <dt className="text-muted-foreground">{SERVICE_LABEL[d.service]}</dt>
                    <dd className="font-semibold tabular-nums">
                      {d.first !== null && d.last !== null ? `${formatSecs(d.first)} – ${formatSecs(d.last)}` : "—"}
                    </dd>
                  </div>
                ))}
              </dl>
              <span className="mt-6 inline-flex items-center gap-1 text-sm font-semibold text-primary">
                Ver recorrido y horario <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          );
        })}
      </div>
      <p className="mx-auto max-w-6xl px-4 text-sm text-muted-foreground">
        Las dos líneas las opera Empresa Cabrero, S.A. Los horarios mostrados son los programados; en cada parada verás
        además la previsión en vivo cuando el bus transmite su posición.
      </p>
    </>
  );
}

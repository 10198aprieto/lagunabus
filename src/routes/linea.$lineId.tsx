import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { z } from "zod";
import { DayTabs, isServiceId } from "@/components/day-tabs";
import { LineBadge } from "@/components/line-badge";
import { LiveMap } from "@/components/live-map";
import { NoticesPreview } from "@/components/notice-card";
import { Timetable } from "@/components/timetable";
import { useNow } from "@/hooks/use-now";
import { getLine, getStop, SERVICE_LABEL, trips, type ServiceId } from "@/lib/gtfs";
import { lineSummary } from "@/lib/schedule";
import { seo } from "@/lib/seo";
import { formatSecs, madridDay, serviceForDay } from "@/lib/time";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/linea/$lineId")({
  validateSearch: z.object({ sentido: z.string().optional(), dia: z.string().optional() }),
  loader: ({ params }) => {
    const line = getLine(params.lineId);
    if (!line) throw notFound();
    return { id: line.id, name: line.name };
  },
  head: ({ loaderData }) =>
    loaderData
      ? seo(
          `${loaderData.id === "L02" ? "Búho" : "Línea L01"}: ${loaderData.name} — LagunaBus`,
          `Recorrido, paradas, mapa en vivo y horario completo de la línea ${loaderData.name}.`,
        )
      : seo("Línea — LagunaBus", "Línea de autobús de Laguna de Duero.", { noindex: true }),
  component: LinePage,
  notFoundComponent: () => (
    <div className="mx-auto max-w-3xl px-4 py-20 text-center">
      <h1 className="font-display text-4xl">Esa línea no existe</h1>
      <Link to="/lineas" className="mt-4 inline-block font-semibold text-primary">
        Ver todas las líneas
      </Link>
    </div>
  ),
  errorComponent: () => <p className="mx-auto max-w-3xl px-4 py-20 text-center">No se ha podido cargar la línea.</p>,
});

function LinePage() {
  const { lineId } = Route.useParams();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const now = useNow(60_000);
  const line = getLine(lineId);
  if (!line) return null;

  const dir = line.dirs.find((d) => d.id === search.sentido) ?? line.dirs[0];
  if (!dir) return null;
  const available = lineSummary(line.id).filter((d) => d.trips > 0);
  const todayService = now ? serviceForDay(madridDay(now)) : undefined;
  const service: ServiceId = isServiceId(search.dia)
    ? search.dia
    : todayService && available.some((d) => d.service === todayService)
      ? todayService
      : (available[0]?.service ?? "laborales");

  // Minutos desde la cabecera hasta cada parada, según un viaje de ejemplo.
  const sample = trips.find((t) => t.l === line.id && t.d === dir.id);
  const offsets = sample ? sample.t.map((t) => Math.round((t - (sample.t[0] ?? 0)) / 60)) : [];
  const firstStop = getStop(dir.stops[0] ?? "");

  return (
    <>
      <div className="bg-ink text-ink-foreground">
        <div className="mx-auto max-w-6xl px-4 py-10">
          <Link to="/lineas" className="inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink-foreground">
            <ArrowLeft className="size-4" aria-hidden /> Líneas
          </Link>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <LineBadge line={line.id} className="h-9 px-3 text-base" />
            <h1 className="font-display text-4xl sm:text-5xl">{line.name}</h1>
          </div>
          <a
            href={line.url}
            target="_blank"
            rel="noreferrer"
            className="mt-4 inline-flex items-center gap-1.5 text-sm text-ink-muted underline-offset-4 hover:text-ink-foreground hover:underline"
          >
            Información oficial del operador <ExternalLink className="size-3.5" aria-hidden />
          </a>
        </div>
      </div>

      <div className="mx-auto max-w-6xl space-y-12 px-4 py-10">
        <NoticesPreview line={line.id} />

        <section aria-labelledby="horario-servicio">
          <h2 id="horario-servicio" className="font-display text-3xl">
            Horario del servicio
          </h2>
          <div className="mt-4 overflow-x-auto rounded-2xl border bg-card">
            <table className="w-full min-w-[420px] text-sm">
              <thead className="bg-muted text-left text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-semibold">Día</th>
                  <th className="px-4 py-3 font-semibold">Viajes</th>
                  <th className="px-4 py-3 font-semibold">Primer paso</th>
                  <th className="px-4 py-3 font-semibold">Último paso</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {lineSummary(line.id).map((d) => (
                  <tr key={d.service}>
                    <th scope="row" className="px-4 py-3 text-left font-semibold">
                      {SERVICE_LABEL[d.service]}
                    </th>
                    <td className="px-4 py-3 tabular-nums">{d.trips || "Sin servicio"}</td>
                    <td className="px-4 py-3 tabular-nums">{d.first !== null ? formatSecs(d.first) : "—"}</td>
                    <td className="px-4 py-3 tabular-nums">{d.last !== null ? formatSecs(d.last) : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            Primer y último paso por cualquiera de sus paradas, contando los dos sentidos, según el horario programado vigente.
            {line.night ? " Las horas de madrugada corresponden a la noche del día indicado." : ""}
          </p>
        </section>

        <section aria-labelledby="recorrido">
          <h2 id="recorrido" className="font-display text-3xl">
            Recorrido
          </h2>
          <div role="tablist" aria-label="Sentido" className="mt-4 inline-flex rounded-full border bg-card p-1">
            {line.dirs.map((d) => (
              <button
                key={d.id}
                type="button"
                role="tab"
                aria-selected={d.id === dir.id}
                onClick={() => void navigate({ to: ".", search: (prev) => ({ ...prev, sentido: d.id }), replace: true, resetScroll: false })}
                className={cn(
                  "rounded-full px-4 py-2 text-sm font-semibold transition-colors",
                  d.id === dir.id ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                Hacia {d.headsign}
              </button>
            ))}
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
            <ol className="relative ml-2 border-l-4 border-primary">
              {dir.stops.map((id, i) => {
                const stop = getStop(id);
                if (!stop) return null;
                return (
                  <li key={id} className="relative pb-5 pl-6 last:pb-0">
                    <span className="absolute -left-[0.7rem] top-1 size-4 rounded-full border-4 border-primary bg-background" aria-hidden />
                    <Link to="/parada/$slug" params={{ slug: stop.slug }} className="font-semibold hover:text-primary">
                      {stop.name}
                    </Link>
                    <p className="text-xs text-muted-foreground">
                      {stop.town}
                      {offsets[i] !== undefined && i > 0 ? ` · a ${offsets[i]} min de la salida` : i === 0 ? " · salida" : ""}
                    </p>
                  </li>
                );
              })}
            </ol>
            <LiveMap lineIds={[line.id]} className="h-[480px] lg:sticky lg:top-20" />
          </div>
        </section>

        <section aria-labelledby="salidas">
          <h2 id="salidas" className="font-display text-3xl">
            Todas las salidas hacia {dir.headsign}
          </h2>
          <p className="mb-4 mt-2 text-sm text-muted-foreground">
            Hora de salida desde {firstStop?.name ?? "la cabecera"}. Para otra parada, abre su ficha desde el recorrido.
          </p>
          <DayTabs
            value={service}
            onChange={(dia) => void navigate({ to: ".", search: (prev) => ({ ...prev, dia }), replace: true, resetScroll: false })}
          />
          <div className="mt-4">
            <Timetable line={line.id} dir={dir.id} service={service} />
          </div>
        </section>
      </div>
    </>
  );
}

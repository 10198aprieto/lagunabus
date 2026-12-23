import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { NoticeCard, noticesQuery } from "@/components/notice-card";
import { PageHeader } from "@/components/page-header";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/avisos")({
  loader: ({ context }) => context.queryClient.ensureQueryData(noticesQuery),
  head: () =>
    seo(
      "Avisos y alertas — LagunaBus",
      "Incidencias, desvíos y cambios de horario del autobús entre Laguna de Duero y Valladolid publicados por LagunaBus.",
    ),
  component: NoticesPage,
  errorComponent: () => <p className="mx-auto max-w-3xl px-4 py-20 text-center">No se han podido cargar los avisos.</p>,
  notFoundComponent: () => <p className="mx-auto max-w-3xl px-4 py-20 text-center">No encontrado.</p>,
});

function NoticesPage() {
  const { data } = useSuspenseQuery(noticesQuery);
  return (
    <>
      <PageHeader kicker="Servicio" title="Avisos y alertas">
        Incidencias activas publicadas por LagunaBus.
      </PageHeader>
      <div className="mx-auto max-w-3xl space-y-3 px-4 py-10">
        {data.error ? (
          <p className="rounded-2xl border border-destructive/40 bg-destructive/10 p-5 text-sm">{data.error}</p>
        ) : data.notices.length === 0 ? (
          <div className="rounded-2xl border border-dashed p-8 text-center">
            <p className="font-semibold">No hay avisos activos</p>
            <p className="mt-1 text-sm text-muted-foreground">
              El servicio funciona con normalidad según el horario programado. Puedes consultar{" "}
              <Link to="/lineas" className="font-medium text-primary">
                las líneas y sus horarios
              </Link>
              .
            </p>
          </div>
        ) : (
          data.notices.map((n) => <NoticeCard key={n.id} notice={n} />)
        )}
      </div>
    </>
  );
}

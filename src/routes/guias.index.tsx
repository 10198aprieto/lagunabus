import { createFileRoute, Link } from "@tanstack/react-router";
import { GUIDES } from "@/components/guides";
import { PageHeader } from "@/components/page-header";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/guias/")({
  head: () =>
    seo(
      "Guías para moverte en bus por Laguna de Duero — LagunaBus",
      "Explicaciones de LagunaBus para sacar partido al autobús entre Laguna de Duero y Valladolid: líneas, Búho, horarios y tiempo real.",
    ),
  component: GuidesPage,
});

function GuidesPage() {
  return (
    <>
      <PageHeader kicker="Guías" title="Guías para moverte en bus por Laguna">
        Explicaciones escritas por LagunaBus para sacar partido al autobús entre Laguna de Duero y Valladolid.
      </PageHeader>
      <div className="mx-auto grid max-w-6xl gap-4 px-4 py-10 sm:grid-cols-2">
        {GUIDES.map((g) => (
          <Link
            key={g.slug}
            to="/guias/$slug"
            params={{ slug: g.slug }}
            className="grid grid-cols-[auto_minmax(0,1fr)] gap-4 rounded-2xl border bg-card p-5 transition-colors hover:border-primary"
          >
            <span className="text-3xl" aria-hidden>
              {g.emoji}
            </span>
            <span>
              <span className="block text-lg font-bold leading-snug">{g.title}</span>
              <span className="mt-1 block text-sm text-muted-foreground">{g.summary}</span>
            </span>
          </Link>
        ))}
      </div>
    </>
  );
}

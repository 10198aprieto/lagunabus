import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { getGuide } from "@/components/guides";
import { LegalPage } from "@/components/legal-page";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/guias/$slug")({
  loader: ({ params }) => {
    const guide = getGuide(params.slug);
    if (!guide) throw notFound();
    return { title: guide.title, summary: guide.summary };
  },
  head: ({ loaderData }) =>
    loaderData
      ? { ...seo(`${loaderData.title} — LagunaBus`, loaderData.summary), meta: [...seo(`${loaderData.title} — LagunaBus`, loaderData.summary).meta.filter((m) => !("property" in m && m.property === "og:type")), { property: "og:type", content: "article" }] }
      : seo("Guía — LagunaBus", "Guía de LagunaBus.", { noindex: true }),
  component: GuidePage,
  notFoundComponent: () => (
    <div className="mx-auto max-w-3xl px-4 py-20 text-center">
      <h1 className="font-display text-4xl">Esa guía no existe</h1>
      <Link to="/guias" className="mt-4 inline-block font-semibold text-primary">
        Ver todas las guías
      </Link>
    </div>
  ),
  errorComponent: () => <p className="mx-auto max-w-3xl px-4 py-20 text-center">No se ha podido cargar la guía.</p>,
});

function GuidePage() {
  const { slug } = Route.useParams();
  const guide = getGuide(slug);
  if (!guide) return null;
  return (
    <LegalPage title={guide.title}>
      {guide.body()}
      <p className="pt-4">
        <Link to="/guias">← Todas las guías</Link>
      </p>
    </LegalPage>
  );
}

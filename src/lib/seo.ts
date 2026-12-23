/** Metadatos básicos de una página. */
export function seo(title: string, description: string, extra: { noindex?: boolean } = {}) {
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      ...(extra.noindex ? [{ name: "robots", content: "noindex, nofollow" }] : []),
    ],
  };
}

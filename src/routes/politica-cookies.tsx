import { createFileRoute, Link } from "@tanstack/react-router";
import { LEGAL_UPDATED, LegalPage, OWNER } from "@/components/legal-page";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/politica-cookies")({
  head: () => seo("Política de Cookies — LagunaBus", "Qué cookies y almacenamiento local utiliza LagunaBus y cómo gestionarlos."),
  component: CookiesPage,
});

const ROWS = [
  ["Cookie de alojamiento", "Técnica · proveedor de alojamiento", "Garantizar que todas las páginas que cargas provienen de la misma versión del sitio.", "Hasta 7 días"],
  ["lagunabus-admin", "Técnica · 1ª parte", "Permitir el acceso al panel privado de administración.", "Sesión (máx. 12 horas)"],
  ["lagunabus_favorites", "Técnica · 1ª parte (localStorage)", "Almacenar localmente las paradas favoritas guardadas por el usuario.", "Hasta que el usuario las borre"],
  ["lagunabus_cards", "Técnica · 1ª parte (localStorage)", "Almacenar localmente las tarjetas Buscyl guardadas por el usuario en la app.", "Hasta que el usuario las borre"],
  ["lagunabus_theme", "Técnica · 1ª parte (localStorage)", "Recordar si el usuario prefiere el tema claro u oscuro.", "Hasta que el usuario lo borre"],
] as const;

const BROWSERS = [
  ["Google Chrome", "https://support.google.com/chrome/answer/95647?hl=es"],
  ["Mozilla Firefox", "https://support.mozilla.org/es/kb/Borrar%20cookies"],
  ["Safari", "https://support.apple.com/es-es/guide/safari/sfri11471/mac"],
  ["Microsoft Edge", "https://support.microsoft.com/es-es/microsoft-edge/eliminar-las-cookies-en-microsoft-edge-63947406-40ac-c3b8-57b9-2a946a29ae09"],
] as const;

function CookiesPage() {
  return (
    <LegalPage title="Política de Cookies" updated={LEGAL_UPDATED}>
      <h2>1. ¿Qué son las cookies?</h2>
      <p>
        Las cookies son pequeños archivos de texto que los sitios web almacenan en el navegador del usuario para recordar
        información sobre la visita, mejorar la experiencia de uso o analizar el comportamiento de navegación. Esta política
        se ajusta a lo dispuesto en el artículo 22.2 de la Ley 34/2002, de 11 de julio, de Servicios de la Sociedad de la
        Información y de Comercio Electrónico (LSSI-CE) y al Reglamento (UE) 2016/679 (RGPD).
      </p>

      <h2>2. Cookies utilizadas en LagunaBus</h2>
      <p>
        LagunaBus <strong>no utiliza cookies publicitarias ni analíticas</strong>. Solo se emplean cookies y almacenamiento
        local estrictamente necesarios para el funcionamiento del sitio. Detalle:
      </p>
      <div className="overflow-x-auto rounded-xl border">
        <table className="w-full min-w-[560px] text-sm">
          <thead className="bg-muted text-left">
            <tr>
              <th className="px-3 py-2 font-semibold">Nombre</th>
              <th className="px-3 py-2 font-semibold">Tipo</th>
              <th className="px-3 py-2 font-semibold">Finalidad</th>
              <th className="px-3 py-2 font-semibold">Duración</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {ROWS.map((row) => (
              <tr key={row[0]}>
                {row.map((cell, i) => (
                  <td key={i} className="px-3 py-2 align-top">
                    {i === 0 ? <code>{cell}</code> : cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>
        Todas son cookies técnicas o estrictamente necesarias, exentas del deber de consentimiento conforme al artículo 22.2
        LSSI-CE y a las directrices de la AEPD. Por eso este sitio no muestra un banner de cookies.
      </p>

      <h2>3. Tipos de cookies</h2>
      <p>
        Según su titularidad: propias, enviadas desde equipos o dominios gestionados por LagunaBus, y de terceros, enviadas
        desde equipos o dominios gestionados por otra entidad. Según su plazo: de sesión, diseñadas para recabar y almacenar
        datos mientras el Usuario navega, y persistentes, cuyos datos siguen almacenados y pueden ser tratados durante un
        periodo definido por el responsable. Según su finalidad: técnicas, de personalización, de análisis, publicitarias y de
        publicidad comportamental. LagunaBus solo utiliza cookies técnicas.
      </p>

      <h2>4. Servicios de terceros</h2>
      <p>
        El mapa interactivo carga imágenes de mosaicos (tiles) desde los servidores de OpenStreetMap y las tipografías se
        cargan desde Google Fonts; ambos pueden registrar la dirección IP del visitante con fines técnicos. LagunaBus no
        instala cookies publicitarias ni de terceros con fines de perfilado.
      </p>

      <h2>5. Gestión de las cookies</h2>
      <p>
        El usuario puede borrar las cookies y los datos guardados desde la configuración de su navegador. Los principales
        navegadores ofrecen guías para gestionarlas:
      </p>
      <ul>
        {BROWSERS.map(([name, url]) => (
          <li key={name}>
            <a href={url} target="_blank" rel="noreferrer">
              {name}
            </a>
          </li>
        ))}
      </ul>
      <p>
        La desactivación total de las cookies técnicas puede impedir el correcto funcionamiento de algunas funcionalidades del
        sitio, como el guardado de paradas favoritas o de tarjetas Buscyl.
      </p>

      <h2>6. Cambios en la política</h2>
      <p>
        LagunaBus podrá modificar esta política para adaptarla a novedades legislativas o a nuevas funcionalidades del sitio.
        Los cambios no se notificarán de forma explícita al Usuario, por lo que se recomienda consultar esta página
        periódicamente. El uso del Sitio Web implica la aceptación de la presente Política de Cookies.
      </p>

      <h2>7. Responsable y contacto</h2>
      <p>
        Responsable: {OWNER.name}, NIF {OWNER.nif}, {OWNER.address}. Teléfono {OWNER.phone} · Email{" "}
        <a href={`mailto:${OWNER.email}`}>{OWNER.email}</a>. Más información en la{" "}
        <Link to="/politica-privacidad">Política de Privacidad</Link> y el <Link to="/aviso-legal">Aviso Legal</Link>.
      </p>
    </LegalPage>
  );
}

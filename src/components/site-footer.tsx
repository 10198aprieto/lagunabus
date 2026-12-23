import { Link } from "@tanstack/react-router";
import { Logo } from "@/components/site-header";

const CONTENT = [
  { to: "/guias", label: "Guías" },
  { to: "/lineas", label: "Líneas" },
  { to: "/paradas", label: "Paradas" },
  { to: "/preguntas-frecuentes", label: "Preguntas frecuentes" },
  { to: "/sobre-nosotros", label: "Sobre LagunaBus" },
] as const;

const LEGAL = [
  { to: "/aviso-legal", label: "Aviso legal" },
  { to: "/politica-privacidad", label: "Privacidad" },
  { to: "/politica-cookies", label: "Cookies" },
  { to: "/condiciones-servicio", label: "Condiciones del Servicio" },
  { to: "/contacto", label: "Contacto" },
  { to: "/avisos", label: "⚠ Avisos" },
] as const;

export function SiteFooter() {
  return (
    <footer className="mt-20 bg-ink text-ink-foreground">
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-sm text-sm text-ink-muted">
              Proyecto independiente para saber cuándo llega el autobús entre Laguna de Duero y Valladolid. No es la web
              oficial del Ayuntamiento ni del operador.
            </p>
          </div>
          <nav aria-label="Contenido">
            <h2 className="text-xs font-semibold uppercase tracking-widest text-ink-muted">Contenido</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {CONTENT.map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className="hover:text-primary">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-widest text-ink-muted">Zona privada</h2>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link to="/admin" className="hover:text-primary">
                  Administración
                </Link>
              </li>
              <li>
                <Link to="/guias/$slug" params={{ slug: "datos-abiertos-gtfs" }} className="hover:text-primary">
                  Datos abiertos
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 space-y-2 border-t border-ink-foreground/15 pt-6 text-xs text-ink-muted">
          <p>
            Horarios del GTFS del Ayuntamiento de Laguna de Duero (servicio operado por Empresa Cabrero, S.A.) · Tiempo
            real obtenido de la app Buscyl de la Junta de Castilla y León · Mapas © colaboradores de OpenStreetMap
          </p>
          <p className="leading-relaxed">
            © 2026 Mateo Fernández Prieto · Todos los derechos reservados ·{" "}
            {LEGAL.map((l, i) => (
              <span key={l.to}>
                <Link to={l.to} className="underline-offset-4 hover:text-primary hover:underline">
                  {l.label}
                </Link>
                {i < LEGAL.length - 1 ? " · " : ""}
              </span>
            ))}
          </p>
        </div>
      </div>
    </footer>
  );
}

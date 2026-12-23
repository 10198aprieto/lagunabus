import { createFileRoute, Link } from "@tanstack/react-router";
import { LegalPage } from "@/components/legal-page";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/sobre-nosotros")({
  head: () =>
    seo(
      "Qué es LagunaBus — Sobre nosotros",
      "LagunaBus es un proyecto independiente de Mateo Fernández Prieto para saber cuándo llega el autobús entre Laguna de Duero y Valladolid.",
    ),
  component: AboutPage,
});

function AboutPage() {
  return (
    <LegalPage title="Qué es LagunaBus">
      <p>
        LagunaBus es un proyecto independiente creado por Mateo Fernández Prieto para que cualquier vecino de Laguna de Duero
        sepa cuándo llega su autobús.
      </p>
      <h2>Por qué existe</h2>
      <p>
        La información del autobús entre Laguna de Duero y Valladolid estaba dispersa y era difícil de consultar desde el
        móvil. LagunaBus reúne en un solo sitio el mapa en tiempo real, las llegadas a cada parada, los horarios y los avisos
        del servicio.
      </p>
      <h2>De dónde salen los datos</h2>
      <p>
        Los horarios, las paradas y los recorridos están en un GTFS de elaboración propia de LagunaBus sobre el servicio que
        opera Empresa Cabrero, S.A.; no es un archivo oficial del Ayuntamiento ni del operador. Las posiciones de los autobuses y las previsiones de llegada proceden de la app Buscyl de la Junta de
        Castilla y León. Los mapas son de OpenStreetMap.
      </p>
      <p>
        LagunaBus no es la web oficial del Ayuntamiento ni del operador. Intentamos que todo sea exacto, pero ante cualquier
        duda manda la información oficial.
      </p>
      <h2>Qué puedes hacer aquí</h2>
      <ul>
        <li>Ver los autobuses moviéndose en el mapa y las llegadas a tu parada.</li>
        <li>Consultar líneas, paradas y horarios.</li>
        <li>Buscar el próximo bus directo entre dos paradas.</li>
        <li>Guardar tus paradas favoritas y leer los avisos del servicio.</li>
        <li>Leer guías sobre el Búho, los horarios y el tiempo real.</li>
      </ul>
      <h2>Contacto</h2>
      <p>
        Sugerencias, errores o propuestas: <Link to="/contacto">formulario de contacto</Link>.
      </p>
    </LegalPage>
  );
}

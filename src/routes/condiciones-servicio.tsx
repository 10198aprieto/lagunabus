import { createFileRoute, Link } from "@tanstack/react-router";
import { LEGAL_UPDATED, LegalPage, OWNER } from "@/components/legal-page";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/condiciones-servicio")({
  head: () => seo("Condiciones del Servicio — LagunaBus", "Condiciones que regulan el uso de LagunaBus y de sus funciones."),
  component: TermsPage,
});

function TermsPage() {
  return (
    <LegalPage title="Condiciones del Servicio" updated={LEGAL_UPDATED}>
      <h2>1. Aceptación de estas condiciones</h2>
      <p>
        Las presentes Condiciones del Servicio regulan el uso de LagunaBus y de las funciones que ofrece: el mapa con
        autobuses en tiempo real, las fichas de paradas y líneas, los horarios, el buscador de viajes, los avisos del servicio
        y los datos abiertos.
      </p>
      <p>
        Al usar la web o cualquiera de estos servicios, aceptas estas condiciones. Si no estás de acuerdo con alguna de ellas,
        deja de usar el servicio. Estas condiciones se complementan con el <Link to="/aviso-legal">Aviso Legal</Link>, la{" "}
        <Link to="/politica-privacidad">Política de Privacidad</Link> y la <Link to="/politica-cookies">Política de Cookies</Link>.
      </p>

      <h2>2. Qué es LagunaBus y qué no es</h2>
      <p>
        LagunaBus es un proyecto personal, independiente y gratuito que muestra información de transporte público. No está
        afiliado, asociado ni respaldado por la Junta de Castilla y León, por el Ayuntamiento de Laguna de Duero, por Empresa
        Cabrero, S.A. ni por ninguna empresa operadora de autobuses.
      </p>
      <p>
        LagunaBus no vende billetes, no gestiona rutas, no programa horarios y no puede modificar el servicio. Si un autobús
        no pasa, se retrasa o un horario cambia, la causa y la solución están siempre en el operador del servicio.
      </p>

      <h2>3. Origen y fiabilidad de la información</h2>
      <p>
        Los horarios proceden de un GTFS de elaboración propia de LagunaBus; la información en tiempo real procede
        de los datos de la app Buscyl de la Junta de Castilla y León, y las imágenes del mapa de OpenStreetMap.
      </p>
      <p>
        Esa información puede llegar con retraso, incompleta, con errores o dejar de llegar. Cuando la fuente no envía
        posiciones con GPS, el mapa puede no mostrar autobuses aunque estén circulando; en esos casos se muestra un aviso y
        las llegadas se calculan con el horario programado. LagunaBus no garantiza exactitud, puntualidad, completitud ni
        disponibilidad.
      </p>

      <h2>4. Cómo se usa el servicio</h2>
      <ul>
        <li>El acceso a la web es libre y gratuito: no hay que pagar, registrarse ni contratar nada.</li>
        <li>Tus paradas favoritas se guardan en tu propio navegador.</li>
        <li>
          La ubicación solo se usa si la concedes, para buscar la parada más cercana o situarte en el mapa, y no sale de tu
          dispositivo.
        </li>
      </ul>

      <h2>5. Avisos del servicio</h2>
      <p>
        Los avisos que aparecen en la web los publica el titular de LagunaBus a partir de la información de la que dispone.
        Son informativos y no sustituyen a los comunicados oficiales del operador o del Ayuntamiento.
      </p>

      <h2>6. Uso correcto del servicio</h2>
      <p>Te comprometes a no:</p>
      <ul>
        <li>Hacer un uso ilícito, lesivo de derechos de terceros o contrario al orden público.</li>
        <li>
          Enviar peticiones automatizadas masivas o repetir consultas sin descanso que sobrecarguen la web o las fuentes de
          datos de terceros.
        </li>
        <li>Suplantar a otra persona, acceder a zonas privadas sin autorización o intentar dañar el servicio.</li>
        <li>Difundir malware o intentar obtener datos ajenos.</li>
        <li>Vender, revender o comercializar la información de LagunaBus sin autorización expresa.</li>
      </ul>

      <h2>7. Datos abiertos</h2>
      <p>
        Los feeds GTFS Realtime (<code>/api/public/gtfs-rt/*</code>), el punto de acceso <code>/api/public/realtime</code> y el archivo GTFS estático se ofrecen gratuitamente para
        aplicaciones de información al viajero. A cambio se pide un uso razonable (sin peticiones excesivas), citar la fuente
        y no presentar los datos como oficiales del operador. El acceso puede limitarse o retirarse sin previo aviso.
      </p>

      <h2>8. Disponibilidad e interrupciones</h2>
      <p>
        El servicio se ofrece «tal cual» y «según disponibilidad». Puede dejar de funcionar por mantenimiento, por cambios en
        las fuentes de datos, por incidencias técnicas o por decisión del titular, sin previo aviso y sin derecho a
        indemnización. No hay un nivel de servicio garantizado.
      </p>

      <h2>9. Propiedad intelectual</h2>
      <p>
        El código, el diseño y la implementación de LagunaBus son propiedad de {OWNER.name}. Los datos y las marcas de
        terceros (Buscyl, ECSA, OpenStreetMap, Google) pertenecen a sus respectivos titulares y se citan con fines
        informativos. No se permite copiar o explotar el sitio sin autorización expresa y por escrito.
      </p>

      <h2>10. Responsabilidad</h2>
      <p>
        LagunaBus no responde de las decisiones que tomes a partir de su información (perder un autobús, un retraso, un viaje
        mal planificado), ni de los contenidos o servicios de terceros enlazados. El usuario es responsable de hacer un uso
        correcto del servicio conforme a la ley y a estas condiciones.
      </p>

      <h2>11. Suspensión del uso</h2>
      <p>
        Si se usa el servicio de forma que dañe a otras personas, a la infraestructura o a las fuentes de datos de terceros,
        el titular puede limitar o suspender el acceso a quien lo provoque, sin perjuicio de las acciones legales que
        correspondan.
      </p>

      <h2>12. Cambios en las condiciones</h2>
      <p>
        Estas condiciones pueden actualizarse para reflejar nuevas funciones o cambios legales. La versión vigente es siempre
        la publicada en esta página, con su fecha de actualización. Te recomendamos revisarla de vez en cuando.
      </p>

      <h2>13. Legislación aplicable</h2>
      <p>
        Estas condiciones se rigen por la legislación española. Salvo que la normativa en materia de consumidores disponga
        otra cosa, las partes se someten a los Juzgados y Tribunales de Valladolid (España).
      </p>

      <h2>14. Contacto</h2>
      <p>
        Para cualquier duda sobre estas condiciones: {OWNER.name}, NIF {OWNER.nif}, {OWNER.address}. Teléfono {OWNER.phone} ·
        Email <a href={`mailto:${OWNER.email}`}>{OWNER.email}</a>. También puedes escribir desde la{" "}
        <Link to="/contacto">página de contacto</Link>.
      </p>
    </LegalPage>
  );
}

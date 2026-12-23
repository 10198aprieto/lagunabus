import { createFileRoute, Link } from "@tanstack/react-router";
import { LEGAL_UPDATED, LegalPage, OWNER } from "@/components/legal-page";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/aviso-legal")({
  head: () => seo("Aviso Legal y Términos de Uso — LagunaBus", "Aviso legal, titular del sitio y términos de uso de LagunaBus."),
  component: LegalNotice,
});

function LegalNotice() {
  return (
    <LegalPage title="Aviso Legal y Términos de Uso" updated={LEGAL_UPDATED}>
      <h2>1. Información general (LSSI-CE)</h2>
      <p>
        En cumplimiento del artículo 10 de la Ley 34/2002, de 11 de julio, de Servicios de la Sociedad de la Información y de
        Comercio Electrónico (LSSI-CE), se informa al usuario de los siguientes datos del titular del sitio web:
      </p>
      <ul>
        <li>
          <strong>Titular:</strong> {OWNER.name} (en adelante, "LagunaBus - Autobuses en Tiempo Real").
        </li>
        <li>
          <strong>NIF:</strong> {OWNER.nif}.
        </li>
        <li>
          <strong>Actividad:</strong> proyecto personal sin ánimo de lucro de información sobre transporte público.
        </li>
        <li>
          <strong>Domicilio:</strong> {OWNER.address}, España.
        </li>
        <li>
          <strong>Teléfono:</strong> {OWNER.phone}.
        </li>
        <li>
          <strong>Email:</strong> <a href={`mailto:${OWNER.email}`}>{OWNER.email}</a>.
        </li>
        <li>
          <strong>Contacto adicional:</strong> formulario disponible en la <Link to="/contacto">página de contacto</Link>.
        </li>
      </ul>

      <h2>2. Objeto de las condiciones: el Sitio Web</h2>
      <p>
        El objeto de las presentes Condiciones Generales de Uso (en adelante, Condiciones) es regular el acceso y la
        utilización del Sitio Web. A estos efectos se entenderá como Sitio Web la apariencia externa de los interfaces de
        pantalla, tanto de forma estática como dinámica (el árbol de navegación), todos los elementos integrados en ellos
        (Contenidos) y todos aquellos servicios o recursos en línea que en su caso se ofrezcan a los Usuarios (Servicios).
      </p>
      <p>
        LagunaBus se reserva la facultad de modificar, en cualquier momento y sin aviso previo, la presentación y
        configuración del Sitio Web y de los Contenidos y Servicios incorporados, así como de interrumpir, desactivar y/o
        cancelar cualquiera de ellos. El acceso al Sitio Web tiene carácter libre y gratuito, salvo el coste de la conexión a
        través de la red de telecomunicaciones del proveedor de acceso contratado por el Usuario.
      </p>

      <h2>3. El Usuario</h2>
      <p>
        El acceso, la navegación y el uso del Sitio Web, así como de los espacios habilitados para interactuar (formularios),
        confiere la condición de Usuario, aceptándose desde el inicio de la navegación todas las Condiciones aquí
        establecidas y sus ulteriores modificaciones. Se recomienda leerlas cada vez que se visite el Sitio Web.
      </p>
      <p>El Usuario asume su responsabilidad de hacer un uso correcto del Sitio Web, que se extenderá a:</p>
      <ul>
        <li>
          Un uso de la información, Contenidos, Servicios y datos que no sea contrario a estas Condiciones, la Ley, la moral
          o el orden público, ni lesione derechos de terceros o el propio funcionamiento del Sitio Web.
        </li>
        <li>
          La veracidad y licitud de las informaciones aportadas en los formularios. El Usuario notificará de forma inmediata
          cualquier hecho que permita el uso indebido de dicha información para proceder a su cancelación.
        </li>
      </ul>
      <p>
        LagunaBus se reserva el derecho a retirar las aportaciones que vulneren la ley, el respeto a la dignidad de la
        persona, o que sean discriminatorias, xenófobas, racistas, pornográficas, spam, o atenten contra la juventud, la
        infancia, el orden o la seguridad pública, sin ser responsable de las opiniones vertidas por los Usuarios. El mero
        acceso al Sitio Web no supone entablar relación comercial alguna.
      </p>
      <p>
        El Sitio Web se dirige a todas las personas y principalmente a Usuarios residentes en España. No se asegura el
        cumplimiento de legislaciones de otros países; quien acceda desde otro lugar lo hará bajo su propia responsabilidad y
        deberá asegurarse de cumplir la legislación local aplicable.
      </p>

      <h2>4. Origen de los datos</h2>
      <p>
        Los horarios, líneas y paradas mostrados en este servicio proceden de un GTFS estático de elaboración propia de
        LagunaBus sobre el servicio de autobuses entre Laguna de Duero y Valladolid (Valladolid, España), operado por
        Empresa Cabrero, S.A.; no es un archivo oficial del Ayuntamiento ni del operador. Las posiciones de vehículos y las
        estimaciones de llegada se obtienen de los datos de la app Buscyl de la Junta de Castilla y León.
      </p>
      <p>
        Este sitio no está afiliado, asociado, ni respaldado oficialmente por la Junta de Castilla y León, el Ayuntamiento de
        Laguna de Duero, ni por la empresa operadora del servicio de transporte. Es un proyecto independiente que reúne y
        presenta datos públicos.
      </p>

      <h2>5. Propiedad intelectual e industrial</h2>
      <p>
        El código fuente, diseño, implementación e infraestructura de este servicio son propiedad intelectual de {OWNER.name},
        © 2026. Todos los derechos reservados.
      </p>
      <p>
        Queda prohibida la reproducción, distribución, comunicación pública, transformación o cualquier otra forma de
        explotación del código, total o parcial, sin la autorización expresa y por escrito del titular. El uso no autorizado
        podrá ser perseguido conforme al Real Decreto Legislativo 1/1996, de 12 de abril, por el que se aprueba el texto
        refundido de la Ley de Propiedad Intelectual, y a la Ley 17/2001, de 7 de diciembre, de Marcas.
      </p>

      <h2>6. Condiciones de uso del sitio</h2>
      <p>
        El acceso al sitio es libre y gratuito. El usuario se compromete a hacer un uso diligente del mismo, conforme a la
        ley, al presente aviso legal, a la moral y al orden público. En particular, queda prohibido:
      </p>
      <ul>
        <li>Realizar actividades ilícitas, lesivas de derechos o que puedan dañar a terceros.</li>
        <li>
          Introducir o difundir virus informáticos o cualesquiera otros sistemas que puedan provocar daños en el sitio o en
          los sistemas de terceros.
        </li>
        <li>Suplantar la identidad de otro usuario o realizar accesos no autorizados.</li>
        <li>Realizar peticiones automatizadas masivas que puedan afectar al rendimiento del servicio o de las fuentes de origen.</li>
      </ul>

      <h2>7. Uso permitido de los datos abiertos</h2>
      <p>
        Los endpoints GTFS Realtime (<code>/api/public/gtfs-rt/*</code>), el punto de acceso en JSON (
        <code>/api/public/realtime</code>) y el archivo GTFS estático se ofrecen de forma gratuita para su consumo en
        aplicaciones de información al viajero (Google Maps, Transit, OpenTripPlanner, etc.).
      </p>
      <p>
        Se ruega un uso razonable del servicio, evitando peticiones excesivas que puedan sobrecargar la infraestructura o las
        fuentes de origen. El servicio puede ser interrumpido, modificado o retirado sin previo aviso.
      </p>

      <h2>8. Exención y limitación de responsabilidad</h2>
      <p>
        La información se ofrece "tal cual" y "según disponibilidad", sin garantías de exactitud, completitud, puntualidad o
        disponibilidad. El titular no se hace responsable de decisiones tomadas en base a estos datos ni de posibles errores,
        retrasos o interrupciones del servicio o de las fuentes de origen.
      </p>
      <p>
        El titular no asume ninguna responsabilidad derivada de la conexión o contenidos de los enlaces de terceros a los que
        se haga referencia en el sitio (por ejemplo, OpenStreetMap o la web del operador), siendo el responsable de los
        mismos la persona o entidad que los preste.
      </p>

      <h2>9. Protección de datos personales</h2>
      <p>
        El tratamiento de los datos personales que pudieran recabarse a través del sitio se rige por lo dispuesto en la{" "}
        <Link to="/politica-privacidad">Política de Privacidad</Link>, en cumplimiento del Reglamento (UE) 2016/679 (RGPD) y
        de la Ley Orgánica 3/2018, de 5 de diciembre, de Protección de Datos Personales y garantía de los derechos digitales
        (LOPDGDD).
      </p>
      <p>
        La información sobre el uso de cookies se detalla en la <Link to="/politica-cookies">Política de Cookies</Link>.
      </p>

      <h2>10. Marcas y nombres comerciales</h2>
      <p>
        "LagunaBus", "Buscyl", "ECSA" y demás marcas mencionadas pertenecen a sus respectivos titulares y se citan con fines
        meramente informativos y descriptivos.
      </p>

      <h2>11. Política de enlaces</h2>
      <p>
        El Sitio Web pone o puede poner a disposición de los Usuarios medios de enlace (links, banners, botones), directorios
        y motores de búsqueda que permiten acceder a sitios web pertenecientes y/o gestionados por terceros. Su instalación
        tiene por objeto facilitar la búsqueda y el acceso a la información disponible en Internet, sin que pueda
        considerarse una sugerencia, recomendación o invitación a visitarlos.
      </p>
      <p>
        LagunaBus no ofrece ni comercializa, por sí ni por medio de terceros, los productos o servicios disponibles en dichos
        sitios enlazados, ni garantiza su disponibilidad técnica, exactitud, veracidad, validez o legalidad, ni revisa o
        controla sus contenidos, no asumiendo responsabilidad alguna por los daños y perjuicios que pudieran derivarse de su
        acceso o uso.
      </p>
      <p>El Usuario o tercero que establezca un hipervínculo hacia este Sitio Web deberá saber que:</p>
      <ul>
        <li>
          No se permite la reproducción, total o parcial, de ninguno de los Contenidos y/o Servicios del Sitio Web sin
          autorización expresa.
        </li>
        <li>
          No se permite ninguna manifestación falsa, inexacta o incorrecta sobre el Sitio Web ni sobre sus Contenidos y/o
          Servicios.
        </li>
        <li>
          Salvo el propio hipervínculo, el sitio enlazante no contendrá ningún elemento de este Sitio Web protegido como
          propiedad intelectual, salvo autorización expresa.
        </li>
        <li>
          El establecimiento del hipervínculo no implica relación alguna entre LagunaBus y el titular del sitio desde el que
          se realice, ni el conocimiento y aceptación de sus contenidos, servicios o actividades, y viceversa.
        </li>
      </ul>

      <h2>12. Acciones legales, legislación aplicable y jurisdicción</h2>
      <p>
        LagunaBus se reserva la facultad de presentar las acciones civiles o penales que considere necesarias por la
        utilización indebida del Sitio Web y sus Contenidos, o por el incumplimiento de las presentes Condiciones.
      </p>
      <p>La relación entre el Usuario y LagunaBus se regirá por la normativa vigente y de aplicación en el territorio español.</p>
      <p>
        El presente aviso legal se rige por la legislación española. Para cualquier controversia derivada del uso del
        servicio, y salvo que la normativa aplicable en materia de consumidores disponga otra cosa, las partes se someten,
        con renuncia expresa a cualquier otro fuero, a los Juzgados y Tribunales de Valladolid (España).
      </p>

      <h2>13. Modificación del aviso legal</h2>
      <p>
        El titular se reserva el derecho a modificar el presente aviso legal en cualquier momento para adaptarlo a novedades
        legislativas, jurisprudenciales o a las prácticas habituales del sector. Las modificaciones surtirán efecto desde su
        publicación en el sitio.
      </p>
    </LegalPage>
  );
}

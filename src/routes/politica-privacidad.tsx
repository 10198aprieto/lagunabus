import { createFileRoute, Link } from "@tanstack/react-router";
import { LEGAL_UPDATED, LegalPage, OWNER } from "@/components/legal-page";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/politica-privacidad")({
  head: () => seo("Política de Privacidad — LagunaBus", "Qué datos trata LagunaBus, con qué finalidad y cómo ejercer tus derechos."),
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <LegalPage title="Política de Privacidad" updated={LEGAL_UPDATED}>
      <h2>1. Responsable del tratamiento</h2>
      <p>
        El responsable del tratamiento de los datos personales que pudieran recogerse a través de este sitio web es{" "}
        {OWNER.name}, titular del proyecto LagunaBus - Autobuses en Tiempo Real. Datos de contacto:
      </p>
      <ul>
        <li>
          <strong>NIF:</strong> {OWNER.nif}.
        </li>
        <li>
          <strong>Dirección:</strong> {OWNER.address}.
        </li>
        <li>
          <strong>Teléfono:</strong> {OWNER.phone}.
        </li>
        <li>
          <strong>Email:</strong> <a href={`mailto:${OWNER.email}`}>{OWNER.email}</a>.
        </li>
        <li>
          <strong>Contacto adicional:</strong> <Link to="/contacto">formulario de contacto</Link>.
        </li>
      </ul>

      <h2>2. Normativa aplicable</h2>
      <p>
        Esta política está adaptada a la normativa española y europea vigente en materia de protección de datos personales en
        internet. En concreto, respeta:
      </p>
      <ul>
        <li>Reglamento (UE) 2016/679, de 27 de abril de 2016 (RGPD).</li>
        <li>Ley Orgánica 3/2018, de 5 de diciembre, de Protección de Datos Personales y garantía de los derechos digitales (LOPD-GDD).</li>
        <li>Real Decreto 1720/2007, de 21 de diciembre (RDLOPD).</li>
        <li>Ley 34/2002, de 11 de julio, de Servicios de la Sociedad de la Información y de Comercio Electrónico (LSSI-CE).</li>
      </ul>
      <p>
        En cumplimiento del RGPD y la LOPD-GDD, los datos recabados mediante los formularios del sitio quedarán incorporados y
        serán tratados con el fin de facilitar, agilizar y cumplir los compromisos establecidos con el Usuario, o para atender
        su solicitud o consulta. Salvo que resulte de aplicación la excepción del artículo 30.5 del RGPD, se mantiene un
        registro de actividades de tratamiento.
      </p>

      <h2>3. Principios aplicables al tratamiento</h2>
      <p>
        El tratamiento de los datos personales del Usuario se somete a los principios del artículo 5 del RGPD y del artículo 4
        y siguientes de la LOPD-GDD:
      </p>
      <ul>
        <li>
          <strong>Licitud, lealtad y transparencia:</strong> se requerirá el consentimiento previa información transparente de los fines.
        </li>
        <li>
          <strong>Limitación de la finalidad:</strong> fines determinados, explícitos y legítimos.
        </li>
        <li>
          <strong>Minimización de datos:</strong> únicamente los estrictamente necesarios.
        </li>
        <li>
          <strong>Exactitud:</strong> datos exactos y actualizados.
        </li>
        <li>
          <strong>Limitación del plazo de conservación:</strong> solo durante el tiempo necesario.
        </li>
        <li>
          <strong>Integridad y confidencialidad:</strong> garantizando su seguridad.
        </li>
        <li>
          <strong>Responsabilidad proactiva:</strong> el Responsable asegura el cumplimiento de los anteriores.
        </li>
      </ul>
      <p>
        Las categorías de datos tratadas son únicamente datos identificativos. En ningún caso se tratan categorías especiales
        de datos personales en el sentido del artículo 9 del RGPD.
      </p>

      <h2>4. Datos que se tratan</h2>
      <p>
        LagunaBus es un servicio de consulta de transporte público. El uso ordinario del sitio no requiere registro y no se
        recopilan datos personales identificativos por defecto. Únicamente se tratan:
      </p>
      <ul>
        <li>
          <strong>Ubicación:</strong> solo si la autorizas en tu navegador. Sirve para mostrar la parada más cercana, ordenar
          las paradas por cercanía y situarte en el mapa. Se usa en tu dispositivo: no se envía a nuestro servidor ni se
          guarda.
        </li>
        <li>
          <strong>Formulario de contacto:</strong> nombre, correo, asunto y mensaje que nos envíes voluntariamente, solo para
          responderte.
        </li>
        <li>
          <strong>Datos guardados en tu dispositivo:</strong> tus paradas favoritas, tus tarjetas Buscyl (el nombre que les
          pongas y el contenido de su QR) y tu preferencia de tema claro u oscuro. Se quedan en tu navegador y puedes
          borrarlos limpiando sus datos. Las fotos que uses para leer el QR se procesan en tu dispositivo y no se envían ni
          se guardan.
        </li>
        <li>
          <strong>Acceso de administración:</strong> una cookie de sesión para el panel privado, que solo usa el titular.
        </li>
        <li>
          <strong>Registros técnicos:</strong> dirección IP, navegador y fecha de acceso en los registros de nuestros
          proveedores, solo para seguridad y funcionamiento.
        </li>
      </ul>

      <h2>4 bis. Estadísticas y servicios de terceros</h2>
      <p>
        <strong>Estadísticas de Lovable.</strong> Nuestro proveedor de alojamiento recoge estadísticas de uso que no utilizan
        cookies, no guardan nada en tu dispositivo, no conservan direcciones IP y no te identifican. Registra las páginas
        visitadas, de dónde llegas, tu país, navegador, sistema operativo y tipo de dispositivo, cuánto tiempo permaneces, la
        velocidad de carga, los errores y los clics en botones y enlaces. Registramos los clics y otras acciones de todos los
        visitantes, salvo que tu navegador envíe una señal Global Privacy Control. Los datos detallados se conservan 90 días y
        los resúmenes diarios un año. Lovable recoge estos datos por nosotros. La política de privacidad de Lovable explica
        cómo los trata.
      </p>
      <p>
        <strong>Cookie técnica de alojamiento.</strong> Nuestro proveedor de alojamiento establece una cookie estrictamente
        necesaria que garantiza que todas las páginas que cargas provienen de la misma versión del sitio. No contiene
        información sobre ti y caduca en un máximo de 7 días.
      </p>
      <p>
        <strong>Mapas y tipografías:</strong> las teselas del mapa se cargan desde OpenStreetMap y las tipografías desde
        Google Fonts, que reciben tu dirección IP al cargarlas. El botón «Cómo llegar a pie» de cada parada abre Google Maps
        solo si lo pulsas.
      </p>
      <p>Este sitio no muestra publicidad ni utiliza cookies de analítica o de publicidad.</p>

      <h2>5. Base jurídica y finalidad</h2>
      <p>
        El tratamiento se basa en el <strong>consentimiento</strong> del interesado (art. 6.1.a RGPD) para la geolocalización,
        en la <strong>ejecución de medidas precontractuales</strong> (art. 6.1.b RGPD) para las consultas recibidas, y en el{" "}
        <strong>interés legítimo</strong> (art. 6.1.f RGPD) del responsable para garantizar la seguridad y el correcto
        funcionamiento del servicio.
      </p>
      <p>
        El Usuario tendrá derecho a retirar su consentimiento en cualquier momento, siendo tan fácil retirarlo como darlo;
        como regla general, su retirada no condicionará el uso del Sitio Web. Cuando el Usuario facilite datos a través de
        formularios, se le informará de cuáles son de cumplimentación obligatoria por resultar imprescindibles para el
        correcto desarrollo de la operación.
      </p>
      <p>
        Los datos podrán utilizarse, además, con finalidad operativa y estadística y para actividades propias del objeto del
        proyecto, así como para mejorar la calidad, el funcionamiento y la navegación por el Sitio Web.
      </p>

      <h2>6. Plazos de conservación</h2>
      <p>
        Los datos se conservarán durante el tiempo estrictamente necesario para la finalidad para la que fueron recabados y,
        en su caso, durante los plazos legalmente exigidos. Los registros técnicos del servidor se conservan, por regla
        general, un máximo de 30 días.
      </p>
      <p>
        Con carácter general, y salvo los plazos más breves indicados, los datos personales se conservarán durante un máximo
        de 18 meses, o hasta que el Usuario solicite su supresión.
      </p>

      <h2>7. Destinatarios y transferencias internacionales</h2>
      <p>
        No se cederán datos a terceros salvo obligación legal. La infraestructura del sitio se apoya en proveedores de
        servicios en la nube (Lovable Cloud y Cloudflare) que pueden alojar datos en servidores ubicados en la Unión Europea o
        en países con un nivel adecuado de protección reconocido por la Comisión Europea, o bajo Cláusulas Contractuales Tipo.
      </p>
      <p>Los datos personales del Usuario podrán ser comunicados a los siguientes destinatarios o categorías de destinatarios:</p>
      <ul>
        <li>Lovable Labs Incorporated, Estocolmo, Suecia (alojamiento, base de datos y estadísticas).</li>
        <li>OpenStreetMap Foundation (mapas).</li>
        <li>Google Ireland Limited, Gordon House, Barrow Street, Dublín 4, Irlanda (tipografías).</li>
      </ul>
      <p>
        En caso de que el Responsable tenga la intención de transferir datos personales a un tercer país u organización
        internacional, se informará al Usuario, en el momento de la obtención de los datos, del destino y de la existencia o
        ausencia de una decisión de adecuación de la Comisión Europea.
      </p>

      <h2>8. Derechos del interesado</h2>
      <p>
        El usuario puede ejercer en cualquier momento los derechos de <strong>acceso, rectificación, supresión, limitación
        del tratamiento, oposición y portabilidad</strong>, así como retirar el consentimiento prestado, dirigiendo su
        solicitud a través del <Link to="/contacto">formulario de contacto</Link>, acreditando su identidad.
      </p>
      <p>
        También le asiste el derecho a no ser objeto de decisiones basadas únicamente en el tratamiento automatizado, incluida
        la elaboración de perfiles, salvo que la legislación vigente establezca lo contrario.
      </p>
      <p>Los derechos podrán ejercitarse mediante comunicación escrita dirigida al Responsable con la referencia "RGPD-LagunaBus", indicando:</p>
      <ul>
        <li>
          Nombre y apellidos del Usuario y copia del DNI (o cualquier otro medio válido en derecho que acredite su identidad).
          En caso de representación, identificación y documento acreditativo del representante.
        </li>
        <li>Petición con los motivos específicos de la solicitud o la información a la que se quiere acceder.</li>
        <li>Domicilio a efectos de notificaciones.</li>
        <li>Fecha y firma del solicitante.</li>
        <li>Todo documento que acredite la petición formulada.</li>
      </ul>
      <p>
        La solicitud puede enviarse a: {OWNER.address}, o a <a href={`mailto:${OWNER.email}`}>{OWNER.email}</a>.
      </p>
      <p>
        Asimismo, tiene derecho a presentar una reclamación ante la Agencia Española de Protección de Datos (
        <a href="https://www.aepd.es" target="_blank" rel="noreferrer">
          www.aepd.es
        </a>
        ) si considera que el tratamiento de sus datos infringe la normativa aplicable.
      </p>

      <h2>9. Medidas de seguridad</h2>
      <p>
        Se aplican las medidas técnicas y organizativas adecuadas para garantizar un nivel de seguridad apropiado al riesgo,
        incluyendo el cifrado de las comunicaciones mediante HTTPS y controles de acceso a los sistemas.
      </p>
      <p>
        El Sitio Web cuenta con certificado SSL (Secure Socket Layer), de modo que la transmisión de datos entre el servidor y
        el Usuario está cifrada. No obstante, dado que no es posible garantizar la inexpugnabilidad de internet, el
        Responsable se compromete a comunicar al Usuario sin dilación indebida cualquier violación de la seguridad de los
        datos personales que entrañe un alto riesgo para sus derechos y libertades. Los datos serán tratados como
        confidenciales por el Responsable y por toda persona a la que les haga accesibles.
      </p>

      <h2>10. Menores de edad</h2>
      <p>
        El servicio puede ser utilizado por menores siempre que cuenten con la autorización de sus padres o tutores. No se
        recogen intencionadamente datos personales de menores de 14 años.
      </p>
      <p>
        Conforme a los artículos 8 del RGPD y 7 de la LOPD-GDD, solo los mayores de 14 años podrán otorgar válidamente su
        consentimiento; para los menores de esa edad será necesario el consentimiento de sus padres o tutores.
      </p>

      <h2>11. Enlaces a sitios web de terceros</h2>
      <p>
        El Sitio Web puede incluir hipervínculos que permiten acceder a páginas web de terceros que no son operadas por
        LagunaBus. Sus titulares disponen de sus propias políticas de protección de datos, siendo en cada caso responsables de
        sus propios ficheros y prácticas de privacidad.
      </p>

      <h2>12. Aceptación y cambios en esta política</h2>
      <p>
        Es necesario que el Usuario haya leído y esté conforme con las condiciones de protección de datos contenidas en esta
        Política de Privacidad. El uso del Sitio Web implica su aceptación.
      </p>
      <p>
        LagunaBus se reserva el derecho a modificar esta Política, ya sea por criterio propio o motivado por cambios
        legislativos, jurisprudenciales o doctrinales de la Agencia Española de Protección de Datos. Los cambios no serán
        notificados de forma explícita, por lo que se recomienda consultar esta página periódicamente.
      </p>
    </LegalPage>
  );
}

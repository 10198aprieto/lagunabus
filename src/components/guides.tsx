import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import gtfsZip from "@/assets/gtfs-laguna-de-duero.zip.asset.json";
import { getDirection, getStop, SERVICE_LABEL, SERVICE_ORDER, type DirId, type LineId } from "@/lib/gtfs";
import { dayTimes, lineSummary } from "@/lib/schedule";
import { formatSecs } from "@/lib/time";

export type Guide = { slug: string; emoji: string; title: string; summary: string; body: () => ReactNode };

function firstStopName(line: LineId, dir: DirId) {
  return getStop(getDirection(line, dir)?.stops[0] ?? "")?.name ?? "la cabecera";
}

function SummaryTable({ line }: { line: LineId }) {
  return (
    <div className="overflow-x-auto rounded-xl border">
      <table className="w-full min-w-[420px] text-sm">
        <thead className="bg-muted text-left">
          <tr>
            <th className="px-3 py-2 font-semibold">Día</th>
            <th className="px-3 py-2 font-semibold">Viajes</th>
            <th className="px-3 py-2 font-semibold">Primer paso</th>
            <th className="px-3 py-2 font-semibold">Último paso</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {lineSummary(line).map((d) => (
            <tr key={d.service}>
              <td className="px-3 py-2 font-medium">{SERVICE_LABEL[d.service]}</td>
              <td className="px-3 py-2 tabular-nums">{d.trips || "Sin servicio"}</td>
              <td className="px-3 py-2 tabular-nums">{d.first !== null ? formatSecs(d.first) : "—"}</td>
              <td className="px-3 py-2 tabular-nums">{d.last !== null ? formatSecs(d.last) : "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function BuhoDepartures() {
  const rows = SERVICE_ORDER.flatMap((service) =>
    (["ida", "vuelta"] as const).map((dir) => ({ service, dir, times: dayTimes("L02", dir, service) })),
  ).filter((r) => r.times.length > 0);
  return (
    <ul>
      {rows.map((r) => (
        <li key={`${r.service}-${r.dir}`}>
          <strong>{SERVICE_LABEL[r.service]}</strong>, hacia {r.dir === "ida" ? "Laguna de Duero" : "Valladolid"} desde{" "}
          {firstStopName("L02", r.dir)}: {r.times.map(formatSecs).join(", ")}.
        </li>
      ))}
    </ul>
  );
}

export const GUIDES: Guide[] = [
  {
    slug: "como-moverse-en-bus-por-laguna-de-duero",
    emoji: "🚌",
    title: "Cómo moverse en autobús entre Laguna de Duero y Valladolid",
    summary: "Las dos líneas, por dónde pasan y cómo elegir tu parada.",
    body: () => (
      <>
        <p>
          El autobús que une Laguna de Duero con Valladolid lo opera Empresa Cabrero, S.A. Tiene una línea diurna, la{" "}
          <Link to="/linea/$lineId" params={{ lineId: "L01" }}>
            L01
          </Link>
          , y un servicio nocturno, el{" "}
          <Link to="/linea/$lineId" params={{ lineId: "L02" }}>
            Búho
          </Link>
          .
        </p>
        <h2>El recorrido</h2>
        <p>
          Hacia Laguna, el bus sale de {firstStopName("L01", "ida")}, baja por el Paseo del Arco de Ladrillo y la carretera
          de Madrid, y recorre Laguna de Duero hasta la Plaza de las Comunidades. Hacia Valladolid sale de{" "}
          {firstStopName("L01", "vuelta")} y termina en el Paseo de Filipinos, junto al Campo Grande.
        </p>
        <h2>Cada sentido tiene sus paradas</h2>
        <p>
          Casi todas las paradas sirven a un solo sentido: la de ida y la de vuelta suelen estar en aceras distintas y tienen
          número distinto. En la <Link to="/paradas">lista de paradas</Link> verás hacia dónde van los buses de cada una, y en
          su ficha aparecen las paradas cercanas, entre ellas la de enfrente.
        </p>
        <h2>Antes de salir de casa</h2>
        <ul>
          <li>Abre tu parada y mira los minutos que faltan. Si pone «En vivo», la previsión sale de la posición real del bus.</li>
          <li>Guárdala con la estrella para tenerla en la portada.</li>
          <li>
            Usa <Link to="/">«¿A dónde vas?»</Link> para ver a qué hora llegas a tu destino.
          </li>
          <li>
            Echa un vistazo a los <Link to="/avisos">avisos</Link> por si hay desvíos o cambios.
          </li>
        </ul>
      </>
    ),
  },
  {
    slug: "buho-autobus-nocturno",
    emoji: "🦉",
    title: "El Búho: autobús nocturno entre Valladolid y Laguna de Duero",
    summary: "Cuándo funciona, dónde se coge y consejos para volver de noche.",
    body: () => (
      <>
        <p>
          El Búho (L02) es el servicio nocturno entre Valladolid y Laguna de Duero. Hace pocos viajes, así que conviene
          mirar la hora antes de salir.
        </p>
        <h2>Salidas programadas</h2>
        <BuhoDepartures />
        <p>
          Las horas de madrugada pertenecen a la noche del día indicado: una salida de «sábados» a la 01:00 es la de la
          madrugada del sábado al domingo.
        </p>
        <h2>Resumen por día</h2>
        <SummaryTable line="L02" />
        <h2>Consejos</h2>
        <ul>
          <li>El recorrido del Búho no es idéntico al de la L01: comprueba en su ficha que para en tu parada.</li>
          <li>Llega a la parada con unos minutos de margen; de noche no hay otro bus poco después.</li>
          <li>Si el horario cambia por fiestas, lo anunciaremos en los avisos cuando tengamos la información.</li>
        </ul>
        <p>
          <Link to="/linea/$lineId" params={{ lineId: "L02" }}>
            Ver recorrido y horario completo del Búho →
          </Link>
        </p>
      </>
    ),
  },
  {
    slug: "tiempo-real-como-funciona",
    emoji: "📡",
    title: "Cómo funciona el tiempo real de LagunaBus",
    summary: "De dónde salen las posiciones, qué significa «En vivo» y «Horario» y por qué a veces no hay datos.",
    body: () => (
      <>
        <p>
          LagunaBus combina dos fuentes: el horario programado del servicio y los datos en vivo que los autobuses envían a la
          plataforma Buscyl de la Junta de Castilla y León.
        </p>
        <h2>«En vivo» y «Horario»</h2>
        <ul>
          <li>
            <strong>En vivo:</strong> la hora de llegada se calcula con la posición real del autobús. Al lado verás si va a su
            hora, con retraso o adelantado respecto al horario.
          </li>
          <li>
            <strong>Horario:</strong> es la hora programada. La mostramos cuando no hay previsión en vivo para ese viaje.
          </li>
        </ul>
        <h2>El mapa</h2>
        <p>
          En el <Link to="/mapa">mapa en vivo</Link> cada autobús aparece con su número. Las posiciones se actualizan cada 15
          segundos. Al tocar un bus verás hacia dónde va y cerca de qué parada está.
        </p>
        <h2>Por qué a veces no hay datos</h2>
        <p>
          Si un vehículo no transmite su GPS o la fuente no responde, el mapa puede quedarse sin autobuses y las llegadas
          pasan a mostrarse como «Horario». No significa que no haya servicio. La web lo indica con el texto «Sin datos en
          vivo ahora mismo».
        </p>
        <h2>Cuánto fiarse</h2>
        <p>
          Las previsiones son estimaciones y pueden cambiar con el tráfico. Procura estar en la parada un par de minutos
          antes de la hora indicada.
        </p>
      </>
    ),
  },
  {
    slug: "horarios-laborables-sabados-festivos",
    emoji: "🗓️",
    title: "Horarios: laborables, viernes, sábados y domingos y festivos",
    summary: "Cómo leer los horarios y por qué cambian según el día.",
    body: () => (
      <>
        <p>El servicio tiene cuatro horarios distintos según el día de la semana:</p>
        <ul>
          <li>
            <strong>Lunes a jueves.</strong>
          </li>
          <li>
            <strong>Viernes</strong>, con algún viaje más que el resto de laborables.
          </li>
          <li>
            <strong>Sábados.</strong>
          </li>
          <li>
            <strong>Domingos y festivos</strong>, con menos viajes.
          </li>
        </ul>
        <h2>Línea L01</h2>
        <SummaryTable line="L01" />
        <p>«Viajes» cuenta los dos sentidos. El primer y el último paso se refieren a cualquier parada de la línea.</p>
        <h2>Festivos</h2>
        <p>
          LagunaBus aplica el horario de domingos y festivos en los festivos nacionales y de Castilla y León de fecha fija
          (por ejemplo, el 1 de enero, el 23 de abril o el 25 de diciembre). En los festivos locales o que cambian de fecha,
          confirma el horario con el operador.
        </p>
        <h2>Dónde ver todas las horas</h2>
        <p>
          En la ficha de <Link to="/lineas">cada línea</Link> están todas las salidas desde la cabecera, y en la ficha de{" "}
          <Link to="/paradas">cada parada</Link>, todas las horas de paso por ella. El próximo paso de hoy aparece resaltado.
        </p>
      </>
    ),
  },
  {
    slug: "datos-abiertos-gtfs",
    emoji: "🧩",
    title: "Datos abiertos del bus de Laguna de Duero (GTFS y tiempo real)",
    summary: "Para desarrolladores y apps: cómo usar los datos que publica LagunaBus.",
    body: () => (
      <>
        <p>
          LagunaBus pone a disposición de cualquiera los mismos datos que usa la web, en los formatos que piden Google
          Transit y el resto de aplicaciones de transporte.
        </p>
        <h2>Horarios en GTFS</h2>
        <p>
          El archivo GTFS contiene líneas, paradas, recorridos, calendario y horas de paso. Es de elaboración propia de
          LagunaBus, no un archivo oficial del Ayuntamiento ni del operador.
        </p>
        <ul>
          <li>
            Dirección estable: <code>/api/public/gtfs.zip</code>
          </li>
          <li>
            <a href={gtfsZip.url} download="gtfs-laguna-de-duero.zip">
              Descargar gtfs-laguna-de-duero.zip
            </a>
          </li>
        </ul>
        <h2>Tiempo real en GTFS Realtime (Google Transit)</h2>
        <p>
          Tres feeds en formato Protocol Buffers (GTFS Realtime 2.0), que usan los mismos <code>trip_id</code>,{" "}
          <code>route_id</code> y <code>stop_id</code> que el GTFS anterior:
        </p>
        <ul>
          <li>
            <code>/api/public/gtfs-rt/trip-updates</code>: hora prevista y retraso en cada parada de los viajes en curso.
          </li>
          <li>
            <code>/api/public/gtfs-rt/vehicle-positions</code>: posición de cada autobús y, cuando se puede identificar, el
            viaje que está haciendo.
          </li>
          <li>
            <code>/api/public/gtfs-rt/alerts</code>: los avisos del servicio publicados en la web.
          </li>
        </ul>
        <p>
          Añade <code>?format=json</code> a cualquiera de los tres para verlo en JSON. Se refrescan cada 10 segundos.
        </p>
        <p>
          La fuente en vivo (la app Buscyl de la Junta de Castilla y León) usa otros identificadores, así que cada viaje se
          asigna al del horario del mismo sentido que más se le parece en hora. Si una previsión no encaja con ningún viaje
          programado (más de 20 minutos de diferencia), no se publica.
        </p>
        <h2>Tiempo real en JSON sencillo</h2>
        <p>
          <code>GET /api/public/realtime</code> devuelve las posiciones (<code>vehicles</code>) y las previsiones por
          parada (<code>arrivals</code>, con el <code>stop_id</code> del GTFS y la hora en milisegundos), sin asignar a
          viajes.
        </p>
        <h2>Condiciones</h2>
        <p>
          Uso gratuito y razonable: sin peticiones excesivas, citando la fuente y sin presentar los datos como oficiales del
          operador. Más detalle en las <Link to="/condiciones-servicio">Condiciones del Servicio</Link>.
        </p>
      </>
    ),
  },
];

export function getGuide(slug: string): Guide | undefined {
  return GUIDES.find((g) => g.slug === slug);
}

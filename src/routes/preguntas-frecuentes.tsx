import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHeader } from "@/components/page-header";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { seo } from "@/lib/seo";

const FAQ = [
  {
    q: "¿Qué líneas hay?",
    a: "Dos: la L01, que une Valladolid (Paseo de Filipinos) con Laguna de Duero (Plaza de las Comunidades) todos los días, y el Búho (L02), el servicio nocturno entre las dos localidades.",
  },
  {
    q: "¿Cuánto cuesta el billete?",
    a: "LagunaBus no vende billetes ni fija las tarifas. El precio vigente y los descuentos los publica el operador, Empresa Cabrero, S.A., en ecsa.es, y también puedes preguntar al conductor al subir.",
  },
  {
    q: "¿Qué significa «En vivo» y «Horario» en las llegadas?",
    a: "«En vivo» se calcula con la posición real del autobús; «Horario» es la hora programada, que mostramos cuando no hay previsión en vivo para ese viaje.",
  },
  {
    q: "¿Por qué no veo ningún autobús en el mapa?",
    a: "Cuando los vehículos no transmiten su posición, el mapa se queda sin autobuses y aparece un aviso. No significa necesariamente que no haya servicio: los horarios programados siguen disponibles en cada parada.",
  },
  {
    q: "¿Por qué la parada de ida y la de vuelta son distintas?",
    a: "Casi todas las paradas sirven a un solo sentido. En la ficha de cada parada verás hacia dónde van los buses que pasan y, debajo del mapa, las paradas cercanas, entre ellas la de enfrente.",
  },
  {
    q: "¿Qué horario se aplica en un festivo?",
    a: "Los festivos nacionales y de Castilla y León de fecha fija usan el horario de domingos y festivos. En festivos locales conviene confirmar el horario con el operador.",
  },
  {
    q: "¿Cómo guardo mi parada?",
    a: "Pulsa la estrella en la lista de paradas o el botón «Guardar en tus lugares» de su ficha. Aparecerá en la portada con los minutos del próximo bus. Se guarda solo en tu navegador.",
  },
  {
    q: "¿Es LagunaBus la web oficial del Ayuntamiento o del operador?",
    a: "No. LagunaBus es un proyecto independiente que reúne y presenta datos públicos del servicio. Para reclamaciones oficiales dirígete al Ayuntamiento de Laguna de Duero o al operador.",
  },
  {
    q: "¿Puedo usar los datos en mi propia aplicación?",
    a: "Sí. Puedes descargar los horarios en formato GTFS y consultar las posiciones y previsiones en vivo. Lo explicamos en la guía de datos abiertos.",
  },
  {
    q: "He visto un error en una parada o un horario, ¿qué hago?",
    a: "Escríbenos desde la página de contacto indicando la parada y lo que has visto. Revisamos cada mensaje.",
  },
];

export const Route = createFileRoute("/preguntas-frecuentes")({
  head: () => ({
    ...seo(
      "Preguntas frecuentes — LagunaBus",
      "Respuestas a las dudas más habituales sobre el autobús entre Laguna de Duero y Valladolid y sobre LagunaBus.",
    ),
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
        }),
      },
    ],
  }),
  component: FaqPage,
});

function FaqPage() {
  return (
    <>
      <PageHeader kicker="Ayuda" title="Preguntas frecuentes">
        Lo que más nos preguntan sobre el autobús de Laguna de Duero y sobre LagunaBus.
      </PageHeader>
      <div className="mx-auto max-w-3xl px-4 py-10">
        <Accordion type="single" collapsible className="rounded-2xl border bg-card px-5">
          {FAQ.map((f, i) => (
            <AccordionItem key={f.q} value={`q${i}`}>
              <AccordionTrigger className="text-left text-base font-semibold">{f.q}</AccordionTrigger>
              <AccordionContent className="text-[0.95rem] leading-relaxed text-muted-foreground">{f.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
        <p className="mt-8 text-sm text-muted-foreground">
          ¿No encuentras tu respuesta?{" "}
          <Link to="/contacto" className="font-semibold text-primary">
            Escríbenos
          </Link>{" "}
          o lee{" "}
          <Link to="/guias" className="font-semibold text-primary">
            las guías
          </Link>
          .
        </p>
      </div>
    </>
  );
}

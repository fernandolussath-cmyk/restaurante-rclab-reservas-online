import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Calendar, Clock } from "lucide-react";
import { eventsQueryOptions } from "@/lib/queries";
import { Link } from "@tanstack/react-router";
import event from "@/assets/event.jpg";
import music from "@/assets/music.jpg";

export const Route = createFileRoute("/eventos")({
  head: () => ({
    meta: [
      { title: "Eventos — R Club Reencontro" },
      { name: "description", content: "Música ao vivo, karaokê, transmissão de jogos e pacotes de aniversário no R Club Reencontro." },
      { property: "og:title", content: "Eventos — R Club Reencontro" },
      { property: "og:description", content: "Descubra os próximos eventos e reserve o seu lugar." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(eventsQueryOptions),
  component: EventosPage,
});

function EventosPage() {
  const { data } = useSuspenseQuery(eventsQueryOptions);
  const fallbacks = [event, music];
  return (
    <div>
      <section className="bg-primary py-16 text-white">
        <div className="mx-auto max-w-6xl px-4 text-center">
          <p className="text-xs uppercase tracking-[0.3em] text-gold">Agenda</p>
          <h1 className="mt-3 font-display text-4xl md:text-6xl">Eventos & Festas</h1>
          <p className="mx-auto mt-4 max-w-xl text-white/70">Fique por dentro de tudo o que acontece no R Club Reencontro.</p>
        </div>
      </section>
      <section className="py-16">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 md:grid-cols-2">
          {data.map((e, i) => {
            const eventImage = e.image && !e.image.includes("youtube") && !e.image.includes("youtu.be") ? e.image : fallbacks[i % fallbacks.length];
            return (
              <article key={e.id} className="group overflow-hidden rounded-2xl border bg-card shadow-sm transition hover:shadow-xl">
                <div className="h-56 overflow-hidden">
                  <img src={eventImage} alt={e.title} className="h-full w-full object-cover transition duration-700 group-hover:scale-105" loading="lazy" />
                </div>
                <div className="p-6">
                  <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                    {e.date && <span className="inline-flex items-center gap-1"><Calendar className="h-3.5 w-3.5 text-gold" />{e.date}</span>}
                    {e.time && <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5 text-gold" />{e.time}</span>}
                  </div>
                  <h3 className="mt-3 font-display text-2xl">{e.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{e.description}</p>
                  <Link to="/reservas" className="mt-4 inline-block rounded-full bg-primary px-5 py-2 text-sm font-semibold text-white transition hover:bg-gold hover:text-gold-foreground">
                    Reservar
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
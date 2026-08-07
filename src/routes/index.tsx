import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  UtensilsCrossed,
  ShoppingBag,
  Baby,
  Trees,
  Train,
  Music2,
  PartyPopper,
  Heart,
  ArrowRight,
  MapPin,
  Phone,
  Clock,
  Calendar,
} from "lucide-react";
import hero from "@/assets/hero.jpg";
import kids from "@/assets/kids.jpg";
import dish from "@/assets/dish.jpg";
import garden from "@/assets/garden.jpg";
import motorcycle from "@/assets/motorcycle.jpg";
import music from "@/assets/music.jpg";
import event from "@/assets/event.jpg";
import { waLink, formatKz } from "@/lib/whatsapp";
import { menuQueryOptions, eventsQueryOptions } from "@/lib/queries";
import { useCart } from "@/lib/cart-store";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "R Club Reencontro — Restaurante & Espaço de Lazer no Cuito" },
      { name: "description", content: "Restaurante, take-away, parque infantil, música ao vivo e eventos no Cuito, Bié. Reserve a sua mesa ou peça pelo WhatsApp." },
      { property: "og:title", content: "R Club Reencontro — Restaurante & Espaço de Lazer no Cuito" },
      { property: "og:description", content: "Restaurante, take-away, parque infantil, música ao vivo e eventos no Cuito, Bié. Reserve a sua mesa ou peça pelo WhatsApp." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => Promise.all([
    context.queryClient.ensureQueryData(menuQueryOptions),
    context.queryClient.ensureQueryData(eventsQueryOptions),
  ]),
  component: Home,
});

const FEATURES = [
  { icon: UtensilsCrossed, title: "Restaurante", text: "Cozinha tradicional e internacional." },
  { icon: ShoppingBag, title: "Take Away", text: "Encomende e leve para casa." },
  { icon: Baby, title: "Espaço Infantil", text: "Parque, insufláveis e comboio." },
  { icon: Trees, title: "Jardim", text: "Ambiente ao ar livre entre verdes." },
  { icon: Train, title: "Comboio", text: "Diversão garantida para os miúdos." },
  { icon: Music2, title: "Música ao Vivo", text: "Todas as sextas e sábados." },
  { icon: PartyPopper, title: "Eventos", text: "Aniversários, festas e convívios." },
  { icon: Heart, title: "Ambiente Familiar", text: "Um espaço acolhedor para todos." },
];

export default function Home() {
  const { data: menu } = useSuspenseQuery(menuQueryOptions);
  const { data: events } = useSuspenseQuery(eventsQueryOptions);
  const add = useCart((s) => s.add);
  const featured = menu.filter((i) => i.available).slice(0, 3);
  const upcoming = events.slice(0, 3);
  return (
    <div>
      {/* HERO */}
      <section className="relative h-[92vh] min-h-[620px] w-full overflow-hidden">
        <img src={hero} alt="R Club Reencontro" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-br from-primary/95 via-primary/70 to-black/80" />
        <div className="relative mx-auto flex h-full max-w-6xl flex-col items-start justify-center px-4 text-white">
          <motion.span
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="mb-4 inline-flex items-center gap-2 rounded-full border border-gold/40 bg-white/5 px-4 py-1.5 text-xs uppercase tracking-[0.25em] text-gold backdrop-blur"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-gold" /> Cuito · Bié · Angola
          </motion.span>
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="max-w-3xl font-display text-4xl leading-tight sm:text-5xl md:text-6xl lg:text-7xl"
          >
            Mais do que um restaurante. <span className="text-gold">Um lugar para criar momentos</span> inesquecíveis.
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.25 }}
            className="mt-6 max-w-xl text-base text-white/80 sm:text-lg"
          >
            Boa gastronomia, lazer, diversão e conforto para toda a família.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="mt-8 flex flex-wrap gap-3"
          >
            <Link to="/menu" className="rounded-full bg-gold px-6 py-3 text-sm font-semibold text-gold-foreground shadow-lg transition hover:brightness-110">
              Ver Menu
            </Link>
            <Link to="/reservas" className="rounded-full border border-white/30 bg-white/5 px-6 py-3 text-sm font-semibold backdrop-blur transition hover:border-gold hover:text-gold">
              Reservar Mesa
            </Link>
            <Link to="/recreacao" className="rounded-full border border-white/30 bg-white/5 px-6 py-3 text-sm font-semibold backdrop-blur transition hover:border-gold hover:text-gold">
              Espaço Recreação
            </Link>
            <a
              href={waLink("Olá! Gostaria de falar convosco.")}
              target="_blank"
              rel="noreferrer"
              className="rounded-full border border-white/30 bg-white/5 px-6 py-3 text-sm font-semibold backdrop-blur transition hover:border-gold hover:text-gold"
            >
              Falar no WhatsApp
            </a>
          </motion.div>
        </div>
      </section>

      {/* SOBRE */}
      <section className="bg-background py-20">
        <div className="mx-auto max-w-6xl px-4">
          <SectionHead eyebrow="Sobre nós" title="Um espaço completo para toda a família" />
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.05 }}
                className="group rounded-2xl border border-border bg-card p-6 transition hover:border-gold hover:shadow-xl"
              >
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/5 text-primary transition group-hover:bg-primary group-hover:text-gold">
                  <f.icon className="h-6 w-6" />
                </div>
                <h3 className="font-display text-lg font-semibold">{f.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{f.text}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ÁREA INFANTIL */}
      <section className="bg-primary py-20 text-white">
        <div className="mx-auto max-w-6xl px-4">
          <SectionHead eyebrow="Área Infantil" title="Diversão sem limites para os mais pequenos" tone="dark" />
          <div className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-3 md:grid-rows-2">
            <div className="relative overflow-hidden rounded-2xl md:col-span-2 md:row-span-2">
              <img src={kids} alt="Parque infantil e insufláveis" className="h-full w-full object-cover" loading="lazy" />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-6">
                <h3 className="font-display text-2xl">Parque Infantil & Insufláveis</h3>
                <p className="text-sm text-white/80">Espaço seguro e supervisionado.</p>
              </div>
            </div>
            <FeatureCard label="Motas para Crianças" img={motorcycle} />
            <FeatureCard label="Jardim & Espaços Verdes" img={garden} />
          </div>
        </div>
      </section>

      {/* DESTAQUES MENU */}
      <section className="bg-background py-20">
        <Toaster position="bottom-center" />
        <div className="mx-auto max-w-6xl px-4">
          <SectionHead eyebrow="Menu" title="Sabores que reencontram" />
          {featured.length > 0 ? (
            <div className="mt-12 grid gap-6 lg:grid-cols-3">
              <div className="lg:col-span-2 overflow-hidden rounded-2xl border border-border">
                <img
                  src={featured[0].image || dish}
                  alt={featured[0].name}
                  className="h-80 w-full object-cover"
                  loading="lazy"
                />
              </div>
              <div className="flex flex-col justify-between rounded-2xl bg-primary p-8 text-white">
                <div>
                  <p className="text-xs uppercase tracking-[0.25em] text-gold">{featured[0].category}</p>
                  <h3 className="mt-3 font-display text-3xl">{featured[0].name}</h3>
                  <p className="mt-3 text-sm text-white/70">{featured[0].description || "Preparado com receita da casa."}</p>
                  <p className="mt-4 font-display text-2xl text-gold">{formatKz(featured[0].price)}</p>
                </div>
                <div className="mt-8 flex flex-col gap-3">
                  <button
                    onClick={() => {
                      add({ id: featured[0].id, name: featured[0].name, price: featured[0].price, image: featured[0].image });
                      toast.success(`${featured[0].name} adicionado ao carrinho`);
                    }}
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-gold px-5 py-2.5 text-sm font-semibold text-gold-foreground transition hover:brightness-110"
                  >
                    Adicionar ao Carrinho <ArrowRight className="h-4 w-4" />
                  </button>
                  <Link to="/menu" className="inline-flex items-center justify-center gap-2 rounded-full border border-white/30 px-5 py-2.5 text-sm font-semibold transition hover:border-gold hover:text-gold">
                    Ver Menu Completo
                  </Link>
                </div>
              </div>
            </div>
          ) : (
            <div className="mt-12 text-center">
              <p className="text-muted-foreground">Nenhum item do menu disponível de momento.</p>
              <Link to="/menu" className="mt-4 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white">
                Ver Menu <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* EVENTOS PREVIEW */}
      <section className="bg-secondary py-20">
        <div className="mx-auto max-w-6xl px-4">
          <SectionHead eyebrow="Eventos" title="Sempre há algo a acontecer" />
          {upcoming.length > 0 ? (
            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {upcoming.map((e, i) => {
                const eventImage = e.image && !e.image.includes("youtube") && !e.image.includes("youtu.be") ? e.image : [music, event, garden][i % 3];
                return (
                  <motion.div
                    key={e.id}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: i * 0.08 }}
                    className="group overflow-hidden rounded-2xl bg-card shadow-sm transition hover:shadow-xl"
                  >
                    <div className="h-52 overflow-hidden">
                      <img
                        src={eventImage}
                        alt={e.title}
                        className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                        loading="lazy"
                      />
                    </div>
                    <div className="p-5">
                      <p className="inline-flex items-center gap-1 text-xs uppercase tracking-[0.2em] text-gold">
                        <Calendar className="h-3.5 w-3.5" /> {e.date || "Em breve"} {e.time && `· ${e.time}`}
                      </p>
                      <h3 className="mt-2 font-display text-xl">{e.title}</h3>
                      <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{e.description}</p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          ) : (
            <div className="mt-12 text-center">
              <p className="text-muted-foreground">Nenhum evento agendado de momento. Fique atento às novidades.</p>
            </div>
          )}
          <div className="mt-10 text-center">
            <Link to="/eventos" className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-gold">
              Ver todos os eventos <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* CTA + Contactos */}
      <section className="bg-primary py-20 text-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 md:grid-cols-2 md:items-center">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-gold">Visite-nos</p>
            <h2 className="mt-3 font-display text-4xl md:text-5xl">Estamos à sua espera</h2>
            <p className="mt-4 max-w-md text-white/70">
              Traga a família, os amigos ou a sua próxima celebração. Fazemos deste um dia inesquecível.
            </p>
          </div>
          <div className="grid gap-4 rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur">
            <InfoRow icon={<MapPin className="h-5 w-5 text-gold" />} title="Morada" text="Rua Serpa Pinto, Cuito – Bié" />
            <InfoRow icon={<Phone className="h-5 w-5 text-gold" />} title="WhatsApp" text="+244 931 243 054" />
            <InfoRow icon={<Clock className="h-5 w-5 text-gold" />} title="Horário" text="Todos os dias · 10h – 23h" />
            <div className="flex gap-2 pt-2">
              <Link to="/reservas" className="flex-1 rounded-full bg-gold px-4 py-2.5 text-center text-sm font-semibold text-gold-foreground">Reservar</Link>
              <a href={waLink("Olá!")} target="_blank" rel="noreferrer" className="flex-1 rounded-full border border-white/30 px-4 py-2.5 text-center text-sm font-semibold hover:border-gold hover:text-gold">WhatsApp</a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function SectionHead({ eyebrow, title, tone = "light" }: { eyebrow: string; title: string; tone?: "light" | "dark" }) {
  return (
    <div className="text-center">
      <p className={`text-xs uppercase tracking-[0.3em] ${tone === "dark" ? "text-gold" : "text-gold"}`}>{eyebrow}</p>
      <h2 className={`mx-auto mt-3 max-w-3xl font-display text-3xl sm:text-4xl md:text-5xl ${tone === "dark" ? "text-white" : "text-foreground"}`}>
        {title}
      </h2>
      <div className="mx-auto mt-4 h-px w-16 bg-gold" />
    </div>
  );
}

function FeatureCard({ label, img }: { label: string; img: string }) {
  return (
    <div className="group relative overflow-hidden rounded-2xl">
      <img src={img} alt={label} className="h-full min-h-[180px] w-full object-cover transition duration-700 group-hover:scale-105" loading="lazy" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent" />
      <div className="absolute bottom-0 p-4">
        <h4 className="font-display text-lg">{label}</h4>
      </div>
    </div>
  );
}

function InfoRow({ icon, title, text }: { icon: React.ReactNode; title: string; text: string }) {
  return (
    <div className="flex items-start gap-3">
      <div>{icon}</div>
      <div>
        <p className="text-xs uppercase tracking-widest text-white/50">{title}</p>
        <p className="text-sm text-white">{text}</p>
      </div>
    </div>
  );
}

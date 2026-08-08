import { createFileRoute } from "@tanstack/react-router";
import { MapPin, Phone, Clock, MessageCircle, Mail } from "lucide-react";
import { waLink } from "@/lib/whatsapp";

export const Route = createFileRoute("/contactos")({
  head: () => ({
    meta: [
      { title: "Contactos — R Club Reencontro" },
      { name: "description", content: "Rua Serpa Pinto, Cuito – Bié, Angola. WhatsApp +244 931 243 054." },
      { property: "og:title", content: "Contactos — R Club Reencontro" },
      { property: "og:description", content: "Como chegar e como falar connosco." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ContactosPage,
});

function ContactosPage() {
  return (
    <div>
      <section className="bg-primary py-16 text-white">
        <div className="mx-auto max-w-4xl px-4 text-center">
          <p className="text-xs uppercase tracking-[0.3em] text-gold">Contactos</p>
          <h1 className="mt-3 font-display text-4xl md:text-6xl">Como nos encontrar</h1>
        </div>
      </section>
      <section className="py-16">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 md:grid-cols-2">
          <div className="space-y-4">
            <Card icon={<MapPin className="h-5 w-5" />} title="Endereço" text="Rua Serpa Pinto, Cuito – Bié, Angola" />
            <Card icon={<Phone className="h-5 w-5" />} title="Telefone / WhatsApp" text="+244 931 243 054" href="tel:+244931243054" />
            <Card icon={<Mail className="h-5 w-5" />} title="Email" text="fernandolussath@gmail.com" href="mailto:fernandolussath@gmail.com" />
            <Card icon={<Clock className="h-5 w-5" />} title="Horário" text="Todos os dias · 10h – 23h" />
            <a
              href={waLink("Olá! Gostaria de mais informações.")}
              target="_blank"
              rel="noreferrer"
              className="mt-2 inline-flex items-center gap-2 rounded-full bg-[#25D366] px-6 py-3 font-semibold text-white"
            >
              <MessageCircle className="h-4 w-4" /> Falar no WhatsApp
            </a>
          </div>
          <div className="overflow-hidden rounded-2xl border shadow-sm">
            <iframe
              title="Mapa"
              src="https://www.google.com/maps?q=Rua+Serpa+Pinto,+Cuito,+Bi%C3%A9,+Angola&output=embed"
              className="h-full min-h-[400px] w-full"
              loading="lazy"
            />
          </div>
        </div>
      </section>
    </div>
  );
}

function Card({ icon, title, text, href }: { icon: React.ReactNode; title: string; text: string; href?: string }) {
  const body = (
    <div className="flex items-start gap-4 rounded-2xl border bg-card p-5 transition hover:border-gold hover:shadow-md">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-gold">{icon}</div>
      <div>
        <p className="text-xs uppercase tracking-widest text-muted-foreground">{title}</p>
        <p className="font-medium">{text}</p>
      </div>
    </div>
  );
  return href ? <a href={href}>{body}</a> : body;
}
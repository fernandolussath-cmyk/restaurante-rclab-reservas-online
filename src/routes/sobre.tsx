import { createFileRoute } from "@tanstack/react-router";
import { UtensilsCrossed, ShoppingBag, Baby, Trees, Train, Music2, PartyPopper, Heart } from "lucide-react";
import exterior from "@/assets/exterior.jpg";
import kids from "@/assets/kids.jpg";

export const Route = createFileRoute("/sobre")({
  head: () => ({
    meta: [
      { title: "Sobre — R Club Reencontro" },
      { name: "description", content: "Conheça o R Club Reencontro: restaurante, parque infantil, jardim, música ao vivo e eventos em Cuito, Bié." },
      { property: "og:title", content: "Sobre — R Club Reencontro" },
      { property: "og:description", content: "Restaurante, take-away e espaço completo de lazer familiar." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Sobre,
});

const F = [
  { icon: UtensilsCrossed, title: "Restaurante", text: "Cozinha tradicional e internacional preparada com o melhor da terra." },
  { icon: ShoppingBag, title: "Take Away", text: "Levamos os nossos sabores até à sua casa, com toda a comodidade." },
  { icon: Baby, title: "Espaço Infantil", text: "Parque totalmente equipado onde os miúdos brincam em segurança." },
  { icon: Trees, title: "Jardim", text: "Um oásis verde em pleno Cuito para relaxar em família." },
  { icon: Train, title: "Comboio para Crianças", text: "Uma atração única que faz a alegria dos mais pequenos." },
  { icon: Music2, title: "Música ao Vivo", text: "Todas as sextas com artistas locais e convidados." },
  { icon: PartyPopper, title: "Eventos e Festas", text: "Aniversários, festas privadas e convívios com pacotes personalizados." },
  { icon: Heart, title: "Ambiente Familiar", text: "Um espaço acolhedor pensado para todas as idades." },
];

function Sobre() {
  return (
    <div>
      <section className="relative overflow-hidden bg-primary py-24 text-white">
        <img src={exterior} alt="Exterior do R Club Reencontro com telhado de palha e jardim" className="absolute inset-0 h-full w-full object-cover opacity-20" />
        <div className="relative mx-auto max-w-4xl px-4 text-center">
          <p className="text-xs uppercase tracking-[0.3em] text-gold">Sobre nós</p>
          <h1 className="mt-3 font-display text-4xl md:text-6xl">Um reencontro com o que importa</h1>
          <p className="mx-auto mt-6 max-w-2xl text-white/80">
            O R Club Reencontro é mais do que um restaurante — é um espaço onde a boa comida, o
            lazer e o convívio se encontram para criar memórias em família.
          </p>
        </div>
      </section>
      <section className="py-20">
        <div className="mx-auto grid max-w-6xl gap-5 px-4 sm:grid-cols-2 lg:grid-cols-4">
          {F.map((f) => (
            <div key={f.title} className="rounded-2xl border p-6 transition hover:border-gold hover:shadow-lg">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-gold">
                <f.icon className="h-6 w-6" />
              </div>
              <h3 className="font-display text-lg">{f.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{f.text}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="bg-secondary py-20">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 md:grid-cols-2 md:items-center">
          <img src={kids} alt="Área infantil" className="rounded-2xl shadow-xl" loading="lazy" />
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-gold">Espaço Infantil</p>
            <h2 className="mt-3 font-display text-4xl">Um paraíso para os miúdos</h2>
            <p className="mt-4 text-muted-foreground">
              Enquanto a família saboreia uma boa refeição, as crianças aproveitam parque infantil,
              insufláveis, o famoso comboio e amplos espaços verdes para brincar em segurança.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
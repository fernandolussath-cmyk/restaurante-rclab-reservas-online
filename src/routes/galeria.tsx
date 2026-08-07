import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import Lightbox from "yet-another-react-lightbox";
import "yet-another-react-lightbox/styles.css";
import exterior from "@/assets/exterior.jpg";
import banner from "@/assets/banner.jpg";
import inflatable from "@/assets/inflatable.jpg";
import motorcycle from "@/assets/motorcycle.jpg";
import gardenNight from "@/assets/garden-night.jpg";
import kids from "@/assets/kids.jpg";
import dish from "@/assets/dish.jpg";
import garden from "@/assets/garden.jpg";

export const Route = createFileRoute("/galeria")({
  head: () => ({
    meta: [
      { title: "Galeria — R Club Reencontro" },
      { name: "description", content: "Veja fotografias do restaurante, do jardim, da área infantil e dos eventos do R Club Reencontro." },
      { property: "og:title", content: "Galeria — R Club Reencontro" },
      { property: "og:description", content: "Fotografias do nosso espaço e momentos." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: GaleriaPage,
});

const IMAGES = [
  { src: exterior, alt: "Exterior do R Club Reencontro com telhado de palha e pinturas decorativas" },
  { src: gardenNight, alt: "Jardim iluminado à noite no R Club Reencontro" },
  { src: banner, alt: "Banner com pratos e logotipo do R Club Reencontro" },
  { src: inflatable, alt: "Insuflável colorido no espaço de recreação infantil" },
  { src: motorcycle, alt: "Mota elétrica vermelha para crianças" },
  { src: kids, alt: "Crianças a divertirem-se no espaço de recreação" },
  { src: dish, alt: "Prato especial do R Club Reencontro" },
  { src: garden, alt: "Jardim verde e espaço ao ar livre" },
];

function GaleriaPage() {
  const [i, setI] = useState<number>(-1);
  return (
    <div>
      <section className="bg-primary py-16 text-white">
        <div className="mx-auto max-w-4xl px-4 text-center">
          <p className="text-xs uppercase tracking-[0.3em] text-gold">Galeria</p>
          <h1 className="mt-3 font-display text-4xl md:text-6xl">Momentos do Reencontro</h1>
        </div>
      </section>
      <section className="py-16">
        <div className="mx-auto max-w-6xl px-4">
          <div className="columns-1 gap-4 sm:columns-2 lg:columns-3">
            {IMAGES.map((img, idx) => (
              <button
                key={idx}
                onClick={() => setI(idx)}
                className="mb-4 block w-full overflow-hidden rounded-xl focus:outline-none focus:ring-2 focus:ring-gold"
              >
                <img src={img.src} alt={img.alt} className="w-full transition duration-500 hover:scale-105" loading="lazy" />
              </button>
            ))}
          </div>
        </div>
      </section>
      <Lightbox open={i >= 0} index={Math.max(i, 0)} close={() => setI(-1)} slides={IMAGES.map((s) => ({ src: s.src }))} />
    </div>
  );
}
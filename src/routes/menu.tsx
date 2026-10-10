import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { motion } from "framer-motion";
import { Plus } from "lucide-react";
import { menuQueryOptions } from "@/lib/queries";
import { MENU_CATEGORIES } from "@/lib/sheets-types";
import { formatKz } from "@/lib/whatsapp";
import { useCart } from "@/lib/cart-store";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";
import dish from "@/assets/dish.jpg";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/menu")({
  head: () => ({
    meta: [
      { title: "Menu — R Club Reencontro" },
      { name: "description", content: "Menu digital do R Club Reencontro: sopas, pratos principais, petiscos, bebidas e sobremesas em Cuito, Bié." },
      { property: "og:title", content: "Menu — R Club Reencontro" },
      { property: "og:description", content: "Descubra os nossos sabores. Peça já pelo WhatsApp." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(menuQueryOptions),
  component: MenuPage,
});

function MenuPage() {
  const { data } = useSuspenseQuery(menuQueryOptions);
  const [cat, setCat] = useState<string>("Todos");
  const add = useCart((s) => s.add);

  const cats = ["Todos", ...MENU_CATEGORIES];
  const norm = (s: string) =>
    s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase();
  const items =
    cat === "Todos" ? data : data.filter((i) => norm(i.category) === norm(cat));

  return (
    <div className="menu-page">
      <Toaster position="bottom-center" />
      <section className="bg-background py-8 text-foreground">
        <div className="mx-auto max-w-6xl px-4 text-center">
          <p className="text-xs uppercase tracking-[0.3em] text-gold">O nosso menu</p>
          <h1 className="mt-3 font-display text-4xl md:text-6xl">Sabores do Reencontro</h1>
          <p className="mx-auto mt-4 max-w-xl text-muted-foreground">Todos os pratos são preparados na hora com ingredientes selecionados.</p>
        </div>
      </section>

      <section className="pb-14 pt-2">
        <div className="mx-auto max-w-6xl px-4">
          <div className="menu-category-strip flex gap-1 overflow-x-auto pb-3 sm:justify-center">
            {cats.map((c) => (
              <Button
                key={c}
                onClick={() => setCat(c)}
                variant="ghost"
                aria-pressed={cat === c}
                className={`h-10 shrink-0 rounded-none px-4 text-xs font-normal uppercase transition ${
                  cat === c
                    ? "bg-gold text-gold-foreground hover:bg-gold"
                    : "text-foreground hover:bg-gold/20"
                }`}
              >
                {c}
              </Button>
            ))}
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {items.map((it, i) => (
              <motion.article
                key={it.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: (i % 6) * 0.05 }}
                className="group flex flex-col bg-card p-2"
              >
                <div className="relative aspect-square overflow-hidden bg-muted">
                  <img
                    src={it.image || dish}
                    alt={it.name}
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                    loading="lazy"
                  />
                  {!it.available && (
                    <div className="absolute inset-0 flex items-center justify-center bg-ink/60 text-sm font-semibold text-on-ink">
                      Esgotado
                    </div>
                  )}
                </div>
                <div className="flex flex-1 flex-col px-2 pb-2 pt-3 text-center">
                  <p className="mb-1 text-[10px] uppercase text-muted-foreground">{it.category}</p>
                  <h3 className="font-display text-lg">{it.name}</h3>
                  {it.description && <p className="menu-item-description mt-2 flex-1 text-sm text-muted-foreground">{it.description}</p>}
                  <div className="menu-price mt-4 flex flex-col items-center gap-3 pt-3">
                    <span className="font-display text-xl text-foreground">{formatKz(it.price)}</span>
                    <Button
                      size="sm"
                      disabled={!it.available}
                      onClick={() => {
                        add({ id: it.id, name: it.name, price: it.price, image: it.image });
                        toast.success(`${it.name} adicionado ao carrinho`);
                      }}
                      className="w-full rounded-none bg-gold text-gold-foreground shadow-none hover:bg-primary hover:text-primary-foreground"
                    >
                      <Plus className="h-3.5 w-3.5" /> Adicionar
                    </Button>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
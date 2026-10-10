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
    <div>
      <Toaster position="bottom-center" />
      <section className="bg-primary py-16 text-on-ink">
        <div className="mx-auto max-w-6xl px-4 text-center">
          <p className="text-xs uppercase tracking-[0.3em] text-gold">O nosso menu</p>
          <h1 className="mt-3 font-display text-4xl md:text-6xl">Sabores do Reencontro</h1>
          <p className="mx-auto mt-4 max-w-xl text-on-ink/70">Todos os pratos são preparados na hora com ingredientes selecionados.</p>
        </div>
      </section>

      <section className="py-14">
        <div className="mx-auto max-w-6xl px-4">
          <div className="flex flex-wrap justify-center gap-2">
            {cats.map((c) => (
              <button
                key={c}
                onClick={() => setCat(c)}
                className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                  cat === c
                    ? "bg-primary text-on-ink"
                    : "border border-border bg-card text-foreground hover:border-gold"
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((it, i) => (
              <motion.article
                key={it.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: (i % 6) * 0.05 }}
                className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition hover:shadow-xl"
              >
                <div className="relative h-48 overflow-hidden bg-primary/5">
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
                  <div className="absolute top-3 left-3 rounded-full bg-on-ink/90 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-primary">
                    {it.category}
                  </div>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="font-display text-lg">{it.name}</h3>
                  {it.description && <p className="mt-1 flex-1 text-sm text-muted-foreground">{it.description}</p>}
                  <div className="mt-4 flex items-center justify-between">
                    <span className="font-display text-xl text-primary">{formatKz(it.price)}</span>
                    <button
                      disabled={!it.available}
                      onClick={() => {
                        add({ id: it.id, name: it.name, price: it.price, image: it.image });
                        toast.success(`${it.name} adicionado ao carrinho`);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-on-ink transition hover:bg-gold hover:text-gold-foreground disabled:opacity-40"
                    >
                      <Plus className="h-3.5 w-3.5" /> Adicionar
                    </button>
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
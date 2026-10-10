import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Baby, Train, Car, Bike, Plus } from "lucide-react";
import { recreationQueryOptions } from "@/lib/queries";
import { formatKz } from "@/lib/whatsapp";
import { useCart } from "@/lib/cart-store";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";
import inflatable from "@/assets/inflatable.jpg";

export const Route = createFileRoute("/recreacao")({
  head: () => ({
    meta: [
      { title: "Espaço de Recreação — R Club Reencontro" },
      { name: "description", content: "Reserve comboios, carros elétricos, motas e insufláveis para as crianças no R Club Reencontro." },
      { property: "og:title", content: "Espaço de Recreação — R Club Reencontro" },
      { property: "og:description", content: "Diversão garantida para os mais pequenos. Reserve os brinquedos via WhatsApp." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(recreationQueryOptions),
  component: RecreacaoPage,
});

const iconFor = (cat: string) => {
  const c = cat.toLowerCase();
  if (c.includes("comboio")) return Train;
  if (c.includes("mota")) return Bike;
  if (c.includes("carro") || c.includes("kart")) return Car;
  return Baby;
};

function RecreacaoPage() {
  const { data } = useSuspenseQuery(recreationQueryOptions);
  const add = useCart((s) => s.add);
  const categories = useMemo(() => {
    const set = new Set<string>();
    data.forEach((r) => set.add(r.category || "Outros"));
    return ["Todos", ...Array.from(set)];
  }, [data]);
  const [cat, setCat] = useState<string>("Todos");
  const items = cat === "Todos" ? data : data.filter((i) => i.category === cat);

  return (
    <div>
      <Toaster position="bottom-center" />
      <section className="relative overflow-hidden bg-primary py-20 text-on-ink">
        <img src={inflatable} alt="Insuflável colorido no espaço de recreação infantil" className="absolute inset-0 h-full w-full object-cover opacity-20" />
        <div className="relative mx-auto max-w-4xl px-4 text-center">
          <p className="text-xs uppercase tracking-[0.3em] text-gold">Diversão em família</p>
          <h1 className="mt-3 font-display text-4xl md:text-6xl">Espaço de Recreação</h1>
          <p className="mx-auto mt-4 max-w-xl text-on-ink/80">
            Comboios, carros elétricos, motas e insufláveis à sua espera. Reserve o brinquedo preferido dos seus filhos.
          </p>
        </div>
      </section>

      <section className="py-12">
        <div className="mx-auto max-w-6xl px-4">
          <div className="flex flex-wrap justify-center gap-2">
            {categories.map((c) => (
              <button
                key={c}
                onClick={() => setCat(c)}
                className={`rounded-full border px-4 py-1.5 text-xs font-medium transition ${
                  cat === c
                    ? "border-gold bg-gold text-gold-foreground"
                    : "border-input bg-background hover:border-gold"
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((r) => {
              const Icon = iconFor(r.category);
              return (
                <article key={r.id} className="group overflow-hidden rounded-2xl border bg-card shadow-sm transition hover:shadow-xl">
                  <div className="relative h-48 overflow-hidden bg-secondary">
                    {r.image ? (
                      <img src={r.image} alt={r.name} className="h-full w-full object-cover transition duration-700 group-hover:scale-105" loading="lazy" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-gold">
                        <Icon className="h-16 w-16" />
                      </div>
                    )}
                    <span className="absolute left-3 top-3 rounded-full bg-primary/90 px-3 py-1 text-[10px] uppercase tracking-widest text-gold">
                      {r.category}
                    </span>
                  </div>
                  <div className="p-5">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-display text-xl">{r.name}</h3>
                      <span className="whitespace-nowrap font-display text-lg text-gold">{formatKz(r.price)}</span>
                    </div>
                    <p className="mt-2 text-sm text-muted-foreground">{r.description}</p>
                    {r.available ? (
                      <button
                        onClick={() => {
                          add({ id: r.id, name: r.name, price: r.price, image: r.image });
                          toast.success(`${r.name} adicionado ao carrinho`);
                        }}
                        className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-primary px-5 py-2 text-sm font-semibold text-on-ink transition hover:bg-gold hover:text-gold-foreground"
                      >
                        <Plus className="h-4 w-4" /> Adicionar ao carrinho
                      </button>
                    ) : (
                      <span className="mt-4 inline-block rounded-full border px-5 py-2 text-sm text-muted-foreground">Indisponível</span>
                    )}
                  </div>
                </article>
              );
            })}
          </div>

          {items.length === 0 && (
            <p className="mt-10 text-center text-muted-foreground">Sem brinquedos disponíveis nesta categoria.</p>
          )}
        </div>
      </section>

      <section className="bg-secondary py-14">
        <div className="mx-auto max-w-3xl px-4 text-center">
          <h2 className="font-display text-3xl">Vai organizar uma festa?</h2>
          <p className="mt-3 text-muted-foreground">Combine brinquedos, insufláveis e o comboio com um pacote de aniversário à medida.</p>
          <Link to="/reservas" className="mt-6 inline-block rounded-full bg-primary px-6 py-3 text-sm font-semibold text-on-ink transition hover:bg-gold hover:text-gold-foreground">
            Pedir Pacote de Festa
          </Link>
        </div>
      </section>
    </div>
  );
}
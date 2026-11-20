import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Minus, Plus, Search, ShoppingBag, X } from "lucide-react";
import { menuQueryOptions } from "@/lib/queries";
import { MENU_CATEGORIES } from "@/lib/sheets-types";
import { formatKz } from "@/lib/whatsapp";
import { useCart } from "@/lib/cart-store";
import { filterMenu, menuCartItem } from "@/lib/menu-utils";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";
import dish from "@/assets/dish.jpg";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Link } from "@tanstack/react-router";

export const Route = createFileRoute("/menu")({
  head: () => ({
    meta: [
      { title: "Menu — R Club Reencontro" },
      { name: "description", content: "Consulte o menu do R Club Reencontro: pizzas, pratos, hambúrgueres, grelhados, bebidas e extras em Cuito, Bié." },
      { property: "og:title", content: "Menu — R Club Reencontro" },
      { property: "og:description", content: "Escolha os seus pratos e faça o seu pedido." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(menuQueryOptions),
  component: MenuPage,
});

function MenuPage() {
  const { data } = useSuspenseQuery(menuQueryOptions);
  const [tableNumber, setTableNumber] = useState("");
  useEffect(() => { setTableNumber(new URLSearchParams(window.location.search).get("mesa") || ""); }, []);
  const [cat, setCat] = useState<string>("Todos");
  const [search, setSearch] = useState("");
  const [pizzaSizes, setPizzaSizes] = useState<Record<string, string>>({});
  const add = useCart((s) => s.add);
  const cartItems = useCart((s) => s.items);
  const cartTotal = useCart((s) => s.total());
  const cartCount = useCart((s) => s.count());
  const setQty = useCart((s) => s.setQty);
  const remove = useCart((s) => s.remove);

  const cats = ["Todos", ...MENU_CATEGORIES];
  const items = useMemo(() => filterMenu(data, cat, search), [data, cat, search]);

  function addItem(item: (typeof data)[number]) {
    const option = item.priceOptions?.find((x) => x.label === pizzaSizes[item.id]) ?? item.priceOptions?.[0];
    const cartItem = menuCartItem(item, option);
    add(cartItem);
    toast.success((cartItem.name || item.name) + " adicionado ao carrinho");
  }

  return (
    <div className="menu-page pb-28">
      <Toaster position="bottom-center" />
      <section className="bg-background py-9 text-foreground md:py-12">
        <div className="mx-auto max-w-6xl px-4">
          <p className="text-center text-[11px] font-semibold uppercase tracking-[0.32em] text-gold">R Club Reencontro · Cuito</p>
          {tableNumber && <p className="mx-auto mt-3 w-fit rounded-full bg-primary/10 px-4 py-2 text-sm font-semibold text-primary">Pedido na Mesa {tableNumber}</p>}
          <h1 className="mt-3 text-center font-display text-4xl md:text-6xl">O nosso menu</h1>
          <p className="mx-auto mt-3 max-w-xl text-center text-sm leading-6 text-muted-foreground md:text-base">
            Escolha os seus favoritos, ajuste as quantidades e continue para o seu pedido.
          </p>
          <div className="mx-auto mt-5 max-w-xs">
            <label htmlFor="menu-table" className="block text-left text-sm font-medium">Está numa mesa? Identifique-a (opcional)</label>
            <input id="menu-table" inputMode="numeric" type="number" min="1" max="100" value={tableNumber} onChange={(event) => setTableNumber(event.target.value.replace(/\D/g, "").slice(0, 3))} placeholder="Número da mesa" className="mt-2 h-11 w-full rounded-none border border-border bg-card px-3 text-sm" />
            <p className="mt-1 text-xs text-muted-foreground">Pode fazer o pedido sem indicar uma mesa, para pedidos externos.</p>
          </div>
          <div className="mx-auto mt-7 max-w-2xl">
            <div className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Pesquisar prato..."
                aria-label="Pesquisar prato"
                className="h-12 rounded-none border-border bg-card pl-11 text-sm shadow-none focus-visible:ring-gold"
              />
              {search && (
                <button type="button" onClick={() => setSearch("")} aria-label="Limpar pesquisa"
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-2 text-muted-foreground hover:bg-muted">
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="pb-10">
        <div className="mx-auto max-w-6xl px-4">
          <div className="menu-category-strip sticky top-0 z-20 -mx-4 flex gap-2 overflow-x-auto border-y border-border/70 bg-background/95 px-4 py-3 backdrop-blur sm:justify-center">
            {cats.map((category) => (
              <Button
                key={category}
                type="button"
                onClick={() => setCat(category)}
                variant="ghost"
                aria-pressed={cat === category}
                className={`h-10 shrink-0 rounded-none border px-4 text-xs font-medium transition ${cat === category
                  ? "border-primary bg-primary text-primary-foreground hover:bg-primary"
                  : "border-border bg-card text-foreground hover:border-gold hover:bg-gold/10"}`}
              >
                {category}
              </Button>
            ))}
          </div>

          <div className="mb-5 mt-6 flex items-center justify-between gap-3">
            <div>
              <p className="font-display text-2xl">{cat === "Todos" ? "Todos os pratos" : cat}</p>
              <p className="mt-1 text-xs text-muted-foreground">{items.length} {items.length === 1 ? "opção encontrada" : "opções encontradas"}</p>
            </div>
            <p className="hidden text-xs text-muted-foreground sm:block">Preços em kwanzas (Kz)</p>
          </div>

          {items.length === 0 ? (
            <div className="border border-dashed border-border px-6 py-16 text-center">
              <Search className="mx-auto h-8 w-8 text-muted-foreground/50" />
              <p className="mt-3 font-display text-xl">Não encontrámos esse prato</p>
              <p className="mt-1 text-sm text-muted-foreground">Experimente outro nome ou seleccione uma categoria.</p>
              <Button variant="outline" className="mt-4 rounded-none" onClick={() => { setSearch(""); setCat("Todos"); }}>Limpar pesquisa</Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {items.map((item, index) => {
                const option = item.priceOptions?.find((x) => x.label === pizzaSizes[item.id]) ?? item.priceOptions?.[0];
                const shownPrice = option?.price ?? item.price;
                return (
                  <motion.article
                    key={item.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, delay: (index % 8) * 0.025 }}
                    className="group flex min-w-0 flex-col overflow-hidden border border-border/70 bg-card shadow-sm transition-shadow hover:shadow-md"
                  >
                    <div className="relative aspect-[16/10] overflow-hidden bg-muted">
                      <img
                        src={item.image || dish}
                        alt={item.name}
                        loading="lazy"
                        onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = dish; }}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.035]"
                      />
                      {!item.available && (
                        <div className="absolute inset-0 flex items-center justify-center bg-ink/65 text-sm font-semibold text-on-ink">Indisponível</div>
                      )}
                      {item.category === "Pizzas" && (
                        <span className="absolute left-3 top-3 bg-background/95 px-3 py-1 text-[10px] font-semibold uppercase tracking-widest text-foreground">Pizza</span>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col p-4">
                      <div className="flex-1">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-gold">{item.category}</p>
                        <h2 className="mt-1 font-display text-xl leading-snug text-foreground">{item.name}</h2>
                        {item.description && <p className="mt-2 line-clamp-3 text-sm leading-6 text-muted-foreground">{item.description}</p>}
                      </div>
                      {item.priceOptions && item.priceOptions.length > 0 && (
                        <label className="mt-4 block text-xs font-medium text-muted-foreground">
                          Tamanho
                          <select
                            value={option?.label ?? ""}
                            onChange={(event) => setPizzaSizes((current) => ({ ...current, [item.id]: event.target.value }))}
                            className="mt-1 h-10 w-full rounded-none border border-border bg-background px-3 text-sm text-foreground outline-none focus:border-gold"
                          >
                            {item.priceOptions.map((priceOption) => (
                              <option key={priceOption.label} value={priceOption.label}>{priceOption.label}</option>
                            ))}
                          </select>
                        </label>
                      )}
                      <div className="mt-4 flex items-center justify-between gap-3 border-t border-border/70 pt-4">
                        <div>
                          <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{option ? option.label : "Preço"}</p>
                          <p className="font-display text-xl font-semibold text-foreground">{formatKz(shownPrice)}</p>
                        </div>
                        <Button
                          type="button"
                          size="sm"
                          disabled={!item.available}
                          onClick={() => addItem(item)}
                          className="h-10 rounded-none bg-primary px-4 text-primary-foreground shadow-none hover:bg-primary/90"
                        >
                          <Plus className="mr-1 h-4 w-4" /> Adicionar
                        </Button>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          )}

          <p className="mt-6 text-center text-[11px] text-muted-foreground">
            Algumas fotografias são ilustrativas e poderão ser substituídas por imagens reais dos pratos.
          </p>
        </div>
      </section>

      <div className="fixed bottom-4 right-4 z-40 sm:bottom-6 sm:right-6">
        <Sheet>
          <SheetTrigger asChild>
            <Button className="h-14 rounded-full bg-primary px-5 text-primary-foreground shadow-xl hover:bg-primary/90">
              <ShoppingBag className="mr-2 h-5 w-5" />
              Ver pedidos
              <span className="ml-2 flex h-7 min-w-7 items-center justify-center rounded-full bg-gold px-2 text-xs font-bold text-gold-foreground">{cartCount}</span>
              <span className="ml-2 hidden border-l border-white/20 pl-3 text-sm font-semibold sm:inline">{formatKz(cartTotal)}</span>
            </Button>
          </SheetTrigger>
          <SheetContent className="flex w-full flex-col sm:max-w-lg">
            <SheetHeader>
              <SheetTitle className="font-display text-2xl">O seu pedido</SheetTitle>
            </SheetHeader>
            <div className="mt-5 flex-1 space-y-3 overflow-y-auto">
              {cartItems.length === 0 ? (
                <p className="py-16 text-center text-sm text-muted-foreground">Ainda não adicionou produtos ao pedido.</p>
              ) : cartItems.map((item) => (
                <div key={item.id} className="flex items-center gap-3 border-b border-border pb-3">
                  {item.image ? <img src={item.image} alt={item.name} className="h-14 w-14 rounded-sm object-cover" /> : <div className="h-14 w-14 bg-muted" />}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{item.name}</p>
                    <p className="text-xs text-muted-foreground">{formatKz(item.price)}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button size="icon" variant="outline" className="h-8 w-8" onClick={() => setQty(item.id, item.quantity - 1)} aria-label="Diminuir quantidade"><Minus className="h-3 w-3" /></Button>
                    <span className="w-6 text-center text-sm">{item.quantity}</span>
                    <Button size="icon" variant="outline" className="h-8 w-8" onClick={() => setQty(item.id, item.quantity + 1)} aria-label="Aumentar quantidade"><Plus className="h-3 w-3" /></Button>
                  </div>
                  <Button size="icon" variant="ghost" onClick={() => remove(item.id)} aria-label="Remover produto"><X className="h-4 w-4" /></Button>
                </div>
              ))}
            </div>
            {cartItems.length > 0 && (
              <div className="border-t border-border pt-4">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Subtotal</span>
                  <span className="font-display text-2xl font-semibold">{formatKz(cartTotal)}</span>
                </div>
                <Button asChild className="w-full rounded-none bg-primary text-primary-foreground" >
                  <a href={tableNumber ? "/checkout?mesa="+encodeURIComponent(tableNumber) : "/checkout"} className="flex h-10 w-full items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground">Continuar para o pedido</a>
                </Button>
              </div>
            )}
          </SheetContent>
        </Sheet>
      </div>
    </div>
  );
}

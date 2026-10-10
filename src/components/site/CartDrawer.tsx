import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { ShoppingBag, Minus, Plus, X } from "lucide-react";
import { useCart } from "@/lib/cart-store";
import { formatKz } from "@/lib/whatsapp";
import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";

export function CartDrawer() {
  const items = useCart((s) => s.items);
  const total = useCart((s) => s.total());
  const count = useCart((s) => s.count());
  const setQty = useCart((s) => s.setQty);
  const remove = useCart((s) => s.remove);
  const [open, setOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          size="icon"
          variant="ghost"
          aria-label="Abrir carrinho"
          className="relative text-on-ink hover:bg-on-ink/10 hover:text-gold"
        >
          <ShoppingBag className="h-5 w-5" />
          {hydrated && count > 0 && (
            <span className="absolute -top-1 -right-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-gold px-1 text-[10px] font-bold text-gold-foreground">
              {count}
            </span>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent className="flex w-full flex-col sm:max-w-md">
        <SheetHeader>
          <SheetTitle className="font-display text-2xl">O seu carrinho</SheetTitle>
        </SheetHeader>
        <div className="mt-4 flex-1 overflow-y-auto">
          {items.length === 0 ? (
            <p className="py-16 text-center text-sm text-muted-foreground">O carrinho está vazio.</p>
          ) : (
            <ul className="space-y-4">
              {items.map((it) => (
                <li key={it.id} className="flex items-center gap-3 rounded-lg border p-3">
                  {it.image ? (
                    <img src={it.image} alt={it.name} className="h-14 w-14 rounded-md object-cover" />
                  ) : (
                    <div className="flex h-14 w-14 items-center justify-center rounded-md bg-secondary">
                      <ShoppingBag className="h-6 w-6 text-muted-foreground" />
                    </div>
                  )}
                  <div className="flex-1">
                    <p className="font-medium">{it.name}</p>
                    <p className="text-sm text-muted-foreground">{formatKz(it.price)}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button size="icon" variant="outline" className="h-7 w-7" onClick={() => setQty(it.id, it.quantity - 1)}>
                      <Minus className="h-3 w-3" />
                    </Button>
                    <span className="w-6 text-center text-sm font-semibold">{it.quantity}</span>
                    <Button size="icon" variant="outline" className="h-7 w-7" onClick={() => setQty(it.id, it.quantity + 1)}>
                      <Plus className="h-3 w-3" />
                    </Button>
                  </div>
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label="Remover"
                    onClick={() => remove(it.id)}
                    className="text-muted-foreground transition hover:text-destructive"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </div>
        {items.length > 0 && (
          <div className="border-t pt-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Total</span>
              <span className="font-display text-2xl font-semibold">{formatKz(total)}</span>
            </div>
            <Button asChild className="w-full bg-primary text-primary-foreground hover:bg-primary/90" onClick={() => setOpen(false)}>
              <Link to="/checkout">Finalizar Pedido</Link>
            </Button>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
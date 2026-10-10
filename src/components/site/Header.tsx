import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Menu as MenuIcon, X, MessageCircle } from "lucide-react";
import { CartDrawer } from "./CartDrawer";
import { waLink } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";
import { RClubLogo } from "./RClubLogo";
import { Button } from "@/components/ui/button";

const NAV = [
  { to: "/", label: "Início" },
  { to: "/sobre", label: "Sobre" },
  { to: "/menu", label: "Menu" },
  { to: "/eventos", label: "Eventos" },
  { to: "/recreacao", label: "Recreação" },
  { to: "/reservas", label: "Reservas" },
  { to: "/galeria", label: "Galeria" },
  { to: "/contactos", label: "Contactos" },
] as const;

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 transition-all duration-300",
        scrolled ? "bg-ink/95 backdrop-blur" : "bg-ink",
      )}
    >
      <div className="mx-auto flex max-w-[1100px] flex-wrap items-center justify-between gap-x-5 px-4 py-3">
        <Link to="/" className="flex min-w-0 items-center gap-3 text-on-ink">
          <RClubLogo className="h-14 w-14 shrink-0 object-contain" />
          <span className="font-display text-lg sm:text-xl">R Club Reencontro</span>
        </Link>

        <nav className="order-3 mt-3 hidden w-full items-center justify-center gap-6 border-t border-on-ink/15 pt-3 lg:flex">
          {NAV.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              className="border-b border-transparent pb-1 text-xs font-normal uppercase text-on-ink/90 transition hover:text-gold"
              activeProps={{ className: "text-gold border-gold" }}
              activeOptions={{ exact: n.to === "/" }}
            >
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Button asChild size="sm" className="hidden rounded-none bg-gold text-gold-foreground hover:bg-gold/90 md:inline-flex">
            <Link to="/reservas">Reservar Mesa</Link>
          </Button>
          <Button asChild size="icon" variant="ghost" className="text-on-ink hover:bg-on-ink/10 hover:text-gold">
          <a
            href={waLink("Olá! Gostaria de mais informações sobre o R Club Reencontro.")}
            target="_blank"
            rel="noreferrer"
            aria-label="WhatsApp"
          >
            <MessageCircle className="h-5 w-5" />
          </a>
          </Button>
          <CartDrawer />
          <Button
            variant="ghost"
            size="icon"
            className="text-on-ink hover:bg-on-ink/10 hover:text-gold lg:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-label="Menu"
            aria-expanded={open}
          >
            {open ? <X className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
          </Button>
        </div>
      </div>
      {open && (
        <div className="border-t border-on-ink/10 bg-primary lg:hidden">
          <nav className="mx-auto grid max-w-7xl gap-1 px-4 py-3">
            {NAV.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                onClick={() => setOpen(false)}
                className="rounded-md px-3 py-2 text-sm text-on-ink/90 transition hover:bg-on-ink/10 hover:text-gold"
                activeProps={{ className: "text-gold bg-on-ink/10" }}
                activeOptions={{ exact: n.to === "/" }}
              >
                {n.label}
              </Link>
            ))}
            <Link
              to="/reservas"
              onClick={() => setOpen(false)}
              className="mt-2 bg-gold px-4 py-2 text-center text-sm font-semibold text-gold-foreground"
            >
              Reservar Mesa
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}

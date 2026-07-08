import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Menu as MenuIcon, X, MessageCircle } from "lucide-react";
import { CartDrawer } from "./CartDrawer";
import { waLink } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";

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
        scrolled ? "bg-primary/95 backdrop-blur shadow-lg" : "bg-primary",
      )}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:py-4">
        <Link to="/" className="flex items-center gap-2 text-primary-foreground">
          <div className="flex h-10 w-10 items-center justify-center rounded-full border border-gold bg-primary text-gold font-display text-lg font-bold">
            R
          </div>
          <div className="hidden leading-tight sm:block">
            <div className="font-display text-lg text-white">R Club</div>
            <div className="text-[10px] tracking-[0.2em] text-gold uppercase">Reencontro</div>
          </div>
        </Link>

        <nav className="hidden items-center gap-6 lg:flex">
          {NAV.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              className="text-sm font-medium text-white/90 transition hover:text-gold"
              activeProps={{ className: "text-gold" }}
              activeOptions={{ exact: n.to === "/" }}
            >
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            to="/reservas"
            className="hidden rounded-full bg-gold px-4 py-2 text-xs font-semibold text-gold-foreground transition hover:brightness-110 md:inline-block"
          >
            Reservar Mesa
          </Link>
          <a
            href={waLink("Olá! Gostaria de mais informações sobre o R Club Reencontro.")}
            target="_blank"
            rel="noreferrer"
            aria-label="WhatsApp"
            className="rounded-full border border-white/20 p-2 text-white transition hover:border-gold hover:text-gold"
          >
            <MessageCircle className="h-5 w-5" />
          </a>
          <CartDrawer />
          <button
            className="rounded-full border border-white/20 p-2 text-white transition hover:border-gold hover:text-gold lg:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-label="Menu"
          >
            {open ? <X className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
          </button>
        </div>
      </div>
      {open && (
        <div className="border-t border-white/10 bg-primary lg:hidden">
          <nav className="mx-auto grid max-w-7xl gap-1 px-4 py-3">
            {NAV.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                onClick={() => setOpen(false)}
                className="rounded-md px-3 py-2 text-sm text-white/90 transition hover:bg-white/10 hover:text-gold"
                activeProps={{ className: "text-gold bg-white/10" }}
                activeOptions={{ exact: n.to === "/" }}
              >
                {n.label}
              </Link>
            ))}
            <Link
              to="/reservas"
              onClick={() => setOpen(false)}
              className="mt-2 rounded-full bg-gold px-4 py-2 text-center text-sm font-semibold text-gold-foreground"
            >
              Reservar Mesa
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
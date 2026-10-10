import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Menu as MenuIcon, X, MessageCircle, EllipsisVertical, ChevronLeft, ChevronRight } from "lucide-react";
import { CartDrawer } from "./CartDrawer";
import { waLink } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";
import { RClubLogo } from "./RClubLogo";
import { Button } from "@/components/ui/button";
import { announcementsQueryOptions } from "@/lib/queries";
import { SEED_ANNOUNCEMENTS } from "@/lib/seed-data";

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
  const { data: announcementData = SEED_ANNOUNCEMENTS } = useQuery(announcementsQueryOptions);
  const announcements = announcementData.filter((announcement) => announcement.active);
  const [announcementIndex, setAnnouncementIndex] = useState(0);
  const [announcementsOpen, setAnnouncementsOpen] = useState(false);
  const announcementsContainerRef = useRef<HTMLDivElement>(null);
  const announcementsTriggerRef = useRef<HTMLButtonElement>(null);
  const announcementsCloseRef = useRef<HTMLButtonElement>(null);
  const safeAnnouncementIndex = announcements.length > 0 ? announcementIndex % announcements.length : 0;
  const currentAnnouncement = announcements[safeAnnouncementIndex];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!announcementsOpen) return;
    announcementsCloseRef.current?.focus();

    const handlePointerDown = (event: PointerEvent) => {
      if (!announcementsContainerRef.current?.contains(event.target as Node)) {
        setAnnouncementsOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setAnnouncementsOpen(false);
        announcementsTriggerRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [announcementsOpen]);

  const moveAnnouncement = (direction: -1 | 1) => {
    if (announcements.length < 2) return;
    setAnnouncementIndex((current) => (current + direction + announcements.length) % announcements.length);
  };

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
          <div className="relative" ref={announcementsContainerRef}>
            <button
              ref={announcementsTriggerRef}
              type="button"
              onClick={() => setAnnouncementsOpen((value) => !value)}
              aria-label="Abrir menu de novidades e publicidades"
              aria-haspopup="dialog"
              aria-expanded={announcementsOpen}
              aria-controls="announcements-menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-md text-on-ink transition hover:bg-on-ink/10 hover:text-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
              <EllipsisVertical className="h-5 w-5" />
            </button>

            {announcementsOpen && (
              <div
                id="announcements-menu"
                role="dialog"
                aria-labelledby="announcements-menu-title"
                className="absolute right-0 top-full z-50 mt-2 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-2xl"
              >
                <div className="flex items-start justify-between gap-3 border-b border-border px-4 py-3">
                  <div>
                    <h2 id="announcements-menu-title" className="text-sm font-semibold">Novidades e publicidades</h2>
                    <p className="mt-0.5 text-xs text-muted-foreground">Informações e promoções do R Club</p>
                  </div>
                  <button
                    ref={announcementsCloseRef}
                    type="button"
                    onClick={() => {
                      setAnnouncementsOpen(false);
                      announcementsTriggerRef.current?.focus();
                    }}
                    aria-label="Fechar novidades e publicidades"
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-muted-foreground transition hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {currentAnnouncement ? (
                  <div className="p-4">
                    <div aria-live="polite" aria-atomic="true" className="flex min-h-20 items-start gap-3">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-2xl" aria-hidden="true">
                        {currentAnnouncement.icon || "✨"}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold leading-relaxed">{currentAnnouncement.text}</p>
                        <p className="mt-2 text-xs text-muted-foreground">
                          {safeAnnouncementIndex + 1} de {announcements.length}
                        </p>
                      </div>
                    </div>

                    {announcements.length > 1 && (
                      <div className="mt-4 flex items-center justify-between gap-2 border-t border-border pt-3">
                        <button
                          type="button"
                          onClick={() => moveAnnouncement(-1)}
                          aria-label="Ver publicidade anterior"
                          className="inline-flex items-center gap-1 rounded-lg px-2 py-2 text-xs font-medium transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                        >
                          <ChevronLeft className="h-4 w-4" />
                          Anterior
                        </button>
                        <span className="text-xs tabular-nums text-muted-foreground" aria-hidden="true">
                          {safeAnnouncementIndex + 1}/{announcements.length}
                        </span>
                        <button
                          type="button"
                          onClick={() => moveAnnouncement(1)}
                          aria-label="Ver próxima publicidade"
                          className="inline-flex items-center gap-1 rounded-lg px-2 py-2 text-xs font-medium transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                        >
                          Seguinte
                          <ChevronRight className="h-4 w-4" />
                        </button>
                      </div>
                    )}

                    <Link
                      to="/reservas"
                      onClick={() => setAnnouncementsOpen(false)}
                      className="mt-4 inline-flex w-full items-center justify-center rounded-full bg-gold px-4 py-2.5 text-sm font-semibold text-gold-foreground transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2"
                    >
                      Reservar Agora
                    </Link>
                  </div>
                ) : (
                  <p className="px-4 py-5 text-sm text-muted-foreground">
                    Não há publicidades ativas neste momento.
                  </p>
                )}
              </div>
            )}
          </div>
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

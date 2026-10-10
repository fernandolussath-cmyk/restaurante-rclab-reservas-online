import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Menu as MenuIcon,
  X,
  MessageCircle,
  EllipsisVertical,
  ChevronLeft,
  ChevronRight,
  UtensilsCrossed,
  ShoppingBag,
  Baby,
  Trees,
  Train,
  Music2,
  PartyPopper,
  Heart,
} from "lucide-react";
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

const FAMILY_FEATURES = [
  {
    icon: UtensilsCrossed,
    title: "Restaurante",
    text: "Cozinha tradicional e internacional.",
    to: "/menu",
    action: "Ver menu",
  },
  {
    icon: ShoppingBag,
    title: "Take Away",
    text: "Encomende e leve para casa.",
    to: "/menu",
    action: "Consultar menu",
  },
  {
    icon: Baby,
    title: "Espaço Infantil",
    text: "Parque, insufláveis e comboio.",
    to: "/recreacao",
    action: "Ver recreação",
  },
  {
    icon: Trees,
    title: "Jardim",
    text: "Ambiente ao ar livre entre verdes.",
    to: "/galeria",
    action: "Ver galeria",
  },
  {
    icon: Train,
    title: "Comboio",
    text: "Diversão garantida para os miúdos.",
    to: "/recreacao",
    action: "Ver recreação",
  },
  {
    icon: Music2,
    title: "Música ao Vivo",
    text: "Consulte a programação e venha desfrutar.",
    to: "/eventos",
    action: "Ver eventos",
  },
  {
    icon: PartyPopper,
    title: "Eventos",
    text: "Aniversários, festas e convívios.",
    to: "/eventos",
    action: "Organizar evento",
  },
  {
    icon: Heart,
    title: "Ambiente Familiar",
    text: "Um espaço acolhedor para toda a família.",
    to: "/sobre",
    action: "Conhecer o R Club",
  },
] as const;

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { data: announcementData = SEED_ANNOUNCEMENTS } = useQuery(announcementsQueryOptions);
  const announcements = announcementData.filter((announcement) => announcement.active);
  const [announcementIndex, setAnnouncementIndex] = useState(0);
  const [serviceIndex, setServiceIndex] = useState(0);
  const [announcementsOpen, setAnnouncementsOpen] = useState(false);
  const [panel, setPanel] = useState<"services" | "announcements">("services");
  const announcementsContainerRef = useRef<HTMLDivElement>(null);
  const announcementsTriggerRef = useRef<HTMLButtonElement>(null);
  const announcementsCloseRef = useRef<HTMLButtonElement>(null);

  const safeAnnouncementIndex = announcements.length > 0 ? announcementIndex % announcements.length : 0;
  const currentAnnouncement = announcements[safeAnnouncementIndex];
  const currentService = FAMILY_FEATURES[serviceIndex % FAMILY_FEATURES.length];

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

  const moveService = (direction: -1 | 1) => {
    setServiceIndex((current) => (current + direction + FAMILY_FEATURES.length) % FAMILY_FEATURES.length);
  };

  const toggleAnnouncements = () => {
    setOpen(false);
    setAnnouncementsOpen((value) => !value);
  };

  return (
    <header
      className={cn(
        "sticky top-0 z-40 transition-all duration-300",
        scrolled ? "bg-ink/95 backdrop-blur" : "bg-ink",
      )}
    >
      <div className="mx-auto flex max-w-[1100px] flex-wrap items-center justify-between gap-x-2 px-3 py-3 sm:gap-x-5 sm:px-4">
        <Link to="/" className="flex min-w-0 flex-1 items-center gap-2 text-on-ink sm:gap-3">
          <RClubLogo className="h-10 w-10 shrink-0 object-contain sm:h-14 sm:w-14" />
          <span className="truncate whitespace-nowrap font-display text-[13px] sm:text-xl">R Club Reencontro</span>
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

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <a
            href={waLink("Olá! Gostaria de mais informações sobre o R Club Reencontro.")}
            target="_blank"
            rel="noreferrer"
            aria-label="Contactar o R Club pelo WhatsApp"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#22c55e] text-white shadow-md shadow-emerald-500/20 ring-2 ring-emerald-300/20 transition hover:scale-105 hover:bg-[#16a34a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 sm:h-10 sm:w-10"
          >
            <MessageCircle className="h-4 w-4 sm:h-5 sm:w-5" />
          </a>

          <div className="rounded-full transition hover:bg-on-ink/10 [&_button]:h-9 [&_button]:w-9 [&_button]:rounded-full sm:[&_button]:h-10 sm:[&_button]:w-10">
            <CartDrawer />
          </div>

          <div className="relative" ref={announcementsContainerRef}>
            <button
              ref={announcementsTriggerRef}
              type="button"
              onClick={toggleAnnouncements}
              aria-label="Abrir menu de serviços, novidades e publicidades"
              aria-haspopup="dialog"
              aria-expanded={announcementsOpen}
              aria-controls="announcements-menu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-gold/45 bg-on-ink/5 text-gold shadow-sm transition hover:bg-gold hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold sm:h-10 sm:w-10"
            >
              <EllipsisVertical className="h-5 w-5" />
            </button>

            {announcementsOpen && (
              <div
                id="announcements-menu"
                role="dialog"
                aria-labelledby="announcements-menu-title"
                className="absolute right-0 top-full z-50 mt-3 w-[min(22rem,calc(100vw-1.5rem))] overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-2xl"
              >
                <div className="flex items-start justify-between gap-3 border-b border-border px-4 py-3">
                  <div>
                    <h2 id="announcements-menu-title" className="font-display text-lg font-semibold">R Club Reencontro</h2>
                    <p className="mt-0.5 text-xs text-muted-foreground">Um espaço completo para toda a família</p>
                  </div>
                  <button
                    ref={announcementsCloseRef}
                    type="button"
                    onClick={() => {
                      setAnnouncementsOpen(false);
                      announcementsTriggerRef.current?.focus();
                    }}
                    aria-label="Fechar menu de serviços e publicidades"
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-1 bg-muted/60 p-2" role="tablist" aria-label="Conteúdo do menu">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={panel === "services"}
                    onClick={() => setPanel("services")}
                    className={cn(
                      "rounded-full px-3 py-2 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold",
                      panel === "services" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    Espaço familiar
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={panel === "announcements"}
                    onClick={() => setPanel("announcements")}
                    className={cn(
                      "rounded-full px-3 py-2 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold",
                      panel === "announcements" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    Novidades
                  </button>
                </div>

                {panel === "services" ? (
                  <div className="p-4">
                    <div aria-live="polite" aria-atomic="true" className="flex min-h-24 items-start gap-3">
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                        <currentService.icon className="h-6 w-6" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="font-display text-xl font-semibold leading-tight">{currentService.title}</p>
                        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{currentService.text}</p>
                        <p className="mt-2 text-xs text-muted-foreground">{(serviceIndex % FAMILY_FEATURES.length) + 1} de {FAMILY_FEATURES.length}</p>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-border pt-3">
                      <button
                        type="button"
                        onClick={() => moveService(-1)}
                        aria-label="Ver serviço anterior"
                        className="inline-flex items-center gap-1 rounded-full px-3 py-2 text-xs font-medium transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                      >
                        <ChevronLeft className="h-4 w-4" /> Anterior
                      </button>
                      <button
                        type="button"
                        onClick={() => moveService(1)}
                        aria-label="Ver serviço seguinte"
                        className="inline-flex items-center gap-1 rounded-full px-3 py-2 text-xs font-medium transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                      >
                        Seguinte <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>

                    <Link
                      to={currentService.to}
                      onClick={() => setAnnouncementsOpen(false)}
                      className="mt-3 inline-flex w-full items-center justify-center rounded-full bg-gold px-4 py-2.5 text-sm font-semibold text-gold-foreground transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2"
                    >
                      {currentService.action}
                    </Link>
                  </div>
                ) : (
                  <div className="p-4">
                    {currentAnnouncement ? (
                      <>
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
                              className="inline-flex items-center gap-1 rounded-full px-3 py-2 text-xs font-medium transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                            >
                              <ChevronLeft className="h-4 w-4" /> Anterior
                            </button>
                            <button
                              type="button"
                              onClick={() => moveAnnouncement(1)}
                              aria-label="Ver próxima publicidade"
                              className="inline-flex items-center gap-1 rounded-full px-3 py-2 text-xs font-medium transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                            >
                              Seguinte <ChevronRight className="h-4 w-4" />
                            </button>
                          </div>
                        )}
                        <Link
                          to="/reservas"
                          onClick={() => setAnnouncementsOpen(false)}
                          className="mt-3 inline-flex w-full items-center justify-center rounded-full bg-gold px-4 py-2.5 text-sm font-semibold text-gold-foreground transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2"
                        >
                          Reservar Agora
                        </Link>
                      </>
                    ) : (
                      <p className="py-3 text-sm text-muted-foreground">
                        Não há publicidades ativas neste momento.
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-full border border-gold/55 bg-gold/10 px-3 text-gold shadow-sm transition hover:border-gold hover:bg-gold hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold lg:hidden sm:h-10 sm:gap-2 sm:px-3.5"
            onClick={() => {
              setAnnouncementsOpen(false);
              setOpen((value) => !value);
            }}
            aria-label={open ? "Fechar menu de navegação" : "Abrir menu de navegação"}
            aria-expanded={open}
            aria-controls="mobile-navigation"
          >
            {open ? <X className="h-4 w-4 sm:h-4 sm:w-4" /> : <MenuIcon className="h-4 w-4 sm:h-4 sm:w-4" />}
            <span className="font-sans text-[10px] font-bold tracking-[0.18em] sm:text-xs">{open ? "FECHAR" : "MENU"}</span>
          </button>
        </div>
      </div>

      {open && (
        <div id="mobile-navigation" className="border-t border-on-ink/10 bg-primary lg:hidden">
          <nav className="mx-auto grid max-w-7xl gap-1 px-4 py-3">
            {NAV.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                onClick={() => setOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm text-on-ink/90 transition hover:bg-on-ink/10 hover:text-gold"
                activeProps={{ className: "text-gold bg-on-ink/10" }}
                activeOptions={{ exact: n.to === "/" }}
              >
                {n.label}
              </Link>
            ))}
            <Link
              to="/reservas"
              onClick={() => setOpen(false)}
              className="mt-2 rounded-full bg-gold px-4 py-2.5 text-center text-sm font-semibold text-gold-foreground shadow-sm transition hover:brightness-110"
            >
              Reservar Mesa
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}

import { Link } from "@tanstack/react-router";
import { MapPin, Phone, Clock } from "lucide-react";
import { RClubLogo } from "./RClubLogo";

export function Footer() {
  return (
    <footer className="bg-ink text-on-ink">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 md:grid-cols-4">
        <div>
          <div className="flex items-center gap-3">
            <RClubLogo className="h-28 w-28 rounded-full bg-ink/70 p-1.5 ring-1 ring-gold/30" />
          </div>
          <p className="mt-4 text-sm text-on-ink/60">
            Mais do que um restaurante. Um lugar para criar momentos inesquecíveis com toda a família.
          </p>
        </div>

        <div>
          <h4 className="font-display text-gold text-lg">Ligações</h4>
          <ul className="mt-4 space-y-2 text-sm text-on-ink/70">
            <li><Link to="/sobre" className="hover:text-gold">Sobre</Link></li>
            <li><Link to="/menu" className="hover:text-gold">Menu</Link></li>
            <li><Link to="/eventos" className="hover:text-gold">Eventos</Link></li>
            <li><Link to="/reservas" className="hover:text-gold">Reservas</Link></li>
            <li><Link to="/galeria" className="hover:text-gold">Galeria</Link></li>
            <li><Link to="/privacidade" className="hover:text-gold">Política de Privacidade</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-display text-gold text-lg">Contactos</h4>
          <ul className="mt-4 space-y-3 text-sm text-on-ink/70">
            <li className="flex gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" />Rua Serpa Pinto, Cuito – Bié, Angola</li>
            <li className="flex gap-2"><Phone className="h-4 w-4 shrink-0 text-gold" /><a href="tel:+244931243054" className="hover:text-gold">+244 931 243 054</a></li>
            <li className="flex gap-2"><Clock className="mt-0.5 h-4 w-4 shrink-0 text-gold" />Todos os dias · 10h – 23h</li>
          </ul>
        </div>

        <div>
          <h4 className="font-display text-gold text-lg">Redes Sociais</h4>
          <p className="mt-4 text-sm text-on-ink/50">Brevemente disponíveis.</p>
        </div>
      </div>
      <div className="border-t border-on-ink/10">
        <div className="mx-auto max-w-7xl px-4 py-5 text-center text-xs text-on-ink/50">
          © {new Date().getFullYear()} R Club Reencontro. Todos os direitos reservados.
        </div>
      </div>

      <div className="border-t border-on-ink/10 bg-footer-base">
        <div className="mx-auto max-w-7xl px-4 py-6 text-center">
          <div className="text-xs text-on-ink/40">
            Desenvolvido por{" "}
            <span className="font-semibold text-on-ink/70">Amândio Lussati</span>
          </div>
          <div className="mt-3">
            <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-gold/70">
              Áreas de especialização
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <span className="inline-flex items-center rounded-full border border-gold/25 bg-on-ink/[0.04] px-3 py-1.5 text-[11px] text-on-ink/75">
                IA Generativa <span className="mx-1.5 text-gold/60">·</span> Certificado pelo Google
              </span>
              <span className="inline-flex items-center rounded-full border border-gold/25 bg-on-ink/[0.04] px-3 py-1.5 text-[11px] text-on-ink/75">
                Engenheiro de Software
              </span>
            </div>
          </div>
          <div className="mt-1 text-[11px] text-on-ink/30">
            <a href="mailto:fernandolussath@gmail.com" className="text-gold/70 transition hover:text-gold">
              fernandolussath@gmail.com
            </a>
          </div>
          <div className="mt-3">
            <Link
              to="/gestao-rclub"
              className="text-[11px] text-on-ink/25 transition hover:text-gold/70"
            >
              Administração
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

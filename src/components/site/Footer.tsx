import { Link } from "@tanstack/react-router";
import { Facebook, Instagram, MapPin, Phone, Clock } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-[#0a0a0a] text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 md:grid-cols-4">
        <div>
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-full border border-gold text-gold font-display text-xl font-bold">R</div>
            <div>
              <div className="font-display text-xl">R Club</div>
              <div className="text-[10px] tracking-[0.2em] text-gold uppercase">Reencontro</div>
            </div>
          </div>
          <p className="mt-4 text-sm text-white/60">
            Mais do que um restaurante. Um lugar para criar momentos inesquecíveis com toda a família.
          </p>
        </div>

        <div>
          <h4 className="font-display text-gold text-lg">Ligações</h4>
          <ul className="mt-4 space-y-2 text-sm text-white/70">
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
          <ul className="mt-4 space-y-3 text-sm text-white/70">
            <li className="flex gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" />Rua Serpa Pinto, Cuito – Bié, Angola</li>
            <li className="flex gap-2"><Phone className="h-4 w-4 shrink-0 text-gold" /><a href="tel:+244923684631" className="hover:text-gold">+244 923 684 631</a></li>
            <li className="flex gap-2"><Clock className="mt-0.5 h-4 w-4 shrink-0 text-gold" />Todos os dias · 10h – 23h</li>
          </ul>
        </div>

        <div>
          <h4 className="font-display text-gold text-lg">Redes Sociais</h4>
          <div className="mt-4 flex gap-3">
            <a href="#" aria-label="Facebook" className="rounded-full border border-white/20 p-2 transition hover:border-gold hover:text-gold"><Facebook className="h-4 w-4" /></a>
            <a href="#" aria-label="Instagram" className="rounded-full border border-white/20 p-2 transition hover:border-gold hover:text-gold"><Instagram className="h-4 w-4" /></a>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto max-w-7xl px-4 py-5 text-center text-xs text-white/50">
          © {new Date().getFullYear()} R Club Reencontro. Todos os direitos reservados.
        </div>
      </div>

      {/* Desenvolvedor */}
      <div className="border-t border-white/10 bg-[#050505]">
        <div className="mx-auto max-w-7xl px-4 py-6 text-center">
          <div className="text-xs text-white/40">
            Desenvolvido por{" "}
            <span className="font-semibold text-white/70">Amândio Lussati</span>
          </div>
          <div className="mt-1 text-[11px] text-white/30">
            Especialista em IA generativa certificado pelo Google
          </div>
          <div className="mt-1 text-[11px] text-white/30">
            <a
              href="mailto:fernandolussath@gmail.com"
              className="text-gold/70 transition hover:text-gold"
            >
              fernandolussath@gmail.com
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
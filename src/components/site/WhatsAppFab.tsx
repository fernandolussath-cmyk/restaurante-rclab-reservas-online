import { waLink } from "@/lib/whatsapp";
import { MessageCircle } from "lucide-react";

export function WhatsAppFab() {
  return (
    <a
      href={waLink("Olá! Gostaria de fazer uma reserva no R Club Reencontro.")}
      target="_blank"
      rel="noreferrer"
      aria-label="Falar no WhatsApp"
      className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-2xl transition hover:scale-110"
    >
      <MessageCircle className="h-7 w-7" />
      <span className="absolute inset-0 -z-10 animate-ping rounded-full bg-[#25D366] opacity-30" />
    </a>
  );
}
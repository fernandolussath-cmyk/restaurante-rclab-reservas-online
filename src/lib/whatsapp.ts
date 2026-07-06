export const WHATSAPP_NUMBER = "244923684631";
export const RESTAURANT_NAME = "R Club Reencontro";
export const RESTAURANT_ADDRESS = "Rua Serpa Pinto, Cuito – Bié, Angola";

export function waLink(message: string) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function formatKz(v: number) {
  return new Intl.NumberFormat("pt-PT", { maximumFractionDigits: 0 }).format(v) + " Kz";
}
import type { MenuItem, EventItem, Announcement, RecreationItem } from "./sheets-types";

export const SEED_MENU: MenuItem[] = [
  { id: "m1", name: "Sopa do Dia", description: "Sopa caseira preparada diariamente.", category: "Sopas", price: 1000, image: "", available: true },
  { id: "m2", name: "Caldo Verde", description: "Tradicional caldo verde português.", category: "Sopas", price: 1500, image: "", available: true },
  { id: "m3", name: "Sopa de Galinha", description: "Caldo rico com pedaços de galinha.", category: "Sopas", price: 1500, image: "", available: true },
  { id: "m4", name: "Frango Grelhado", description: "Frango marinado grelhado na brasa.", category: "Pratos Principais", price: 2500, image: "", available: true },
  { id: "m5", name: "Costeleta Grelhada", description: "Costeleta suculenta com acompanhamentos.", category: "Pratos Principais", price: 3800, image: "", available: true },
  { id: "m6", name: "Peixe Grelhado", description: "Peixe fresco grelhado com legumes.", category: "Pratos Principais", price: 4000, image: "", available: true },
  { id: "m7", name: "Arroz de Marisco", description: "Arroz cremoso com marisco variado.", category: "Pratos Principais", price: 4500, image: "", available: true },
  { id: "m8", name: "Hambúrguer Reencontro", description: "O nosso hambúrguer da casa, com batata.", category: "Petiscos", price: 2800, image: "", available: true },
  { id: "m9", name: "Batatas Fritas", description: "Batatas fritas crocantes.", category: "Petiscos", price: 900, image: "", available: true },
  { id: "m10", name: "Refrigerante", description: "Coca-Cola, Fanta, Sprite.", category: "Bebidas", price: 600, image: "", available: true },
  { id: "m11", name: "Água Mineral", description: "Água mineral 500ml.", category: "Bebidas", price: 300, image: "", available: true },
  { id: "m12", name: "Sumo Natural", description: "Sumo natural do dia.", category: "Bebidas", price: 800, image: "", available: true },
  { id: "m13", name: "Cerveja", description: "Cuca, Nocal ou similares.", category: "Bebidas", price: 900, image: "", available: true },
];

export const SEED_EVENTS: EventItem[] = [
  { id: "e1", title: "Sexta com Música ao Vivo", description: "Todas as sextas com artistas convidados e o melhor ambiente.", image: "", date: "Todas as Sextas", time: "20:00" },
  { id: "e2", title: "Karaokê aos Sábados", description: "Vem cantar as tuas músicas favoritas connosco.", image: "", date: "Todos os Sábados", time: "21:00" },
  { id: "e3", title: "Transmissão de Jogos", description: "Jogos ao vivo com o melhor ambiente desportivo.", image: "", date: "Dias de Jogo", time: "Consultar" },
  { id: "e4", title: "Pacotes de Aniversário", description: "Comemora o teu dia com bolo, insufláveis e comboio.", image: "", date: "Sob reserva", time: "" },
];

export const SEED_ANNOUNCEMENTS: Announcement[] = [
  { text: "Sexta-feira com Música ao Vivo", icon: "🎵", active: true },
  { text: "Reserve a sua Festa de Aniversário", icon: "🎂", active: true },
  { text: "Espaço Familiar com Parque Infantil", icon: "👨‍👩‍👧", active: true },
  { text: "Transmissão de Jogos", icon: "⚽", active: true },
  { text: "Promoções Especiais", icon: "🎉", active: true },
];

export const SEED_RECREATION: RecreationItem[] = [
  { id: "r1", name: "Comboio Infantil", description: "Passeio no famoso comboio do R Club.", category: "Comboios", price: 500, image: "", available: true },
  { id: "r2", name: "Carro Elétrico", description: "Mini carro elétrico para as crianças conduzirem em segurança.", category: "Carros", price: 800, image: "", available: true },
  { id: "r3", name: "Mota Elétrica", description: "Mota eléctrica infantil, perfeita para pequenas aventuras.", category: "Motas", price: 800, image: "", available: true },
  { id: "r4", name: "Insuflável Grande", description: "Castelo insuflável para festas e brincadeiras em grupo.", category: "Insufláveis", price: 3000, image: "", available: true },
  { id: "r5", name: "Karting Infantil", description: "Karts a pedal para corridas divertidas no jardim.", category: "Carros", price: 600, image: "", available: true },
  { id: "r6", name: "Trotinete", description: "Trotinetes para explorar os espaços verdes.", category: "Outros", price: 400, image: "", available: true },
];
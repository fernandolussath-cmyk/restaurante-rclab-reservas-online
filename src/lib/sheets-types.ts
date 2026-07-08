export interface MenuItem {
  id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  image: string;
  available: boolean;
}

export interface EventItem {
  id: string;
  title: string;
  description: string;
  image: string;
  date: string;
  time: string;
}

export interface Announcement {
  text: string;
  icon: string;
  active: boolean;
}

export interface RecreationItem {
  id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  image: string;
  available: boolean;
}

export const MENU_CATEGORIES = [
  "Sopas",
  "Pratos Principais",
  "Petiscos",
  "Bebidas",
  "Sobremesas",
] as const;
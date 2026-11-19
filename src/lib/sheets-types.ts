export interface PriceOption {
  label: string;
  price: number;
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  image: string;
  available: boolean;
  priceOptions?: PriceOption[];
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
  "Pizzas",
  "Pratos com Frango",
  "Pratos com Carne",
  "Hambúrgueres",
  "Grelhados",
  "Bebidas e Sobremesas",
  "Extras",
] as const;
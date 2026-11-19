import type { MenuItem, EventItem, Announcement, RecreationItem } from "./sheets-types";

export const SEED_MENU: MenuItem[] = [
  {
    "id": "menu-01",
    "name": "Cogumelo",
    "description": "",
    "category": "Pizzas",
    "price": 8000,
    "image": "https://images.unsplash.com/photo-1671106681075-5a7233268cbd?auto=format&fit=crop&w=1200&q=85",
    "available": true,
    "priceOptions": [
      {
        "label": "Média",
        "price": 8000
      },
      {
        "label": "Grande",
        "price": 10000
      },
      {
        "label": "Familiar",
        "price": 11500
      }
    ]
  },
  {
    "id": "menu-02",
    "name": "Carne",
    "description": "",
    "category": "Pizzas",
    "price": 8000,
    "image": "https://images.unsplash.com/photo-1671106681075-5a7233268cbd?auto=format&fit=crop&w=1200&q=85",
    "available": true,
    "priceOptions": [
      {
        "label": "Média",
        "price": 8000
      },
      {
        "label": "Grande",
        "price": 10000
      },
      {
        "label": "Familiar",
        "price": 12000
      }
    ]
  },
  {
    "id": "menu-03",
    "name": "Mista",
    "description": "",
    "category": "Pizzas",
    "price": 8000,
    "image": "https://images.unsplash.com/photo-1671106681075-5a7233268cbd?auto=format&fit=crop&w=1200&q=85",
    "available": true,
    "priceOptions": [
      {
        "label": "Média",
        "price": 8000
      },
      {
        "label": "Grande",
        "price": 10000
      },
      {
        "label": "Familiar",
        "price": 12000
      }
    ]
  },
  {
    "id": "menu-04",
    "name": "Frango",
    "description": "",
    "category": "Pizzas",
    "price": 7500,
    "image": "https://images.unsplash.com/photo-1671106681075-5a7233268cbd?auto=format&fit=crop&w=1200&q=85",
    "available": true,
    "priceOptions": [
      {
        "label": "Média",
        "price": 7500
      },
      {
        "label": "Grande",
        "price": 9000
      },
      {
        "label": "Familiar",
        "price": 11000
      }
    ]
  },
  {
    "id": "menu-05",
    "name": "4 Estações",
    "description": "",
    "category": "Pizzas",
    "price": 9000,
    "image": "https://images.unsplash.com/photo-1671106681075-5a7233268cbd?auto=format&fit=crop&w=1200&q=85",
    "available": true,
    "priceOptions": [
      {
        "label": "Média",
        "price": 9000
      },
      {
        "label": "Grande",
        "price": 11000
      },
      {
        "label": "Familiar",
        "price": 13000
      }
    ]
  },
  {
    "id": "menu-06",
    "name": "Atum",
    "description": "",
    "category": "Pizzas",
    "price": 8500,
    "image": "https://images.unsplash.com/photo-1671106681075-5a7233268cbd?auto=format&fit=crop&w=1200&q=85",
    "available": true,
    "priceOptions": [
      {
        "label": "Média",
        "price": 8500
      },
      {
        "label": "Grande",
        "price": 10000
      },
      {
        "label": "Familiar",
        "price": 12000
      }
    ]
  },
  {
    "id": "menu-07",
    "name": "Vegetariana",
    "description": "",
    "category": "Pizzas",
    "price": 7000,
    "image": "https://images.unsplash.com/photo-1671106681075-5a7233268cbd?auto=format&fit=crop&w=1200&q=85",
    "available": true,
    "priceOptions": [
      {
        "label": "Média",
        "price": 7000
      },
      {
        "label": "Grande",
        "price": 9000
      },
      {
        "label": "Familiar",
        "price": 11000
      }
    ]
  },
  {
    "id": "menu-08",
    "name": "Margarida",
    "description": "",
    "category": "Pizzas",
    "price": 6500,
    "image": "https://images.unsplash.com/photo-1671106681075-5a7233268cbd?auto=format&fit=crop&w=1200&q=85",
    "available": true,
    "priceOptions": [
      {
        "label": "Média",
        "price": 6500
      },
      {
        "label": "Grande",
        "price": 8000
      },
      {
        "label": "Familiar",
        "price": 10000
      }
    ]
  },
  {
    "id": "menu-09",
    "name": "Com Ananás",
    "description": "",
    "category": "Pizzas",
    "price": 8000,
    "image": "https://images.unsplash.com/photo-1671106681075-5a7233268cbd?auto=format&fit=crop&w=1200&q=85",
    "available": true,
    "priceOptions": [
      {
        "label": "Média",
        "price": 8000
      },
      {
        "label": "Grande",
        "price": 9500
      },
      {
        "label": "Familiar",
        "price": 10500
      }
    ]
  },
  {
    "id": "menu-10",
    "name": "Frango com cogumelo e natas",
    "description": "Frango, cogumelos, natas, azeitonas, salada, batata frita e arroz.",
    "category": "Pratos com Frango",
    "price": 7500,
    "image": "https://images.unsplash.com/photo-1778996525694-e87e5eff7a76?auto=format&fit=crop&w=1200&q=85",
    "available": true
  },
  {
    "id": "menu-11",
    "name": "Funje com frango",
    "description": "",
    "category": "Pratos com Frango",
    "price": 4500,
    "image": "https://images.unsplash.com/photo-1778996525694-e87e5eff7a76?auto=format&fit=crop&w=1200&q=85",
    "available": true
  },
  {
    "id": "menu-12",
    "name": "Fahita de frango (prato)",
    "description": "Frango, milho, cogumelos, queijo, legumes, batata frita, salada, arroz e pão de tortilha.",
    "category": "Pratos com Frango",
    "price": 8000,
    "image": "https://images.unsplash.com/photo-1778996525694-e87e5eff7a76?auto=format&fit=crop&w=1200&q=85",
    "available": true
  },
  {
    "id": "menu-13",
    "name": "Chawarma de frango",
    "description": "Frango, molho de alho, legumes, pão de tortilha, batata frita e arroz.",
    "category": "Pratos com Frango",
    "price": 8000,
    "image": "https://images.unsplash.com/photo-1778996525694-e87e5eff7a76?auto=format&fit=crop&w=1200&q=85",
    "available": true
  },
  {
    "id": "menu-14",
    "name": "Frango panado",
    "description": "",
    "category": "Pratos com Frango",
    "price": 6000,
    "image": "https://images.unsplash.com/photo-1778996525694-e87e5eff7a76?auto=format&fit=crop&w=1200&q=85",
    "available": true
  },
  {
    "id": "menu-15",
    "name": "Bife com cogumelos e natas",
    "description": "Bife, cogumelos, natas, azeitonas, salada, batata frita e arroz.",
    "category": "Pratos com Carne",
    "price": 7500,
    "image": "https://images.unsplash.com/photo-1732185664072-845537e75558?auto=format&fit=crop&w=1200&q=85",
    "available": true
  },
  {
    "id": "menu-16",
    "name": "Bitoque",
    "description": "Bife, ovo, azeitonas, arroz, batata frita, salada e molho tropical.",
    "category": "Pratos com Carne",
    "price": 7000,
    "image": "https://images.unsplash.com/photo-1732185664072-845537e75558?auto=format&fit=crop&w=1200&q=85",
    "available": true
  },
  {
    "id": "menu-17",
    "name": "Funje com carne",
    "description": "",
    "category": "Pratos com Carne",
    "price": 4500,
    "image": "https://images.unsplash.com/photo-1732185664072-845537e75558?auto=format&fit=crop&w=1200&q=85",
    "available": true
  },
  {
    "id": "menu-18",
    "name": "Funje com peixe",
    "description": "",
    "category": "Pratos com Carne",
    "price": 5500,
    "image": "https://images.unsplash.com/photo-1732185664072-845537e75558?auto=format&fit=crop&w=1200&q=85",
    "available": true
  },
  {
    "id": "menu-19",
    "name": "Funje com tiras",
    "description": "",
    "category": "Pratos com Carne",
    "price": 6000,
    "image": "https://images.unsplash.com/photo-1732185664072-845537e75558?auto=format&fit=crop&w=1200&q=85",
    "available": true
  },
  {
    "id": "menu-20",
    "name": "Funje com calulu e feijão de óleo de palma",
    "description": "",
    "category": "Pratos com Carne",
    "price": 6000,
    "image": "https://images.unsplash.com/photo-1732185664072-845537e75558?auto=format&fit=crop&w=1200&q=85",
    "available": true
  },
  {
    "id": "menu-21",
    "name": "Prego no prato",
    "description": "",
    "category": "Pratos com Carne",
    "price": 5500,
    "image": "https://images.unsplash.com/photo-1732185664072-845537e75558?auto=format&fit=crop&w=1200&q=85",
    "available": true
  },
  {
    "id": "menu-22",
    "name": "Falafel",
    "description": "",
    "category": "Pratos com Carne",
    "price": 7000,
    "image": "https://images.unsplash.com/photo-1697126248475-a537cc5cce28?auto=format&fit=crop&w=1200&q=85",
    "available": true
  },
  {
    "id": "menu-23",
    "name": "Fahita de carne (prato)",
    "description": "Carne, milho, cogumelos, queijo, legumes, batata frita, salada, arroz e pão de tortilha.",
    "category": "Pratos com Carne",
    "price": 8000,
    "image": "https://images.unsplash.com/photo-1732185664072-845537e75558?auto=format&fit=crop&w=1200&q=85",
    "available": true
  },
  {
    "id": "menu-24",
    "name": "Chawarma de carne",
    "description": "Carne, molho de alho, legumes, pão de tortilha, batata frita e arroz.",
    "category": "Pratos com Carne",
    "price": 8000,
    "image": "https://images.unsplash.com/photo-1732185664072-845537e75558?auto=format&fit=crop&w=1200&q=85",
    "available": true
  },
  {
    "id": "menu-25",
    "name": "Zinguer",
    "description": "Peito de frango panado, queijo, tomate, alface e molho de alho.",
    "category": "Hambúrgueres",
    "price": 4000,
    "image": "https://images.unsplash.com/photo-1767065703793-7012f5fced19?auto=format&fit=crop&w=1200&q=85",
    "available": true
  },
  {
    "id": "menu-26",
    "name": "Hambúrguer com cogumelo",
    "description": "Duplo bife, molho de cogumelos, queijo mozzarella e cebola.",
    "category": "Hambúrgueres",
    "price": 5500,
    "image": "https://images.unsplash.com/photo-1767065703793-7012f5fced19?auto=format&fit=crop&w=1200&q=85",
    "available": true
  },
  {
    "id": "menu-27",
    "name": "Hambúrguer de frango",
    "description": "Frango, queijo, cebola, tomate, alface, milho e molho de alho.",
    "category": "Hambúrgueres",
    "price": 3500,
    "image": "https://images.unsplash.com/photo-1767065703793-7012f5fced19?auto=format&fit=crop&w=1200&q=85",
    "available": true
  },
  {
    "id": "menu-28",
    "name": "Clássico",
    "description": "Bife, ovo, alface, repolho, tomate, milho e molhos.",
    "category": "Hambúrgueres",
    "price": 3000,
    "image": "https://images.unsplash.com/photo-1767065703793-7012f5fced19?auto=format&fit=crop&w=1200&q=85",
    "available": true
  },
  {
    "id": "menu-29",
    "name": "Hambúrguer Brasil",
    "description": "Bife, queijo, salsicha, ovo, alface, tomate e molhos.",
    "category": "Hambúrgueres",
    "price": 3500,
    "image": "https://images.unsplash.com/photo-1767065703793-7012f5fced19?auto=format&fit=crop&w=1200&q=85",
    "available": true
  },
  {
    "id": "menu-30",
    "name": "Hambúrguer Americano",
    "description": "Duplo bife, duplo queijo, ovo, tomate, alface e molhos.",
    "category": "Hambúrgueres",
    "price": 4500,
    "image": "https://images.unsplash.com/photo-1767065703793-7012f5fced19?auto=format&fit=crop&w=1200&q=85",
    "available": true
  },
  {
    "id": "menu-31",
    "name": "Cabrite",
    "description": "",
    "category": "Grelhados",
    "price": 4000,
    "image": "https://images.unsplash.com/photo-1520252729650-ddced2015543?auto=format&fit=crop&w=1200&q=85",
    "available": true
  },
  {
    "id": "menu-32",
    "name": "Carne grelhada",
    "description": "",
    "category": "Grelhados",
    "price": 10000,
    "image": "https://images.unsplash.com/photo-1520252729650-ddced2015543?auto=format&fit=crop&w=1200&q=85",
    "available": true
  },
  {
    "id": "menu-33",
    "name": "Churrasco de frango completo",
    "description": "",
    "category": "Grelhados",
    "price": 12000,
    "image": "https://images.unsplash.com/photo-1520252729650-ddced2015543?auto=format&fit=crop&w=1200&q=85",
    "available": true
  },
  {
    "id": "menu-34",
    "name": "Meio churrasco de frango",
    "description": "",
    "category": "Grelhados",
    "price": 7000,
    "image": "https://images.unsplash.com/photo-1520252729650-ddced2015543?auto=format&fit=crop&w=1200&q=85",
    "available": true
  },
  {
    "id": "menu-35",
    "name": "Galinha natural",
    "description": "",
    "category": "Grelhados",
    "price": 13000,
    "image": "https://images.unsplash.com/photo-1520252729650-ddced2015543?auto=format&fit=crop&w=1200&q=85",
    "available": true
  },
  {
    "id": "menu-36",
    "name": "Kebab Turco",
    "description": "",
    "category": "Grelhados",
    "price": 8000,
    "image": "https://images.unsplash.com/photo-1520252729650-ddced2015543?auto=format&fit=crop&w=1200&q=85",
    "available": true
  },
  {
    "id": "menu-37",
    "name": "Peito de frango",
    "description": "",
    "category": "Grelhados",
    "price": 4000,
    "image": "https://images.unsplash.com/photo-1520252729650-ddced2015543?auto=format&fit=crop&w=1200&q=85",
    "available": true
  },
  {
    "id": "menu-38",
    "name": "Água mineral",
    "description": "",
    "category": "Bebidas e Sobremesas",
    "price": 300,
    "image": "https://images.unsplash.com/photo-1689066117649-0ca9762fc92c?auto=format&fit=crop&w=1200&q=85",
    "available": true
  },
  {
    "id": "menu-39",
    "name": "Batido",
    "description": "",
    "category": "Bebidas e Sobremesas",
    "price": 2000,
    "image": "https://images.unsplash.com/photo-1689066117649-0ca9762fc92c?auto=format&fit=crop&w=1200&q=85",
    "available": true
  },
  {
    "id": "menu-40",
    "name": "Bebida em lata",
    "description": "",
    "category": "Bebidas e Sobremesas",
    "price": 1000,
    "image": "https://images.unsplash.com/photo-1689066117649-0ca9762fc92c?auto=format&fit=crop&w=1200&q=85",
    "available": true
  },
  {
    "id": "menu-41",
    "name": "Crepe",
    "description": "",
    "category": "Bebidas e Sobremesas",
    "price": 3500,
    "image": "https://images.unsplash.com/photo-1768260731727-275f15ed2556?auto=format&fit=crop&w=1200&q=85",
    "available": true
  },
  {
    "id": "menu-42",
    "name": "Fatia de bolo",
    "description": "",
    "category": "Bebidas e Sobremesas",
    "price": 1000,
    "image": "https://images.unsplash.com/photo-1768260731727-275f15ed2556?auto=format&fit=crop&w=1200&q=85",
    "available": true
  },
  {
    "id": "menu-43",
    "name": "Mousse",
    "description": "",
    "category": "Bebidas e Sobremesas",
    "price": 3000,
    "image": "https://images.unsplash.com/photo-1768260731727-275f15ed2556?auto=format&fit=crop&w=1200&q=85",
    "available": true
  },
  {
    "id": "menu-44",
    "name": "Salada de frutas",
    "description": "",
    "category": "Bebidas e Sobremesas",
    "price": 4500,
    "image": "https://images.unsplash.com/photo-1768260731727-275f15ed2556?auto=format&fit=crop&w=1200&q=85",
    "available": true
  },
  {
    "id": "menu-45",
    "name": "Sumo natural",
    "description": "",
    "category": "Bebidas e Sobremesas",
    "price": 1500,
    "image": "https://images.unsplash.com/photo-1689066117649-0ca9762fc92c?auto=format&fit=crop&w=1200&q=85",
    "available": true
  },
  {
    "id": "menu-46",
    "name": "Tropical",
    "description": "",
    "category": "Bebidas e Sobremesas",
    "price": 2000,
    "image": "https://images.unsplash.com/photo-1689066117649-0ca9762fc92c?auto=format&fit=crop&w=1200&q=85",
    "available": true
  },
  {
    "id": "menu-47",
    "name": "Salada de atum",
    "description": "",
    "category": "Extras",
    "price": 3500,
    "image": "https://images.unsplash.com/photo-1721137565555-64a77c9cd009?auto=format&fit=crop&w=1200&q=85",
    "available": true
  },
  {
    "id": "menu-48",
    "name": "Dose de batata frita",
    "description": "",
    "category": "Extras",
    "price": 1500,
    "image": "https://images.unsplash.com/photo-1721137565555-64a77c9cd009?auto=format&fit=crop&w=1200&q=85",
    "available": true
  },
  {
    "id": "menu-49",
    "name": "Dose de arroz",
    "description": "",
    "category": "Extras",
    "price": 1000,
    "image": "https://images.unsplash.com/photo-1721137565555-64a77c9cd009?auto=format&fit=crop&w=1200&q=85",
    "available": true
  },
  {
    "id": "menu-50",
    "name": "Dose de feijão preto",
    "description": "",
    "category": "Extras",
    "price": 1000,
    "image": "https://images.unsplash.com/photo-1721137565555-64a77c9cd009?auto=format&fit=crop&w=1200&q=85",
    "available": true
  },
  {
    "id": "menu-51",
    "name": "Dose de feijão manteiga",
    "description": "",
    "category": "Extras",
    "price": 1000,
    "image": "https://images.unsplash.com/photo-1721137565555-64a77c9cd009?auto=format&fit=crop&w=1200&q=85",
    "available": true
  },
  {
    "id": "menu-52",
    "name": "Dose de feijão com óleo de palma",
    "description": "",
    "category": "Extras",
    "price": 1500,
    "image": "https://images.unsplash.com/photo-1721137565555-64a77c9cd009?auto=format&fit=crop&w=1200&q=85",
    "available": true
  },
  {
    "id": "menu-53",
    "name": "Hummus",
    "description": "",
    "category": "Extras",
    "price": 3000,
    "image": "https://images.unsplash.com/photo-1697126248475-a537cc5cce28?auto=format&fit=crop&w=1200&q=85",
    "available": true
  }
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
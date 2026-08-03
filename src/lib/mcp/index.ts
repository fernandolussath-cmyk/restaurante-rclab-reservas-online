import { defineMcp } from "@lovable.dev/mcp-js";
import getMenuTool from "./tools/get-menu";
import getRecreationTool from "./tools/get-recreation";
import getEventsTool from "./tools/get-events";
import getRestaurantInfoTool from "./tools/get-restaurant-info";

export default defineMcp({
  name: "r-club-delight",
  title: "R Club Delight",
  version: "0.1.0",
  instructions:
    "Ferramentas do R Club Reencontro, restaurante e espaço de lazer no Cuito, Bié (Angola). Use `get_menu` para consultar pratos e bebidas, `get_recreation` para brinquedos do espaço infantil, `get_events` para a agenda de eventos e `get_restaurant_info` para morada, contactos, serviços e formas de pagamento. Todos os preços estão em Kwanzas (Kz). Estas ferramentas são apenas de leitura — reservas e pedidos são feitos no site e confirmados por WhatsApp.",
  tools: [getMenuTool, getRecreationTool, getEventsTool, getRestaurantInfoTool],
});
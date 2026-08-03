import { defineTool } from "@lovable.dev/mcp-js";
import { fetchAnnouncements } from "@/lib/sheets.server";

export default defineTool({
  name: "get_restaurant_info",
  title: "Informações do restaurante",
  description:
    "Devolve a morada, contactos, WhatsApp, email, serviços disponíveis (restaurante, take away, entrega ao domicílio, espaço recreação) e os avisos activos do R Club Reencontro.",
  inputSchema: {},
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async () => {
    const avisos = (await fetchAnnouncements()).map((a) => `${a.icon} ${a.text}`);

    const info = {
      nome: "R Club Reencontro",
      morada: "Rua Serpa Pinto, Cuito – Bié, Angola",
      whatsapp: "+244 931 243 054",
      email: "fernandolussath@gmail.com",
      moeda: "Kz (Kwanza angolano)",
      servicos: [
        "Restaurante (refeições no local)",
        "Take Away",
        "Entrega ao domicílio (taxa de 1000 Kz, apenas nas imediações da cidade)",
        "Espaço Recreação infantil com reserva de brinquedos",
        "Eventos e música ao vivo",
      ],
      pagamentos: [
        "Transferência bancária",
        "Multicaixa Express",
        "Pagamento por referência",
      ],
      como_reservar:
        "Escolher itens no site, finalizar no checkout e enviar o pedido com o comprovativo de pagamento pelo WhatsApp.",
      avisos,
    };

    const text = [
      `${info.nome}`,
      `Morada: ${info.morada}`,
      `WhatsApp: ${info.whatsapp} | Email: ${info.email}`,
      `Serviços: ${info.servicos.join("; ")}`,
      `Pagamentos: ${info.pagamentos.join("; ")}`,
      `Como reservar: ${info.como_reservar}`,
      avisos.length ? `Avisos: ${avisos.join(" | ")}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    return { content: [{ type: "text", text }], structuredContent: info };
  },
});
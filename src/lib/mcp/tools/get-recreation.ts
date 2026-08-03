import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { fetchRecreation } from "@/lib/sheets.server";

export default defineTool({
  name: "get_recreation",
  title: "Ver brinquedos do espaço recreação",
  description:
    "Lista os brinquedos e atrações do espaço de recreação infantil (comboios, carros, motas, insufláveis) com preço de reserva em Kwanzas (Kz).",
  inputSchema: {
    search: z.string().optional().describe("Texto a procurar no nome ou descrição do brinquedo."),
    onlyAvailable: z.boolean().optional().describe("Se verdadeiro, devolve apenas brinquedos disponíveis."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ search, onlyAvailable }) => {
    const norm = (v: string) =>
      v.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

    let items = await fetchRecreation();
    if (onlyAvailable) items = items.filter((i) => i.available);
    if (search) {
      const q = norm(search);
      items = items.filter((i) => norm(i.name).includes(q) || norm(i.description).includes(q));
    }

    const rows = items.map((i) => ({
      nome: i.name,
      categoria: i.category,
      descricao: i.description,
      preco_kz: i.price,
      disponivel: i.available,
    }));

    const text = rows.length
      ? rows.map((r) => `${r.nome} (${r.categoria}) — ${r.preco_kz} Kz${r.disponivel ? "" : " [indisponível]"}\n  ${r.descricao}`).join("\n")
      : "Nenhum brinquedo corresponde a esse filtro.";

    return { content: [{ type: "text", text }], structuredContent: { total: rows.length, itens: rows } };
  },
});
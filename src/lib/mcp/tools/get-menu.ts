import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { fetchMenuItems } from "@/lib/sheets.server";

export default defineTool({
  name: "get_menu",
  title: "Ver menu do restaurante",
  description:
    "Lista os pratos e bebidas do restaurante R Club Reencontro, com categoria, descrição e preço em Kwanzas (Kz). Pode filtrar por categoria ou por texto de pesquisa.",
  inputSchema: {
    category: z
      .string()
      .optional()
      .describe("Categoria a filtrar, por exemplo: Sopas, Pratos Principais, Petiscos, Bebidas, Sobremesas."),
    search: z.string().optional().describe("Texto a procurar no nome ou descrição do prato."),
    onlyAvailable: z.boolean().optional().describe("Se verdadeiro, devolve apenas itens disponíveis."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ category, search, onlyAvailable }) => {
    const norm = (v: string) =>
      v.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

    let items = await fetchMenuItems();
    if (onlyAvailable) items = items.filter((i) => i.available);
    if (category) items = items.filter((i) => norm(i.category) === norm(category));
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
      : "Nenhum item do menu corresponde a esse filtro.";

    return { content: [{ type: "text", text }], structuredContent: { total: rows.length, itens: rows } };
  },
});
import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { fetchEvents } from "@/lib/sheets.server";

export default defineTool({
  name: "get_events",
  title: "Ver eventos e agenda",
  description:
    "Lista os próximos eventos, noites temáticas e música ao vivo do R Club Reencontro, com data e hora.",
  inputSchema: {
    search: z.string().optional().describe("Texto a procurar no título ou descrição do evento."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ search }) => {
    const norm = (v: string) =>
      v.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

    let items = await fetchEvents();
    if (search) {
      const q = norm(search);
      items = items.filter((i) => norm(i.title).includes(q) || norm(i.description).includes(q));
    }

    const rows = items.map((i) => ({
      titulo: i.title,
      descricao: i.description,
      data: i.date,
      hora: i.time,
    }));

    const text = rows.length
      ? rows.map((r) => `${r.titulo} — ${r.data} às ${r.hora}\n  ${r.descricao}`).join("\n")
      : "Não há eventos agendados de momento.";

    return { content: [{ type: "text", text }], structuredContent: { total: rows.length, eventos: rows } };
  },
});
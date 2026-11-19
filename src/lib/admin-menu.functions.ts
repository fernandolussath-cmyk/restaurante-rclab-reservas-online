import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { adminWriteSheet } from "./admin.functions";

const GATEWAY = "https://connector-gateway.lovable.dev/google_sheets/v4";

export const adminWriteMenuSheet = createServerFn({ method: "POST" })
  .inputValidator(z.object({
    token: z.string().min(20),
    values: z.array(z.array(z.union([z.string(), z.number(), z.boolean()]))),
  }))
  .handler(async ({ data }) => {
    // Reuse the existing authenticated writer for columns A:F. This validates
    // the administrator session without copying or weakening its auth logic.
    const baseRows = data.values.map((row) => row.slice(0, 6));
    await adminWriteSheet({
      data: {
        token: data.token,
        range: "Menu!A2:F1000",
        values: baseRows,
      },
    });

    const spreadsheetId = process.env.MENU_SPREADSHEET_ID;
    const lovableKey = process.env.LOVABLE_API_KEY;
    const connectionKey = process.env.GOOGLE_SHEETS_API_KEY;
    if (!spreadsheetId || !lovableKey || !connectionKey) {
      throw new Error("A ligação ao Google Sheets não está completamente configurada para guardar os tamanhos das pizzas.");
    }

    const range = "Menu!G2:G1000";
    const url = `${GATEWAY}/spreadsheets/${spreadsheetId}/values/${encodeURIComponent(range)}?valueInputOption=USER_ENTERED`;
    const optionRows = data.values.map((row) => [String(row[6] ?? "[]")]);
    const response = await fetch(url, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${lovableKey}`,
        "X-Connection-Api-Key": connectionKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ range, majorDimension: "ROWS", values: optionRows }),
    });

    if (!response.ok) {
      console.error("[menu] price options write failed", response.status, await response.text());
      throw new Error("Os dados do menu foram guardados, mas não foi possível guardar os tamanhos e preços na coluna G.");
    }

    return { ok: true };
  });

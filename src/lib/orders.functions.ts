import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const GATEWAY = "https://connector-gateway.lovable.dev/google_sheets/v4";
const PEDIDOS_RANGE = "Pedidos!A2:K1000";
const ORDER_COLUMNS = 11;

function env(name: string) {
  const value = process.env[name];
  if (!value) throw new Error(`Configuração em falta: ${name}`);
  return value;
}

async function readRows(): Promise<string[][]> {
  const spreadsheetId = env("MENU_SPREADSHEET_ID");
  const url = `${GATEWAY}/spreadsheets/${spreadsheetId}/values/${PEDIDOS_RANGE}`;
  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${env("LOVABLE_API_KEY")}`,
      "X-Connection-Api-Key": env("GOOGLE_SHEETS_API_KEY"),
    },
  });
  if (!response.ok) {
    throw new Error("Não foi possível ler a folha Pedidos. Confirme se a folha existe no Google Sheets.");
  }
  const result = (await response.json()) as { values?: string[][] };
  return (result.values ?? [])
    .filter((row) => row[0]?.trim())
    .map((row) => Array.from({ length: ORDER_COLUMNS }, (_, index) => row[index] ?? ""));
}

async function writeRows(rows: string[][]) {
  if (rows.length > 999) throw new Error("A folha atingiu o limite de 999 pedidos nesta versão.");
  const spreadsheetId = env("MENU_SPREADSHEET_ID");
  const url = `${GATEWAY}/spreadsheets/${spreadsheetId}/values/${PEDIDOS_RANGE}?valueInputOption=USER_ENTERED`;
  const values = rows.map((row) => Array.from({ length: ORDER_COLUMNS }, (_, index) => row[index] ?? ""));
  const response = await fetch(url, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${env("LOVABLE_API_KEY")}`,
      "X-Connection-Api-Key": env("GOOGLE_SHEETS_API_KEY"),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ range: PEDIDOS_RANGE, majorDimension: "ROWS", values }),
  });
  if (!response.ok) throw new Error("Não foi possível guardar os pedidos no Google Sheets.");
}

const siteOrderSchema = z.object({
  number: z.string().min(5).max(40),
  createdAt: z.string().min(10).max(40),
  name: z.string().trim().min(2).max(80),
  phone: z.string().trim().min(6).max(25),
  type: z.enum(["Restaurante", "Take Away", "Recreação", "Entrega ao Domicílio"]),
  total: z.number().finite().positive().max(100000000),
  items: z.string().min(2).max(12000),
  notes: z.string().max(1000).optional(),
  address: z.string().max(500).optional(),
});

export const createSiteOrder = createServerFn({ method: "POST" })
  .inputValidator(siteOrderSchema)
  .handler(async ({ data }) => {
    const rows = await readRows();
    if (rows.some((row) => row[0] === data.number)) return { ok: true, duplicate: true };
    rows.push([
      data.number,
      data.createdAt,
      data.name,
      data.phone,
      data.type,
      String(data.total),
      "Recebido",
      "Website",
      data.items,
      data.notes ?? "",
      data.address ?? "",
    ]);
    await writeRows(rows);
    return { ok: true, duplicate: false };
  });

const adminAuth = z.object({ token: z.string().min(20) });

export const getAdminOrders = createServerFn({ method: "POST" })
  .inputValidator(adminAuth)
  .handler(async ({ data }) => {
    const { verifyAdminSession } = await import("./admin.functions");
    if (!(await verifyAdminSession(data.token))) throw new Error("Sessão administrativa inválida ou expirada.");
    return readRows();
  });

export const updateAdminOrders = createServerFn({ method: "POST" })
  .inputValidator(z.object({
    token: z.string().min(20),
    rows: z.array(z.array(z.string().max(12000))).max(999),
  }))
  .handler(async ({ data }) => {
    const { verifyAdminSession } = await import("./admin.functions");
    if (!(await verifyAdminSession(data.token))) throw new Error("Sessão administrativa inválida ou expirada.");
    await writeRows(data.rows);
    return { ok: true };
  });

export const createWhatsAppOrder = createServerFn({ method: "POST" })
  .inputValidator(z.object({
    token: z.string().min(20),
    name: z.string().trim().min(2).max(80),
    phone: z.string().trim().min(6).max(25),
    type: z.enum(["Restaurante", "Take Away", "Recreação", "Entrega ao Domicílio"]),
    total: z.number().finite().positive().max(100000000),
    description: z.string().trim().min(2).max(3000),
    notes: z.string().max(1000).optional(),
  }))
  .handler(async ({ data }) => {
    const { verifyAdminSession } = await import("./admin.functions");
    if (!(await verifyAdminSession(data.token))) throw new Error("Sessão administrativa inválida ou expirada.");
    const rows = await readRows();
    if (rows.length >= 999) throw new Error("A folha atingiu o limite de pedidos.");
    const now = new Date();
    const orderNumber = `RC-WA-${now.toISOString().slice(0, 10).replace(/-/g, "")}-${crypto.randomUUID().slice(0, 6).toUpperCase()}`;
    const items = JSON.stringify([{ name: data.description, quantity: 1, price: data.total }]);
    rows.push([
      orderNumber,
      now.toISOString(),
      data.name,
      data.phone,
      data.type,
      String(data.total),
      "Recebido",
      "WhatsApp",
      items,
      data.notes ?? "",
      "",
    ]);
    await writeRows(rows);
    return { ok: true, number: orderNumber };
  });

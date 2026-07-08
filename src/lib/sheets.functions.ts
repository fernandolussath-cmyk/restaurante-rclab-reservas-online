import { createServerFn } from "@tanstack/react-start";
import type { MenuItem, EventItem, Announcement, RecreationItem } from "./sheets-types";
import { SEED_ANNOUNCEMENTS, SEED_EVENTS, SEED_MENU, SEED_RECREATION } from "./seed-data";

const GATEWAY = "https://connector-gateway.lovable.dev/google_sheets/v4";

async function readRange(spreadsheetId: string, range: string): Promise<string[][]> {
  const lovableKey = process.env.LOVABLE_API_KEY;
  const connKey = process.env.GOOGLE_SHEETS_API_KEY;
  if (!lovableKey || !connKey) throw new Error("Sheets keys missing");
  const url = `${GATEWAY}/spreadsheets/${spreadsheetId}/values/${range}`;
  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${lovableKey}`,
      "X-Connection-Api-Key": connKey,
    },
  });
  if (!res.ok) throw new Error(`Sheets ${range} ${res.status}`);
  const json = (await res.json()) as { values?: string[][] };
  return json.values ?? [];
}

function parseBool(v: string | undefined) {
  if (!v) return true;
  const s = v.trim().toLowerCase();
  return !["false", "não", "nao", "no", "0"].includes(s);
}

function parseNum(v: string | undefined) {
  if (!v) return 0;
  const cleaned = v.replace(/[^\d.,-]/g, "").replace(/\.(?=\d{3}(\D|$))/g, "").replace(",", ".");
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : 0;
}

export const getMenuItems = createServerFn({ method: "GET" }).handler(async (): Promise<MenuItem[]> => {
  const id = process.env.MENU_SPREADSHEET_ID;
  if (!id) return SEED_MENU;
  try {
    const rows = await readRange(id, "Menu!A2:F1000");
    if (!rows.length) return SEED_MENU;
    return rows
      .filter((r) => r[0])
      .map((r, i): MenuItem => ({
        id: `s${i}`,
        name: r[0] ?? "",
        description: r[1] ?? "",
        category: r[2] ?? "Pratos Principais",
        price: parseNum(r[3]),
        image: r[4] ?? "",
        available: parseBool(r[5]),
      }));
  } catch (e) {
    console.error("[menu] fallback to seed:", e);
    return SEED_MENU;
  }
});

export const getEvents = createServerFn({ method: "GET" }).handler(async (): Promise<EventItem[]> => {
  const id = process.env.MENU_SPREADSHEET_ID;
  if (!id) return SEED_EVENTS;
  try {
    const rows = await readRange(id, "Eventos!A2:E1000");
    if (!rows.length) return SEED_EVENTS;
    return rows
      .filter((r) => r[0])
      .map((r, i): EventItem => ({
        id: `e${i}`,
        title: r[0] ?? "",
        description: r[1] ?? "",
        image: r[2] ?? "",
        date: r[3] ?? "",
        time: r[4] ?? "",
      }));
  } catch (e) {
    console.error("[events] fallback to seed:", e);
    return SEED_EVENTS;
  }
});

export const getAnnouncements = createServerFn({ method: "GET" }).handler(async (): Promise<Announcement[]> => {
  const id = process.env.MENU_SPREADSHEET_ID;
  if (!id) return SEED_ANNOUNCEMENTS;
  try {
    const rows = await readRange(id, "Anuncios!A2:C1000");
    if (!rows.length) return SEED_ANNOUNCEMENTS;
    return rows
      .filter((r) => r[0])
      .map((r): Announcement => ({
        text: r[0] ?? "",
        icon: r[1] ?? "✨",
        active: parseBool(r[2]),
      }))
      .filter((a) => a.active);
  } catch (e) {
    console.error("[ann] fallback to seed:", e);
    return SEED_ANNOUNCEMENTS;
  }
});

export const getRecreation = createServerFn({ method: "GET" }).handler(async (): Promise<RecreationItem[]> => {
  const id = process.env.MENU_SPREADSHEET_ID;
  if (!id) return SEED_RECREATION;
  try {
    const rows = await readRange(id, "Recreacao!A2:F1000");
    if (!rows.length) return SEED_RECREATION;
    return rows
      .filter((r) => r[0])
      .map((r, i): RecreationItem => ({
        id: `r${i}`,
        name: r[0] ?? "",
        description: r[1] ?? "",
        category: r[2] ?? "Outros",
        price: parseNum(r[3]),
        image: r[4] ?? "",
        available: parseBool(r[5]),
      }));
  } catch (e) {
    console.error("[recreation] fallback to seed:", e);
    return SEED_RECREATION;
  }
});
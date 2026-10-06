import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const GATEWAY = "https://connector-gateway.lovable.dev/google_sheets/v4";

function env(name: string) {
  const value = process.env[name];
  if (!value) throw new Error(`Configuração em falta: ${name}`);
  return value;
}

function base64url(input: Uint8Array | string) {
  const bytes = typeof input === "string" ? new TextEncoder().encode(input) : input;
  let binary = "";
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(binary)
    .replace(/\\+/g, "-")
    .replace(/\\//g, "_")
    .replace(/=+$/g, "");
}

function fromBase64url(value: string) {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - (value.length % 4)) % 4);
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

async function sign(value: string, secret: string) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  return base64url(new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value))));
}

async function createSession(email: string) {
  const payload = base64url(JSON.stringify({ email, exp: Date.now() + 1000 * 60 * 60 * 8 }));
  const signature = await sign(payload, env("RCLUB_ADMIN_SECRET"));
  return `${payload}.${signature}`;
}

async function verifySession(token: string) {
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return false;
  const expected = await sign(payload, env("RCLUB_ADMIN_SECRET"));
  if (signature !== expected) return false;
  try {
    const data = JSON.parse(fromBase64url(payload)) as { email?: string; exp?: number };
    return data.email === env("RCLUB_ADMIN_EMAIL") && !!data.exp && data.exp > Date.now();
  } catch {
    return false;
  }
}

export const adminLogin = createServerFn({ method: "POST" })
  .inputValidator(z.object({ email: z.string().email(), password: z.string().min(1) }))
  .handler(async ({ data }) => {
    const valid = data.email.toLowerCase() === env("RCLUB_ADMIN_EMAIL").toLowerCase() && data.password === env("RCLUB_ADMIN_PASSWORD");
    if (!valid) throw new Error("Credenciais inválidas");
    return { token: await createSession(data.email.toLowerCase()) };
  });

export const adminWriteSheet = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      token: z.string().min(20),
      range: z.enum(["Menu!A2:F1000", "Eventos!A2:E1000", "Anuncios!A2:C1000", "Recreacao!A2:F1000"]),
      values: z.array(z.array(z.union([z.string(), z.number(), z.boolean()]))),
    }),
  )
  .handler(async ({ data }) => {
    if (!(await verifySession(data.token))) throw new Error("Sessão administrativa inválida ou expirada");

    const spreadsheetId = env("MENU_SPREADSHEET_ID");
    const url = `${GATEWAY}/spreadsheets/${spreadsheetId}/values/${encodeURIComponent(data.range)}?valueInputOption=USER_ENTERED`;
    const res = await fetch(url, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${env("LOVABLE_API_KEY")}`,
        "X-Connection-Api-Key": env("GOOGLE_SHEETS_API_KEY"),
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ range: data.range, majorDimension: "ROWS", values: data.values }),
    });
    if (!res.ok) throw new Error(`Não foi possível guardar as alterações (${res.status})`);
    return { ok: true };
  });

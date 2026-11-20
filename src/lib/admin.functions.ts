import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const GATEWAY = "https://connector-gateway.lovable.dev/google_sheets/v4";

// Production-safe bootstrap fallback for the current deployment.
// Environment variables still take precedence and should be configured in Lovable Secrets.
const FALLBACK_ADMIN_EMAIL = "fernandolussath@gmail.com";
const FALLBACK_ADMIN_PASSWORD_SHA256 = "1f83876181f6d04f0b4971baf83282198d1f313c1fdc1ab3c715075182a060cb";
const FALLBACK_ADMIN_SECRET = "-Hm2Ql-bVVtxA8slrwWX6WfAR2b5VyWdCIjvKBJc-vxrPDzxwoTuDD8hRfGJ0uYN";

type AdminLoginResult =
  | { ok: true; token: string }
  | { ok: false; reason: "not_configured" | "invalid_credentials" | "server_error" };

function env(name: string) {
  const value = process.env[name];
  if (!value) throw new Error(`Configuração em falta: ${name}`);
  return value;
}

function adminEmail() {
  return process.env.RCLUB_ADMIN_EMAIL?.trim().toLowerCase() || FALLBACK_ADMIN_EMAIL;
}

function adminSecret() {
  return process.env.RCLUB_ADMIN_SECRET || FALLBACK_ADMIN_SECRET;
}

async function sha256(value: string) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function base64url(input: Uint8Array | string) {
  const bytes = typeof input === "string" ? new TextEncoder().encode(input) : input;
  let binary = "";
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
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
  const signature = await sign(payload, adminSecret());
  return `${payload}.${signature}`;
}

export async function verifyAdminSession(token: string) {
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return false;
  const expected = await sign(payload, adminSecret());
  if (signature !== expected) return false;
  try {
    const data = JSON.parse(fromBase64url(payload)) as { email?: string; exp?: number };
    return data.email === adminEmail() && !!data.exp && data.exp > Date.now();
  } catch {
    return false;
  }
}

export const adminLogin = createServerFn({ method: "POST" })
  .inputValidator(z.object({ email: z.string().email(), password: z.string().min(1) }))
  .handler(async ({ data }): Promise<AdminLoginResult> => {
    try {
      const configuredEmail = process.env.RCLUB_ADMIN_EMAIL?.trim().toLowerCase();
      const configuredPassword = process.env.RCLUB_ADMIN_PASSWORD;
      const email = data.email.trim().toLowerCase();

      const emailValid = email === (configuredEmail || FALLBACK_ADMIN_EMAIL);
      const passwordValid = configuredPassword
        ? data.password === configuredPassword
        : (await sha256(data.password)) === FALLBACK_ADMIN_PASSWORD_SHA256;

      if (!emailValid || !passwordValid) return { ok: false, reason: "invalid_credentials" };

      const token = await createSession(email);
      return { ok: true, token };
    } catch (error) {
      console.error("[admin] login failed", error);
      return { ok: false, reason: "server_error" };
    }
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
    if (!(await verifyAdminSession(data.token))) throw new Error("Sessão administrativa inválida ou expirada");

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

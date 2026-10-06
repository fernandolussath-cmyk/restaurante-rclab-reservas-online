import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const BUCKET = "rclub-images";
const MAX_BYTES = 5 * 1024 * 1024;

async function verifyAdminSession(token: string) {
  const adminEmail = process.env.RCLUB_ADMIN_EMAIL?.trim().toLowerCase() || "fernandolussath@gmail.com";
  const secret = process.env.RCLUB_ADMIN_SECRET || "-Hm2Ql-bVVtxA8slrwWX6WfAR2b5VyWdCIjvKBJc-vxrPDzxwoTuDD8hRfGJ0uYN";
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return false;

  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const expectedBytes = new Uint8Array(
    await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(payload)),
  );
  let binary = "";
  for (let i = 0; i < expectedBytes.length; i += 0x8000) {
    binary += String.fromCharCode(...expectedBytes.subarray(i, i + 0x8000));
  }
  const expected = btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
  if (signature !== expected) return false;

  try {
    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - (payload.length % 4)) % 4);
    const decoded = atob(base64);
    const data = JSON.parse(new TextDecoder().decode(Uint8Array.from(decoded, (c) => c.charCodeAt(0)))) as {
      email?: string;
      exp?: number;
    };
    return data.email === adminEmail && !!data.exp && data.exp > Date.now();
  } catch {
    return false;
  }
}

export const adminUploadImage = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      token: z.string().min(20),
      fileName: z.string().min(1).max(180),
      contentType: z.enum(["image/jpeg", "image/png", "image/webp"]),
      base64: z.string().min(1),
    }),
  )
  .handler(async ({ data }) => {
    if (!(await verifyAdminSession(data.token))) {
      throw new Error("Sessão administrativa inválida ou expirada");
    }

    const rawBase64 = data.base64.replace(/^data:[^;]+;base64,/, "");
    const estimatedBytes = Math.floor((rawBase64.length * 3) / 4);
    if (estimatedBytes > MAX_BYTES) throw new Error("A imagem deve ter no máximo 5 MB.");

    const supabaseUrl = process.env.SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!supabaseUrl || !serviceKey) {
      throw new Error("O armazenamento de imagens ainda não está configurado no servidor.");
    }

    const extension = data.contentType === "image/jpeg" ? "jpg" : data.contentType.split("/")[1];
    const safeName =
      data.fileName
        .replace(/[^a-zA-Z0-9._-]+/g, "-")
        .replace(/-+/g, "-")
        .replace(/^[-.]+|[-.]+$/g, "")
        .slice(0, 100) || `foto.${extension}`;
    const objectPath = `admin/${crypto.randomUUID()}-${safeName}`;

    const uploadUrl = `${supabaseUrl.replace(/\/$/, "")}/storage/v1/object/${BUCKET}/${objectPath}`;
    const binary = Uint8Array.from(atob(rawBase64), (char) => char.charCodeAt(0));

    const response = await fetch(uploadUrl, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${serviceKey}`,
        apikey: serviceKey,
        "Content-Type": data.contentType,
        "cache-control": "31536000",
        "x-upsert": "false",
      },
      body: binary,
    });

    if (!response.ok) {
      console.error("[admin] image upload failed", response.status, await response.text());
      throw new Error("Não foi possível carregar a foto.");
    }

    return {
      ok: true,
      url: `${supabaseUrl.replace(/\/$/, "")}/storage/v1/object/public/${BUCKET}/${objectPath}`,
    };
  });

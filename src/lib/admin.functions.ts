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

export function env(name: string) {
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

export async function verifySession(token: string) {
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

const orderSchema = z.object({
  orderNumber:z.string().min(5).max(40), name:z.string().max(80).optional().or(z.literal("")), phone:z.string().max(30).optional().or(z.literal("")),
  email:z.string().max(120).optional().or(z.literal("")), type:z.string().max(40), date:z.string().max(20).optional().or(z.literal("")), time:z.string().max(20).optional().or(z.literal("")),
  address:z.string().max(200).optional(), location:z.string().max(300).optional(), notes:z.string().max(500).optional(),
  items:z.string().max(3000), subtotal:z.number().nonnegative(), fee:z.number().nonnegative(), total:z.number().nonnegative(), status:z.string().max(40).optional(),
  origin:z.enum(["Interno","Externo"]).default("Externo"), tableNumber:z.string().max(20).optional().or(z.literal("")), serviceMode:z.string().max(40).optional().or(z.literal(""))
});
async function sheetRequest(range:string,method:string,body?:unknown){
 const id=env("MENU_SPREADSHEET_ID"), url=`${GATEWAY}/spreadsheets/${id}/values/${range}`;
 const suffix=method==="POST"?":append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS":method==="PUT"?"?valueInputOption=USER_ENTERED":"";
 return fetch(url+suffix,{method,headers:{Authorization:`Bearer ${env("LOVABLE_API_KEY")}`,"X-Connection-Api-Key":env("GOOGLE_SHEETS_API_KEY"),"Content-Type":"application/json"},...(body?{body:JSON.stringify(body)}:{})});
}
export const submitOrder = createServerFn({method:"POST"}).inputValidator(orderSchema).handler(async({data})=>{
 const values=[data.orderNumber,data.name||"",data.phone||"",data.email||"",data.type,data.date||"",data.time||"",data.address||"",data.location||"",data.notes||"",data.items,data.subtotal,data.fee,data.total,data.status||"Recebido",new Date().toISOString(),data.origin,data.tableNumber||"",data.serviceMode||""];
 // Read and write to a concrete row instead of using the connector :append endpoint.
 const current=await sheetRequest("Orders!A1:S1000","GET");
 if(!current.ok){const details=await current.text().catch(()=>"");throw new Error("Não foi possível consultar a folha Orders (HTTP "+current.status+"): "+details.slice(0,240));}
 const json=await current.json() as {values?:string[][]};
 const rows=json.values||[];
 const lastIndex=rows.reduce((last,row,index)=>row.some(cell=>String(cell??"").trim()!=="")?index:last,-1);
 const rowNumber=lastIndex+2;
 const range="Orders!A"+rowNumber+":S"+rowNumber;
 const saved=await sheetRequest(range,"PUT",{range,majorDimension:"ROWS",values:[values]});
 if(!saved.ok){const details=await saved.text().catch(()=>"");console.error("[orders] write failed",saved.status,details.slice(0,500));throw new Error("A folha Orders rejeitou a gravação (HTTP "+saved.status+"): "+details.slice(0,240));}
 return {ok:true,row:rowNumber};
});
export const adminGetOrders=createServerFn({method:"POST"}).inputValidator(z.object({token:z.string().min(20)})).handler(async({data})=>{
 if(!(await verifySession(data.token)))throw new Error("Sessão administrativa inválida ou expirada");
 const res=await fetch(`${GATEWAY}/spreadsheets/${env("MENU_SPREADSHEET_ID")}/values/Orders!A1:S1000`,{headers:{Authorization:`Bearer ${env("LOVABLE_API_KEY")}`,"X-Connection-Api-Key":env("GOOGLE_SHEETS_API_KEY")}});
 if(!res.ok){const details=await res.text().catch(()=>"");throw new Error("Não foi possível carregar pedidos (HTTP "+res.status+"): "+details.slice(0,240));}
 const json=await res.json() as {values?:string[][]};return json.values||[];
});
export const adminUpdateOrderStatus=createServerFn({method:"POST"}).inputValidator(z.object({token:z.string().min(20),row:z.number().int().min(1),status:z.enum(["Recebido","Em preparação","Pronto","Entregue","Cancelado"])})).handler(async({data})=>{
 if(!(await verifySession(data.token)))throw new Error("Sessão administrativa inválida ou expirada");
 const range=`Orders!O${data.row}:O${data.row}`;
 const res=await sheetRequest(range,"PUT",{range,majorDimension:"ROWS",values:[[data.status]]});
 if(!res.ok)throw new Error("Não foi possível actualizar o estado do pedido.");
 return {ok:true};
});

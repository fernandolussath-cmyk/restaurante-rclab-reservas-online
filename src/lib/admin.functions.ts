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
 const suffix=method==="POST"?":append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS&includeValuesInResponse=true":method==="PUT"?"?valueInputOption=USER_ENTERED":"";
 return fetch(url+suffix,{method,headers:{Authorization:`Bearer ${env("LOVABLE_API_KEY")}`,"X-Connection-Api-Key":env("GOOGLE_SHEETS_API_KEY"),"Content-Type":"application/json"},...(body?{body:JSON.stringify(body)}:{})});
}

const ORDER_HEADERS = [
 "Nº Pedido","Nome","Telefone","Email","Tipo","Data","Hora","Endereço",
 "Localização","Observações","Itens","Subtotal","Taxa","Total","Estado",
 "Criado em","Origem","Mesa","Modalidade","Pagamento","Data do pagamento"
];

type OrdersSheetInfo = { properties?: { sheetId?: number; title?: string } };
type SpreadsheetInfo = { sheets?: OrdersSheetInfo[] };

async function ordersSpreadsheetInfo():Promise<SpreadsheetInfo>{
 const id=env("MENU_SPREADSHEET_ID");
 const res=await fetch(`${GATEWAY}/spreadsheets/${id}`,{
  headers:{Authorization:`Bearer ${env("LOVABLE_API_KEY")}`,"X-Connection-Api-Key":env("GOOGLE_SHEETS_API_KEY")}
 });
 if(!res.ok){const details=await res.text().catch(()=>"");throw new Error("Não foi possível verificar a planilha de pedidos (HTTP "+res.status+"): "+details.slice(0,400));}
 return await res.json() as SpreadsheetInfo;
}

async function ordersBatchUpdate(requests:unknown[]){
 const id=env("MENU_SPREADSHEET_ID");
 return fetch(`${GATEWAY}/spreadsheets/${id}:batchUpdate`,{
  method:"POST",
  headers:{Authorization:`Bearer ${env("LOVABLE_API_KEY")}`,"X-Connection-Api-Key":env("GOOGLE_SHEETS_API_KEY"),"Content-Type":"application/json"},
  body:JSON.stringify({requests})
 });
}

async function ensureOrdersSheetInternal(){
 let info=await ordersSpreadsheetInfo();
 let sheet=info.sheets?.find(item=>item.properties?.title==="Orders");
 if(!sheet){
  const created=await ordersBatchUpdate([{addSheet:{properties:{title:"Orders"}}}]);
  if(!created.ok){
   // Another request may have created the tab at the same time. Recheck before failing.
   info=await ordersSpreadsheetInfo();
   sheet=info.sheets?.find(item=>item.properties?.title==="Orders");
   if(!sheet){const details=await created.text().catch(()=>"");throw new Error("Não foi possível criar automaticamente a aba Orders (HTTP "+created.status+"): "+details.slice(0,400));}
  }else{
   info=await ordersSpreadsheetInfo();
   sheet=info.sheets?.find(item=>item.properties?.title==="Orders");
  }
 }
 if(!sheet || sheet.properties?.sheetId==null)throw new Error("A aba Orders não foi encontrada na planilha depois da verificação.");
 const headerRead=await sheetRequest("Orders!A1:U1","GET");
 if(!headerRead.ok){const details=await headerRead.text().catch(()=>"");throw new Error("Não foi possível verificar os cabeçalhos de Orders (HTTP "+headerRead.status+"): "+details.slice(0,400));}
 const headerJson=await headerRead.json() as {values?:string[][]};
 const firstRow=headerJson.values?.[0]||[];
 const firstCell=String(firstRow[0]??"").trim().toLowerCase();
 const secondCell=String(firstRow[1]??"").trim().toLowerCase();
 const hasHeader=/(pedido|order|numero|número|nº)/.test(firstCell)&&/(nome|name|cliente)/.test(secondCell);
 if(!hasHeader){
  if(firstRow.some(cell=>String(cell??"").trim()!=="")){
   // Preserve older orders that may already occupy row 1 by inserting a header row above them.
   const inserted=await ordersBatchUpdate([{insertDimension:{range:{sheetId:sheet.properties.sheetId,dimension:"ROWS",startIndex:0,endIndex:1},inheritFromBefore:false}}]);
   if(!inserted.ok){const details=await inserted.text().catch(()=>"");throw new Error("Não foi possível preparar a primeira linha da folha Orders (HTTP "+inserted.status+"): "+details.slice(0,400));}
  }
  const range="Orders!A1:U1";
  const headerSaved=await sheetRequest(range,"PUT",{range,majorDimension:"ROWS",values:[ORDER_HEADERS]});
  if(!headerSaved.ok){const details=await headerSaved.text().catch(()=>"");throw new Error("Não foi possível criar os cabeçalhos da folha Orders (HTTP "+headerSaved.status+"): "+details.slice(0,400));}
 }
 // Ensure payment columns exist even when the Orders tab already had its original A:S header.
 const paymentHeadersRange="Orders!T1:U1";
 const paymentHeaders=await sheetRequest(paymentHeadersRange,"PUT",{range:paymentHeadersRange,majorDimension:"ROWS",values:[["Pagamento","Data do pagamento"]]});
 if(!paymentHeaders.ok){const details=await paymentHeaders.text().catch(()=>"");throw new Error("Não foi possível preparar as colunas de pagamento (HTTP "+paymentHeaders.status+"): "+details.slice(0,400));}
}

let ordersSheetReady:Promise<void>|undefined;
function ensureOrdersSheet(){
 if(!ordersSheetReady){
  ordersSheetReady=ensureOrdersSheetInternal().catch(error=>{ordersSheetReady=undefined;throw error;});
 }
 return ordersSheetReady;
}

export const submitOrder = createServerFn({method:"POST"}).inputValidator(orderSchema).handler(async({data})=>{
 await ensureOrdersSheet();
 const values=[data.orderNumber,data.name||"",data.phone||"",data.email||"",data.type,data.date||"",data.time||"",data.address||"",data.location||"",data.notes||"",data.items,data.subtotal,data.fee,data.total,data.status||"Recebido",new Date().toISOString(),data.origin,data.tableNumber||"",data.serviceMode||""];
 // Append is atomic at the Sheets API level and avoids two customers writing over the same calculated row.
 const range="Orders!A:S";
 const saved=await sheetRequest(range,"POST",{range,majorDimension:"ROWS",values:[values]});
 if(!saved.ok){const details=await saved.text().catch(()=>"");console.error("[orders] append failed",saved.status,details.slice(0,600));throw new Error("O Google Sheets não aceitou o pedido (HTTP "+saved.status+"): "+details.slice(0,400));}
 const result=await saved.json().catch(()=>null) as {updates?:{updatedRows?:number;updatedRange?:string}}|null;
 const updatedRows=Number(result?.updates?.updatedRows||0);
 if(updatedRows<1)throw new Error("O Google Sheets respondeu sem confirmar que a linha do pedido foi gravada. Não volte a enviar sem verificar a lista de pedidos.");
 const rowMatch=String(result?.updates?.updatedRange||"").match(/![A-Z]+(\d+)/);
 return {ok:true,row:rowMatch?Number(rowMatch[1]):0,orderNumber:data.orderNumber};
});

export const adminGetOrders=createServerFn({method:"POST"}).inputValidator(z.object({token:z.string().min(20)})).handler(async({data})=>{
 if(!(await verifySession(data.token)))throw new Error("Sessão administrativa inválida ou expirada");
 await ensureOrdersSheet();
 const res=await sheetRequest("Orders!A1:U1000","GET");
 if(!res.ok){const details=await res.text().catch(()=>"");throw new Error("Não foi possível carregar pedidos (HTTP "+res.status+"): "+details.slice(0,400));}
 const json=await res.json() as {values?:string[][]};return json.values||[];
});

export const adminMarkOrderPaid=createServerFn({method:"POST"}).inputValidator(z.object({token:z.string().min(20),row:z.number().int().min(2)})).handler(async({data})=>{
 if(!(await verifySession(data.token)))throw new Error("Sessão administrativa inválida ou expirada");
 await ensureOrdersSheet();
 const paidRange=`Orders!T${data.row}:U${data.row}`;
 const now=new Date().toISOString();
 const res=await sheetRequest(paidRange,"PUT",{range:paidRange,majorDimension:"ROWS",values:[["Pago",now]]});
 if(!res.ok){const details=await res.text().catch(()=>"");throw new Error("Não foi possível registar o pagamento (HTTP "+res.status+"): "+details.slice(0,400));}
 return {ok:true,paidAt:now};
});

export const adminUpdateOrderStatus=createServerFn({method:"POST"}).inputValidator(z.object({token:z.string().min(20),row:z.number().int().min(1),status:z.enum(["Recebido","Em preparação","Pronto","Entregue","Cancelado"])})).handler(async({data})=>{
 if(!(await verifySession(data.token)))throw new Error("Sessão administrativa inválida ou expirada");
 await ensureOrdersSheet();
 const range=`Orders!O${data.row}:O${data.row}`;
 const res=await sheetRequest(range,"PUT",{range,majorDimension:"ROWS",values:[[data.status]]});
 if(!res.ok){const details=await res.text().catch(()=>"");throw new Error("Não foi possível actualizar o estado do pedido (HTTP "+res.status+"): "+details.slice(0,400));}
 return {ok:true};
});


const adminModuleSchema=z.enum(["team","coupons","plans","account","settings","cashClosings"]);
type AdminModule=z.infer<typeof adminModuleSchema>;
const ADMIN_MODULES:Record<AdminModule,{sheet:string;headers:string[]}> = {
 team:{sheet:"Equipe",headers:["Nome","Função","Telefone","Email","Turno","Estado"]},
 coupons:{sheet:"Cupons",headers:["Código","Tipo de desconto","Valor","Validade","Limite de usos","Usos","Estado"]},
 plans:{sheet:"Planos",headers:["Plano","Descrição","Preço (Kz)","Duração","Estado"]},
 account:{sheet:"ContaCorrente",headers:["Data","Movimento","Descrição","Referência","Valor (Kz)","Estado"]},
 settings:{sheet:"Configuracoes",headers:["Parâmetro","Valor","Descrição"]},
 cashClosings:{sheet:"FechoCaixa",headers:["Fechado em","Pedidos pagos","Vendas (Kz)","Entradas extras (Kz)","Saídas (Kz)","Saldo final (Kz)","Observações"]},
};
function sheetColumn(index:number){
 let value=index+1, column="";
 while(value>0){const remainder=(value-1)%26;column=String.fromCharCode(65+remainder)+column;value=Math.floor((value-1)/26);}
 return column;
}
async function ensureAdminModuleSheet(module:AdminModule){
 const definition=ADMIN_MODULES[module];
 const info=await ordersSpreadsheetInfo();
 let sheet=info.sheets?.find(item=>item.properties?.title===definition.sheet);
 if(!sheet){
  const created=await ordersBatchUpdate([{addSheet:{properties:{title:definition.sheet}}}]);
  if(!created.ok){
   const latest=await ordersSpreadsheetInfo();
   sheet=latest.sheets?.find(item=>item.properties?.title===definition.sheet);
   if(!sheet){const details=await created.text().catch(()=>"");throw new Error("Não foi possível criar a folha "+definition.sheet+" (HTTP "+created.status+"): "+details.slice(0,300));}
  }
 }
 const end=sheetColumn(definition.headers.length-1);
 const headerRange=definition.sheet+"!A1:"+end+"1";
 const headerResponse=await sheetRequest(headerRange,"GET");
 if(!headerResponse.ok)throw new Error("Não foi possível ler a folha "+definition.sheet);
 const headerJson=await headerResponse.json() as {values?:string[][]};
 if(!(headerJson.values?.[0]||[]).some(value=>String(value??"").trim())){
  const saved=await sheetRequest(headerRange,"PUT",{range:headerRange,majorDimension:"ROWS",values:[definition.headers]});
  if(!saved.ok)throw new Error("Não foi possível preparar os cabeçalhos de "+definition.sheet);
 }
}
export const adminGetModuleRows=createServerFn({method:"POST"}).inputValidator(z.object({token:z.string().min(20),module:adminModuleSchema})).handler(async({data})=>{
 if(!(await verifySession(data.token)))throw new Error("Sessão administrativa inválida ou expirada");
 await ensureAdminModuleSheet(data.module);
 const definition=ADMIN_MODULES[data.module], end=sheetColumn(definition.headers.length-1);
 const range=definition.sheet+"!A2:"+end+"1000";
 const response=await sheetRequest(range,"GET");
 if(!response.ok){const details=await response.text().catch(()=>"");throw new Error("Não foi possível carregar "+definition.sheet+" (HTTP "+response.status+"): "+details.slice(0,300));}
 const json=await response.json() as {values?:string[][]};
 return json.values||[];
});
export const adminSaveModuleRows=createServerFn({method:"POST"}).inputValidator(z.object({
 token:z.string().min(20),module:adminModuleSchema,
 values:z.array(z.array(z.union([z.string(),z.number(),z.boolean()]))).max(999),
})).handler(async({data})=>{
 if(!(await verifySession(data.token)))throw new Error("Sessão administrativa inválida ou expirada");
 await ensureAdminModuleSheet(data.module);
 const definition=ADMIN_MODULES[data.module], width=definition.headers.length, end=sheetColumn(width-1);
 const values=data.values.slice(0,999).map(row=>Array.from({length:width},(_,index)=>row[index]??""));
 while(values.length<999)values.push(Array.from({length:width},()=>""));
 const range=definition.sheet+"!A2:"+end+"1000";
 const response=await sheetRequest(range,"PUT",{range,majorDimension:"ROWS",values});
 if(!response.ok){const details=await response.text().catch(()=>"");throw new Error("Não foi possível guardar "+definition.sheet+" (HTTP "+response.status+"): "+details.slice(0,300));}
 return {ok:true,rows:data.values.length};
});

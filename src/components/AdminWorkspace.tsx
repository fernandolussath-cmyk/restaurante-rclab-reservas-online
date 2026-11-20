import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { adminGetModuleRows, adminSaveModuleRows } from "@/lib/admin.functions";
import { MENU_CATEGORIES, type MenuItem } from "@/lib/sheets-types";

type OrderEntry = { r: string[]; row: number };
type ModuleKey = "team" | "coupons" | "plans" | "account" | "settings" | "cashClosings";
type EditableModuleKey = Exclude<ModuleKey, "cashClosings">;
type Column = { label: string; type?: "text" | "number" | "date" | "select"; options?: string[] };
type Props = {
  tab: string;
  token: string;
  orders: OrderEntry[];
  menuRows: MenuItem[];
  onNavigate: (tab: "pedidos" | "produtos" | "menu" | "financas" | "conta") => void;
};

const moduleForTab: Partial<Record<string, EditableModuleKey>> = {
  equipa: "team", cupons: "coupons", planos: "plans", conta: "account", configuracoes: "settings",
};

const moduleColumns: Record<Exclude<ModuleKey, "cashClosings">, Column[]> = {
  team: [
    { label: "Nome" }, { label: "Função" }, { label: "Telefone" }, { label: "Email" },
    { label: "Turno" }, { label: "Estado", type: "select", options: ["Ativo", "Inativo", "Férias"] },
  ],
  coupons: [
    { label: "Código" }, { label: "Desconto", type: "select", options: ["Percentagem", "Valor fixo"] },
    { label: "Valor", type: "number" }, { label: "Validade", type: "date" },
    { label: "Limite de usos", type: "number" }, { label: "Usos", type: "number" },
    { label: "Estado", type: "select", options: ["Ativo", "Pausado", "Expirado"] },
  ],
  plans: [
    { label: "Plano" }, { label: "Descrição" }, { label: "Preço (Kz)", type: "number" },
    { label: "Duração" }, { label: "Estado", type: "select", options: ["Ativo", "Inativo"] },
  ],
  account: [
    { label: "Data", type: "date" }, { label: "Movimento", type: "select", options: ["Entrada", "Saída"] },
    { label: "Descrição" }, { label: "Referência" }, { label: "Valor (Kz)", type: "number" },
    { label: "Estado", type: "select", options: ["Confirmado", "Pendente"] },
  ],
  settings: [{ label: "Parâmetro" }, { label: "Valor" }, { label: "Descrição" }],
};

const moduleTitles: Record<Exclude<ModuleKey, "cashClosings">, string> = {
  team: "Equipa", coupons: "Cupons", plans: "Planos", account: "Conta corrente", settings: "Configurações internas",
};

function parseMoney(value: unknown) {
  const raw = String(value ?? "0").replace(/\s/g, "").replace(/\.(?=\d{3}(\D|$))/g, "").replace(",", ".");
  const number = Number(raw);
  return Number.isFinite(number) ? number : 0;
}
function formatMoney(value: number) {
  return Math.round(value).toLocaleString("pt-PT") + " Kz";
}
function todayKey() {
  const now = new Date();
  return now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0") + "-" + String(now.getDate()).padStart(2, "0");
}
function localDateKey(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value.slice(0, 10);
  return date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0") + "-" + String(date.getDate()).padStart(2, "0");
}
function csvCell(value: unknown) {
  return '"' + String(value ?? "").replace(/"/g, '""') + '"';
}
function downloadCsv(filename: string, headers: string[], rows: string[][]) {
  const content = [headers, ...rows].map((row) => row.map(csvCell).join(";")).join("\r\n");
  const blob = new Blob(["\uFEFF" + content], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
  toast.success("Ficheiro exportado");
}
function escapeHtml(value: unknown) {
  const entities: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" };
  return String(value ?? "").replace(/[&<>\"']/g, (char) => entities[char] || char);
}
function printSale(order: string[]) {
  const popup = window.open("", "_blank", "width=720,height=850");
  if (!popup) { toast.error("Permita a abertura de janelas para imprimir o comprovativo."); return; }
  const rows = [
    ["Pedido", order[0]], ["Cliente", order[1] || "Cliente na mesa"], ["Telefone", order[2]],
    ["Data", (order[5] || "") + " " + (order[6] || "")], ["Tipo", order[4]], ["Origem", order[16]],
    ["Itens", order[10]], ["Subtotal", formatMoney(parseMoney(order[11]))],
    ["Taxa", formatMoney(parseMoney(order[12]))], ["Total", formatMoney(parseMoney(order[13]))],
    ["Pagamento", "Pago"], ["Data do pagamento", order[20] ? new Date(order[20]).toLocaleString("pt-PT") : ""],
  ];
  const content = "<!doctype html><html lang='pt'><head><meta charset='utf-8'><title>Comprovativo " + escapeHtml(order[0]) + "</title><style>body{font:14px Arial,sans-serif;margin:36px;color:#172b22}h1{font-size:22px;margin:0 0 6px}.muted{color:#65746c}.row{display:grid;grid-template-columns:150px 1fr;gap:14px;padding:10px 0;border-bottom:1px solid #ddd}.label{font-weight:700}.value{white-space:pre-wrap}.total{font-size:20px;font-weight:700;color:#087443;margin-top:18px}@media print{button{display:none}}</style></head><body><h1>R Club Reencontro</h1><p class='muted'>Comprovativo de venda — documento interno, não fiscal</p>" +
    rows.map(([label, value]) => "<div class='row'><div class='label'>" + escapeHtml(label) + "</div><div class='value'>" + escapeHtml(value) + "</div></div>").join("") +
    "<p class='total'>Total recebido: " + escapeHtml(formatMoney(parseMoney(order[13]))) + "</p><button onclick='window.print()'>Imprimir</button></body></html>";
  popup.document.write(content);
  popup.document.close();
  popup.focus();
  popup.print();
}
function summarizeClients(orders: OrderEntry[]) {
  const clients = new Map<string, { name: string; phone: string; email: string; orders: number; paidOrders: number; totalPaid: number; lastOrder: string }>();
  for (const { r } of orders) {
    const phone = String(r[2] || "").trim();
    const email = String(r[3] || "").trim().toLowerCase();
    const key = phone || email || String(r[1] || "Cliente na mesa").trim().toLowerCase();
    const existing = clients.get(key) || { name: r[1] || "Cliente na mesa", phone, email, orders: 0, paidOrders: 0, totalPaid: 0, lastOrder: "" };
    existing.orders += 1;
    if (String(r[19] || "").toLowerCase() === "pago") { existing.paidOrders += 1; existing.totalPaid += parseMoney(r[13]); }
    const created = String(r[15] || ((r[5] || "") + " " + (r[6] || ""))).trim();
    if (created > existing.lastOrder) existing.lastOrder = created;
    clients.set(key, existing);
  }
  return [...clients.values()].sort((a, b) => b.totalPaid - a.totalPaid);
}

function CategoryWorkspace({ menuRows, onNavigate }: { menuRows: MenuItem[]; onNavigate: Props["onNavigate"] }) {
  const categories = useMemo(() => [...new Set([...MENU_CATEGORIES, ...menuRows.map((item) => item.category).filter(Boolean)])], [menuRows]);
  return <section className="space-y-4">
    <div className="rounded-2xl border bg-white p-5">
      <h3 className="text-lg font-bold">Categorias do cardápio</h3>
      <p className="mt-1 text-sm text-slate-600">Consulte as categorias e os produtos associados. Para alterar uma categoria, edite o campo Categoria no produto correspondente.</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {categories.map((category) => {
          const products = menuRows.filter((item) => item.category === category);
          return <article key={category} className="rounded-xl border p-4">
            <h4 className="font-bold">{category}</h4>
            <p className="mt-1 text-sm text-slate-500">{products.length} produtos · {products.filter((item) => item.available).length} disponíveis</p>
            <button type="button" onClick={() => onNavigate("produtos")} className="mt-3 rounded-lg border px-3 py-2 text-sm font-semibold hover:bg-slate-50">Abrir produtos</button>
          </article>;
        })}
      </div>
    </div>
    <div className="flex flex-wrap gap-2">
      <button type="button" onClick={() => onNavigate("produtos")} className="rounded-xl bg-emerald-800 px-4 py-3 text-sm font-semibold text-white">Adicionar ou editar produtos</button>
      <button type="button" onClick={() => onNavigate("menu")} className="rounded-xl border px-4 py-3 text-sm font-semibold">Abrir editor do cardápio</button>
    </div>
  </section>;
}

function OrdersReport({ orders, onNavigate }: { orders: OrderEntry[]; onNavigate: Props["onNavigate"] }) {
  const paid = orders.filter(({ r }) => String(r[19] || "").toLowerCase() === "pago");
  const pending = orders.filter(({ r }) => String(r[19] || "").toLowerCase() !== "pago");
  const revenue = paid.reduce((sum, { r }) => sum + parseMoney(r[13]), 0);
  const pendingValue = pending.reduce((sum, { r }) => sum + parseMoney(r[13]), 0);
  const average = paid.length ? revenue / paid.length : 0;
  const statusNames = ["Recebido", "Em preparação", "Pronto", "Entregue", "Cancelado"];
  return <section className="space-y-4">
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {[["Pedidos registados", String(orders.length)], ["Vendas recebidas", formatMoney(revenue)], ["Pagamentos pendentes", formatMoney(pendingValue)], ["Média por venda paga", formatMoney(average)]].map(([label, value]) => <div key={label} className="rounded-2xl border bg-white p-5"><p className="text-sm text-slate-500">{label}</p><p className="mt-2 text-2xl font-bold">{value}</p></div>)}
    </div>
    <div className="rounded-2xl border bg-white p-5">
      <h3 className="font-bold">Pedidos por estado</h3>
      <div className="mt-4 space-y-3">{statusNames.map((status) => {
        const count = orders.filter(({ r }) => r[14] === status).length;
        const percent = orders.length ? (count / orders.length) * 100 : 0;
        return <div key={status}><div className="mb-1 flex justify-between text-sm"><span>{status}</span><strong>{count}</strong></div><div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-emerald-700" style={{ width: percent + "%" }} /></div></div>;
      })}</div>
    </div>
    <div className="flex flex-wrap gap-2">
      <button type="button" onClick={() => onNavigate("pedidos")} className="rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-white">Gerir pedidos</button>
      <button type="button" onClick={() => onNavigate("financas")} className="rounded-lg border px-4 py-2 text-sm font-semibold">Ver finanças</button>
      <button type="button" onClick={() => downloadCsv("relatorio-rclub.csv", ["Pedido", "Cliente", "Telefone", "Data", "Total", "Estado do pedido", "Pagamento"], orders.map(({ r }) => [r[0], r[1], r[2], (r[5] || "") + " " + (r[6] || ""), r[13], r[14], r[19] || "Pendente"]))} className="rounded-lg border px-4 py-2 text-sm font-semibold">Exportar relatório</button>
      <button type="button" onClick={() => window.print()} className="rounded-lg border px-4 py-2 text-sm font-semibold">Imprimir relatório</button>
    </div>
  </section>;
}

function ClientWorkspace({ orders, onNavigate }: { orders: OrderEntry[]; onNavigate: Props["onNavigate"] }) {
  const [search, setSearch] = useState("");
  const clients = useMemo(() => summarizeClients(orders), [orders]);
  const filtered = clients.filter((client) => (client.name + " " + client.phone + " " + client.email).toLowerCase().includes(search.toLowerCase()));
  return <section className="space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-white p-4">
      <div><p className="font-bold">{clients.length} clientes identificados</p><p className="text-sm text-slate-500">Lista criada automaticamente a partir dos pedidos registados.</p></div>
      <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Pesquisar nome, telefone ou email" className="w-full rounded-lg border px-3 py-2 text-sm sm:max-w-xs" />
      <button type="button" onClick={() => downloadCsv("clientes-rclub.csv", ["Nome", "Telefone", "Email", "Pedidos", "Pedidos pagos", "Total pago"], filtered.map((c) => [c.name, c.phone, c.email, String(c.orders), String(c.paidOrders), String(c.totalPaid)]))} className="rounded-lg border px-3 py-2 text-sm font-semibold">Exportar clientes</button>
    </div>
    <div className="overflow-x-auto rounded-2xl border bg-white">
      <table className="w-full min-w-[720px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="p-3">Cliente</th><th className="p-3">Contacto</th><th className="p-3">Pedidos</th><th className="p-3">Pagos</th><th className="p-3">Total pago</th></tr></thead>
        <tbody>{filtered.map((client, index) => <tr key={client.phone + "-" + client.email + "-" + index} className="border-t"><td className="p-3 font-semibold">{client.name}</td><td className="p-3">{client.phone || client.email || "—"}</td><td className="p-3">{client.orders}</td><td className="p-3">{client.paidOrders}</td><td className="p-3 font-semibold">{formatMoney(client.totalPaid)}</td></tr>)}</tbody>
      </table>
      {filtered.length === 0 && <p className="p-8 text-center text-sm text-slate-500">Nenhum cliente encontrado.</p>}
    </div>
    <button type="button" onClick={() => onNavigate("pedidos")} className="rounded-lg bg-emerald-800 px-4 py-2 text-sm font-semibold text-white">Consultar pedidos dos clientes</button>
  </section>;
}

function LoyaltyWorkspace({ orders }: { orders: OrderEntry[] }) {
  const clients = summarizeClients(orders).filter((client) => client.paidOrders > 0);
  const returning = clients.filter((client) => client.paidOrders >= 2);
  return <section className="space-y-4">
    <div className="grid gap-3 sm:grid-cols-3">
      <div className="rounded-2xl border bg-white p-5"><p className="text-sm text-slate-500">Clientes com compras pagas</p><p className="mt-2 text-3xl font-bold">{clients.length}</p></div>
      <div className="rounded-2xl border bg-white p-5"><p className="text-sm text-slate-500">Clientes recorrentes</p><p className="mt-2 text-3xl font-bold">{returning.length}</p></div>
      <div className="rounded-2xl border bg-white p-5"><p className="text-sm text-slate-500">Compras pagas</p><p className="mt-2 text-3xl font-bold">{clients.reduce((sum, client) => sum + client.paidOrders, 0)}</p></div>
    </div>
    <div className="rounded-2xl border bg-white p-4">
      <h3 className="font-bold">Histórico de clientes recorrentes</h3>
      <p className="mb-3 mt-1 text-sm text-slate-500">São considerados recorrentes os clientes com pelo menos duas compras marcadas como pagas. Esta secção apresenta histórico, sem atribuir pontos ou descontos não configurados.</p>
      {returning.length === 0 ? <p className="py-6 text-center text-sm text-slate-500">Ainda não há clientes com duas compras pagas.</p> : <div className="overflow-x-auto"><table className="w-full min-w-[560px] text-left text-sm"><thead><tr className="border-b text-xs uppercase text-slate-500"><th className="p-3">Cliente</th><th className="p-3">Telefone</th><th className="p-3">Compras pagas</th><th className="p-3">Total pago</th></tr></thead><tbody>{returning.map((client, i) => <tr key={client.phone + "-" + i} className="border-b"><td className="p-3 font-semibold">{client.name}</td><td className="p-3">{client.phone || "—"}</td><td className="p-3">{client.paidOrders}</td><td className="p-3">{formatMoney(client.totalPaid)}</td></tr>)}</tbody></table></div>}
    </div>
  </section>;
}

function SalesWorkspace({ orders }: { orders: OrderEntry[] }) {
  const paid = orders.filter(({ r }) => String(r[19] || "").toLowerCase() === "pago");
  return <section className="space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-white p-4"><div><p className="font-bold">{paid.length} vendas pagas</p><p className="text-sm text-slate-500">Comprovativos internos gerados a partir dos pedidos confirmados como pagos.</p></div><p className="text-xl font-bold text-emerald-700">{formatMoney(paid.reduce((sum, { r }) => sum + parseMoney(r[13]), 0))}</p></div>
    {paid.length === 0 ? <div className="rounded-2xl border bg-white p-8 text-center text-sm text-slate-500">Ainda não existem vendas pagas.</div> : paid.slice().reverse().map(({ r }) => <article key={r[0]} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-white p-4"><div><p className="font-bold">Venda #{r[0]}</p><p className="text-sm text-slate-600">{r[1] || "Cliente na mesa"} · {r[2] || "Sem telefone"}</p><p className="text-xs text-slate-500">Pagamento: {r[20] ? new Date(r[20]).toLocaleString("pt-PT") : "Data não registada"}</p></div><div className="flex items-center gap-3"><strong>{formatMoney(parseMoney(r[13]))}</strong><button type="button" onClick={() => printSale(r)} className="rounded-lg border px-3 py-2 text-sm font-semibold">Imprimir comprovativo</button></div></article>)}
  </section>;
}

function ExportWorkspace({ orders }: { orders: OrderEntry[] }) {
  const clients = summarizeClients(orders);
  const paid = orders.filter(({ r }) => String(r[19] || "").toLowerCase() === "pago");
  const allHeaders = ["Pedido","Nome","Telefone","Email","Tipo","Data","Hora","Endereço","Localização","Observações","Itens","Subtotal","Taxa","Total","Estado","Criado em","Origem","Mesa","Modalidade","Pagamento","Data do pagamento"];
  return <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
    <ExportCard title="Todos os pedidos" description="Inclui estado, valores e dados do cliente." action={() => downloadCsv("pedidos-rclub.csv", allHeaders, orders.map(({ r }) => Array.from({ length: 21 }, (_, i) => r[i] || "")))} />
    <ExportCard title="Clientes" description="Contactos e histórico de compras." action={() => downloadCsv("clientes-rclub.csv", ["Nome","Telefone","Email","Pedidos","Pedidos pagos","Total pago"], clients.map((c) => [c.name,c.phone,c.email,String(c.orders),String(c.paidOrders),String(c.totalPaid)]))} />
    <ExportCard title="Vendas pagas" description="Apenas pedidos marcados como pagos." action={() => downloadCsv("vendas-pagas-rclub.csv", ["Pedido","Cliente","Telefone","Itens","Total","Data de pagamento"], paid.map(({ r }) => [r[0],r[1],r[2],r[10],r[13],r[20]]))} />
  </section>;
}
function ExportCard({ title, description, action }: { title: string; description: string; action: () => void }) {
  return <article className="rounded-2xl border bg-white p-5"><h3 className="font-bold">{title}</h3><p className="mt-2 min-h-10 text-sm text-slate-500">{description}</p><button type="button" onClick={action} className="mt-4 rounded-lg bg-emerald-800 px-4 py-2 text-sm font-semibold text-white">Descarregar CSV</button></article>;
}

function EditableModule({ module, token }: { module: Exclude<ModuleKey, "cashClosings">; token: string }) {
  const columns = moduleColumns[module];
  const [rows, setRows] = useState<string[][]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  async function load() {
    setLoading(true);
    try {
      const values = await adminGetModuleRows({ data: { token, module } });
      setRows((values as string[][]).filter((row) => row.some((value) => String(value ?? "").trim())).map((row) => columns.map((_, index) => String(row[index] ?? ""))));
    } catch (error) { toast.error(error instanceof Error ? error.message : "Não foi possível carregar os registos."); }
    finally { setLoading(false); }
  }
  useEffect(() => { void load(); }, [module, token]);
  function addRow() {
    const row = columns.map(() => "");
    if (module === "team") row[5] = "Ativo";
    if (module === "coupons") { row[1] = "Percentagem"; row[5] = "0"; row[6] = "Ativo"; }
    if (module === "plans") row[4] = "Ativo";
    if (module === "account") { row[0] = todayKey(); row[1] = "Entrada"; row[5] = "Confirmado"; }
    setRows((current) => [...current, row]);
  }
  function updateCell(rowIndex: number, columnIndex: number, value: string) {
    setRows((current) => current.map((row, index) => index === rowIndex ? row.map((cell, cellIndex) => cellIndex === columnIndex ? value : cell) : row));
  }
  async function save() {
    setSaving(true);
    try {
      const values = rows.filter((row) => row.some((value) => value.trim())).map((row) => row.map((value) => value.trim()));
      await adminSaveModuleRows({ data: { token, module, values } });
      setRows(values);
      toast.success("Registos guardados com sucesso");
    } catch (error) { toast.error(error instanceof Error ? error.message : "Não foi possível guardar os registos."); }
    finally { setSaving(false); }
  }
  const inbound = module === "account" ? rows.filter((row) => row[1] === "Entrada" && row[5] === "Confirmado").reduce((sum, row) => sum + parseMoney(row[4]), 0) : 0;
  const outbound = module === "account" ? rows.filter((row) => row[1] === "Saída" && row[5] === "Confirmado").reduce((sum, row) => sum + parseMoney(row[4]), 0) : 0;
  const guidance = module === "team" ? "Registe e consulte os colaboradores. Este cadastro não cria contas de acesso ao painel." :
    module === "coupons" ? "Registo e controlo interno de códigos promocionais. O desconto ainda não é aplicado automaticamente no checkout." :
    module === "plans" ? "Catálogo interno de planos e pacotes comerciais." :
    module === "account" ? "Lançamentos manuais de entradas e saídas; não é uma ligação bancária." :
    "Parâmetros internos guardados para consulta e organização administrativa.";
  return <section className="space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-white p-4">
      <div><h3 className="font-bold">{moduleTitles[module]}</h3><p className="text-sm text-slate-500">{guidance}</p></div>
      <div className="flex flex-wrap gap-2"><button type="button" onClick={() => void load()} disabled={loading} className="rounded-lg border px-3 py-2 text-sm font-semibold">Actualizar</button><button type="button" onClick={addRow} className="rounded-lg border border-emerald-800 px-3 py-2 text-sm font-semibold text-emerald-800">Adicionar</button><button type="button" onClick={() => void save()} disabled={saving || loading} className="rounded-lg bg-emerald-800 px-4 py-2 text-sm font-semibold text-white">{saving ? "A guardar…" : "Guardar alterações"}</button></div>
    </div>
    {module === "account" && <div className="grid gap-3 sm:grid-cols-2"><div className="rounded-xl border bg-white p-4"><p className="text-sm text-slate-500">Entradas confirmadas</p><p className="mt-1 text-2xl font-bold text-emerald-700">{formatMoney(inbound)}</p></div><div className="rounded-xl border bg-white p-4"><p className="text-sm text-slate-500">Saídas confirmadas</p><p className="mt-1 text-2xl font-bold text-red-700">{formatMoney(outbound)}</p></div></div>}
    {loading ? <div className="rounded-xl border bg-white p-8 text-center text-sm text-slate-500">A carregar registos…</div> : rows.length === 0 ? <div className="rounded-xl border bg-white p-8 text-center text-sm text-slate-500">Ainda não existem registos. Use “Adicionar” para criar o primeiro.</div> : rows.map((row, rowIndex) => <article key={module + "-" + rowIndex} className="rounded-xl border bg-white p-4">
      <div className="mb-3 flex items-center justify-between"><strong className="text-sm">Registo {rowIndex + 1}</strong><button type="button" onClick={() => setRows((current) => current.filter((_, index) => index !== rowIndex))} className="rounded-lg px-3 py-1.5 text-sm font-semibold text-red-700 hover:bg-red-50">Remover</button></div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{columns.map((column, columnIndex) => <label key={column.label} className="block text-xs font-semibold text-slate-600">{column.label}
        {column.type === "select" ? <select value={row[columnIndex] || column.options?.[0] || ""} onChange={(event) => updateCell(rowIndex, columnIndex, event.target.value)} className="mt-1 w-full rounded-lg border bg-white px-3 py-2 text-sm font-normal text-slate-900">{column.options?.map((option) => <option key={option} value={option}>{option}</option>)}</select> : <input type={column.type || "text"} value={row[columnIndex] || ""} onChange={(event) => updateCell(rowIndex, columnIndex, event.target.value)} className="mt-1 w-full rounded-lg border bg-white px-3 py-2 text-sm font-normal text-slate-900" />}
      </label>)}</div>
    </article>)}
  </section>;
}

function CashRegisterWorkspace({ token, orders, onNavigate }: { token: string; orders: OrderEntry[]; onNavigate: Props["onNavigate"] }) {
  const [closings, setClosings] = useState<string[][]>([]);
  const [accountRows, setAccountRows] = useState<string[][]>([]);
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  async function load() {
    setLoading(true);
    try {
      const [closingData, accountData] = await Promise.all([
        adminGetModuleRows({ data: { token, module: "cashClosings" } }),
        adminGetModuleRows({ data: { token, module: "account" } }),
      ]);
      setClosings((closingData as string[][]).filter((row) => row.some((value) => String(value ?? "").trim())));
      setAccountRows((accountData as string[][]).filter((row) => row.some((value) => String(value ?? "").trim())));
    } catch (error) { toast.error(error instanceof Error ? error.message : "Não foi possível carregar o caixa."); }
    finally { setLoading(false); }
  }
  useEffect(() => { void load(); }, [token]);
  const today = todayKey();
  const paidToday = orders.filter(({ r }) => String(r[19] || "").toLowerCase() === "pago" && r[20] && localDateKey(r[20]) === today);
  const sales = paidToday.reduce((sum, { r }) => sum + parseMoney(r[13]), 0);
  const dayEntries = accountRows.filter((row) => row[0] === today && row[5] === "Confirmado");
  const extraIncome = dayEntries.filter((row) => row[1] === "Entrada").reduce((sum, row) => sum + parseMoney(row[4]), 0);
  const expenses = dayEntries.filter((row) => row[1] === "Saída").reduce((sum, row) => sum + parseMoney(row[4]), 0);
  const balance = sales + extraIncome - expenses;
  async function closeCash() {
    if (!window.confirm("Confirmar o fecho de caixa com os valores apresentados?")) return;
    setSaving(true);
    try {
      const entry = [new Date().toISOString(), String(paidToday.length), String(sales), String(extraIncome), String(expenses), String(balance), notes.trim()];
      const next = [...closings, entry];
      await adminSaveModuleRows({ data: { token, module: "cashClosings", values: next } });
      setClosings(next);
      setNotes("");
      toast.success("Fecho de caixa registado");
    } catch (error) { toast.error(error instanceof Error ? error.message : "Não foi possível fechar o caixa."); }
    finally { setSaving(false); }
  }
  return <section className="space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-white p-4"><div><h3 className="font-bold">Movimento de hoje · {today}</h3><p className="text-sm text-slate-500">As vendas contam apenas quando o pedido está marcado como pago.</p></div><div className="flex gap-2"><button type="button" onClick={() => void load()} disabled={loading} className="rounded-lg border px-3 py-2 text-sm font-semibold">Actualizar</button><button type="button" onClick={() => downloadCsv("fechos-caixa-rclub.csv", ["Fechado em","Pedidos pagos","Vendas","Entradas extras","Saídas","Saldo final","Observações"], closings)} className="rounded-lg border px-3 py-2 text-sm font-semibold">Exportar histórico</button></div></div>
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <div className="rounded-xl border bg-white p-4"><p className="text-sm text-slate-500">Pedidos pagos</p><p className="mt-1 text-2xl font-bold">{paidToday.length}</p></div>
      <div className="rounded-xl border bg-white p-4"><p className="text-sm text-slate-500">Vendas recebidas</p><p className="mt-1 text-2xl font-bold text-emerald-700">{formatMoney(sales)}</p></div>
      <div className="rounded-xl border bg-white p-4"><p className="text-sm text-slate-500">Entradas extras / saídas</p><p className="mt-1 text-xl font-bold">{formatMoney(extraIncome)} / {formatMoney(expenses)}</p></div>
      <div className="rounded-xl border bg-white p-4"><p className="text-sm text-slate-500">Saldo previsto</p><p className="mt-1 text-2xl font-bold">{formatMoney(balance)}</p></div>
    </div>
    <div className="rounded-2xl border bg-white p-5"><h3 className="font-bold">Fechar caixa</h3><p className="mt-1 text-sm text-slate-500">Guarda um resumo dos pagamentos confirmados e dos lançamentos da conta corrente de hoje.</p><label className="mt-4 block text-xs font-semibold text-slate-600">Observações do fecho<textarea value={notes} onChange={(event) => setNotes(event.target.value)} rows={3} className="mt-1 w-full rounded-lg border px-3 py-2 text-sm font-normal" placeholder="Observações, diferenças ou responsável pelo fecho" /></label><div className="mt-3 flex flex-wrap gap-2"><button type="button" onClick={() => void closeCash()} disabled={saving || loading} className="rounded-lg bg-emerald-800 px-4 py-2 text-sm font-semibold text-white">{saving ? "A registar…" : "Confirmar fecho de caixa"}</button><button type="button" onClick={() => onNavigate("conta")} className="rounded-lg border px-4 py-2 text-sm font-semibold">Registar entrada ou saída</button></div></div>
    <div className="rounded-2xl border bg-white p-4"><h3 className="font-bold">Histórico de fechos</h3>{loading ? <p className="py-5 text-sm text-slate-500">A carregar…</p> : closings.length === 0 ? <p className="py-5 text-sm text-slate-500">Ainda não foi registado nenhum fecho.</p> : <div className="mt-3 overflow-x-auto"><table className="w-full min-w-[700px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr>{["Data do fecho","Pedidos pagos","Vendas","Entradas","Saídas","Saldo","Observações"].map((label) => <th key={label} className="p-3">{label}</th>)}</tr></thead><tbody>{closings.slice().reverse().map((row, index) => <tr key={row[0] + "-" + index} className="border-t">{row.map((value, cell) => <td key={cell} className="p-3">{cell >= 2 && cell <= 5 ? formatMoney(parseMoney(value)) : cell === 0 ? new Date(value).toLocaleString("pt-PT") : value}</td>)}</tr>)}</tbody></table></div>}</div>
  </section>;
}

export function AdminWorkspace(props: Props) {
  const { tab, token, orders, menuRows, onNavigate } = props;
  if (tab === "categorias") return <CategoryWorkspace menuRows={menuRows} onNavigate={onNavigate} />;
  if (tab === "clientes") return <ClientWorkspace orders={orders} onNavigate={onNavigate} />;
  if (tab === "fidelidade") return <LoyaltyWorkspace orders={orders} />;
  if (tab === "relatorios") return <OrdersReport orders={orders} onNavigate={onNavigate} />;
  if (tab === "exportacoes") return <ExportWorkspace orders={orders} />;
  if (tab === "faturas") return <SalesWorkspace orders={orders} />;
  if (tab === "caixa") return <CashRegisterWorkspace token={token} orders={orders} onNavigate={onNavigate} />;
  const module = moduleForTab[tab];
  if (module) return <EditableModule key={module} module={module} token={token} />;
  return null;
}

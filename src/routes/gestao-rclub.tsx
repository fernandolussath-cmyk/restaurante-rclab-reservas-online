import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState, type Dispatch, type FormEvent, type ReactNode, type SetStateAction } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  CalendarDays, Eye, EyeOff, Gamepad2, ImagePlus, LogIn, LogOut, Megaphone,
  Plus, RefreshCw, Save, Trash2, Utensils, X, Menu as MenuIcon, ShoppingBag, LayoutDashboard, FolderOpen, Users, Gift, Ticket, BarChart3, Download, Wallet, Settings, CreditCard, FileText, QrCode, ChevronDown, ChevronRight,
} from "lucide-react";
import { toast } from "sonner";
import { adminLogin, adminWriteSheet } from "@/lib/admin.functions";
import { adminWriteMenuSheet } from "@/lib/admin-menu.functions";
import { adminUploadImage } from "@/lib/admin-upload.functions";
import { announcementsQueryOptions, eventsQueryOptions, menuQueryOptions, recreationQueryOptions } from "@/lib/queries";
import type { Announcement, EventItem, MenuItem, RecreationItem } from "@/lib/sheets-types";
import { menuSheetRows } from "@/lib/menu-utils";
import { Toaster } from "@/components/ui/sonner";
import { createWhatsAppOrder, getAdminOrders, updateAdminOrders } from "@/lib/orders.functions";

export const Route = createFileRoute("/gestao-rclub")({
  head: () => ({ meta: [
    { title: "Gestão — R Club Reencontro" },
    { name: "description", content: "Área de gestão do menu, eventos, anúncios e recreação do R Club Reencontro." },
    { property: "og:title", content: "Gestão — R Club Reencontro" },
    { property: "og:description", content: "Área de gestão do R Club Reencontro." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex,nofollow,noarchive" },
  ] }),
  component: AdminPage,
});

type Tab = "dashboard" | "pedidos" | "menu" | "eventos" | "anuncios" | "recreacao";

function AdminPage() {
  const [token, setToken] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [tab, setTab] = useState<Tab>("dashboard");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({ PRINCIPAL: true, CARDÁPIO: true, OPERACIONAL: true, MARKETING: true, DADOS: true, FINANCEIRO: true });
  const [saving, setSaving] = useState(false);
  const queryClient = useQueryClient();

  useEffect(() => { setToken(window.sessionStorage.getItem("rclub_admin_token") || ""); }, []);

  const menu = useQuery({ ...menuQueryOptions, enabled: !!token });
  const events = useQuery({ ...eventsQueryOptions, enabled: !!token });
  const announcements = useQuery({ ...announcementsQueryOptions, enabled: !!token });
  const recreation = useQuery({ ...recreationQueryOptions, enabled: !!token });
  const [menuRows, setMenuRows] = useState<MenuItem[]>([]);
  const [eventRows, setEventRows] = useState<EventItem[]>([]);
  const [announcementRows, setAnnouncementRows] = useState<Announcement[]>([]);
  const [recreationRows, setRecreationRows] = useState<RecreationItem[]>([]);

  useEffect(() => { if (menu.data) setMenuRows(menu.data); }, [menu.data]);
  useEffect(() => { if (events.data) setEventRows(events.data); }, [events.data]);
  useEffect(() => { if (announcements.data) setAnnouncementRows(announcements.data); }, [announcements.data]);
  useEffect(() => { if (recreation.data) setRecreationRows(recreation.data); }, [recreation.data]);

  async function login(e: FormEvent) {
    e.preventDefault();
    setLoginError("");
    try {
      const result = await adminLogin({ data: { email, password } });
      if (!result.ok) {
        const message = result.reason === "not_configured"
          ? "A administração ainda não está configurada no ambiente de produção."
          : result.reason === "invalid_credentials"
            ? "Email ou palavra-passe incorretos."
            : "Não foi possível concluir o acesso. Tente novamente.";
        setLoginError(message);
        toast.error(message);
        return;
      }
      window.sessionStorage.setItem("rclub_admin_token", result.token);
      setToken(result.token);
      setPassword("");
      toast.success("Acesso autorizado");
    } catch {
      const message = "Não foi possível contactar a área de administração. Tente novamente.";
      setLoginError(message);
      toast.error(message);
    }
  }

  function logout() {
    window.sessionStorage.removeItem("rclub_admin_token");
    setToken("");
    toast.success("Sessão terminada");
  }

  async function save() {
    setSaving(true);
    try {
      let range: "Menu!A2:F1000" | "Eventos!A2:E1000" | "Anuncios!A2:C1000" | "Recreacao!A2:F1000";
      let values: (string | number | boolean)[][];
      if (tab === "menu") {
        range = "Menu!A2:F1000";
        values = menuSheetRows(menuRows);
      } else if (tab === "eventos") {
        range = "Eventos!A2:E1000";
        values = eventRows.filter((x) => x.title.trim()).map((x) => [x.title, x.description, x.image, x.date, x.time]);
      } else if (tab === "anuncios") {
        range = "Anuncios!A2:C1000";
        values = announcementRows.filter((x) => x.text.trim()).map((x) => [x.text, x.icon, x.active]);
      } else {
        range = "Recreacao!A2:F1000";
        values = recreationRows.filter((x) => x.name.trim()).map((x) => [x.name, x.description, x.category, x.price, x.image, x.available]);
      }
      const width = range.startsWith("Menu") ? 7 : range.startsWith("Anuncios") ? 3 : range.startsWith("Eventos") ? 5 : 6;
      if (tab === "menu") {
        await adminWriteMenuSheet({ data: { token, values: padRows(values, 7) } });
      } else {
        await adminWriteSheet({ data: { token, range, values: padRows(values, width) } });
      }
      await queryClient.invalidateQueries();
      toast.success("Alterações guardadas com sucesso");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível guardar");
    } finally {
      setSaving(false);
    }
  }

  if (!token) return (
    <>
      <Toaster position="top-center" richColors />
      <Login email={email} password={password} showPassword={showPassword} loginError={loginError}
        setEmail={setEmail} setPassword={setPassword} setShowPassword={setShowPassword} onSubmit={login} />
    </>
  );

  const groups: { title: string; items: { label: string; icon: typeof Utensils; tab?: Tab }[] }[] = [
    { title: "PRINCIPAL", items: [
      { label: "Dashboard", icon: LayoutDashboard, tab: "dashboard" },
      { label: "Pedidos", icon: ShoppingBag, tab: "pedidos" },
    ]},
    { title: "CARDÁPIO", items: [
      { label: "Produtos e categorias", icon: Utensils, tab: "menu" },
      { label: "Cardápios", icon: FolderOpen },
    ]},
    { title: "OPERACIONAL", items: [
      { label: "QR Mesas", icon: QrCode },
      { label: "Equipe", icon: Users },
      { label: "Eventos", icon: CalendarDays, tab: "eventos" },
      { label: "Recreação", icon: Gamepad2, tab: "recreacao" },
    ]},
    { title: "MARKETING", items: [
      { label: "Clientes", icon: Users },
      { label: "Fidelidade", icon: Gift },
      { label: "Cupons", icon: Ticket },
      { label: "Anúncios", icon: Megaphone, tab: "anuncios" },
    ]},
    { title: "DADOS", items: [
      { label: "Relatórios", icon: BarChart3 },
      { label: "Exportações", icon: Download },
    ]},
    { title: "FINANCEIRO", items: [
      { label: "Faturas Vendas", icon: FileText },
      { label: "Planos", icon: CreditCard },
      { label: "Conta Corrente", icon: Wallet },
      { label: "Caixa", icon: Wallet },
    ]},
  ];

  const sidebar = (
    <aside className="flex h-full w-full flex-col bg-white text-slate-800 md:sticky md:top-16 md:h-[calc(100vh-4rem)] md:w-64 md:shrink-0">
      <div className="border-b px-5 py-4">
        <p className="font-semibold text-orange-600">R CLUB REENCONTRO</p>
        <p className="text-xs text-slate-500">Painel de gestão</p>
      </div>
      <nav className="min-h-0 flex-1 space-y-3 overflow-y-auto p-3">
        {groups.map((group) => {
          const expanded = openGroups[group.title] ?? true;
          return (
            <section key={group.title}>
              <button
                type="button"
                onClick={() => setOpenGroups((current) => ({ ...current, [group.title]: !expanded }))}
                aria-expanded={expanded}
                className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs font-bold tracking-widest text-slate-500 hover:bg-slate-50"
              >
                {group.title}
                {expanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
              </button>
              {expanded && (
                <div className="mt-1 space-y-1">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const active = item.tab === tab;
                    return (
                      <button
                        key={item.label}
                        type="button"
                        disabled={!item.tab}
                        title={item.tab ? item.label : "Módulo ainda não implementado"}
                        onClick={() => {
                          if (!item.tab) return;
                          setTab(item.tab);
                          setDrawerOpen(false);
                        }}
                        className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm transition ${active ? "bg-orange-500 font-semibold text-white" : item.tab ? "text-slate-700 hover:bg-slate-100" : "cursor-not-allowed text-slate-400"}`}
                      >
                        <Icon size={19} />
                        <span className="flex-1">{item.label}</span>
                        {!item.tab && <span className="text-[10px]">Em breve</span>}
                      </button>
                    );
                  })}
                </div>
              )}
            </section>
          );
        })}
      </nav>
      <div className="border-t p-4">
        <button type="button" disabled className="mb-2 flex w-full cursor-not-allowed items-center gap-3 px-3 py-3 text-left text-sm text-slate-400">
          <Settings size={19} /> Configurações <span className="ml-auto text-[10px]">Em breve</span>
        </button>
        <button type="button" onClick={logout} className="flex w-full items-center gap-3 px-3 py-3 text-left text-slate-700 hover:text-orange-600">
          <LogOut size={19} /> Sair
        </button>
      </div>
    </aside>
  );

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <Toaster position="top-center" richColors />
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b bg-white px-4">
        <button type="button" className="rounded-lg p-2 hover:bg-slate-100 md:hidden" onClick={() => setDrawerOpen(true)} aria-label="Abrir navegação">
          <MenuIcon size={22} />
        </button>
        <div className="min-w-0">
          <p className="text-xs uppercase tracking-widest text-orange-600">R Club Reencontro</p>
          <h1 className="truncate font-display text-xl">Painel de Gestão</h1>
        </div>
        <div className="flex items-center gap-2">
          <Link to="/" className="rounded-lg border px-3 py-2 text-sm hover:bg-slate-50">Ver site</Link>
          <button type="button" onClick={logout} className="hidden rounded-lg border px-3 py-2 text-sm hover:bg-slate-50 md:block">Sair</button>
        </div>
      </header>
      <div className="flex min-h-[calc(100vh-4rem)]">
        <div className="hidden md:block">{sidebar}</div>
        {drawerOpen && (
          <div className="fixed inset-0 z-40 md:hidden">
            <button type="button" className="absolute inset-0 bg-black/50" aria-label="Fechar navegação" onClick={() => setDrawerOpen(false)} />
            <div className="relative h-full w-[min(86vw,320px)] overflow-hidden shadow-2xl">
              {sidebar}
              <button type="button" onClick={() => setDrawerOpen(false)} aria-label="Fechar menu" className="absolute right-3 top-3 rounded-lg bg-slate-100 p-2">
                <X size={20} />
              </button>
            </div>
          </div>
        )}
        <main className="min-w-0 flex-1 px-4 py-5 md:px-6">
          {tab === "dashboard" && <DashboardPanel token={token} />}
          {tab === "pedidos" && <OrdersPanel token={token} />}
          {tab === "menu" && <MenuEditor rows={menuRows} setRows={setMenuRows} token={token} />}
          {tab === "eventos" && <EventEditor rows={eventRows} setRows={setEventRows} token={token} />}
          {tab === "anuncios" && <AnnouncementEditor rows={announcementRows} setRows={setAnnouncementRows} />}
          {tab === "recreacao" && <RecreationEditor rows={recreationRows} setRows={setRecreationRows} token={token} />}
          {tab !== "dashboard" && tab !== "pedidos" && (
            <div className="sticky bottom-4 mt-6 flex justify-end">
              <button type="button" disabled={saving} onClick={save} className="inline-flex items-center gap-2 rounded-full bg-emerald-900 px-6 py-3 font-semibold text-white shadow-lg disabled:opacity-50">
                {saving ? <RefreshCw className="animate-spin" size={18} /> : <Save size={18} />}
                {saving ? "A guardar…" : "Guardar alterações"}
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

function DashboardPanel({ token }: { token: string }) {
  const orders = useQuery({
    queryKey: ["admin-orders", token],
    queryFn: () => getAdminOrders({ data: { token } }),
    enabled: !!token,
    refetchInterval: 30000,
  });
  const rows = orders.data ?? [];
  const metrics = [
    { label: "Pedidos registados", value: rows.length },
    { label: "Aguardando WhatsApp", value: rows.filter((row) => row[6] === "Aguardando envio").length },
    { label: "Recebidos", value: rows.filter((row) => row[6] === "Recebido").length },
    { label: "Em preparação", value: rows.filter((row) => row[6] === "Em preparação").length },
    { label: "Concluídos", value: rows.filter((row) => row[6] === "Concluído").length },
  ];
  return (
    <section>
      <div className="mb-5 flex items-center justify-between gap-3">
        <div><h2 className="font-display text-2xl">Dashboard</h2><p className="text-sm text-slate-500">Resumo dos pedidos registados no sistema.</p></div>
        <button type="button" onClick={() => orders.refetch()} className="rounded-lg border bg-white px-3 py-2 text-sm"><RefreshCw size={15} className="mr-2 inline" />Actualizar</button>
      </div>
      {orders.isError && <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">Não foi possível carregar os pedidos. Verifique a folha Pedidos no Google Sheets.</p>}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => (
          <article key={metric.label} className="rounded-xl border bg-white p-4 shadow-sm">
            <p className="text-sm text-slate-500">{metric.label}</p>
            <p className="mt-2 text-3xl font-semibold tabular-nums">{orders.isLoading ? "—" : metric.value}</p>
          </article>
        ))}
      </div>
      <div className="mt-5 rounded-xl border bg-white p-4">
        <div className="mb-3 flex items-center justify-between"><h3 className="font-semibold">Pedidos recentes</h3><span className="text-xs text-slate-500">Actualização automática a cada 30 segundos</span></div>
        {rows.length === 0 ? <p className="text-sm text-slate-500">Ainda não existem pedidos registados.</p> : (
          <div className="space-y-2">
            {[...rows].reverse().slice(0, 5).map((row) => (
              <div key={row[0]} className="flex flex-wrap items-center justify-between gap-2 border-b py-2 last:border-0">
                <div><p className="text-sm font-semibold">{row[0]} · {row[2]}</p><p className="text-xs text-slate-500">{row[7]} · {row[1]}</p></div>
                <p className="text-sm font-semibold">{Number(row[5] || 0).toLocaleString("pt-PT")} Kz</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function OrdersPanel({ token }: { token: string }) {
  const queryClient = useQueryClient();
  const orders = useQuery({
    queryKey: ["admin-orders", token],
    queryFn: () => getAdminOrders({ data: { token } }),
    enabled: !!token,
    refetchInterval: 30000,
  });
  const [rows, setRows] = useState<string[][]>([]);
  const [filter, setFilter] = useState("Todos");
  const [showWhatsAppForm, setShowWhatsAppForm] = useState(false);
  const [creating, setCreating] = useState(false);
  useEffect(() => {
    if (orders.data) setRows(orders.data.map((row) => Array.from({ length: 11 }, (_, index) => row[index] ?? "")));
  }, [orders.data]);

  async function changeStatus(index: number, status: string) {
    const updated = rows.map((row, rowIndex) => rowIndex === index ? row.map((value, column) => column === 6 ? status : value) : row);
    setRows(updated);
    try {
      await updateAdminOrders({ data: { token, rows: updated } });
      await queryClient.invalidateQueries({ queryKey: ["admin-orders", token] });
      toast.success("Estado do pedido actualizado.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível actualizar o pedido.");
      await orders.refetch();
    }
  }

  async function registerWhatsAppOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const parsedTotal = Number(formData.get("total"));
    if (!Number.isFinite(parsedTotal) || parsedTotal <= 0) {
      toast.error("Introduza um valor válido para o pedido.");
      return;
    }
    setCreating(true);
    try {
      await createWhatsAppOrder({
        data: {
          token,
          name: String(formData.get("name") ?? ""),
          phone: String(formData.get("phone") ?? ""),
          type: String(formData.get("type") ?? "Take Away") as "Restaurante" | "Take Away" | "Recreação" | "Entrega ao Domicílio",
          total: parsedTotal,
          description: String(formData.get("description") ?? ""),
          notes: String(formData.get("notes") ?? ""),
        },
      });
      form.reset();
      setShowWhatsAppForm(false);
      await queryClient.invalidateQueries({ queryKey: ["admin-orders", token] });
      toast.success("Pedido do WhatsApp registado.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível registar o pedido.");
    } finally {
      setCreating(false);
    }
  }

  const visibleRows = rows.map((row, index) => ({ row, index })).filter(({ row }) =>
    filter === "Todos" || row[6] === filter || row[7] === filter
  ).reverse();

  return (
    <section>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div><h2 className="font-display text-2xl">Pedidos</h2><p className="text-sm text-slate-500">Pedidos submetidos no site e pedidos registados manualmente a partir do WhatsApp.</p></div>
        <div className="flex gap-2">
          <button type="button" onClick={() => orders.refetch()} className="rounded-lg border bg-white px-3 py-2 text-sm"><RefreshCw size={15} className="mr-2 inline" />Actualizar</button>
          <button type="button" onClick={() => setShowWhatsAppForm((value) => !value)} className="rounded-lg bg-orange-500 px-3 py-2 text-sm font-semibold text-white hover:bg-orange-600">Registar WhatsApp</button>
        </div>
      </div>
      {showWhatsAppForm && (
        <form onSubmit={registerWhatsAppOrder} className="mb-5 grid gap-3 rounded-xl border bg-white p-4 sm:grid-cols-2">
          <h3 className="font-semibold sm:col-span-2">Novo pedido recebido pelo WhatsApp</h3>
          <label className="text-xs font-medium text-slate-600">Nome do cliente<input name="name" required minLength={2} maxLength={80} className="mt-1 w-full rounded-lg border px-3 py-2 text-sm" /></label>
          <label className="text-xs font-medium text-slate-600">Telefone<input name="phone" required type="tel" minLength={6} maxLength={25} className="mt-1 w-full rounded-lg border px-3 py-2 text-sm" /></label>
          <label className="text-xs font-medium text-slate-600">Tipo de pedido<select name="type" className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"><option>Take Away</option><option>Restaurante</option><option>Entrega ao Domicílio</option><option>Recreação</option></select></label>
          <label className="text-xs font-medium text-slate-600">Total (Kz)<input name="total" required type="number" min="1" step="1" className="mt-1 w-full rounded-lg border px-3 py-2 text-sm" /></label>
          <label className="text-xs font-medium text-slate-600 sm:col-span-2">Produtos e quantidades<textarea name="description" required rows={3} maxLength={3000} placeholder="Ex.: 2x Pizza Mista Grande; 1x Sumo natural" className="mt-1 w-full rounded-lg border px-3 py-2 text-sm" /></label>
          <label className="text-xs font-medium text-slate-600 sm:col-span-2">Observações<textarea name="notes" rows={2} maxLength={1000} className="mt-1 w-full rounded-lg border px-3 py-2 text-sm" /></label>
          <div className="flex justify-end gap-2 sm:col-span-2"><button type="button" onClick={() => setShowWhatsAppForm(false)} className="rounded-lg border px-4 py-2 text-sm">Cancelar</button><button disabled={creating} className="rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{creating ? "A registar…" : "Guardar pedido"}</button></div>
        </form>
      )}
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <label className="text-sm text-slate-600">Filtrar:</label>
        <select value={filter} onChange={(event) => setFilter(event.target.value)} className="rounded-lg border bg-white px-3 py-2 text-sm">
          <option>Todos</option><option>Website</option><option>WhatsApp</option><option>Aguardando envio</option><option>Recebido</option><option>Confirmado</option><option>Em preparação</option><option>Pronto</option><option>Concluído</option><option>Cancelado</option>
        </select>
        <span className="text-xs text-slate-500">{visibleRows.length} pedido(s)</span>
      </div>
      {orders.isLoading ? <p className="py-8 text-center text-sm text-slate-500">A carregar pedidos…</p> :
        orders.isError ? <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">Falha ao carregar pedidos. Confirme se existe a folha Pedidos no Google Sheets.</p> :
        visibleRows.length === 0 ? <div className="rounded-xl border bg-white p-8 text-center text-sm text-slate-500">Nenhum pedido encontrado.</div> :
        <div className="space-y-3">{visibleRows.map(({ row, index }) => {
          let description = row[8];
          try {
            const items = JSON.parse(row[8] || "[]") as { name?: string; quantity?: number }[];
            description = items.map((item) => `${item.quantity ?? 1}x ${item.name ?? "Produto"}`).join(" · ");
          } catch { /* Display plain WhatsApp description. */ }
          const phone = row[3].replace(/\D/g, "");
          const waPhone = phone.startsWith("244") ? phone : phone.length === 9 ? `244${phone}` : phone;
          return (
            <article key={row[0]} className="rounded-xl border bg-white p-4 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div><p className="font-semibold">{row[0]}</p><p className="text-sm text-slate-600">{row[2]} · {row[3]}</p><p className="text-xs text-slate-400">{row[1]} · {row[7]}</p></div>
                <p className="font-semibold tabular-nums">{Number(row[5] || 0).toLocaleString("pt-PT")} Kz</p>
              </div>
              <p className="my-3 text-sm">{description}</p>
              {row[9] && <p className="mb-2 text-xs text-slate-500">Observações: {row[9]}</p>}
              {row[10] && <p className="mb-2 text-xs text-slate-500">Endereço: {row[10]}</p>}
              <div className="flex flex-wrap items-center gap-2 border-t pt-3">
                <label className="text-xs font-medium text-slate-600">Estado</label>
                <select value={row[6]} onChange={(event) => void changeStatus(index, event.target.value)} className="min-w-0 flex-1 rounded-lg border bg-white px-3 py-2 text-sm">
                  <option>Recebido</option><option>Confirmado</option><option>Em preparação</option><option>Pronto</option><option>Concluído</option><option>Cancelado</option>
                </select>
                <a href={`https://wa.me/${waPhone}`} target="_blank" rel="noreferrer" className="rounded-lg border border-green-200 px-3 py-2 text-sm font-medium text-green-700">Abrir WhatsApp</a>
              </div>
            </article>
          );
        })}</div>
      }
    </section>
  );
}

function Login({ email,password,showPassword,loginError,setEmail,setPassword,setShowPassword,onSubmit }:{
  email:string; password:string; showPassword:boolean; loginError:string;
  setEmail:Dispatch<SetStateAction<string>>; setPassword:Dispatch<SetStateAction<string>>;
  setShowPassword:Dispatch<SetStateAction<boolean>>; onSubmit:(e:FormEvent)=>void
}) {
  return <div className="min-h-screen bg-[#062f20] px-4 py-12 text-white"><div className="mx-auto max-w-sm">
    <div className="mb-8 text-center"><div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-gold/50 text-gold"><LogIn/></div>
      <p className="text-xs uppercase tracking-[0.3em] text-gold">Área reservada</p><h1 className="mt-2 font-display text-3xl">Gestão R Club</h1><p className="mt-2 text-sm text-white/60">Acesso exclusivo à administração.</p>
    </div>
    <form onSubmit={onSubmit} className="space-y-4 rounded-2xl border border-white/10 bg-black/20 p-6">
      <label className="block text-sm">Email<input value={email} onChange={e=>setEmail(e.target.value)} type="email" required className="mt-1 w-full rounded-xl border border-white/15 bg-black/20 px-4 py-3 text-white outline-none"/></label>
      <label className="block text-sm">Palavra-passe<div className="relative mt-1">
        <input value={password} onChange={e=>setPassword(e.target.value)} type={showPassword?"text":"password"} required className="w-full rounded-xl border border-white/15 bg-black/20 px-4 py-3 pr-11 text-white outline-none"/>
        <button type="button" aria-label={showPassword ? "Ocultar palavra-passe" : "Mostrar palavra-passe"} onClick={()=>setShowPassword(v=>!v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/60">{showPassword?<EyeOff size={18}/>:<Eye size={18}/>}</button>
      </div></label>
      {loginError && <div role="alert" className="rounded-xl border border-red-300/20 bg-red-950/30 px-3 py-2 text-sm text-red-200">{loginError}</div>}
      <button type="submit" className="flex w-full items-center justify-center gap-2 rounded-xl bg-gold px-4 py-3 font-semibold text-black"><LogIn size={18}/> Entrar</button>
    </form>
  </div></div>;
}

function Field({label,value,onChange,type="text",placeholder}:{
  label:string; value:string|number; onChange:(v:string)=>void; type?:string; placeholder?:string
}) {
  return <label className="block text-xs font-medium text-slate-600">{label}
    <input type={type} value={value} placeholder={placeholder} onChange={e=>onChange(e.target.value)}
      className="mt-1 w-full rounded-lg border bg-card px-3 py-2 text-sm outline-none focus:border-emerald-700"/>
  </label>;
}

function Shell({title,add,children}:{title:string;add:()=>void;children:ReactNode}) {
  return <section><div className="mb-4 flex items-center justify-between"><div><h2 className="font-display text-2xl">{title}</h2><p className="text-sm text-slate-500">Edite o conteúdo que aparece no site.</p></div>
    <button type="button" onClick={add} className="inline-flex items-center gap-2 rounded-full border border-emerald-800 px-4 py-2 text-sm font-semibold text-emerald-900 hover:bg-emerald-50"><Plus size={17}/> Adicionar</button>
  </div><div className="space-y-3">{children}</div></section>;
}

function MenuEditor({rows,setRows,token}:{rows:MenuItem[];setRows:Dispatch<SetStateAction<MenuItem[]>>;token:string}) {
  function update(index:number, patch:Partial<MenuItem>) {
    setRows(current => current.map((row,i) => i === index ? {...row,...patch} : row));
  }

  function updateOption(index:number, optionIndex:number, patch:Partial<{label:string;price:number}>) {
    setRows(current => current.map((row,i) => i === index
      ? {...row, priceOptions:(row.priceOptions ?? []).map((option,j) => j === optionIndex ? {...option,...patch} : option)}
      : row));
  }

  function addOption(index:number) {
    setRows(current => current.map((row,i) => i === index
      ? {...row, priceOptions:[...(row.priceOptions ?? []), {label:"Novo tamanho",price:row.price}]}
      : row));
  }

  function removeOption(index:number, optionIndex:number) {
    setRows(current => current.map((row,i) => i === index
      ? {...row, priceOptions:(row.priceOptions ?? []).filter((_,j) => j !== optionIndex)}
      : row));
  }

  return <Shell title="Menu" add={()=>setRows(r=>[...r,{id:crypto.randomUUID(),name:"",description:"",category:"Pratos com Frango",price:0,image:"",available:true}])}>
    {rows.map((r,i)=><div key={r.id} className="grid gap-4 rounded-2xl border bg-card p-4 md:grid-cols-6">
      <div className="grid gap-3 md:col-span-5 md:grid-cols-4">
        <Field label="Nome" value={r.name} onChange={v=>update(i,{name:v})}/>
        <Field label="Descrição" value={r.description} onChange={v=>update(i,{description:v})}/>
        <Field label="Categoria" value={r.category} onChange={v=>update(i,{category:v})}/>
        <Field label="Preço base/único (Kz)" type="number" value={r.price} onChange={v=>update(i,{price:Number(v)})}/>
      </div>
      <div className="md:col-span-1"><ImageUploader token={token} value={r.image} onChange={url=>update(i,{image:url})}/></div>

      <div className="space-y-3 rounded-xl border border-amber-200 bg-amber-50/50 p-3 md:col-span-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-sm font-semibold text-slate-800">Tamanhos e preços opcionais</p>
            <p className="text-xs text-slate-500">Use esta área para pizzas ou produtos com mais de um preço.</p>
          </div>
          <button type="button" onClick={()=>addOption(i)} className="rounded-full border border-emerald-800 px-3 py-1.5 text-xs font-semibold text-emerald-900 hover:bg-emerald-50">
            <Plus className="mr-1 inline h-3.5 w-3.5"/> Adicionar tamanho
          </button>
        </div>
        {(r.priceOptions ?? []).length === 0 ? (
          <p className="text-xs text-slate-500">Este produto utiliza apenas o preço base/único acima.</p>
        ) : (
          <div className="grid gap-2 sm:grid-cols-3">
            {r.priceOptions?.map((option,j)=><div key={j} className="grid grid-cols-[1fr_100px_34px] items-end gap-2 rounded-lg bg-white p-2">
              <Field label="Tamanho/opção" value={option.label} onChange={v=>updateOption(i,j,{label:v})}/>
              <Field label="Preço (Kz)" type="number" value={option.price} onChange={v=>updateOption(i,j,{price:Number(v)})}/>
              <button type="button" aria-label="Remover tamanho" title="Remover tamanho" onClick={()=>removeOption(i,j)} className="mb-1 flex h-9 w-9 items-center justify-center rounded-lg text-red-600 hover:bg-red-50">
                <X size={17}/>
              </button>
            </div>)}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between border-t pt-3 md:col-span-6 md:border-t-0 md:pt-0">
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={r.available} onChange={e=>update(i,{available:e.target.checked})}/> Disponível</label>
        <button type="button" onClick={()=>setRows(x=>x.filter((_,j)=>j!==i))} className="inline-flex items-center gap-2 rounded-lg p-2 text-sm text-red-600 hover:bg-red-50"><Trash2 size={18}/> Remover</button>
      </div>
    </div>)}
  </Shell>;
}

function EventEditor({rows,setRows,token}:{rows:EventItem[];setRows:Dispatch<SetStateAction<EventItem[]>>;token:string}) {
  return <Shell title="Eventos" add={()=>setRows(r=>[...r,{id:crypto.randomUUID(),title:"",description:"",image:"",date:"",time:""}])}>
    {rows.map((r,i)=><div key={r.id} className="grid gap-4 rounded-2xl border bg-card p-4 md:grid-cols-6">
      <div className="grid gap-3 md:col-span-5 md:grid-cols-4">
        <Field label="Título" value={r.title} onChange={v=>setRows(x=>x.map((a,j)=>j===i?{...a,title:v}:a))}/>
        <Field label="Descrição" value={r.description} onChange={v=>setRows(x=>x.map((a,j)=>j===i?{...a,description:v}:a))}/>
        <Field label="Data" value={r.date} placeholder="Ex.: 2026-10-31" onChange={v=>setRows(x=>x.map((a,j)=>j===i?{...a,date:v}:a))}/>
        <Field label="Hora" value={r.time} placeholder="Ex.: 19:00" onChange={v=>setRows(x=>x.map((a,j)=>j===i?{...a,time:v}:a))}/>
      </div>
      <div className="md:col-span-1"><ImageUploader token={token} value={r.image} onChange={url=>setRows(x=>x.map((a,j)=>j===i?{...a,image:url}:a))}/></div>
      <div className="flex justify-end border-t pt-3 md:col-span-6 md:pt-0"><button type="button" onClick={()=>setRows(x=>x.filter((_,j)=>j!==i))} className="inline-flex items-center gap-2 rounded-lg p-2 text-sm text-red-600 hover:bg-red-50"><Trash2 size={18}/> Remover</button></div>
    </div>)}
  </Shell>;
}

function AnnouncementEditor({rows,setRows}:{rows:Announcement[];setRows:Dispatch<SetStateAction<Announcement[]>>}) {
  return <Shell title="Anúncios" add={()=>setRows(r=>[...r,{text:"",icon:"✨",active:true}])}>
    {rows.map((r,i)=><div key={i} className="grid gap-3 rounded-2xl border bg-card p-4 md:grid-cols-[1fr_100px_130px_50px]">
      <Field label="Texto" value={r.text} onChange={v=>setRows(x=>x.map((a,j)=>j===i?{...a,text:v}:a))}/>
      <Field label="Ícone" value={r.icon} onChange={v=>setRows(x=>x.map((a,j)=>j===i?{...a,icon:v}:a))}/>
      <label className="flex items-end gap-2 pb-2 text-sm"><input type="checkbox" checked={r.active} onChange={e=>setRows(x=>x.map((a,j)=>j===i?{...a,active:e.target.checked}:a))}/> Ativo</label>
      <button type="button" onClick={()=>setRows(x=>x.filter((_,j)=>j!==i))} className="self-end rounded-lg p-2 text-red-600 hover:bg-red-50" title="Remover anúncio"><Trash2 size={18}/></button>
    </div>)}
  </Shell>;
}

function RecreationEditor({rows,setRows,token}:{rows:RecreationItem[];setRows:Dispatch<SetStateAction<RecreationItem[]>>;token:string}) {
  return <Shell title="Recreação" add={()=>setRows(r=>[...r,{id:crypto.randomUUID(),name:"",description:"",category:"Outros",price:0,image:"",available:true}])}>
    {rows.map((r,i)=><div key={r.id} className="grid gap-4 rounded-2xl border bg-card p-4 md:grid-cols-6">
      <div className="grid gap-3 md:col-span-5 md:grid-cols-4">
        <Field label="Nome" value={r.name} onChange={v=>setRows(x=>x.map((a,j)=>j===i?{...a,name:v}:a))}/>
        <Field label="Descrição" value={r.description} onChange={v=>setRows(x=>x.map((a,j)=>j===i?{...a,description:v}:a))}/>
        <Field label="Categoria" value={r.category} onChange={v=>setRows(x=>x.map((a,j)=>j===i?{...a,category:v}:a))}/>
        <Field label="Preço (Kz)" type="number" value={r.price} onChange={v=>setRows(x=>x.map((a,j)=>j===i?{...a,price:Number(v)}:a))}/>
      </div>
      <div className="md:col-span-1"><ImageUploader token={token} value={r.image} onChange={url=>setRows(x=>x.map((a,j)=>j===i?{...a,image:url}:a))}/></div>
      <div className="flex items-center justify-between border-t pt-3 md:col-span-6 md:border-t-0 md:pt-0">
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={r.available} onChange={e=>setRows(x=>x.map((a,j)=>j===i?{...a,available:e.target.checked}:a))}/> Disponível</label>
        <button type="button" onClick={()=>setRows(x=>x.filter((_,j)=>j!==i))} className="inline-flex items-center gap-2 rounded-lg p-2 text-sm text-red-600 hover:bg-red-50"><Trash2 size={18}/> Remover</button>
      </div>
    </div>)}
  </Shell>;
}

function ImageUploader({token,value,onChange}:{token:string;value:string;onChange:(url:string)=>void}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading,setUploading] = useState(false);

  async function selectFile(file: File | undefined) {
    if (!file) return;
    if (!["image/jpeg","image/png","image/webp"].includes(file.type)) {
      toast.error("Escolha uma foto JPG, PNG ou WEBP.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("A foto deve ter no máximo 5 MB.");
      return;
    }

    setUploading(true);
    try {
      const base64 = await fileToBase64(file);
      const result = await adminUploadImage({
        data: {
          token,
          fileName: file.name,
          contentType: file.type as "image/jpeg" | "image/png" | "image/webp",
          base64,
        },
      });
      onChange(result.url);
      toast.success("Foto carregada com sucesso");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível carregar a foto.");
    } finally {
      setUploading(false);
    }
  }

  return <div className="space-y-2">
    <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden"
      onChange={e=>{void selectFile(e.target.files?.[0]);e.currentTarget.value="";}}/>
    <button type="button" disabled={uploading} onClick={()=>inputRef.current?.click()}
      className="flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-emerald-700 px-3 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-50 disabled:opacity-50">
      {uploading?<RefreshCw className="animate-spin" size={15}/>:<ImagePlus size={15}/>}
      {uploading?"A carregar…":value?"Substituir foto":"Escolher foto"}
    </button>
    {value ? <div className="relative overflow-hidden rounded-lg border bg-slate-100">
      <img src={value} alt="Pré-visualização" className="h-28 w-full object-cover"/>
      <button type="button" onClick={()=>onChange("")} className="absolute right-1 top-1 rounded-full bg-card/95 p-1 text-red-600 shadow" title="Remover foto"><X size={14}/></button>
    </div> : <div className="flex h-28 items-center justify-center rounded-lg border border-dashed text-xs text-slate-400">Sem foto</div>}
  </div>;
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve,reject)=>{
    const reader = new FileReader();
    reader.onload = ()=>{ const result=String(reader.result||""); resolve(result.includes(",")?result.split(",")[1]:result); };
    reader.onerror = ()=>reject(new Error("Não foi possível ler a foto selecionada."));
    reader.readAsDataURL(file);
  });
}

function padRows(values: (string | number | boolean)[][], width: number) {
  const maxRows = 999;
  const padded = values.slice(0, maxRows);
  while (padded.length < maxRows) padded.push(Array.from({length: width}, () => ""));
  return padded;
}

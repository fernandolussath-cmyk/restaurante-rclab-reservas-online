import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState, type Dispatch, type FormEvent, type ReactNode, type SetStateAction } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  CalendarDays, Eye, EyeOff, Gamepad2, ImagePlus, LogIn, LogOut, Megaphone,
  Plus, RefreshCw, Save, Trash2, Utensils, X, Menu as MenuIcon, ChevronDown,
} from "lucide-react";
import { toast } from "sonner";
import { adminLogin, adminWriteSheet, adminGetOrders, adminUpdateOrderStatus, adminMarkOrderPaid } from "@/lib/admin.functions";
import { adminWriteMenuSheet } from "@/lib/admin-menu.functions";
import { adminUploadImage } from "@/lib/admin-upload.functions";
import { announcementsQueryOptions, eventsQueryOptions, menuQueryOptions, recreationQueryOptions } from "@/lib/queries";
import { MENU_CATEGORIES, type Announcement, type EventItem, type MenuItem, type RecreationItem } from "@/lib/sheets-types";
import { menuSheetRows } from "@/lib/menu-utils";
import { Toaster } from "@/components/ui/sonner";
import { AdminWorkspace } from "@/components/AdminWorkspace";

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

type Tab = "dashboard" | "pedidos" | "categorias" | "produtos" | "menu" | "eventos" | "anuncios" | "recreacao" | "qr" | "equipa" | "clientes" | "fidelidade" | "cupons" | "relatorios" | "exportacoes" | "financas" | "faturas" | "planos" | "conta" | "caixa" | "configuracoes";

function AdminPage() {
  const [token, setToken] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [tab, setTab] = useState<Tab>("dashboard");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [expandedSections, setExpandedSections] = useState<string[]>(["Principal"]);
  const [saving, setSaving] = useState(false);
  const [tableCount, setTableCount] = useState(10);
  const queryClient = useQueryClient();

  useEffect(() => { setToken(window.sessionStorage.getItem("rclub_admin_token") || ""); }, []);

  const menu = useQuery({ ...menuQueryOptions, enabled: !!token });
  const events = useQuery({ ...eventsQueryOptions, enabled: !!token });
  const announcements = useQuery({ ...announcementsQueryOptions, enabled: !!token });
  const recreation = useQuery({ ...recreationQueryOptions, enabled: !!token });
  const orders = useQuery({queryKey:["admin-orders"],queryFn:()=>adminGetOrders({data:{token}}),enabled:!!token,refetchInterval:15000});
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

  const sections: {title:string;items:[Tab,string][]}[] = [
    {title:"Principal",items:[["dashboard","Dashboard"],["pedidos","Pedidos"]]},
    {title:"Cardápio",items:[["categorias","Categorias"],["produtos","Produtos"],["menu","Cardápios"],["eventos","Eventos"],["anuncios","Anúncios"],["recreacao","Recreação"]]},
    {title:"Operacional",items:[["qr","QR Mesas"],["equipa","Equipe"]]},
    {title:"Marketing",items:[["clientes","Clientes"],["fidelidade","Fidelidade"],["cupons","Cupons"]]},
    {title:"Dados",items:[["relatorios","Relatórios"],["exportacoes","Exportações"]]},
    {title:"Financeiro",items:[["financas","Finanças"],["faturas","Faturas/Vendas"],["planos","Planos"],["conta","Conta Corrente"],["caixa","Caixa"]]},
  ];
  const toggleSection = (title:string) => setExpandedSections(current => current.includes(title) ? current.filter(item=>item!==title) : [...current,title]);
  const selectTab = (id:Tab) => { setTab(id); setMobileMenuOpen(false); };
  const renderNavigation = () => (
    <nav className="space-y-2">
      {sections.map(group=>(
        <section key={group.title} className="overflow-hidden rounded-xl">
          <button type="button" onClick={()=>toggleSection(group.title)} aria-expanded={expandedSections.includes(group.title)} className={`flex w-full items-center justify-between rounded-lg px-3 py-3 text-xs font-bold uppercase tracking-wider transition ${expandedSections.includes(group.title)?"bg-orange-50 text-orange-700":"text-slate-500 hover:bg-slate-50"}`}>
            <span>{group.title}</span><ChevronDown size={17} className={`transition-transform ${expandedSections.includes(group.title)?"rotate-180":""}`}/>
          </button>
          {expandedSections.includes(group.title)&&<div className="mt-1 space-y-1 pb-2">
            {group.items.map(([id,label])=><button key={id} type="button" onClick={()=>selectTab(id)} className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium transition ${tab===id?"bg-orange-500 text-white shadow-sm":"text-slate-700 hover:bg-slate-100"}`}>{label}</button>)}
          </div>}
        </section>
      ))}
      <div className="border-t pt-3">
        <button type="button" onClick={()=>selectTab("configuracoes")} className={`w-full rounded-xl px-4 py-3 text-left text-sm font-medium ${tab==="configuracoes"?"bg-orange-500 text-white":"text-slate-700 hover:bg-slate-100"}`}>Configurações</button>
      </div>
    </nav>
  );
  const editable = ["menu","eventos","anuncios","recreacao"].includes(tab);
  async function changeOrderStatus(row:number,status:"Recebido"|"Em preparação"|"Pronto"|"Entregue"|"Cancelado"){try{await adminUpdateOrderStatus({data:{token,row,status}});await orders.refetch();toast.success("Estado do pedido actualizado");}catch(e){toast.error(e instanceof Error?e.message:"Falha ao actualizar pedido");}}
  const orderRows=(orders.data||[]).map((r,i)=>({r,row:i+1})).filter(({r})=>{
    const first=String(r[0]??"").trim().toLowerCase();
    return !!first && !["nº pedido","no pedido","pedido","número do pedido","numero do pedido","order number"].includes(first);
  });
  const orderCount=(status:string)=>orderRows.filter(({r})=>r[14]===status).length;
  async function markOrderPaid(row:number){try{await adminMarkOrderPaid({data:{token,row}});await orders.refetch();toast.success("Pagamento registado com sucesso");}catch(e){toast.error(e instanceof Error?e.message:"Falha ao registar pagamento");}}
  const paidOrderRows=orderRows.filter(({r})=>String(r[19]||"").toLowerCase()==="pago");
  const paidTotal=paidOrderRows.reduce((sum,{r})=>sum+(Number(r[13])||0),0);

  const labels:Record<string,string> = {dashboard:"Dashboard",pedidos:"Pedidos",categorias:"Categorias",produtos:"Produtos",menu:"Cardápios",eventos:"Eventos",anuncios:"Anúncios",recreacao:"Recreação",qr:"QR Mesas",equipa:"Equipe",clientes:"Clientes",fidelidade:"Fidelidade",cupons:"Cupons",relatorios:"Relatórios",exportacoes:"Exportações",financas:"Finanças",faturas:"Faturas/Vendas",planos:"Planos",conta:"Conta Corrente",caixa:"Caixa",configuracoes:"Configurações"};
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Toaster position="top-center" richColors />
      <header className="sticky top-0 z-30 border-b bg-white/95 backdrop-blur">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <button type="button" onClick={()=>setMobileMenuOpen(true)} aria-label="Abrir menu administrativo" className="rounded-lg border p-2 text-slate-700 md:hidden"><MenuIcon size={20}/></button>
            <div><p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">R Club Reencontro</p><h1 className="text-xl font-bold">Painel de Administração</h1></div>
          </div>
          <button onClick={logout} className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm"><LogOut size={16}/> Sair</button>
        </div>
      </header>
      <div className="flex min-h-[calc(100vh-64px)]">
        <aside className="hidden w-72 shrink-0 overflow-y-auto border-r bg-white p-4 md:block">{renderNavigation()}</aside>
        {mobileMenuOpen&&<div className="fixed inset-0 z-50 md:hidden">
          <button type="button" aria-label="Fechar menu" onClick={()=>setMobileMenuOpen(false)} className="absolute inset-0 bg-black/40"/>
          <aside className="relative z-10 h-full w-[min(86vw,340px)] overflow-y-auto bg-white p-4 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b pb-3"><div><p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">R Club Reencontro</p><p className="font-bold">Menu administrativo</p></div><button type="button" onClick={()=>setMobileMenuOpen(false)} aria-label="Fechar menu" className="rounded-lg p-2 hover:bg-slate-100"><X size={21}/></button></div>
            {renderNavigation()}
          </aside>
        </div>}
        <main className="min-w-0 flex-1 px-4 py-6">
          <div className="mb-6 flex items-center justify-between"><h2 className="text-2xl font-bold">{labels[tab]}</h2>{editable&&<button onClick={save} disabled={saving} className="rounded-xl bg-emerald-900 px-4 py-2 font-semibold text-white">{saving?"A guardar…":"Guardar alterações"}</button>}</div>
          {tab==="dashboard"&&<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"><div className="rounded-2xl border bg-white p-5"><p className="text-sm text-slate-500">Total pedidos</p><p className="text-3xl font-bold">{orderRows.length}</p></div><div className="rounded-2xl border bg-white p-5"><p className="text-sm text-slate-500">Recebidos</p><p className="text-3xl font-bold">{orderCount("Recebido")}</p></div><div className="rounded-2xl border bg-white p-5"><p className="text-sm text-slate-500">Em preparação</p><p className="text-3xl font-bold">{orderCount("Em preparação")}</p></div><div className="rounded-2xl border bg-white p-5"><p className="text-sm text-slate-500">Prontos</p><p className="text-3xl font-bold">{orderCount("Pronto")}</p></div><div className="flex flex-wrap gap-2 sm:col-span-2 lg:col-span-4">
            {([["pedidos","Pedidos"],["produtos","Produtos"],["eventos","Eventos"],["clientes","Clientes"],["relatorios","Relatórios"],["financas","Finanças"],["exportacoes","Exportações"],["caixa","Caixa"]] as [Tab,string][]).map(([id,label])=><button key={id} type="button" onClick={()=>selectTab(id)} className="rounded-xl border bg-white px-4 py-3 text-sm font-semibold hover:border-orange-400 hover:bg-orange-50">{label}</button>)}
          </div></div>}
          {tab==="pedidos"&&<section className="space-y-4">{orders.isLoading?<p>A carregar pedidos...</p>:orders.isError?<div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-800">{orders.error instanceof Error?orders.error.message:"Não foi possível consultar a folha de pedidos."}</div>:orderRows.length===0?<div className="rounded-2xl border bg-white p-8 text-center text-slate-500">Ainda não existem pedidos online registados.</div>:orderRows.slice().reverse().map(({r,row})=><article key={r[0]} className="rounded-2xl border bg-white p-4 shadow-sm"><div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="font-bold text-lg">#{r[0]}</h3><p className="text-sm text-slate-600">{r[1]||"Cliente na mesa"}{r[2]?" · "+r[2]:""}</p><p className="text-xs text-slate-500">{r[4]} · {r[5]} {r[6]}</p><div className="mt-2 flex flex-wrap gap-2"><span className={"rounded-full px-3 py-1 text-xs font-bold "+(r[16]==="Interno"?"bg-blue-100 text-blue-800":"bg-violet-100 text-violet-800")}>{r[16]||"Externo"}</span>{r[17]&&<span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold">Mesa {r[17]}</span>}{r[18]&&<span className="rounded-full bg-slate-100 px-3 py-1 text-xs">{r[18]}</span>}</div></div><div className="text-right"><p className="font-bold">{Number(r[13]||0).toLocaleString("pt-PT")} Kz</p><span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-semibold">{r[14]||"Recebido"}</span></div></div><div className="mt-3 whitespace-pre-wrap rounded-lg bg-slate-50 p-3 text-sm">{r[10]}</div>{r[7]&&<p className="mt-2 text-sm">Entrega: {r[7]} {r[8]}</p>}{r[9]&&<p className="mt-2 text-sm">Observações: {r[9]}</p>}<div className="mt-3 flex flex-wrap items-center gap-2"><span className={`rounded-full px-3 py-1 text-xs font-bold ${String(r[19]||"").toLowerCase()==="pago"?"bg-emerald-100 text-emerald-800":"bg-amber-100 text-amber-800"}`}>{String(r[19]||"").toLowerCase()==="pago"?"Pago":"Pendente"}</span>{r[20]&&<span className="text-xs text-slate-500">Pago em: {new Date(r[20]).toLocaleString("pt-PT")}</span>}{String(r[19]||"").toLowerCase()!=="pago"&&<button type="button" onClick={()=>markOrderPaid(row)} className="rounded-lg bg-emerald-700 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-800">Marcar como pago</button>}</div><div className="mt-4 flex flex-wrap gap-2">{(["Recebido","Em preparação","Pronto","Entregue","Cancelado"] as const).map(s=><button key={s} onClick={()=>changeOrderStatus(row,s)} className={`rounded-lg border px-3 py-2 text-xs font-semibold ${r[14]===s?"bg-orange-500 text-white":"hover:bg-slate-100"}`}>{s}</button>)}</div></article>)}</section>}
          {tab==="financas"&&<section className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border bg-white p-5"><p className="text-sm text-slate-500">Total recebido</p><p className="mt-1 text-3xl font-bold text-emerald-700">{paidTotal.toLocaleString("pt-PT")} Kz</p></div>
              <div className="rounded-2xl border bg-white p-5"><p className="text-sm text-slate-500">Pedidos pagos</p><p className="mt-1 text-3xl font-bold">{paidOrderRows.length}</p></div>
            </div>
            <div className="rounded-2xl border bg-white p-4"><h3 className="mb-3 text-lg font-bold">Relatório de pagamentos confirmados</h3>
              {paidOrderRows.length===0?<p className="py-6 text-center text-sm text-slate-500">Ainda não existem pagamentos confirmados.</p>:<div className="space-y-3">{paidOrderRows.slice().reverse().map(({r})=><article key={r[0]} className="rounded-xl border p-4">
                <div className="flex flex-wrap items-start justify-between gap-2"><div><p className="font-bold">Pedido #{r[0]}</p><p className="text-sm text-slate-600">{r[1]||"Cliente na mesa"}{r[2]?" · "+r[2]:""}</p><p className="text-xs text-slate-500">Pedido: {r[5]||"—"} {r[6]||""}</p></div><div className="text-right"><p className="font-bold text-emerald-700">{Number(r[13]||0).toLocaleString("pt-PT")} Kz</p><p className="text-xs text-slate-500">Pago: {r[20]?new Date(r[20]).toLocaleString("pt-PT"):"—"}</p></div></div>
                <p className="mt-2 whitespace-pre-wrap rounded-lg bg-slate-50 p-3 text-sm">{r[10]}</p>
              </article>)}</div>}
            </div>
          </section>}
          {tab==="categorias"&&<AdminWorkspace tab={tab} token={token} orders={orderRows} menuRows={menuRows} onNavigate={selectTab}/>}
          {["equipa","clientes","fidelidade","cupons","relatorios","exportacoes","faturas","planos","conta","caixa","configuracoes"].includes(tab)&&<AdminWorkspace tab={tab} token={token} orders={orderRows} menuRows={menuRows} onNavigate={selectTab}/>}

          {tab==="produtos"&&<MenuEditor rows={menuRows} setRows={setMenuRows} token={token}/>}
          {tab==="menu"&&<MenuEditor rows={menuRows} setRows={setMenuRows} token={token}/>}
          {tab==="eventos"&&<EventEditor rows={eventRows} setRows={setEventRows} token={token}/>}
          {tab==="anuncios"&&<AnnouncementEditor rows={announcementRows} setRows={setAnnouncementRows}/>}
          {tab==="recreacao"&&<RecreationEditor rows={recreationRows} setRows={setRecreationRows} token={token}/>}
          {tab==="qr"&&<section className="space-y-5">
            <div className="rounded-2xl border bg-white p-5">
              <h3 className="text-lg font-bold">Gerar QR Codes das mesas</h3>
              <p className="mt-1 text-sm text-slate-600">Cada código abre diretamente o menu e identifica automaticamente a mesa do cliente.</p>
              <div className="mt-4 flex flex-wrap items-end gap-3">
                <label className="text-sm font-medium">Quantidade de mesas
                  <input type="number" min={1} max={100} value={tableCount} onChange={e=>setTableCount(Math.max(1,Math.min(100,Number(e.target.value)||1)))} className="mt-1 block w-36 rounded-lg border px-3 py-2"/>
                </label>
                <button type="button" onClick={()=>window.print()} className="rounded-lg bg-emerald-900 px-4 py-2 font-semibold text-white">Imprimir / Guardar PDF</button>
              </div>
            </div>
            <div id="rclub-table-qrs" className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {Array.from({length:tableCount},(_,i)=>i+1).map(n=>{
                const table=String(n).padStart(2,"0");
                const url=typeof window!=="undefined"?window.location.origin+"/menu?mesa="+table:"/menu?mesa="+table;
                const qr="https://api.qrserver.com/v1/create-qr-code/?size=300x300&margin=12&data="+encodeURIComponent(url);
                return <article key={table} className="table-qr-card rounded-xl border bg-white p-3 text-center">
                  <img src={qr} alt={"QR Code Mesa "+table} className="mx-auto aspect-square w-full max-w-44 object-contain"/>
                  <h4 className="mt-2 text-lg font-bold">Mesa {table}</h4>
                  <p className="break-all text-[10px] text-slate-500">{url}</p>
                </article>;
              })}
            </div>
            <style>{"@media print { body * { visibility:hidden !important; } #rclub-table-qrs, #rclub-table-qrs * { visibility:visible !important; } #rclub-table-qrs { position:absolute; inset:0; width:100%; } .table-qr-card { break-inside:avoid; } }"}</style>
          </section>}
          {tab!=="dashboard"&&tab!=="pedidos"&&tab!=="menu"&&tab!=="eventos"&&tab!=="anuncios"&&tab!=="recreacao"&&tab!=="qr"&&tab!=="categorias"&&tab!=="produtos"&&tab!=="financas"&&tab!=="equipa"&&tab!=="clientes"&&tab!=="fidelidade"&&tab!=="cupons"&&tab!=="relatorios"&&tab!=="exportacoes"&&tab!=="faturas"&&tab!=="planos"&&tab!=="conta"&&tab!=="caixa"&&tab!=="configuracoes"&&<div className="rounded-2xl border bg-white p-6"><h3 className="text-lg font-semibold">{labels[tab]}</h3><p className="mt-2 text-slate-600">Módulo disponível na navegação. A funcionalidade específica será implementada progressivamente.</p></div>}
        </main>
      </div>
    </div>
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
        <label className="block text-xs font-medium text-slate-600">Categoria<select value={r.category} onChange={e=>update(i,{category:e.target.value})} className="mt-1 w-full rounded-lg border bg-card px-3 py-2 text-sm">{MENU_CATEGORIES.map(category=><option key={category} value={category}>{category}</option>)}</select></label>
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

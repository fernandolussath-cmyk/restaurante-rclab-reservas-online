import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Eye, EyeOff, LogIn, LogOut, Plus, Save, Trash2, Utensils, CalendarDays, Megaphone, Gamepad2 } from "lucide-react";
import { adminLogin, adminWriteSheet } from "@/lib/admin.functions";
import { menuQueryOptions, eventsQueryOptions, announcementsQueryOptions, recreationQueryOptions } from "@/lib/queries";
import type { MenuItem, EventItem, Announcement, RecreationItem } from "@/lib/sheets-types";
import { toast } from "sonner";

export const Route = createFileRoute("/gestao-rclub")({
  head: () => ({
    meta: [
      { title: "Gestão — R Club Reencontro" },
      { name: "robots", content: "noindex,nofollow,noarchive" },
    ],
  }),
  component: AdminPage,
});

type Tab = "menu" | "eventos" | "anuncios" | "recreacao";

const blankMenu = (): MenuItem => ({ id: crypto.randomUUID(), name: "", description: "", category: "Pratos Principais", price: 0, image: "", available: true });
const blankEvent = (): EventItem => ({ id: crypto.randomUUID(), title: "", description: "", image: "", date: "", time: "" });
const blankAnnouncement = (): Announcement => ({ text: "", icon: "✨", active: true });
const blankRecreation = (): RecreationItem => ({ id: crypto.randomUUID(), name: "", description: "", category: "Outros", price: 0, image: "", available: true });

function AdminPage() {
  const [token, setToken] = useState(() => sessionStorage.getItem("rclub_admin_token") || "");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [tab, setTab] = useState<Tab>("menu");
  const [saving, setSaving] = useState(false);
  const queryClient = useQueryClient();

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

  async function login(e: React.FormEvent) {
    e.preventDefault();
    try {
      const result = await adminLogin({ data: { email, password } });
      sessionStorage.setItem("rclub_admin_token", result.token);
      setToken(result.token);
      setPassword("");
      toast.success("Acesso autorizado");
    } catch {
      toast.error("Email ou palavra-passe incorretos");
    }
  }

  function logout() {
    sessionStorage.removeItem("rclub_admin_token");
    setToken("");
  }

  async function save() {
    if (!token) return;
    setSaving(true);
    try {
      let range: "Menu!A2:F1000" | "Eventos!A2:E1000" | "Anuncios!A2:C1000" | "Recreacao!A2:F1000";
      let values: (string | number | boolean)[][];
      if (tab === "menu") {
        range = "Menu!A2:F1000";
        values = menuRows.filter(x => x.name.trim()).map(x => [x.name, x.description, x.category, x.price, x.image, x.available]);
      } else if (tab === "eventos") {
        range = "Eventos!A2:E1000";
        values = eventRows.filter(x => x.title.trim()).map(x => [x.title, x.description, x.image, x.date, x.time]);
      } else if (tab === "anuncios") {
        range = "Anuncios!A2:C1000";
        values = announcementRows.filter(x => x.text.trim()).map(x => [x.text, x.icon, x.active]);
      } else {
        range = "Recreacao!A2:F1000";
        values = recreationRows.filter(x => x.name.trim()).map(x => [x.name, x.description, x.category, x.price, x.image, x.available]);
      }
      await adminWriteSheet({ data: { token, range, values } });
      await queryClient.invalidateQueries();
      toast.success("Alterações guardadas");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível guardar");
    } finally {
      setSaving(false);
    }
  }

  if (!token) {
    return (
      <div className="min-h-screen bg-[#062f20] px-4 py-12 text-white">
        <div className="mx-auto max-w-sm">
          <div className="mb-8 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-gold/50 bg-black/20 text-gold"><LogIn /></div>
            <p className="text-xs uppercase tracking-[0.3em] text-gold">Área reservada</p>
            <h1 className="mt-2 font-display text-3xl">Gestão R Club</h1>
            <p className="mt-2 text-sm text-white/60">Acesso exclusivo à administração do restaurante.</p>
          </div>
          <form onSubmit={login} className="space-y-4 rounded-2xl border border-white/10 bg-black/20 p-6 shadow-xl">
            <label className="block text-sm">Email<input value={email} onChange={e => setEmail(e.target.value)} type="email" required autoComplete="username" className="mt-1 w-full rounded-xl border border-white/15 bg-black/20 px-4 py-3 text-white outline-none focus:border-gold" /></label>
            <label className="block text-sm">Palavra-passe<div className="relative mt-1"><input value={password} onChange={e => setPassword(e.target.value)} type={showPassword ? "text" : "password"} required autoComplete="current-password" className="w-full rounded-xl border border-white/15 bg-black/20 px-4 py-3 pr-11 text-white outline-none focus:border-gold" /><button type="button" onClick={() => setShowPassword(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/60">{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button></div></label>
            <button className="flex w-full items-center justify-center gap-2 rounded-xl bg-gold px-4 py-3 font-semibold text-black transition hover:brightness-110"><LogIn size={18} /> Entrar</button>
          </form>
        </div>
      </div>
    );
  }

  const tabs = useMemo(() => [
    ["menu", "Menu", Utensils], ["eventos", "Eventos", CalendarDays], ["anuncios", "Anúncios", Megaphone], ["recreacao", "Recreação", Gamepad2],
  ] as const, []);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-30 border-b bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
          <div><p className="text-xs uppercase tracking-[0.25em] text-emerald-700">R Club Reencontro</p><h1 className="font-display text-2xl">Painel de Gestão</h1></div>
          <button onClick={logout} className="inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm hover:bg-slate-100"><LogOut size={16} /> Sair</button>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-6">
        <div className="mb-6 grid gap-2 rounded-2xl bg-emerald-950 p-2 sm:grid-cols-4">
          {tabs.map(([id, label, Icon]) => <button key={id} onClick={() => setTab(id)} className={`flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-medium transition ${tab === id ? "bg-white text-emerald-950" : "text-white/75 hover:bg-white/10"}`}><Icon size={17} />{label}</button>)}
        </div>

        {tab === "menu" && <MenuEditor rows={menuRows} setRows={setMenuRows} />}
        {tab === "eventos" && <EventEditor rows={eventRows} setRows={setEventRows} />}
        {tab === "anuncios" && <AnnouncementEditor rows={announcementRows} setRows={setAnnouncementRows} />}
        {tab === "recreacao" && <RecreationEditor rows={recreationRows} setRows={setRecreationRows} />}

        <div className="sticky bottom-4 mt-6 flex justify-end">
          <button disabled={saving} onClick={save} className="inline-flex items-center gap-2 rounded-full bg-emerald-900 px-6 py-3 font-semibold text-white shadow-lg disabled:opacity-50"><Save size={18} /> {saving ? "A guardar…" : "Guardar alterações"}</button>
        </div>
      </main>
    </div>
  );
}

function Field({ label, value, onChange, type = "text" }: { label: string; value: string | number; onChange: (v: string) => void; type?: string }) {
  return <label className="block text-xs font-medium text-slate-600">{label}<input type={type} value={value} onChange={e => onChange(e.target.value)} className="mt-1 w-full rounded-lg border bg-white px-3 py-2 text-sm outline-none focus:border-emerald-700" /></label>;
}

function MenuEditor({ rows, setRows }: { rows: MenuItem[]; setRows: React.Dispatch<React.SetStateAction<MenuItem[]>> }) {
  return <EditorShell title="Menu" onAdd={() => setRows(r => [...r, blankMenu()])}>{rows.map((r, i) => <div key={r.id} className="grid gap-3 rounded-xl border bg-white p-4 md:grid-cols-6"><Field label="Nome" value={r.name} onChange={v => setRows(x => x.map((a,j) => j===i?{...a,name:v}:a))}/><Field label="Descrição" value={r.description} onChange={v => setRows(x => x.map((a,j) => j===i?{...a,description:v}:a))}/><Field label="Categoria" value={r.category} onChange={v => setRows(x => x.map((a,j) => j===i?{...a,category:v}:a))}/><Field label="Preço (Kz)" type="number" value={r.price} onChange={v => setRows(x => x.map((a,j) => j===i?{...a,price:Number(v)}:a))}/><Field label="URL da imagem" value={r.image} onChange={v => setRows(x => x.map((a,j) => j===i?{...a,image:v}:a))}/><div className="flex items-end justify-between gap-2"><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={r.available} onChange={e=>setRows(x=>x.map((a,j)=>j===i?{...a,available:e.target.checked}:a))}/> Disponível</label><button onClick={()=>setRows(x=>x.filter((_,j)=>j!==i))} className="rounded-lg p-2 text-red-600 hover:bg-red-50"><Trash2 size={18}/></button></div></div>)}</EditorShell>;
}

function EventEditor({ rows, setRows }: { rows: EventItem[]; setRows: React.Dispatch<React.SetStateAction<EventItem[]>> }) {
  return <EditorShell title="Eventos" onAdd={() => setRows(r => [...r, blankEvent()])}>{rows.map((r,i)=><div key={r.id} className="grid gap-3 rounded-xl border bg-white p-4 md:grid-cols-5"><Field label="Título" value={r.title} onChange={v=>setRows(x=>x.map((a,j)=>j===i?{...a,title:v}:a))}/><Field label="Descrição" value={r.description} onChange={v=>setRows(x=>x.map((a,j)=>j===i?{...a,description:v}:a))}/><Field label="URL da imagem" value={r.image} onChange={v=>setRows(x=>x.map((a,j)=>j===i?{...a,image:v}:a))}/><Field label="Data" value={r.date} onChange={v=>setRows(x=>x.map((a,j)=>j===i?{...a,date:v}:a))}/><div className="flex items-end gap-2"><Field label="Hora" value={r.time} onChange={v=>setRows(x=>x.map((a,j)=>j===i?{...a,time:v}:a))}/><button onClick={()=>setRows(x=>x.filter((_,j)=>j!==i))} className="mb-0.5 rounded-lg p-2 text-red-600 hover:bg-red-50"><Trash2 size={18}/></button></div></div>)}</EditorShell>;
}

function AnnouncementEditor({ rows, setRows }: { rows: Announcement[]; setRows: React.Dispatch<React.SetStateAction<Announcement[]>> }) {
  return <EditorShell title="Anúncios" onAdd={() => setRows(r => [...r, blankAnnouncement()])}>{rows.map((r,i)=><div key={i} className="grid gap-3 rounded-xl border bg-white p-4 md:grid-cols-[1fr_100px_130px_50px]"><Field label="Texto" value={r.text} onChange={v=>setRows(x=>x.map((a,j)=>j===i?{...a,text:v}:a))}/><Field label="Ícone" value={r.icon} onChange={v=>setRows(x=>x.map((a,j)=>j===i?{...a,icon:v}:a))}/><label className="flex items-end gap-2 pb-2 text-sm"><input type="checkbox" checked={r.active} onChange={e=>setRows(x=>x.map((a,j)=>j===i?{...a,active:e.target.checked}:a))}/> Ativo</label><button onClick={()=>setRows(x=>x.filter((_,j)=>j!==i))} className="self-end rounded-lg p-2 text-red-600 hover:bg-red-50"><Trash2 size={18}/></button></div>)}</EditorShell>;
}

function RecreationEditor({ rows, setRows }: { rows: RecreationItem[]; setRows: React.Dispatch<React.SetStateAction<RecreationItem[]>> }) {
  return <EditorShell title="Recreação" onAdd={() => setRows(r => [...r, blankRecreation()])}>{rows.map((r,i)=><div key={r.id} className="grid gap-3 rounded-xl border bg-white p-4 md:grid-cols-6"><Field label="Nome" value={r.name} onChange={v=>setRows(x=>x.map((a,j)=>j===i?{...a,name:v}:a))}/><Field label="Descrição" value={r.description} onChange={v=>setRows(x=>x.map((a,j)=>j===i?{...a,description:v}:a))}/><Field label="Categoria" value={r.category} onChange={v=>setRows(x=>x.map((a,j)=>j===i?{...a,category:v}:a))}/><Field label="Preço (Kz)" type="number" value={r.price} onChange={v=>setRows(x=>x.map((a,j)=>j===i?{...a,price:Number(v)}:a))}/><Field label="URL da imagem" value={r.image} onChange={v=>setRows(x=>x.map((a,j)=>j===i?{...a,image:v}:a))}/><div className="flex items-end justify-between gap-2"><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={r.available} onChange={e=>setRows(x=>x.map((a,j)=>j===i?{...a,available:e.target.checked}:a))}/> Disponível</label><button onClick={()=>setRows(x=>x.filter((_,j)=>j!==i))} className="rounded-lg p-2 text-red-600 hover:bg-red-50"><Trash2 size={18}/></button></div></div>)}</EditorShell>;
}

function EditorShell({ title, onAdd, children }: { title: string; onAdd: () => void; children: React.ReactNode }) {
  return <section><div className="mb-4 flex items-center justify-between"><div><h2 className="font-display text-2xl">{title}</h2><p className="text-sm text-slate-500">Edite os conteúdos que aparecem no site público.</p></div><button onClick={onAdd} className="inline-flex items-center gap-2 rounded-full border border-emerald-800 px-4 py-2 text-sm font-semibold text-emerald-900 hover:bg-emerald-50"><Plus size={17}/> Adicionar</button></div><div className="space-y-3">{children}</div></section>;
}

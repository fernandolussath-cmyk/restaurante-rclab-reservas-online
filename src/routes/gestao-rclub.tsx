import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState, type Dispatch, type FormEvent, type ReactNode, type SetStateAction } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  CalendarDays, Eye, EyeOff, Gamepad2, ImagePlus, LogIn, LogOut, Megaphone,
  Plus, RefreshCw, Save, Trash2, Utensils, X,
} from "lucide-react";
import { toast } from "sonner";
import { adminLogin, adminWriteSheet } from "@/lib/admin.functions";
import { announcementsQueryOptions, eventsQueryOptions, menuQueryOptions, recreationQueryOptions } from "@/lib/queries";
import type { Announcement, EventItem, MenuItem, RecreationItem } from "@/lib/sheets-types";
import { Toaster } from "@/components/ui/sonner";

export const Route = createFileRoute("/gestao-rclub")({
  head: () => ({ meta: [{ title: "Gestão — R Club Reencontro" }, { name: "robots", content: "noindex,nofollow,noarchive" }] }),
  component: AdminPage,
});

type Tab = "menu" | "eventos" | "anuncios" | "recreacao";

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;
const IMAGE_BUCKET = "rclub-images";

function AdminPage() {
  const [token, setToken] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [tab, setTab] = useState<Tab>("menu");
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
        values = menuRows.filter((x) => x.name.trim()).map((x) => [x.name, x.description, x.category, x.price, x.image, x.available]);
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
      await adminWriteSheet({ data: { token, range, values: padRows(values, range.startsWith("Anuncios") ? 3 : range.startsWith("Eventos") ? 5 : 6) } });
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

  const tabs: [Tab, string, typeof Utensils][] = [
    ["menu", "Menu", Utensils], ["eventos", "Eventos", CalendarDays],
    ["anuncios", "Anúncios", Megaphone], ["recreacao", "Recreação", Gamepad2],
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Toaster position="top-center" richColors />
      <header className="sticky top-0 z-30 border-b bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4">
          <div><p className="text-xs uppercase tracking-[0.25em] text-emerald-700">R Club Reencontro</p><h1 className="font-display text-2xl">Painel de Gestão</h1></div>
          <div className="flex flex-wrap items-center gap-2">
            <Link to="/" className="inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium hover:bg-slate-50">Ver site</Link>
            <Link to="/reservas" className="inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium hover:bg-slate-50">Reservas</Link>
            <button type="button" onClick={logout} className="inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium hover:bg-slate-50"><LogOut size={16}/> Sair</button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-6">
        <div className="mb-6 grid gap-2 rounded-2xl bg-emerald-950 p-2 sm:grid-cols-4">
          {tabs.map(([id,label,Icon]) => (
            <button key={id} type="button" onClick={() => setTab(id)} aria-pressed={tab === id}
              className={`flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-medium transition ${tab === id ? "bg-white text-emerald-950" : "text-white/75 hover:bg-white/10 hover:text-white"}`}>
              <Icon size={17}/>{label}
            </button>
          ))}
        </div>
        {tab === "menu" && <MenuEditor rows={menuRows} setRows={setMenuRows} token={token}/>}
        {tab === "eventos" && <EventEditor rows={eventRows} setRows={setEventRows} token={token}/>}
        {tab === "anuncios" && <AnnouncementEditor rows={announcementRows} setRows={setAnnouncementRows}/>}
        {tab === "recreacao" && <RecreationEditor rows={recreationRows} setRows={setRecreationRows} token={token}/>}
        <div className="sticky bottom-4 mt-6 flex justify-end">
          <button type="button" disabled={saving} onClick={save} className="inline-flex items-center gap-2 rounded-full bg-emerald-900 px-6 py-3 font-semibold text-white shadow-lg disabled:opacity-50">
            {saving ? <RefreshCw className="animate-spin" size={18}/> : <Save size={18}/>}
            {saving ? "A guardar…" : "Guardar alterações"}
          </button>
        </div>
      </main>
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
      className="mt-1 w-full rounded-lg border bg-white px-3 py-2 text-sm outline-none focus:border-emerald-700"/>
  </label>;
}

function Shell({title,add,children}:{title:string;add:()=>void;children:ReactNode}) {
  return <section><div className="mb-4 flex items-center justify-between"><div><h2 className="font-display text-2xl">{title}</h2><p className="text-sm text-slate-500">Edite o conteúdo que aparece no site.</p></div>
    <button type="button" onClick={add} className="inline-flex items-center gap-2 rounded-full border border-emerald-800 px-4 py-2 text-sm font-semibold text-emerald-900 hover:bg-emerald-50"><Plus size={17}/> Adicionar</button>
  </div><div className="space-y-3">{children}</div></section>;
}

function MenuEditor({rows,setRows,token}:{rows:MenuItem[];setRows:Dispatch<SetStateAction<MenuItem[]>>;token:string}) {
  return <Shell title="Menu" add={()=>setRows(r=>[...r,{id:crypto.randomUUID(),name:"",description:"",category:"Pratos Principais",price:0,image:"",available:true}])}>
    {rows.map((r,i)=><div key={r.id} className="grid gap-4 rounded-2xl border bg-white p-4 md:grid-cols-6">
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

function EventEditor({rows,setRows,token}:{rows:EventItem[];setRows:Dispatch<SetStateAction<EventItem[]>>;token:string}) {
  return <Shell title="Eventos" add={()=>setRows(r=>[...r,{id:crypto.randomUUID(),title:"",description:"",image:"",date:"",time:""}])}>
    {rows.map((r,i)=><div key={r.id} className="grid gap-4 rounded-2xl border bg-white p-4 md:grid-cols-6">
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
    {rows.map((r,i)=><div key={i} className="grid gap-3 rounded-2xl border bg-white p-4 md:grid-cols-[1fr_100px_130px_50px]">
      <Field label="Texto" value={r.text} onChange={v=>setRows(x=>x.map((a,j)=>j===i?{...a,text:v}:a))}/>
      <Field label="Ícone" value={r.icon} onChange={v=>setRows(x=>x.map((a,j)=>j===i?{...a,icon:v}:a))}/>
      <label className="flex items-end gap-2 pb-2 text-sm"><input type="checkbox" checked={r.active} onChange={e=>setRows(x=>x.map((a,j)=>j===i?{...a,active:e.target.checked}:a))}/> Ativo</label>
      <button type="button" onClick={()=>setRows(x=>x.filter((_,j)=>j!==i))} className="self-end rounded-lg p-2 text-red-600 hover:bg-red-50" title="Remover anúncio"><Trash2 size={18}/></button>
    </div>)}
  </Shell>;
}

function RecreationEditor({rows,setRows,token}:{rows:RecreationItem[];setRows:Dispatch<SetStateAction<RecreationItem[]>>;token:string}) {
  return <Shell title="Recreação" add={()=>setRows(r=>[...r,{id:crypto.randomUUID(),name:"",description:"",category:"Outros",price:0,image:"",available:true}])}>
    {rows.map((r,i)=><div key={r.id} className="grid gap-4 rounded-2xl border bg-white p-4 md:grid-cols-6">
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
    if (!SUPABASE_URL || !SUPABASE_KEY) {
      toast.error("O armazenamento de fotos não está configurado.");
      return;
    }
    setUploading(true);
    try {
      const extension = file.type === "image/jpeg" ? "jpg" : file.type.split("/")[1];
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]+/g, "-").replace(/-+/g, "-").replace(/^[-.]+|[-.]+$/g, "").slice(0, 100) || `foto.${extension}`;
      const path = `admin/${crypto.randomUUID()}-${safeName}`;
      const response = await fetch(`${SUPABASE_URL.replace(/\/$/, "")}/storage/v1/object/${IMAGE_BUCKET}/${path}`, {
        method: "POST",
        headers: {
          apikey: SUPABASE_KEY,
          Authorization: `Bearer ${SUPABASE_KEY}`,
          "Content-Type": file.type,
          "cache-control": "31536000",
          "x-upsert": "false",
        },
        body: await file.arrayBuffer(),
      });
      if (!response.ok) {
        const detail = await response.text();
        console.error("Image upload failed", response.status, detail);
        throw new Error("Não foi possível carregar a foto.");
      }
      onChange(`${SUPABASE_URL.replace(/\/$/, "")}/storage/v1/object/public/${IMAGE_BUCKET}/${path}`);
      toast.success("Foto carregada com sucesso");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível carregar a foto.");
    } finally {
      setUploading(false);
    }
  }

  return <div className="space-y-2">
    <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={e=>{void selectFile(e.target.files?.[0]);e.currentTarget.value="";}}/>
    <button type="button" disabled={uploading} onClick={()=>inputRef.current?.click()} className="flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-emerald-700 px-3 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-50 disabled:opacity-50">
      {uploading?<RefreshCw className="animate-spin" size={15}/>:<ImagePlus size={15}/>}
      {uploading?"A carregar…":value?"Substituir foto":"Escolher foto"}
    </button>
    {value ? <div className="relative overflow-hidden rounded-lg border bg-slate-100">
      <img src={value} alt="Pré-visualização" className="h-28 w-full object-cover"/>
      <button type="button" onClick={()=>onChange("")} className="absolute right-1 top-1 rounded-full bg-white/90 p-1 text-red-600 shadow" title="Remover foto"><X size={14}/></button>
    </div> : <div className="flex h-28 items-center justify-center rounded-lg border border-dashed text-xs text-slate-400">Sem foto</div>}
  </div>;
}

function padRows(values: (string | number | boolean)[][], width: number) {
  const maxRows = 999;
  const padded = values.slice(0, maxRows);
  while (padded.length < maxRows) padded.push(Array.from({length: width}, () => ""));
  return padded;
}

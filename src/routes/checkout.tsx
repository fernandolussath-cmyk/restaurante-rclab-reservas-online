import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { z } from "zod";
import { useCart } from "@/lib/cart-store";
import { formatKz, waLink, WHATSAPP_NUMBER } from "@/lib/whatsapp";
import { Copy, Check, MessageCircle, Landmark, Smartphone, Hash, Bike, MapPin, ShoppingBag } from "lucide-react";
import { KursinhaPayButton } from "@/components/site/KursinhaPayButton"; 
import { submitOrder } from "@/lib/admin.functions";
import { toast } from "sonner";

const DELIVERY_FEE = 1000;

export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: [
      { title: "Checkout — R Club Reencontro" },
      { name: "description", content: "Finalize o seu pedido do menu, recreação ou entrega ao domicílio e envie o comprovativo pelo WhatsApp." },
      { property: "og:title", content: "Checkout — R Club Reencontro" },
      { property: "og:description", content: "Finalize o seu pedido e envie o comprovativo pelo WhatsApp." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CheckoutPage,
});

const schema = z.object({
  nome: z.string().trim().min(2).max(80),
  telefone: z.string().trim().min(6).max(20),
  email: z.string().trim().email().optional().or(z.literal("")),
  tipo: z.enum(["Restaurante", "Take Away", "Recreação", "Entrega ao Domicílio"]),
  data: z.string().min(1),
  hora: z.string().min(1),
  endereco: z.string().trim().max(200).optional(),
  localizacao: z.string().trim().max(300).optional(),
  observacoes: z.string().max(500).optional(),
}).refine((d) => d.tipo !== "Entrega ao Domicílio" || (d.endereco && d.endereco.length >= 4), {
    path: ["endereco"], message: "Informe o endereço de entrega",
  });

function generateOrderNumber() {
  const date = new Date();
  const yy = date.getFullYear().toString().slice(-2);
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  const rand = Math.floor(100 + Math.random() * 900);
  return `RC-${yy}${mm}${dd}-${rand}`;
}

function CheckoutPage() {
  const items = useCart((s) => s.items);
  const subtotal = useCart((s) => s.total());
  const clear = useCart((s) => s.clear);
  const [tableNumber, setTableNumber] = useState("");
  useEffect(() => { setTableNumber(new URLSearchParams(window.location.search).get("mesa") || ""); }, []);
  const [step, setStep] = useState<"form" | "pagamento" | "confirmado">("form");
  const [payload, setPayload] = useState<z.infer<typeof schema> | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [tipo, setTipo] = useState<"Restaurante" | "Take Away" | "Recreação" | "Entrega ao Domicílio">("Restaurante");
  const [orderNumber, setOrderNumber] = useState<string>("");
  const [sending, setSending] = useState(false);
  const [confirmationMethod, setConfirmationMethod] = useState<"admin" | "whatsapp" | "table" | null>(null);
  const [sendError, setSendError] = useState("");
  const deliveryFee = (payload?.tipo ?? tipo) === "Entrega ao Domicílio" ? DELIVERY_FEE : 0;
  const total = subtotal + deliveryFee;

  if (items.length === 0 && step === "form") {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <h1 className="font-display text-3xl">O seu carrinho está vazio</h1>
        <p className="mt-2 text-muted-foreground">Adicione produtos do menu ou brinquedos da recreação para continuar.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link to="/menu" className="rounded-full bg-primary px-6 py-3 font-semibold text-white">Ver Menu</Link>
          <Link to="/recreacao" className="rounded-full border border-primary px-6 py-3 font-semibold text-primary">Espaço Recreação</Link>
          <Link to="/reservas" className="rounded-full border border-primary px-6 py-3 font-semibold text-primary">Reservar Mesa</Link>
        </div>
      </div>
    );
  }

  async function sendInternalOrder() {
    if (!tableNumber || items.length === 0 || sending) return;
    setSending(true); setSendError("");
    const order = generateOrderNumber();
    try {
      const result = await submitOrder({data:{orderNumber:order,name:"",phone:"",email:"",type:"Restaurante",date:"",time:"",address:"",location:"",notes:"",items:items.map(i=>i.quantity+"x "+i.name+" ("+formatKz(i.price)+")").join("; "),subtotal,fee:0,total:subtotal,status:"Recebido",origin:"Interno",tableNumber,serviceMode:"Consumo no restaurante"}});
      if (!result?.ok) throw new Error("O servidor não confirmou o registo do pedido.");
      setOrderNumber(order); setConfirmationMethod("table"); clear(); setStep("confirmado");
    } catch(error) { const message=error instanceof Error?error.message:"Não foi possível registar o pedido."; setSendError(message); toast.error(message); }
    finally { setSending(false); }
  }

  async function sendAdminOrder() {
    if (!payload || items.length === 0 || sending) return;
    setSending(true); setSendError("");
    const order = generateOrderNumber();
    try {
      const result = await submitOrder({data:{orderNumber:order,name:payload.nome,phone:payload.telefone,email:payload.email||"",type:payload.tipo,date:payload.data,time:payload.hora,address:payload.endereco||"",location:payload.localizacao||"",notes:payload.observacoes||"",items:items.map(i=>i.quantity+"x "+i.name+" ("+formatKz(i.price)+")").join("; "),subtotal,fee:deliveryFee,total,status:"Recebido",origin:"Externo",tableNumber:"",serviceMode:payload.tipo}});
      if (!result?.ok) throw new Error("O servidor não confirmou o registo do pedido.");
      setOrderNumber(order); setConfirmationMethod("admin"); clear(); setStep("confirmado");
    } catch(error) { const message=error instanceof Error?error.message:"Não foi possível enviar o pedido para a administração."; setSendError(message); toast.error(message); }
    finally { setSending(false); }
  }

  function submitForm(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const raw = Object.fromEntries(new FormData(e.currentTarget).entries());
    const parsed = schema.safeParse(raw);
    if (!parsed.success) {
      const errs: Record<string, string> = {};
      parsed.error.issues.forEach((i) => (errs[i.path[0] as string] = i.message));
      setErrors(errs);
      return;
    }
    setErrors({});
    setPayload(parsed.data);
    setStep("pagamento");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function sendWhatsApp() {
    if (!payload || items.length === 0 || sending) return;
    setSendError("");
    const order = generateOrderNumber();
    const lines = [
      "*Novo Pedido — R Club Reencontro*",
      "📋 Nº: #"+order,
      "👤 "+payload.nome,
      "📞 "+payload.telefone,
      payload.email ? "✉️ "+payload.email : "",
      "🍽️ Tipo: "+payload.tipo,
      "📅 "+payload.data+"  🕐 "+payload.hora,
      payload.tipo === "Entrega ao Domicílio" && payload.endereco ? "📍 Endereço: "+payload.endereco : "",
      payload.tipo === "Entrega ao Domicílio" && payload.localizacao ? "🗺️ Localização: "+payload.localizacao : "",
      "", "*Produtos:*",
      ...items.map(i => "• "+i.quantity+"x "+i.name+" — "+formatKz(i.price * i.quantity)),
      "", "Subtotal: "+formatKz(subtotal),
      deliveryFee > 0 ? "Taxa de entrega: "+formatKz(deliveryFee) : "",
      "*Total: "+formatKz(total)+"*",
      payload.observacoes ? "📝 Observações: "+payload.observacoes : "",
      "", "Vou anexar o comprovativo de pagamento, se aplicável."
    ].filter(Boolean).join("\n");
    setOrderNumber(order); setConfirmationMethod("whatsapp");
    const url = waLink(lines);
    const popup = window.open(url, "_blank");
    if (!popup) window.location.href = url;
    setStep("confirmado");
  }

  return (
    <div className="bg-secondary py-14">
      <div className="mx-auto max-w-5xl px-4">
        <h1 className="font-display text-4xl">{step === "form" ? "Checkout" : "Pagamento"}</h1>

        {step === "form" && tableNumber && (
          <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
            <section className="space-y-4 rounded-2xl border bg-card p-6">
              <div className="rounded-xl bg-primary/10 p-4"><p className="text-sm text-muted-foreground">Pedido interno</p><h2 className="text-2xl font-bold text-primary">Mesa {tableNumber}</h2><p className="mt-1 text-sm">Não precisamos dos seus dados pessoais. O pedido será enviado diretamente à equipa do restaurante.</p></div>
              <button type="button" onClick={sendInternalOrder} disabled={sending} className="w-full rounded-full bg-primary py-4 font-semibold text-white disabled:opacity-60">{sending ? "A enviar pedido..." : "Enviar pedido da Mesa "+tableNumber}</button>{sendError && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{sendError}</p>}
              <a href={"/menu?mesa="+encodeURIComponent(tableNumber)} className="block text-center text-sm text-primary underline">Voltar ao menu</a>
            </section>
            <Summary items={items} subtotal={subtotal} deliveryFee={0} total={subtotal}/>
          </div>
        )}
        {step === "form" && !tableNumber && (
          <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
            <form onSubmit={submitForm} className="grid gap-4 rounded-2xl border bg-card p-6">
              <F label="Nome Completo" name="nome" error={errors.nome} />
              <F label="WhatsApp / Número de telefone" name="telefone" type="tel" error={errors.telefone} />
              <div>
                <label className="text-sm font-medium">Tipo de Pedido</label>
                <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {(["Restaurante", "Take Away", "Recreação", "Entrega ao Domicílio"] as const).map((t) => (
                    <label key={t} className="flex cursor-pointer items-center gap-2 rounded-lg border p-3 text-sm has-[:checked]:border-gold has-[:checked]:bg-gold/10">
                      <input
                        type="radio"
                        name="tipo"
                        value={t}
                        checked={tipo === t}
                        onChange={() => setTipo(t)}
                        className="accent-primary"
                      />
                      <span className="flex items-center gap-1">
                        {t === "Entrega ao Domicílio" && <Bike className="h-4 w-4" />}
                        {t}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
              {tipo === "Entrega ao Domicílio" && (
                <div className="space-y-3 rounded-xl border border-gold/40 bg-gold/10 p-4">
                  <div className="flex items-start gap-2 text-sm text-primary">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
                    <p>
                      <strong>Encomendas apenas nas imediações da cidade!</strong> Taxa de entrega adicional de{" "}
                      <strong>{formatKz(DELIVERY_FEE)}</strong>.
                    </p>
                  </div>
                  <F label="Endereço de entrega" name="endereco" placeholder="Bairro, rua, referência" error={errors.endereco} />
                  <div>
                    <label className="text-sm font-medium">Localização exata (link Google Maps ou coordenadas)</label>
                    <input
                      name="localizacao"
                      placeholder="Ex.: https://maps.app.goo.gl/... ou -12.3866, 16.9333"
                      className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none transition focus:border-gold focus:ring-1 focus:ring-gold"
                    />
                    <p className="mt-1 text-xs text-muted-foreground">
                      Dica: abra o Google Maps, toque na sua localização e partilhe o link.
                    </p>
                  </div>
                </div>
              )}
              <div className="grid gap-4 sm:grid-cols-2">
                <F label="Data" name="data" type="date" error={errors.data} />
                <F label="Hora" name="hora" type="time" error={errors.hora} />
              </div>
              <div>
                <label className="text-sm font-medium">Observações</label>
                <textarea name="observacoes" rows={3} className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm" />
              </div>
              <button type="submit" className="mt-2 rounded-full bg-primary py-3 font-semibold text-white transition hover:bg-gold hover:text-gold-foreground">
                Continuar para pagamento
              </button>
            </form>
            <Summary items={items} subtotal={subtotal} deliveryFee={deliveryFee} total={total} />
          </div>
        )}

        {step === "pagamento" && payload && (
          <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
            <div className="space-y-4 rounded-2xl border bg-card p-6">
              <div className="rounded-lg bg-gold/10 p-4 text-sm">
                <p className="font-semibold text-primary">Como funciona</p>
                <ol className="mt-2 list-decimal space-y-1 pl-4 text-muted-foreground">
                  <li>Escolha um dos métodos de pagamento abaixo e efetue o pagamento.</li>
                  <li>Clique em "Enviar pedido via WhatsApp" — a mensagem já vai preenchida.</li>
                  <li>No chat, anexe o comprovativo de pagamento (foto/PDF).</li>
                  <li>A reserva/pedido é confirmado após validação do comprovativo.</li>
                </ol>
              </div>

              <KursinhaPayButton
                reference={`RC-${payload.telefone.replace(/\D/g, "")}-${items.length}`}
                description={`Pedido R Club (${payload.tipo})`}
                amount={total}
                customerName={payload.nome}
                customerPhone={payload.telefone}
              />
              <p className="text-center text-xs uppercase tracking-widest text-muted-foreground">ou pague manualmente</p>

              <PaymentBlock
                icon={<Landmark className="h-5 w-5" />}
                title="Transferência Bancária"
                lines={[
                  { label: "IBAN", value: "0055 0000 2608 6174 1017 2" },
                  { label: "Titular", value: "Amândio Fernando Chimbotia Lussati" },
                ]}
              />
              <PaymentBlock
                icon={<Smartphone className="h-5 w-5" />}
                title="Multicaixa Express"
                lines={[{ label: "Número", value: "931 243 054" }]}
              />
              <PaymentBlock
                icon={<Hash className="h-5 w-5" />}
                title="Pagamento por Referência"
                lines={[
                  { label: "Entidade", value: "00930" },
                  { label: "Referência", value: "931243054" },
                  { label: "Montante", value: formatKz(total) },
                ]}
              />

              <button type="button" onClick={sendAdminOrder} disabled={sending} className="mt-2 flex w-full items-center justify-center gap-2 rounded-full bg-primary py-4 text-base font-semibold text-white shadow-lg disabled:opacity-60">
                {sending ? "A registar pedido..." : "Enviar pedido para o painel do restaurante"}
              </button>
              <button type="button" onClick={sendWhatsApp} disabled={sending} className="flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] py-4 text-base font-semibold text-white shadow-lg disabled:opacity-60">
                <MessageCircle className="h-5 w-5" /> Enviar pedido via WhatsApp
              </button>
              {sendError && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{sendError}</p>}
              <p className="text-center text-xs text-muted-foreground">
                Enviaremos para +{WHATSAPP_NUMBER}. Não se esqueça de anexar o comprovativo no chat.
              </p>
              <button onClick={() => setStep("form")} className="mx-auto block text-sm text-primary underline">
                Voltar aos dados
              </button>
            </div>
            <Summary items={items} subtotal={subtotal} deliveryFee={deliveryFee} total={total} />
          </div>
        )}

        {step === "confirmado" && (
          <div className="mt-8 max-w-2xl rounded-2xl border bg-card p-8 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-green-600">
              <Check className="h-8 w-8" />
            </div>
            <h2 className="mt-4 font-display text-3xl">{confirmationMethod === "whatsapp" ? "Pedido pronto para enviar" : "Pedido enviado com sucesso!"}</h2>
            <p className="mt-2 text-muted-foreground">
              {confirmationMethod === "table" ? "O pedido da Mesa "+tableNumber+" foi registado e enviado para o painel da administração." : confirmationMethod === "admin" ? "O seu pedido #"+orderNumber+" foi registado diretamente no painel da administração." : "O WhatsApp foi aberto com o pedido #"+orderNumber+" preenchido. Confirme o envio dentro do WhatsApp para a equipa receber o pedido."}
            </p>
            <div className="mt-6 rounded-lg bg-gold/10 p-4 text-left text-sm text-primary">
              <p className="font-semibold">Próximos passos:</p>
              <ol className="mt-2 list-decimal space-y-1 pl-4">
                {confirmationMethod === "table" ? <li>A administração recebeu o pedido da Mesa {tableNumber}.</li> : confirmationMethod === "admin" ? <li>A administração recebeu o pedido e poderá atualizar o seu estado no painel.</li> : <><li>Toque em Enviar dentro do WhatsApp para a equipa receber o pedido.</li><li>Anexe o comprovativo no chat, se aplicável.</li></>}
              </ol>
            </div>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                to="/menu"
                onClick={() => clear()}
                className="rounded-full bg-primary px-6 py-3 font-semibold text-white transition hover:bg-gold hover:text-gold-foreground"
              >
                Limpar carrinho e continuar
              </Link>
              <button
                onClick={() => clear()}
                className="rounded-full border border-primary px-6 py-3 font-semibold text-primary transition hover:bg-primary hover:text-white"
              >
                Limpar carrinho
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function F({ label, name, type = "text", error, ...rest }: { label: string; name: string; type?: string; error?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label className="text-sm font-medium">{label}</label>
      <input
        name={name}
        type={type}
        className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none transition focus:border-gold focus:ring-1 focus:ring-gold"
        {...rest}
      />
      {error && <p className="mt-1 text-xs text-destructive">{error}</p>}
    </div>
  );
}

function Summary({ items, subtotal, deliveryFee, total }: { items: ReturnType<typeof useCart.getState>["items"]; subtotal: number; deliveryFee: number; total: number }) {
  return (
    <aside className="h-fit rounded-2xl border bg-card p-6">
      <h3 className="font-display text-lg">Resumo do pedido</h3>
      <ul className="mt-4 space-y-3 text-sm">
        {items.map((i) => (
          <li key={i.id} className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              {i.image ? (
                <img src={i.image} alt={i.name} className="h-12 w-12 rounded-md object-cover" />
              ) : (
                <div className="flex h-12 w-12 items-center justify-center rounded-md bg-secondary">
                  <ShoppingBag className="h-5 w-5 text-muted-foreground" />
                </div>
              )}
              <span>{i.quantity}× {i.name}</span>
            </div>
            <span className="font-medium">{formatKz(i.price * i.quantity)}</span>
          </li>
        ))}
      </ul>
      <div className="mt-4 border-t pt-3 text-sm text-muted-foreground">
        <div className="flex justify-between"><span>Subtotal</span><span>{formatKz(subtotal)}</span></div>
        {deliveryFee > 0 && (
          <div className="mt-1 flex justify-between"><span>Taxa de entrega</span><span>{formatKz(deliveryFee)}</span></div>
        )}
        <div className="mt-2 flex justify-between text-base font-semibold text-foreground">
          <span>Total</span><span className="text-primary">{formatKz(total)}</span>
        </div>
      </div>
    </aside>
  );
}

function PaymentBlock({ icon, title, lines }: { icon: React.ReactNode; title: string; lines: { label: string; value: string }[] }) {
  const [copied, setCopied] = useState<string | null>(null);
  function copy(v: string) {
    navigator.clipboard.writeText(v.replace(/\s/g, ""));
    setCopied(v);
    setTimeout(() => setCopied(null), 1500);
  }
  return (
    <div className="rounded-xl border p-4">
      <div className="flex items-center gap-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-gold">{icon}</div>
        <h4 className="font-display text-lg">{title}</h4>
      </div>
      <div className="mt-3 space-y-2">
        {lines.map((l) => (
          <div key={l.label} className="flex items-center justify-between gap-3 rounded-lg bg-secondary px-3 py-2 text-sm">
            <div>
              <p className="text-[10px] uppercase tracking-widest text-muted-foreground">{l.label}</p>
              <p className="font-mono font-medium">{l.value}</p>
            </div>
            <button onClick={() => copy(l.value)} className="rounded-md p-2 text-muted-foreground hover:bg-primary hover:text-white" aria-label="Copiar">
              {copied === l.value ? <Check className="h-4 w-4 text-green-600" /> : <Copy className="h-4 w-4" />}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
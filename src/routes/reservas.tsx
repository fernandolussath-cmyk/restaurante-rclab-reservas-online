import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { waLink, WHATSAPP_NUMBER } from "@/lib/whatsapp";
import { KursinhaPayButton } from "@/components/site/KursinhaPayButton";

export const Route = createFileRoute("/reservas")({
  head: () => ({
    meta: [
      { title: "Reservar Mesa — R Club Reencontro" },
      { name: "description", content: "Reserve a sua mesa no R Club Reencontro. Aniversários, jantares, família e eventos." },
      { property: "og:title", content: "Reservar Mesa — R Club Reencontro" },
      { property: "og:description", content: "Garanta o seu lugar no espaço mais acolhedor do Cuito." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ReservasPage,
});

const schema = z.object({
  nome: z.string().trim().min(2, "Indique o seu nome").max(80),
  telefone: z.string().trim().min(6, "Telefone inválido").max(20),
  pessoas: z.coerce.number().min(1).max(50),
  data: z.string().min(1, "Escolha uma data"),
  hora: z.string().min(1, "Escolha uma hora"),
  ocasiao: z.enum(["Aniversário", "Jantar", "Família", "Evento"]),
  observacoes: z.string().max(300).optional(),
});

function ReservasPage() {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);
  const [data, setData] = useState<z.infer<typeof schema> | null>(null);

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const raw = Object.fromEntries(fd.entries());
    const parsed = schema.safeParse(raw);
    if (!parsed.success) {
      const errs: Record<string, string> = {};
      parsed.error.issues.forEach((i) => (errs[i.path[0] as string] = i.message));
      setErrors(errs);
      return;
    }
    setErrors({});
    setData(parsed.data);
    const v = parsed.data;
    const msg = [
      `*Nova Reserva — R Club Reencontro*`,
      ``,
      `👤 Nome: ${v.nome}`,
      `📞 Telefone: ${v.telefone}`,
      `👥 Pessoas: ${v.pessoas}`,
      `📅 Data: ${v.data}`,
      `🕐 Hora: ${v.hora}`,
      `🎉 Ocasião: ${v.ocasiao}`,
      v.observacoes ? `📝 Observações: ${v.observacoes}` : "",
    ]
      .filter(Boolean)
      .join("\n");
    window.open(waLink(msg), "_blank");
    setSent(true);
  }

  return (
    <div>
      <section className="bg-primary py-16 text-white">
        <div className="mx-auto max-w-3xl px-4 text-center">
          <p className="text-xs uppercase tracking-[0.3em] text-gold">Reservas</p>
          <h1 className="mt-3 font-display text-4xl md:text-6xl">Reserve a sua mesa</h1>
          <p className="mx-auto mt-4 max-w-xl text-white/70">Confirmamos a sua reserva rapidamente via WhatsApp: +244 931 243 054.</p>
        </div>
      </section>
      <section className="py-16">
        {!sent ? (
          <form onSubmit={submit} className="mx-auto grid max-w-2xl gap-4 rounded-2xl border bg-card p-8 shadow-sm">
            <Field label="Nome completo" name="nome" error={errors.nome} />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Telefone" name="telefone" type="tel" placeholder="+244..." error={errors.telefone} />
              <Field label="Número de pessoas" name="pessoas" type="number" defaultValue="2" min={1} error={errors.pessoas} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Data" name="data" type="date" error={errors.data} />
              <Field label="Hora" name="hora" type="time" error={errors.hora} />
            </div>
            <div>
              <label className="block text-sm font-medium">Ocasião</label>
              <select name="ocasiao" className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm">
                <option>Jantar</option>
                <option>Aniversário</option>
                <option>Família</option>
                <option>Evento</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium">Observações (opcional)</label>
              <textarea
                name="observacoes"
                rows={3}
                placeholder="Ex.: mesa perto do jardim, alergias, preferências de menu..."
                className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none transition focus:border-gold focus:ring-1 focus:ring-gold"
              />
            </div>
            <button type="submit" className="mt-2 rounded-full bg-primary py-3 font-semibold text-white transition hover:bg-gold hover:text-gold-foreground">
              Enviar Reserva via WhatsApp
            </button>
            <p className="text-center text-xs text-muted-foreground">
              A sua reserva será enviada para o WhatsApp +{WHATSAPP_NUMBER}.
            </p>
          </form>
        ) : (
          <div className="mx-auto max-w-2xl rounded-2xl border bg-card p-8 text-center shadow-sm">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-green-600">
              <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="mt-4 font-display text-3xl">Reserva enviada!</h2>
            <p className="mt-2 text-muted-foreground">
              Obrigado, {data?.nome}. A sua reserva para {data?.pessoas} pessoa(s) no dia {data?.data} às {data?.hora} foi enviada para o WhatsApp.
            </p>
            <div className="mt-6 rounded-lg bg-gold/10 p-4 text-left text-sm text-primary">
              <p className="font-semibold">Próximos passos:</p>
              <ol className="mt-2 list-decimal space-y-1 pl-4">
                <li>Abra o WhatsApp e envie a mensagem pré-preenchida.</li>
                <li>Aguarde a confirmação da nossa equipa.</li>
                <li>Em caso de dúvida, contacte-nos diretamente pelo WhatsApp.</li>
              </ol>
            </div>
            <div className="mt-6">
              <KursinhaPayButton
                label="Pagar sinal da reserva online"
                reference={`RES-${(data?.telefone ?? "").replace(/\D/g, "")}`}
                description={`Reserva de mesa ${data?.data ?? ""} ${data?.hora ?? ""}`}
                customerName={data?.nome}
                customerPhone={data?.telefone}
              />
            </div>
            <button
              onClick={() => setSent(false)}
              className="mt-6 rounded-full border border-primary px-6 py-3 font-semibold text-primary transition hover:bg-primary hover:text-white"
            >
              Fazer nova reserva
            </button>
          </div>
        )}
      </section>
    </div>
  );
}

function Field({
  label,
  name,
  type = "text",
  error,
  ...rest
}: {
  label: string;
  name: string;
  type?: string;
  error?: string;
} & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label className="block text-sm font-medium">{label}</label>
      <input
        type={type}
        name={name}
        className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none transition focus:border-gold focus:ring-1 focus:ring-gold"
        {...rest}
      />
      {error && <p className="mt-1 text-xs text-destructive">{error}</p>}
    </div>
  );
}
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { CreditCard, Loader2 } from "lucide-react";
import { createKursinhaCheckout } from "@/lib/kursinha.functions";

type Props = {
  reference: string;
  description: string;
  amount?: number;
  customerName?: string;
  customerPhone?: string;
  label?: string;
};

export function KursinhaPayButton({ label = "Pagar online com Kursinha", ...data }: Props) {
  const create = useServerFn(createKursinhaCheckout);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  async function pay() {
    setLoading(true);
    setNotice(null);
    try {
      const res = await create({ data });
      if (res.configured) {
        window.location.href = res.checkoutUrl;
        return;
      }
      setNotice("O pagamento online estará disponível em breve. Por agora, use um dos métodos abaixo e envie o comprovativo pelo WhatsApp.");
    } catch {
      setNotice("Não foi possível iniciar o pagamento online. Use um dos métodos abaixo.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={pay}
        disabled={loading}
        className="flex w-full items-center justify-center gap-2 rounded-full bg-gold py-4 text-base font-semibold text-gold-foreground shadow-lg transition hover:brightness-110 disabled:opacity-60"
      >
        {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <CreditCard className="h-5 w-5" />}
        {label}
      </button>
      {notice && <p className="rounded-lg bg-secondary p-3 text-center text-xs text-muted-foreground">{notice}</p>}
    </div>
  );
}

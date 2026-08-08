import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/privacidade")({
  head: () => ({
    meta: [
      { title: "Política de Privacidade — R Club Reencontro" },
      { name: "description", content: "Política de privacidade do R Club Reencontro." },
      { property: "og:title", content: "Política de Privacidade — R Club Reencontro" },
      { property: "og:description", content: "Como tratamos os seus dados no R Club Reencontro." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Priv,
});

function Priv() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-20 prose prose-neutral">
      <h1 className="font-display text-4xl">Política de Privacidade</h1>
      <p className="text-muted-foreground">
        Respeitamos a sua privacidade. As informações fornecidas em formulários (reservas, pedidos)
        são utilizadas exclusivamente para o processamento do seu pedido e comunicação connosco
        através do WhatsApp. Não partilhamos os seus dados com terceiros.
      </p>
      <h2 className="mt-8 font-display text-2xl">Dados recolhidos</h2>
      <p className="text-muted-foreground">Nome, telefone, email (opcional) e detalhes do pedido/reserva.</p>
      <h2 className="mt-8 font-display text-2xl">Contacto</h2>
      <p className="text-muted-foreground">Para questões relacionadas com privacidade, contacte-nos pelo WhatsApp +244 931 243 054 ou por email fernandolussath@gmail.com.</p>
    </article>
  );
}
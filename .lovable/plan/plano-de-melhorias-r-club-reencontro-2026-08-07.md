# Plano de melhorias — R Club Reencontro

## Resumo

O site já está funcional, visualmente coerente e bem estruturado para mobile. Os dados da folha Google Sheets estão integrados ao menu, eventos, recreação e anúncios. Os principais pontos a melhorar dividem-se em **correcções rápidas** (erros/inconsistências), **melhorias de conversão** (checkout e reservas), **SEO/acessibilidade** e **funcionalidades de negócio** (painel admin e pagamentos).

---

## 1. Correcções imediatas (1–2 dias)

### 1.1 Idioma e metadados
- Alterar `<html lang="en">` para `lang="pt"` em `src/routes/__root.tsx`.
- Traduzir as mensagens de 404 e erro (`NotFoundComponent` / `ErrorComponent`) para português.
- Adicionar `head()` completo a `src/routes/index.tsx` (title, description, og:title, og:description, og:type, twitter:card).
- Corrigir o número de telefone na meta descrição de `src/routes/contactos.tsx`: está `+244 923 684 631`, deve ser `+244 931 243 054`.
- Revisar todas as meta descrições para garantir que usam o número actual.

### 1.2 Consistência de contactos
- Auditizar todo o código por referências hardcoded ao telefone/email e centralizar via `src/lib/whatsapp.ts` (já existe, mas ainda há textos duplicados).
- No `Footer`, os links das redes sociais apontam para `#`. Colocar URLs reais do Facebook/Instagram ou remover temporariamente até existirem.

### 1.3 Imagens e conteúdo
- A página inicial mostra conteúdo estático (prato da casa, imagens fixas). Passar a mostrar dados reais da folha Google Sheets (últimos itens do menu, próximos eventos, brinquedos disponíveis).
- A galeria repete as mesmas imagens. Usar as fotografias reais carregadas pelo utilizador e/ou imagens distintas do Google Sheets.
- Adicionar `alt` descritivo em todas as imagens (especialmente em `index.tsx`, `sobre.tsx` e `galeria.tsx`).

---

## 2. Melhorias de UX e conversão (2–3 dias)

### 2.1 Carrinho e checkout
- **Não limpar o carrinho automaticamente** ao abrir o WhatsApp. O utilizador pode não concluir o pedido. Melhor: limpar apenas quando o utilizador confirma, ou não limpar e deixar o histórico disponível.
- Adicionar um **número de pedido gerado no checkout** (ex: `#RC-240625-001`) para o cliente e o restaurante referenciarem o pagamento.
- Mostrar **imagens dos itens no carrinho** e permitir ajustar quantidades directamente no drawer.
- No checkout vazio, a mensagem já está boa; adicionar também um CTA para "Reservar Mesa".

### 2.2 Reservas
- Adicionar campo de **observações/pedido especial** (ex: mesa perto do jardim, cadeira de bebé, aniversário).
- Adicionar confirmação visual após envio da reserva por WhatsApp.

### 2.3 Entrega ao domicílio
- Tornar mais visível a limitação "Apenas nas imediações da cidade" no checkout e na página inicial.
- Adicionar estimativa de tempo de entrega ou zona de cobertura (pode ser texto informativo).

---

## 3. SEO e acessibilidade (1–2 dias)

- Adicionar `head()` completo em todas as rotas (falta em `index.tsx` e `checkout.tsx` tem apenas title/description).
- Implementar Schema.org JSON-LD para `Restaurant`, `Menu` e `Event` nas páginas relevantes.
- Melhorar contraste em elementos sobrepostos ao hero (os botões e textos já estão legíveis, mas convém testar WCAG).
- Garantir que o WhatsApp FAB não tapa botões essenciais em mobile (já acontece parcialmente nos cards do menu e checkout).

---

## 4. Funcionalidades estratégicas (1–2 semanas)

### 4.1 Painel de administração
- Criar rota `/admin` protegida por autenticação Google, restrita a `fernandolussath@gmail.com`.
- Listar todos os pedidos e reservas recebidos via WhatsApp, com estado (Pendente / Pago / Cancelado).
- Permitir ao admin marcar pedidos como pagos e adicionar notas internas.

### 4.2 Base de dados para pedidos
- Gravar cada pedido/checkout no Lovable Cloud (Supabase) antes de redireccionar para WhatsApp.
- Estruturar tabelas: `orders`, `order_items`, `reservations`.
- Aplicar RLS e grants correctos.

### 4.3 Verificação de pagamentos
- Fase 1 (semi-automática): o admin confirma o pagamento no painel após verificar o comprovativo no WhatsApp.
- Fase 2 (automática): endpoint público `/api/public/payment-webhook` pronto para receber callbacks do provider de pagamentos (Multicaixa Express/Stripe/etc.) e actualizar o estado do pedido automaticamente.

### 4.4 Testemunhos e galeria
- Adicionar secção de avaliações/testemunhos de clientes (pode alimentar-se de uma aba Google Sheets).
- Melhorar a galeria com lazy loading, lightbox e categorias (comida, ambiente, recreação, eventos).

---

## 5. Notas técnicas

- Manter TanStack Start, Tailwind 4 e a arquitectura actual.
- Para o painel admin, usar `createServerFn` com autenticação Supabase/Google OAuth.
- Para webhooks de pagamento, usar rota em `src/routes/api/public/` com validação de assinatura.
- O MCP server público já está implementado; manter sem alterações ou, se necessário, adicionar autenticação OAuth no futuro.

---

## Ordem de execução recomendada

1. Corrigir metadados, idioma e número de telefone (rápido, impacto imediato).
2. Melhorar carrinho/checkout (aumenta conversão).
3. Implementar base de dados e painel admin (prepara pagamentos automáticos).
4. Adicionar testemunhos e melhorar galeria (credibilidade).

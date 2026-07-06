
# R Club Reencontro — Website Premium

Um website sofisticado, responsivo e em português (Angola), com paleta **verde escuro / preto / dourado / branco**, tipografia elegante (Playfair Display + Inter) e animações suaves (Framer Motion).

## 1. Design System

- Cores (oklch em `src/styles.css`):
  - Verde escuro `#0B3B2E` (primary), Dourado `#C9A24B` (accent), Preto `#0A0A0A`, Branco `#FFFFFF`, Off-white `#F7F3EC`.
- Fontes via `@fontsource`: Playfair Display (títulos), Inter (corpo).
- Componentes shadcn já disponíveis. Animações com `framer-motion` (fade/slide/stagger).
- Ícones `lucide-react`.
- Botão flutuante de WhatsApp permanente (+244 923 684 631).

## 2. Estrutura de Rotas (TanStack Start)

```
src/routes/
├── __root.tsx            # Layout: AnnouncementBar, Header, Footer, WhatsAppFAB
├── index.tsx             # Hero + Sobre + Área Infantil + destaques Menu/Eventos + Galeria preview
├── sobre.tsx
├── menu.tsx              # Menu digital (Google Sheets)
├── eventos.tsx           # Eventos (Google Sheets)
├── reservas.tsx          # Formulário de reserva -> WhatsApp
├── galeria.tsx           # Lightbox fullscreen
├── contactos.tsx         # Info + mapa Google embed
└── checkout.tsx          # Carrinho + dados pagamento + envio WhatsApp
```

Cada rota terá `head()` com título/descrição/OG próprios (SEO). Barra de navegação sticky com CTAs "Reservar Mesa", ícone WhatsApp e Carrinho (badge com contagem).

## 3. Integração Google Sheets

Utilizando o **conector Google Sheets** do Lovable via gateway (`https://connector-gateway.lovable.dev/google_sheets/v4`).

Server functions em `src/lib/sheets.functions.ts`:
- `getMenuItems()` — lê aba **Menu** (Nome, Descrição, Categoria, Preço, Imagem, Disponível).
- `getEvents()` — lê aba **Eventos** (Título, Descrição, Imagem, Data, Hora).
- `getAnnouncements()` — lê aba **Anúncios** (Texto, Ícone/Emoji, Ativo).

Loaders das rotas usam TanStack Query (`ensureQueryData` + `useSuspenseQuery`) com `staleTime` curto para refletir alterações. Fallback: se o Sheet estiver vazio/indisponível, mostra os itens iniciais fornecidos (seed local) para o menu.

O ID da planilha é guardado como secret `MENU_SPREADSHEET_ID` (via `set_secret`) — pediremos ao utilizador o link após a ativação do conector.

## 4. Secções da Página Inicial

1. **Barra de Anúncios** rotativa (carrossel automático, 5s) com botão "Reservar Agora".
2. **Hero** com imagem de fundo (upload do utilizador), overlay verde/preto, título e 3 CTAs (Ver Menu, Reservar Mesa, WhatsApp).
3. **Sobre** — grid 8 cards com ícones (Restaurante, Take Away, Espaço Infantil, Jardim, Comboio, Música ao Vivo, Eventos, Ambiente Familiar).
4. **Área Infantil** — layout bento com fotos (Parque Infantil, Insufláveis, Comboio, Jardim, Espaços Verdes).
5. **Menu em destaque** (3 categorias preview) → link para /menu.
6. **Eventos próximos** (3 cards) → link para /eventos.
7. **Galeria preview** (6 fotos) → link para /galeria.
8. **CTA final + Contactos rápidos**.

## 5. Menu Digital & Carrinho

- `/menu`: filtros por categoria (tabs), grid de cards (foto, nome, descrição, preço em Kz, botão "Adicionar ao Carrinho"). Itens com `Disponível=false` marcados como esgotados.
- Carrinho em **Zustand** com persistência em `localStorage`.
- Drawer lateral (shadcn `Sheet`) acessível pelo ícone do header: quantidades ± , remover, subtotal, botão "Finalizar Pedido" → `/checkout`.

## 6. Checkout & Pagamento

`/checkout` com formulário validado (zod):
- Nome, Telefone, Email (opcional), Tipo (Restaurante/Take Away), Data, Hora, Observações.
- Resumo do pedido com totais.

Ao confirmar: mostra ecrã com **dados de pagamento**:
- **IBAN**: 0055 0000 2608 6174 1017 2 — Titular: Amândio Fernando Chimbotia Lussati
- **Multicaixa Express**: 931 243 054
- **Referência**: Entidade 00930 · Referência 931243054

Botão **"Enviar Pedido via WhatsApp"** que abre `https://wa.me/244923684631?text=...` com mensagem pré-formatada contendo nome, telefone, produtos, quantidades, total, data, hora, observações e instrução para **anexar o comprovativo de pagamento** no chat. Aviso: pedido confirmado apenas após validação do comprovativo.

## 7. Reserva de Mesa

`/reservas`: formulário (Nome, Telefone, Nº Pessoas, Data, Hora, Ocasião: Aniversário/Jantar/Família/Evento) → envia via WhatsApp com mensagem pré-formatada.

## 8. Galeria & Contactos

- `/galeria`: grid masonry com todas as fotos enviadas, lightbox fullscreen (yet-another-react-lightbox ou implementação simples com Dialog).
- `/contactos`: cartão com morada, WhatsApp clicável, horários, iframe Google Maps para "Rua Serpa Pinto, Cuito, Bié".

## 9. Rodapé

Colunas: sobre resumido · ligações rápidas · contactos · redes sociais · linha inferior com "© R Club Reencontro" + link Política de Privacidade (`/privacidade`).

## 10. Passos de Implementação

1. Instalar deps: `framer-motion`, `zustand`, `zod`, `@fontsource/playfair-display`, `@fontsource/inter`, `yet-another-react-lightbox`, `embla-carousel-react`.
2. Configurar design tokens em `src/styles.css` + fontes em `src/start.ts`.
3. Criar layout global (`__root.tsx`): AnnouncementBar, Header (com Cart Drawer), WhatsApp FAB, Footer.
4. Conectar Google Sheets (`standard_connectors--connect google_sheets`) e pedir o ID da planilha ao utilizador (guardar em secret). Criar template de abas Menu/Eventos/Anúncios com os dados iniciais.
5. Implementar server functions `sheets.functions.ts` + query options.
6. Construir rotas: index, sobre, menu, eventos, reservas, galeria, contactos, checkout, privacidade.
7. Carrinho (Zustand) + Drawer + Checkout + fluxo WhatsApp.
8. Aguardar upload das imagens do utilizador; colocá-las em `src/assets/` e ligar a Hero/Sobre/Área Infantil/Galeria.
9. SEO por rota (title/description/OG) em Português.
10. Testes finais responsivos (mobile/tablet/desktop) e verificação de build.

### Notas
- Nesta fase **não** ativamos Lovable Cloud (sem backend próprio); o cliente anexa manualmente o comprovativo no WhatsApp, conforme escolhido.
- Estrutura preparada para adicionar futuramente: entregas ao domicílio, contas de clientes, pagamentos online (basta ativar Cloud posteriormente).
- Após aprovação do plano, peço o **ID/URL da planilha Google Sheets** e as **imagens do restaurante** para começar.

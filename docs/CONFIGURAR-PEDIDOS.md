# Configuração da folha de pedidos — R Club

O painel de gestão lê e grava os pedidos numa folha do mesmo ficheiro Google Sheets indicado por `MENU_SPREADSHEET_ID`.

## 1. Criar a folha

No ficheiro Google Sheets actualmente ligado ao menu, crie uma nova aba com o nome exacto:

`Pedidos`

Na linha 1, crie estes cabeçalhos, pela mesma ordem:

| Coluna | Cabeçalho | Conteúdo |
|---|---|---|
| A | Número | Código único do pedido |
| B | Data de criação | Data/hora ISO |
| C | Cliente | Nome do cliente |
| D | Telefone | Contacto do cliente |
| E | Tipo | Restaurante, Take Away, Recreação ou Entrega ao Domicílio |
| F | Total | Valor em Kz |
| G | Estado | Estado operacional |
| H | Origem | Website ou WhatsApp |
| I | Produtos | Dados dos produtos em JSON ou texto descritivo |
| J | Observações | Data/hora pretendida e instruções |
| K | Endereço | Endereço de entrega, quando aplicável |

**Não coloque dados de pedidos na linha 1.** O sistema começa a gravar na linha 2.

## 2. Estados utilizados

- Aguardando envio (pedidos iniciados no checkout)\n- Recebido
- Confirmado
- Em preparação
- Pronto
- Concluído
- Cancelado

## 3. Como entram os pedidos

- **Website:** depois de o cliente clicar em “Enviar pedido via WhatsApp” no checkout, a aplicação guarda o pedido com estado «Aguardando envio» e abre a mensagem preparada para o WhatsApp. A equipa muda o estado para «Recebido» depois de ver a mensagem no chat. Se a gravação falhar, o cliente recebe um aviso.
- **WhatsApp:** a equipa regista manualmente no painel os pedidos que chegaram por conversa. O painel não lê automaticamente as mensagens do WhatsApp.

## 4. Permissões e ambiente

A aplicação precisa de acesso de leitura e escrita ao mesmo Google Sheets através de `MENU_SPREADSHEET_ID`, `LOVABLE_API_KEY` e `GOOGLE_SHEETS_API_KEY`. Não coloque estas chaves na folha nem no código público.

## 5. Nota operacional

Esta implementação actualiza a folha através de leitura seguida de escrita. Para um volume elevado de pedidos simultâneos, recomenda-se migrar o registo de pedidos para uma tabela transaccional numa base de dados, evitando conflitos de gravação.

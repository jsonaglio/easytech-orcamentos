# Refatoração de componentes — Easy Tech Orçamentos

**Data:** 2026-09-14
**Status:** Aprovado, aguardando plano de implementação

## Contexto

`pages/index.js` concentra hoje 447 linhas (~44KB) contendo: builder de PC em 13
passos, administração de catálogo, geração de PDF via jsPDF e todos os estilos
inline (objetos JS). Isso torna qualquer alteração pontual (ex: mudar um texto
de parcelamento) uma tarefa de garimpar um arquivo grande, e é o primeiro de
quatro blocos de melhoria identificados numa revisão de estrutura e visual do
projeto:

1. **Refatoração de componentes** ← esta spec
2. Unificação da geração do orçamento (tela + impressão + PDF)
3. Atualização de infra (Next.js 14.2.3 tem vulnerabilidade conhecida; Vercel KV
   está descontinuado)
4. Retrabalho visual (tipografia, indicador de passo ativo, responsividade)

Os blocos 2–4 ficam fora do escopo desta spec, mas o design abaixo foi pensado
para facilitar o bloco 2 em particular (ver "Fluxo de dados").

## Objetivo

Quebrar `pages/index.js` em componentes e hooks organizados, extraindo os
estilos inline para CSS Modules, **sem alterar comportamento visível** do app.
Mantém JavaScript puro (sem TypeScript) e sem introduzir dependências novas.

## Não-objetivos

- Não muda a lógica de negócio, cálculos de preço/parcela ou o fluxo do usuário.
- Não unifica a geração de PDF/impressão/tela (bloco 2).
- Não atualiza Next.js, migra do Vercel KV, nem mexe em `lib/kv.js` ou nas
  rotas de `pages/api/*`.
- Não introduz Tailwind, TypeScript, Context API ou gerenciador de estado
  externo (Redux/Zustand) — escopo deliberadamente mínimo (YAGNI).
- Não adiciona testes automatizados (não existem hoje; fora de escopo desta
  etapa).

## Arquitetura

```
pages/
  index.js                  ← orquestrador fino (~60-80 linhas)
  _app.js                   ← inalterado
  api/                       ← inalterado
components/
  Header.js                 ← logo, tabs (Monte seu PC / Catálogo), status de sync
  Toast.js                  ← notificação flutuante
  builder/
    BuilderSidebar.js       ← lista de 13 passos + barra de progresso
    BuilderStep.js          ← busca + grid de produtos do passo atual
    ProductCard.js          ← card individual de produto no grid
    ItemAvulsoForm.js       ← form "item fora do catálogo"
  catalog/
    CatalogTable.js         ← tabela de administração de produtos
    ProductForm.js          ← form de criar/editar produto (usado em modal)
  orcamento/
    ResumoOrcamento.js      ← painel lateral: itens do carrinho, desconto,
                               totais, dados do cliente, botão Gerar PDF
hooks/
  useCatalog.js             ← fetch/sync de produtos via /api/produtos
  useCart.js                ← estado do carrinho por passo; deriva subtotal,
                               desconto, total e totalPrazo
  usePdfOrcamento.js        ← wrapper da geração de PDF (lógica jsPDF atual,
                               realocada sem alteração de comportamento)
lib/
  format.js                 ← fmtBRL, fmtDate, prazoPreco, pad (hoje soltos
                               em pages/index.js)
  kv.js                     ← inalterado
styles/
  globals.css                ← mantém :root vars, reset, estilos de @media print
  Header.module.css, BuilderSidebar.module.css, BuilderStep.module.css,
  ProductCard.module.css, ResumoOrcamento.module.css, CatalogTable.module.css,
  ProductForm.module.css     ← um módulo por componente que tem estilo próprio
```

Componentes pequenos e puramente apresentacionais (ex: `Toast`, `ProductCard`)
podem manter estilo inline simples quando não há reuso de classe nem
benefício claro em um `.module.css` dedicado — critério: se o componente tem
mais de ~5 regras de estilo ou estados condicionais de estilo, vira module CSS.

## Componentes — contrato

Cada componente recebe dados e callbacks via props; nenhum componente sabe de
onde os dados vêm (API, hook, cálculo). Exemplos:

- **`ResumoOrcamento`**: recebe `{cartItems, subtotal, desconto, total,
  totalPrazo, cliente, onClienteChange, discPct, discVal, onDiscPctChange,
  onDiscValChange, onRemoveItem, onGerarPdf}`. Não sabe calcular preços nem
  gerar PDF — só renderiza e dispara callbacks.
- **`BuilderStep`**: recebe `{step, products, search, onSearchChange,
  selectedProdId, onSelectProduct, onAddAvulso}`.
- **`CatalogTable`**: recebe `{products, onEdit, onDelete}`.

Isso permite entender/testar cada componente isoladamente e trocar a origem
dos dados (ex: no bloco 2, quando a geração de PDF passar a reusar os mesmos
dados) sem tocar nos componentes de apresentação.

## Fluxo de dados

`pages/index.js` mantém apenas `tab` (builder/catalog) e `step` (passo atual)
como estado local simples, e usa:

- `useCatalog()` → `{products, loading, syncMsg, reload}`
- `useCart(products)` → `{cart, addToCart, removeFromCart, cliente,
  setCliente, discPct, setDiscPct, discVal, setDiscVal, subtotal, desconto,
  total, totalPrazo, cartItems}`

**Ponto central do design:** todo o cálculo de subtotal/desconto/total/parcela
mora **só** dentro de `useCart`. Hoje esse cálculo é duplicado entre a tela e
a geração de PDF (praticamente a mesma fórmula escrita duas vezes). Centralizar
em `useCart` não faz parte do bloco 2 (que unifica a *apresentação* do
orçamento), mas já elimina a duplicação da *matemática*, que foi a causa raiz
do texto de parcelamento estar em dois lugares quando corrigimos a mensagem
"no cartão de crédito" — mudanças de regra de cálculo passam a ser feitas em
um único lugar.

`usePdfOrcamento` recebe os valores já calculados de `useCart` (não recalcula
nada) e mantém a lógica de desenho do jsPDF exatamente como está hoje.

## Tratamento de erros

Sem mudança de comportamento. O único tratamento de erro existente hoje é o
`try/catch` silencioso no fetch do logo para o PDF — ele migra para dentro de
`usePdfOrcamento` como está, sem novo escopo de error handling.

## Ordem de implementação

Extração incremental, cada passo mantendo o app funcional localmente antes de
seguir para o próximo (mesmo sem deploy intermediário, já que o nível de risco
aceito é "posso fazer numa tacada só" até a versão final, mas a verificação é
feita passo a passo durante a implementação):

1. `lib/format.js` — extrair helpers puros (sem risco, sem UI)
2. `hooks/useCatalog.js` — extrair fetch/sync
3. `hooks/useCart.js` — extrair estado e cálculos do carrinho
4. `hooks/usePdfOrcamento.js` — extrair geração de PDF, usando dados de `useCart`
5. Componentes de apresentação, do mais isolado ao mais dependente:
   `Toast` → `Header` → `ProductCard` → `BuilderStep` → `BuilderSidebar` →
   `ItemAvulsoForm` → `ResumoOrcamento` → `ProductForm` → `CatalogTable`
6. `pages/index.js` final — só orquestração
7. Extrair CSS Modules dos componentes que qualificam (ver critério acima)

## Verificação

Sem suíte de testes automatizados. Verificação manual via `npm run dev`
(config já registrada em `~/.claude/launch.json` como `easytech-orcamentos`)
após cada etapa da ordem acima, comparando contra o comportamento atual:

- Navegar os 13 passos do builder, adicionar/remover produto do catálogo e
  item avulso em cada passo
- Conferir cálculo de subtotal/desconto/total/parcela no resumo
- Catálogo: criar, editar, excluir produto
- Gerar PDF e conferir que o conteúdo (incluindo o texto "no cartão de
  crédito" adicionado recentemente) permanece idêntico
- `npx next build` sem erros ao final

## Fora de escopo (lembrete)

Blocos 2, 3 e 4 da revisão geral — cada um vira sua própria spec quando for a
vez de trabalhar neles.

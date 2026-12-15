# Easy Tech · Orçamentos

Sistema interno da Easy Tech para montar orçamentos de PC, passo a passo, e gerar o PDF para o cliente.
O acesso pede a senha da equipe.

## Stack

- Next.js 14 (Pages Router) e React 18
- Upstash Redis (`@upstash/redis`): catálogo de produtos e contadores
- jsPDF (npm, versão fixa) com a Montserrat embutida no PDF
- Montserrat na interface via `next/font`
- Deploy na Vercel: cada push na `main` publica em produção

## Telas

| Rota | O que faz |
|------|-----------|
| `/` | Montagem: 13 passos (placa-mãe, processador, …), barra com o total e gaveta do orçamento com cliente, desconto e PDF |
| `/catalogo` | Cadastro, edição e exclusão de produtos |

As duas rotas usam o mesmo layout (`components/Layout.js`), que confere a sessão e guarda o catálogo e o orçamento em andamento. Por isso o orçamento continua lá ao ir ao catálogo e voltar.

## Preço

À vista é o preço cadastrado. Em 12x no cartão: `(à vista × 1,10) ÷ 12`, em `lib/preco.js`.

## Variáveis de ambiente

Veja `.env.local.example`. Na Vercel:

- `KV_REST_API_URL` e `KV_REST_API_TOKEN` (ou `UPSTASH_REDIS_REST_URL` e `UPSTASH_REDIS_REST_TOKEN`): banco Redis
- `EQUIPE_SENHA`: senha da equipe
- `SESSION_SECRET`: segredo que assina o cookie de sessão (`openssl rand -base64 32`)

Nunca coloque valores reais no repositório.

## Rodar localmente

```bash
npm install
cp .env.local.example .env.local   # preencha os valores
npm run dev
```

Acesse http://localhost:3000.

**Atenção:** se o `.env.local` apontar para o banco de produção, o que for cadastrado ou apagado localmente muda o catálogo real. Isso também vale para o preview da Vercel enquanto ele usar o mesmo banco.

```bash
npm test        # regra de preço, validação e número do orçamento
npm run build
```

## API

Todas as rotas, exceto login e sessão, exigem sessão (401 sem ela).

| Método | Rota | Descrição |
|--------|------|-----------|
| POST | `/api/login` | Entra com a senha da equipe (cookie de sessão) |
| POST | `/api/logout` | Encerra a sessão |
| GET | `/api/sessao` | Diz se a sessão atual é válida |
| GET | `/api/produtos` | Lista os produtos |
| POST | `/api/produtos` | Cria (sem `id`, o servidor gera) ou atualiza um produto |
| GET | `/api/produtos/:id` | Produto por ID |
| DELETE | `/api/produtos/:id` | Remove um produto |
| POST | `/api/orcamentos/numero` | Reserva o próximo número de orçamento (`ORC-00001`, `ORC-00002`, …) |

Os IDs de produto e os números de orçamento vêm de contadores no Redis (`INCR`): dois aparelhos ao mesmo tempo nunca recebem o mesmo número.

## Estrutura

```
pages/
  _app.js              fonte e layout comum
  index.js             /  (montagem)
  catalogo.js          /catalogo
  api/                 login, logout, sessao, produtos, orcamentos/numero
components/
  Layout.js            sessão + estado compartilhado (catálogo e orçamento)
  Header, Login, Logo, Icon, CatIcon, Toast
  builder/             passo da montagem, card de produto, item avulso
  orcamento/           barra do total e gaveta do orçamento
  catalog/             formulário, tabela e edição de produtos
hooks/                 useCatalog, useCart, usePdfOrcamento
lib/                   kv (Redis), auth, preco, validate, format, constants, logo e fonte do PDF
styles/                globals.css (cores e medidas) + um CSS Module por componente
public/brand/          logo, favicon e ícones do app
public/fonts/          Montserrat 400 e 700 (TTF) para o PDF, licença OFL
public/icons/          ícones das categorias
tests/                 testes com node:test
```

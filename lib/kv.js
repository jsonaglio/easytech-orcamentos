import { Redis } from '@upstash/redis'

// Redis.fromEnv() lê UPSTASH_REDIS_REST_* ou o fallback KV_REST_API_* (já configurado na Vercel).
// Mesmo banco e mesmo formato JSON do @vercel/kv: os produtos existentes continuam legíveis.
// Criado sob demanda para o build não exigir variáveis de ambiente.
let client
const db = () => (client ??= Redis.fromEnv())

const PREFIX = 'produto:'
const SEQ = 'seq:produto'

export async function getAllProdutos() {
  const keys = await db().keys(`${PREFIX}*`)
  if (!keys.length) return []
  const items = await db().mget(...keys)
  return items
    .filter(Boolean)
    .sort((a, b) => String(a.cat).localeCompare(String(b.cat)) || String(a.nome).localeCompare(String(b.nome)))
}

export async function getProduto(id) {
  return db().get(`${PREFIX}${id}`)
}

export async function upsertProduto(produto) {
  await db().set(`${PREFIX}${produto.id}`, produto)
  return produto
}

export async function deleteProduto(id) {
  await db().del(`${PREFIX}${id}`)
}

// Próximo ID inteiro, gerado no banco (INCR é atômico: dois aparelhos não recebem o mesmo número).
// Na primeira vez, o contador começa depois do maior ID que já existe.
export async function proximoId() {
  const r = db()
  if ((await r.exists(SEQ)) === 0) {
    const keys = await r.keys(`${PREFIX}*`)
    const maior = keys
      .map(k => Number(k.slice(PREFIX.length)))
      .filter(n => Number.isInteger(n) && n > 0)
      .reduce((m, n) => Math.max(m, n), 0)
    await r.setnx(SEQ, maior)
  }
  return r.incr(SEQ)
}

// Número do orçamento: contador próprio no banco, também com INCR (nunca repete).
export async function proximoNumeroOrcamento() {
  return db().incr('seq:orcamento')
}

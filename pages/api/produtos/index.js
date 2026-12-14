import { getAllProdutos, upsertProduto, proximoId } from '../../../lib/kv'
import { exigeSessao } from '../../../lib/auth'
import { produtoValido } from '../../../lib/validate'

export default async function handler(req, res) {
  if (!exigeSessao(req, res)) return

  try {
    if (req.method === 'GET') {
      const produtos = await getAllProdutos()
      return res.status(200).json(produtos)
    }

    if (req.method === 'POST') {
      const r = produtoValido(req.body, { idOpcional: true })
      if (r.erro) return res.status(400).json({ error: r.erro })
      // Sem ID = produto novo: o servidor gera. Com ID = edição do produto existente.
      if (r.produto.id === undefined) r.produto.id = await proximoId()
      const saved = await upsertProduto(r.produto)
      return res.status(200).json({ ok: true, produto: saved })
    }

    res.setHeader('Allow', 'GET, POST')
    return res.status(405).json({ error: 'Método não permitido' })
  } catch (err) {
    console.error('[API /produtos]', err)
    return res.status(500).json({ error: 'Erro interno' })
  }
}

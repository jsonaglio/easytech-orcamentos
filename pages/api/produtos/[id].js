import { getProduto, deleteProduto } from '../../../lib/kv'
import { exigeSessao } from '../../../lib/auth'
import { idValido } from '../../../lib/validate'

export default async function handler(req, res) {
  if (!exigeSessao(req, res)) return

  const { id } = req.query
  if (!idValido(id)) return res.status(400).json({ error: 'ID inválido' })

  try {
    if (req.method === 'GET') {
      const produto = await getProduto(id)
      if (!produto) return res.status(404).json({ error: 'Produto não encontrado' })
      return res.status(200).json(produto)
    }

    if (req.method === 'DELETE') {
      await deleteProduto(id)
      return res.status(200).json({ ok: true })
    }

    res.setHeader('Allow', 'GET, DELETE')
    return res.status(405).json({ error: 'Método não permitido' })
  } catch (err) {
    console.error('[API /produtos/[id]]', err)
    return res.status(500).json({ error: 'Erro interno' })
  }
}

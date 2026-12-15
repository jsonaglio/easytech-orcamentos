import { exigeSessao } from '../../../lib/auth'
import { proximoNumeroOrcamento } from '../../../lib/kv'

// POST: reserva o próximo número de orçamento (sequencial, gerado no banco).
export default async function handler(req, res) {
  if (!exigeSessao(req, res)) return
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'Método não permitido' })
  }
  try {
    return res.status(200).json({ numero: await proximoNumeroOrcamento() })
  } catch (err) {
    console.error('[API /orcamentos/numero]', err)
    return res.status(500).json({ error: 'Erro interno' })
  }
}

import { sessaoValida } from '../../lib/auth'

export default function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET')
    return res.status(405).json({ error: 'Método não permitido' })
  }
  return sessaoValida(req) ? res.status(200).json({ ok: true }) : res.status(401).json({ ok: false })
}

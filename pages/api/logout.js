import { definirCookie } from '../../lib/auth'

export default function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'Método não permitido' })
  }
  definirCookie(res, '', 0)
  return res.status(200).json({ ok: true })
}

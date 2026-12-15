import { criarToken, definirCookie, senhaCorreta, limiteAtingido, registraFalha, limpaFalhas, ipDe, configurado, DOZE_HORAS_SEG } from '../../lib/auth'

export default function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'Método não permitido' })
  }
  if (!configurado()) return res.status(503).json({ error: 'Login não configurado no servidor' })

  const ip = ipDe(req)
  if (limiteAtingido(ip)) return res.status(429).json({ error: 'Muitas tentativas. Aguarde 15 minutos.' })

  const senha = req.body?.senha
  if (typeof senha !== 'string' || !senha || senha.length > 200) {
    return res.status(400).json({ error: 'Informe a senha' })
  }
  if (!senhaCorreta(senha)) {
    registraFalha(ip)
    return res.status(401).json({ error: 'Senha incorreta' })
  }

  limpaFalhas(ip)
  definirCookie(res, criarToken(), DOZE_HORAS_SEG)
  return res.status(200).json({ ok: true })
}

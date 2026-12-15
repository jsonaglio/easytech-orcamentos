import crypto from 'crypto'

const COOKIE = 'et_sessao'
const DURACAO_MS = 12 * 60 * 60 * 1000
const JANELA_MS = 15 * 60 * 1000
const MAX_FALHAS = 5

const segredo = () => process.env.SESSION_SECRET || ''
const assina = (payload) => crypto.createHmac('sha256', segredo()).update(payload).digest('base64url')

export function criarToken() {
  const payload = String(Date.now() + DURACAO_MS)
  return `${payload}.${assina(payload)}`
}

export function tokenValido(token) {
  if (!segredo() || typeof token !== 'string') return false
  const [payload, sig] = token.split('.')
  if (!payload || !sig) return false
  const a = Buffer.from(sig)
  const b = Buffer.from(assina(payload))
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false
  return Number(payload) > Date.now()
}

export function sessaoValida(req) {
  return tokenValido(lerCookie(req))
}

// Chame no começo de cada rota de API. Responde 401 e devolve false se não houver sessão.
export function exigeSessao(req, res) {
  if (sessaoValida(req)) return true
  res.status(401).json({ error: 'Não autenticado' })
  return false
}

export function senhaCorreta(tentativa) {
  const esperada = process.env.EQUIPE_SENHA || ''
  if (!esperada || typeof tentativa !== 'string') return false
  // Compara hashes de tamanho fixo para o timingSafeEqual nunca falhar por tamanho.
  const a = crypto.createHash('sha256').update(tentativa).digest()
  const b = crypto.createHash('sha256').update(esperada).digest()
  return crypto.timingSafeEqual(a, b)
}

export function configurado() {
  return Boolean(process.env.EQUIPE_SENHA && process.env.SESSION_SECRET)
}

export function definirCookie(res, valor, maxAgeSeg) {
  res.setHeader('Set-Cookie', `${COOKIE}=${valor}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAgeSeg}`)
}

export const DOZE_HORAS_SEG = DURACAO_MS / 1000

function lerCookie(req) {
  for (const parte of (req.headers.cookie || '').split(';')) {
    const i = parte.indexOf('=')
    if (i > 0 && parte.slice(0, i).trim() === COOKIE) return parte.slice(i + 1).trim()
  }
  return null
}

// shortcut: contador em memória por instância; na Vercel há várias instâncias, então o limite é aproximado. Upgrade: guardar as falhas no Redis (Fase 2).
const falhas = new Map()

export function ipDe(req) {
  // X-Forwarded-For: o último valor é o que o proxy da Vercel acrescentou.
  const xff = String(req.headers['x-forwarded-for'] || '').split(',').map(s => s.trim()).filter(Boolean)
  return xff.at(-1) || req.socket?.remoteAddress || 'desconhecido'
}

export function limiteAtingido(ip) {
  const r = falhas.get(ip)
  if (!r) return false
  if (Date.now() - r.desde > JANELA_MS) { falhas.delete(ip); return false }
  return r.n >= MAX_FALHAS
}

export function registraFalha(ip) {
  const r = falhas.get(ip)
  if (!r || Date.now() - r.desde > JANELA_MS) falhas.set(ip, { n: 1, desde: Date.now() })
  else r.n++
}

export function limpaFalhas(ip) {
  falhas.delete(ip)
}

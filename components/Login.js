import { useState } from 'react'
import Logo from './Logo'

export default function Login({ onEntrar }) {
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)

  async function enviar(e) {
    e.preventDefault()
    setEnviando(true)
    setErro('')
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ senha }),
      })
      if (res.ok) return onEntrar()
      const data = await res.json().catch(() => ({}))
      setErro(data.error || 'Não foi possível entrar')
    } catch {
      setErro('Erro de conexão')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <main style={{ minHeight: '100dvh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <form onSubmit={enviar} style={{ width: '100%', maxWidth: 320, display: 'flex', flexDirection: 'column', gap: 16 }}>
        <Logo altura={44} style={{ color: 'var(--green)' }} />
        <h1 style={{ fontSize: 15, fontWeight: 600, color: 'var(--text2)', marginBottom: 8 }}>Orçamentos</h1>
        <label className="campo">
          <span>Senha da equipe</span>
          <input className="entrada" type="password" autoComplete="current-password" value={senha}
            onChange={(e) => setSenha(e.target.value)} required aria-invalid={!!erro} aria-describedby={erro ? 'login-erro' : undefined} />
        </label>
        {erro && <p id="login-erro" role="alert" style={{ color: 'var(--red)', fontSize: 13 }}>{erro}</p>}
        <button type="submit" className="btn" disabled={enviando}>{enviando ? 'Entrando…' : 'Entrar'}</button>
      </form>
    </main>
  )
}

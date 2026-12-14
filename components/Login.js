import { useState } from 'react'
import Head from 'next/head'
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
    <>
      <Head><title>Easy Tech — Entrar</title></Head>
      <main style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0d0d0d', color: '#f0f0f0', fontFamily: 'sans-serif', padding: 24 }}>
        <form onSubmit={enviar} style={{ width: '100%', maxWidth: 320, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <Logo altura={44} style={{ color: '#54C72C' }} />
          <h1 style={{ fontSize: 15, fontWeight: 600, margin: 0, color: '#b8b8b8' }}>Orçamentos</h1>
          <label htmlFor="senha" style={{ fontSize: 13, color: '#b8b8b8' }}>Senha da equipe</label>
          <input
            id="senha"
            type="password"
            autoComplete="current-password"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            required
            style={{ padding: 10, borderRadius: 8, border: '1px solid #333', background: '#161616', color: '#f0f0f0', fontSize: 15 }}
          />
          {erro && <p role="alert" style={{ color: '#ef4444', fontSize: 13, margin: 0 }}>{erro}</p>}
          <button type="submit" disabled={enviando} style={{ padding: 10, borderRadius: 8, border: 'none', background: '#22c55e', color: '#000', fontWeight: 700, cursor: 'pointer' }}>
            {enviando ? 'Entrando…' : 'Entrar'}
          </button>
        </form>
      </main>
    </>
  )
}

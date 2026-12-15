import { useState } from 'react'
import Logo from './Logo'
import styles from '../styles/Login.module.css'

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
    <main className={styles.tela}>
      <form onSubmit={enviar} className={styles.form}>
        <Logo altura={44} className={styles.logo} />
        <h1 className={styles.titulo}>Orçamentos</h1>
        <label className="campo">
          <span>Senha da equipe</span>
          <input className="entrada" type="password" autoComplete="current-password" value={senha}
            onChange={(e) => setSenha(e.target.value)} required aria-invalid={!!erro} aria-describedby={erro ? 'login-erro' : undefined} />
        </label>
        {erro && <p id="login-erro" role="alert" className={styles.erro}>{erro}</p>}
        <button type="submit" className="btn" disabled={enviando}>{enviando ? 'Entrando…' : 'Entrar'}</button>
      </form>
    </main>
  )
}

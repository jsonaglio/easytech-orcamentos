import Head from 'next/head'
import { createContext, useContext, useState, useCallback, useEffect } from 'react'
import Toast from './Toast'
import Header from './Header'
import Login from './Login'
import { useCatalog } from '../hooks/useCatalog'
import { useCart } from '../hooks/useCart'

// Estado comum às rotas / e /catalogo. Fica no _app, então o orçamento em andamento
// não se perde ao ir ao catálogo e voltar.
const PainelCtx = createContext(null)
export const usePainel = () => useContext(PainelCtx)

export default function Layout({ children }) {
  const [sessao, setSessao] = useState('verificando')
  useEffect(() => {
    fetch('/api/sessao').then(r => setSessao(r.ok ? 'ok' : 'nao')).catch(() => setSessao('nao'))
  }, [])
  const sair = async () => {
    try { await fetch('/api/logout', { method: 'POST' }) } catch {}
    setSessao('nao')
  }
  return (
    <>
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="theme-color" content="#0A0A0A" />
        <link rel="icon" type="image/svg+xml" href="/brand/favicon.svg" />
        <link rel="apple-touch-icon" href="/brand/apple-touch-icon.png" />
      </Head>
      {sessao === 'nao' && <><Head><title>Easy Tech · Entrar</title></Head><Login onEntrar={() => setSessao('ok')} /></>}
      {sessao === 'ok' && <Painel onSair={sair}>{children}</Painel>}
    </>
  )
}

// Só monta (e carrega o catálogo) depois de confirmar a sessão.
function Painel({ onSair, children }) {
  const [toast, setToast] = useState('')
  const [step, setStep] = useState(0)
  const [pdfTema, setPdfTema] = useState('escuro')
  useEffect(() => { try { const t = localStorage.getItem('pdf_tema'); if (t === 'claro' || t === 'escuro') setPdfTema(t) } catch {} }, [])
  const escolherTema = (t) => { setPdfTema(t); try { localStorage.setItem('pdf_tema', t) } catch {} }
  const showToast = useCallback((msg) => { setToast(msg); setTimeout(() => setToast(''), 2800) }, [])

  const catalogo = useCatalog(showToast)
  const carrinho = useCart(catalogo.catalog, step, showToast)

  return (
    <PainelCtx.Provider value={{ showToast, step, setStep, pdfTema, escolherTema, ...catalogo, ...carrinho }}>
      <Toast message={toast} />
      <Header sync={catalogo.syncMsg} syncing={catalogo.syncing} onSync={catalogo.loadCatalog} onSair={onSair} />
      {children}
    </PainelCtx.Provider>
  )
}

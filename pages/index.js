import Head from 'next/head'
import { useState, useCallback, useEffect } from 'react'
import { STEPS } from '../lib/constants'
import Toast from '../components/Toast'
import Header from '../components/Header'
import Icon from '../components/Icon'
import BuilderStep from '../components/builder/BuilderStep'
import BarraTotal from '../components/orcamento/BarraTotal'
import ResumoOrcamento from '../components/orcamento/ResumoOrcamento'
import ProductForm from '../components/catalog/ProductForm'
import EditModal from '../components/catalog/EditModal'
import CatalogTable from '../components/catalog/CatalogTable'
import { useCatalog } from '../hooks/useCatalog'
import { useCart } from '../hooks/useCart'
import { usePdfOrcamento } from '../hooks/usePdfOrcamento'
import Login from '../components/Login'
import styles from '../styles/Painel.module.css'

const Cabeca = ({ titulo }) => (
  <Head>
    <title>{titulo}</title>
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <meta name="theme-color" content="#0A0A0A" />
    <link rel="icon" type="image/svg+xml" href="/brand/favicon.svg" />
    <link rel="apple-touch-icon" href="/brand/apple-touch-icon.png" />
  </Head>
)

// Só monta o painel (e carrega o catálogo) depois de confirmar a sessão.
export default function Home() {
  const [sessao, setSessao] = useState('verificando')
  useEffect(() => {
    fetch('/api/sessao').then(r => setSessao(r.ok ? 'ok' : 'nao')).catch(() => setSessao('nao'))
  }, [])
  const sair = async () => {
    try { await fetch('/api/logout', { method: 'POST' }) } catch {}
    setSessao('nao')
  }
  if (sessao === 'verificando') return <Cabeca titulo="Easy Tech" />
  if (sessao === 'nao') return <><Cabeca titulo="Easy Tech · Entrar" /><Login onEntrar={() => setSessao('ok')} /></>
  return <><Cabeca titulo="Easy Tech · Orçamentos" /><Painel onSair={sair} /></>
}

function Painel({ onSair }) {
  const [tab, setTab] = useState('builder')
  const [toast, setToast] = useState('')
  const [step, setStep] = useState(0)
  const [gaveta, setGaveta] = useState(false)
  const [pdfTema, setPdfTema] = useState('escuro')
  useEffect(() => { try { const t = localStorage.getItem('pdf_tema'); if (t === 'claro' || t === 'escuro') setPdfTema(t) } catch {} }, [])
  const escolherTema = (t) => { setPdfTema(t); try { localStorage.setItem('pdf_tema', t) } catch {} }

  const showToast = useCallback((msg) => { setToast(msg); setTimeout(() => setToast(''), 2800) }, [])

  const { catalog, syncing, syncMsg, loadCatalog, form, setForm, addProduct, deleteProduct, editModal, setEditModal, editForm, setEditForm, openEdit, saveEdit } = useCatalog(showToast)
  const { cart, search, setSearch, avNome, setAvNome, avPreco, setAvPreco, discPct, setDiscPct, discVal, setDiscVal, cli, setCli, selectProd, addAvulso, changeQty, cartItems, subtotal, desconto, total, totalCartao, stepProds } = useCart(catalog, step, showToast)
  const { exportPDF } = usePdfOrcamento({ cartItems, cli, desconto, subtotal, total, totalCartao, showToast, tema: pdfTema })

  const irPara = (i) => { setStep(i); setSearch(''); window.scrollTo({ top: 0 }) }
  const proximo = STEPS[step + 1]

  return (
    <>
      <Toast message={toast} />
      <Header tab={tab} onTabChange={setTab} sync={syncMsg} syncing={syncing} onSync={loadCatalog} onSair={onSair} />

      {tab === 'builder' && (
        <div className={styles.montagem}>
          <BuilderStep
            steps={STEPS} stepIndex={step} cart={cart} onStepClick={irPara}
            search={search} onSearchChange={setSearch}
            products={stepProds}
            selectedProdIds={cart.filter(i => i.cat === STEPS[step].key).map(i => i.prodId)}
            onSelectProduct={selectProd}
            estadoCatalogo={syncMsg.estado} onRetry={loadCatalog} onGoToCatalog={() => setTab('catalog')}
            avNome={avNome} avPreco={avPreco} onAvNomeChange={setAvNome} onAvPrecoChange={setAvPreco} onAddAvulso={addAvulso}
          />
          <BarraTotal
            total={total} totalCartao={totalCartao} itens={cartItems.length} onAbrir={() => setGaveta(true)}
            podeVoltar={step > 0} onVoltar={() => irPara(step - 1)}
            proximo={proximo?.label} onProximo={() => irPara(step + 1)}
          />
          <ResumoOrcamento
            aberto={gaveta} onFechar={() => setGaveta(false)}
            cartItems={cartItems} subtotal={subtotal} desconto={desconto} total={total} totalCartao={totalCartao}
            discPct={discPct} onDiscPctChange={setDiscPct} discVal={discVal} onDiscValChange={setDiscVal}
            cli={cli} onCliChange={(k, v) => setCli(c => ({ ...c, [k]: v }))}
            onChangeQty={changeQty} onGerarPdf={exportPDF} pdfTema={pdfTema} onPdfTemaChange={escolherTema}
          />
        </div>
      )}

      {tab === 'catalog' && (
        <main className={styles.catalogo}>
          <section className={styles.cadastro} aria-labelledby="cad-titulo">
            <h2 id="cad-titulo">Cadastrar produto</h2>
            <form onSubmit={e => { e.preventDefault(); addProduct() }}>
              <ProductForm values={form} onChange={(k, v) => setForm(f => ({ ...f, [k]: v }))} />
              <button type="submit" className="btn" style={{ width: '100%' }}><Icon nome="plus" />Adicionar ao catálogo</button>
            </form>
          </section>
          <CatalogTable products={catalog} sync={syncMsg} onRetry={loadCatalog} onEdit={openEdit} onDelete={deleteProduct} />
        </main>
      )}

      {editModal && (
        <EditModal product={editModal} values={editForm} onChange={(k, v) => setEditForm(f => ({ ...f, [k]: v }))}
          onCancel={() => setEditModal(null)} onSave={saveEdit} />
      )}
    </>
  )
}

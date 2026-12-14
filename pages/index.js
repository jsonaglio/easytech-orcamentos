import Head from 'next/head'
import { useState, useCallback, useEffect } from 'react'
import { STEPS } from '../lib/constants'
import Toast from '../components/Toast'
import Header from '../components/Header'
import BuilderSidebar from '../components/builder/BuilderSidebar'
import BuilderStep from '../components/builder/BuilderStep'
import ResumoOrcamento from '../components/orcamento/ResumoOrcamento'
import ProductForm from '../components/catalog/ProductForm'
import EditModal from '../components/catalog/EditModal'
import CatalogTable from '../components/catalog/CatalogTable'
import { useCatalog } from '../hooks/useCatalog'
import { useCart } from '../hooks/useCart'
import { usePdfOrcamento } from '../hooks/usePdfOrcamento'
import Login from '../components/Login'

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
  if (sessao === 'verificando') return null
  if (sessao === 'nao') return <Login onEntrar={() => setSessao('ok')} />
  return <Painel onSair={sair} />
}

function Painel({ onSair }) {
  const [tab, setTab] = useState('builder')
  const [toast, setToast] = useState('')
  const [step, setStep] = useState(0)
  const [pdfTema, setPdfTema] = useState('escuro')
  useEffect(()=>{ try{ const t=localStorage.getItem('pdf_tema'); if(t==='claro'||t==='escuro') setPdfTema(t) }catch{} },[])
  const escolherTema = (t)=>{ setPdfTema(t); try{ localStorage.setItem('pdf_tema',t) }catch{} }

  const showToast = useCallback((msg) => { setToast(msg); setTimeout(()=>setToast(''),2500) }, [])

  const { catalog, syncing, syncMsg, loadCatalog, form, setForm, addProduct, deleteProduct, editModal, setEditModal, editForm, setEditForm, openEdit, saveEdit } = useCatalog(showToast)

  const { cart, search, setSearch, avNome, setAvNome, avPreco, setAvPreco, discPct, setDiscPct, discVal, setDiscVal, cli, setCli, selectProd, addAvulso, changeQty, cartItems, subtotal, desconto, total, totalCartao, progPct, stepProds } = useCart(catalog, step, showToast)

  const { exportPDF } = usePdfOrcamento({ cartItems, cli, desconto, subtotal, total, totalCartao, showToast, tema: pdfTema })

  const btnGreen={background:'var(--green)',border:'none',borderRadius:'var(--radius)',color:'#000',fontSize:13,fontWeight:700,padding:'10px',cursor:'pointer'}

  return (
    <>
      <Head>
        <title>Easy Tech — Monte seu PC</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" type="image/svg+xml" href="/brand/favicon.svg" />
        <link rel="apple-touch-icon" href="/brand/apple-touch-icon.png" />
        <link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700;800&family=DM+Mono:wght@400;500&display=swap" rel="stylesheet" />
        <style>{`*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}:root{--bg:#0d0d0d;--surface:#161616;--surface2:#1e1e1e;--surface3:#272727;--border:rgba(255,255,255,.07);--border2:rgba(255,255,255,.13);--green:#22c55e;--green-dim:#16a34a;--green-glow:rgba(34,197,94,.18);--green-dark:#052e16;--text:#f0f0f0;--text2:#b8b8b8;--text3:#8c8c8c;--red:#ef4444;--amber:#f59e0b;--blue:#3b82f6;--radius:10px;--radius-lg:14px}body{font-family:'Montserrat',sans-serif;background:var(--bg);color:var(--text);min-height:100vh;-webkit-font-smoothing:antialiased}input,select,textarea,button{font-family:'Montserrat',sans-serif}::-webkit-scrollbar{width:5px;height:5px}::-webkit-scrollbar-thumb{background:var(--border2);border-radius:3px}`}</style>
      </Head>

      <Toast message={toast} />

      <Header tab={tab} onTabChange={setTab} syncMsg={syncMsg} syncing={syncing} onSync={loadCatalog} onSair={onSair} />

      {tab==='builder'&&(
        <div style={{display:'grid',gridTemplateColumns:'260px 1fr 320px',minHeight:'calc(100vh - 60px)'}}>
          <BuilderSidebar steps={STEPS} currentStep={step} cart={cart} progPct={progPct} onStepClick={(i)=>{setStep(i);setSearch('')}} />

          <BuilderStep
            stepIndex={step}
            stepsLength={STEPS.length}
            stepMeta={STEPS[step]}
            search={search}
            onSearchChange={setSearch}
            products={stepProds}
            selectedProdIds={cart.filter(i=>i.cat===STEPS[step].key).map(i=>i.prodId)}
            onSelectProduct={selectProd}
            onGoToCatalog={()=>setTab('catalog')}
            avNome={avNome}
            avPreco={avPreco}
            onAvNomeChange={setAvNome}
            onAvPrecoChange={setAvPreco}
            onAddAvulso={addAvulso}
            onPrev={()=>{if(step>0){setStep(s=>s-1);setSearch('')}}}
            onNext={()=>{if(step<STEPS.length-1){setStep(s=>s+1);setSearch('')}}}
            onFinish={()=>showToast('🎉 Configuração concluída!')}
          />

          <ResumoOrcamento
            cartItems={cartItems}
            subtotal={subtotal}
            desconto={desconto}
            total={total}
            totalCartao={totalCartao}
            discPct={discPct}
            onDiscPctChange={setDiscPct}
            discVal={discVal}
            onDiscValChange={setDiscVal}
            cli={cli}
            onCliChange={(k,v)=>setCli(c=>({...c,[k]:v}))}
            onChangeQty={changeQty}
            onGerarPdf={exportPDF}
            pdfTema={pdfTema}
            onPdfTemaChange={escolherTema}
          />
        </div>
      )}

      {tab==='catalog'&&(
        <div style={{maxWidth:1200,margin:'0 auto',padding:'28px 24px',display:'grid',gridTemplateColumns:'360px 1fr',gap:24,alignItems:'start'}}>
          <div style={{background:'var(--surface)',border:'1px solid var(--border)',borderRadius:'var(--radius-lg)',overflow:'hidden'}}>
            <div style={{padding:'16px 20px',borderBottom:'1px solid var(--border)',display:'flex',alignItems:'center',gap:8}}>
              <div style={{width:26,height:26,borderRadius:7,background:'var(--green-dark)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:12}}>➕</div>
              <span style={{fontSize:13,fontWeight:700}}>Cadastrar Produto</span>
            </div>
            <div style={{padding:20}}>
              <ProductForm values={form} onChange={(k,v)=>setForm(f=>({...f,[k]:v}))} />
              <button onClick={addProduct} style={{...btnGreen,width:'100%'}}>➕ Adicionar ao Catálogo</button>
            </div>
          </div>

          <CatalogTable products={catalog} syncMsg={syncMsg} onEdit={openEdit} onDelete={deleteProduct} />
        </div>
      )}

      {editModal&&(
        <EditModal
          product={editModal}
          values={editForm}
          onChange={(k,v)=>setEditForm(f=>({...f,[k]:v}))}
          onCancel={()=>setEditModal(null)}
          onSave={saveEdit}
        />
      )}
    </>
  )
}

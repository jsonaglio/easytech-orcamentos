import Head from 'next/head'
import { useRouter } from 'next/router'
import { useState } from 'react'
import { STEPS } from '../lib/constants'
import BuilderStep from '../components/builder/BuilderStep'
import BarraTotal from '../components/orcamento/BarraTotal'
import ResumoOrcamento from '../components/orcamento/ResumoOrcamento'
import { usePainel } from '../components/Layout'
import { usePdfOrcamento } from '../hooks/usePdfOrcamento'
import styles from '../styles/Painel.module.css'

// Rota /: montagem do orçamento, um passo por vez.
export default function Montagem() {
  const router = useRouter()
  const [gaveta, setGaveta] = useState(false)
  const {
    step, setStep, showToast, pdfTema, escolherTema, syncMsg, loadCatalog,
    cart, search, setSearch, avNome, setAvNome, avPreco, setAvPreco, discPct, setDiscPct, discVal, setDiscVal,
    cli, setCli, selectProd, addAvulso, changeQty, cartItems, subtotal, desconto, total, totalCartao, stepProds,
  } = usePainel()
  const { exportPDF } = usePdfOrcamento({ cartItems, cli, desconto, subtotal, total, totalCartao, showToast, tema: pdfTema })

  const irPara = (i) => { setStep(i); setSearch(''); window.scrollTo({ top: 0 }) }
  const proximo = STEPS[step + 1]

  return (
    <div className={styles.montagem}>
      <Head><title>Easy Tech · Orçamentos</title></Head>
      <BuilderStep
        steps={STEPS} stepIndex={step} cart={cart} onStepClick={irPara}
        search={search} onSearchChange={setSearch}
        products={stepProds}
        selectedProdIds={cart.filter(i => i.cat === STEPS[step].key).map(i => i.prodId)}
        onSelectProduct={selectProd}
        estadoCatalogo={syncMsg.estado} onRetry={loadCatalog} onGoToCatalog={() => router.push('/catalogo')}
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
  )
}

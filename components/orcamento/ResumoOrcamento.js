// components/orcamento/ResumoOrcamento.js
import CatIcon from '../CatIcon'
import { fmtBRL } from '../../lib/format'
import { parcela12x, PARCELAS } from '../../lib/preco'
import styles from '../../styles/ResumoOrcamento.module.css'

export default function ResumoOrcamento({
  cartItems, subtotal, desconto, total, totalCartao,
  discPct, onDiscPctChange, discVal, onDiscValChange,
  cli, onCliChange, onChangeQty, onGerarPdf, pdfTema, onPdfTemaChange,
}) {
  return (
    <aside className={styles.panel}>
      <div className={styles.head}>
        <div className={styles.headTitle}>Resumo <span className={styles.headCount}>{cartItems.length} itens</span></div>
        <div className={styles.headSub}>Itens do orçamento</div>
      </div>
      <div className={styles.list}>
        {!cartItems.length?<div className={styles.emptyList}>Selecione componentes para montar o orçamento.</div>
        :cartItems.map(item=>{
          const qty = item.qty||1
          return(
          <div key={item.uid} className={styles.item}>
            <div className={styles.itemInfo}>
              <div className={styles.itemCat}><CatIcon cat={item.cat} size={12}/>{item.stepLabel}</div>
              <div className={styles.itemName}>{item.nome}{item.avulso&&<em className={styles.itemAvulso}> avulso</em>}</div>
            </div>
            <div className={styles.itemPrices}>
              <div className={styles.itemPrice}>{fmtBRL(item.preco*qty)}</div>
              {qty>1&&<div className={styles.itemUnitPrice}>{fmtBRL(item.preco)} × {qty}</div>}
              <div className={styles.itemInstallment}>{fmtBRL(parcela12x(item.preco*qty))}/x</div>
            </div>
            <div className={styles.qtyControls}>
              <button onClick={()=>onChangeQty(item.uid,1)} className={styles.qtyBtn}>+</button>
              <span className={styles.qtyValue}>{qty}</span>
              <button onClick={()=>onChangeQty(item.uid,-1)} className={`${styles.qtyBtn} ${qty<=1?styles.qtyBtnRemove:''}`}>{qty<=1?'✕':'−'}</button>
            </div>
          </div>
        )})}
      </div>
      <div className={styles.footer}>
        <div className={styles.discRow}>
          <span className={styles.discLabel}>Desc.%</span>
          <input type="number" value={discPct} onChange={e=>onDiscPctChange(e.target.value)} placeholder="0" className={styles.discInputPct}/>
          <span className={styles.discLabel}>R$</span>
          <input type="number" value={discVal} onChange={e=>onDiscValChange(e.target.value)} placeholder="0" className={styles.discInputVal}/>
        </div>
        {cartItems.length>0&&<>
          <div className={styles.totalsRow}><span>Subtotal</span><span>{fmtBRL(subtotal)}</span></div>
          {desconto>0&&<div className={`${styles.totalsRow} ${styles.discountRow}`}><span>Desconto</span><span>− {fmtBRL(desconto)}</span></div>}
          <div className={styles.grandRow}><span>Total à vista</span><span>{fmtBRL(total)}</span></div>
          <div className={styles.installmentNote}>ou {PARCELAS}x de {fmtBRL(totalCartao/PARCELAS)} no cartão de crédito (total {fmtBRL(totalCartao)})</div>
        </>}
        <div className={styles.cliFields}>
          {[['nome','👤 Nome do cliente'],['tel','📱 WhatsApp'],['email','✉️ E-mail']].map(([k,ph])=>(
            <input key={k} placeholder={ph} value={cli[k]} onChange={e=>onCliChange(k,e.target.value)} className={styles.cliInput}/>
          ))}
          <textarea placeholder="📝 Observações…" value={cli.obs} onChange={e=>onCliChange('obs',e.target.value)} className={styles.cliTextarea}/>
        </div>
        <div className={styles.temaRow} role="group" aria-label="Cor do PDF">
          <span className={styles.temaLabel}>Cor do PDF</span>
          <button type="button" aria-pressed={pdfTema==='escuro'} onClick={()=>onPdfTemaChange('escuro')} className={`${styles.temaBtn} ${pdfTema==='escuro'?styles.temaBtnOn:''}`}>🌙 Escuro <small>WhatsApp</small></button>
          <button type="button" aria-pressed={pdfTema==='claro'} onClick={()=>onPdfTemaChange('claro')} className={`${styles.temaBtn} ${pdfTema==='claro'?styles.temaBtnOn:''}`}>☀️ Claro <small>Impressão</small></button>
        </div>
        <button onClick={onGerarPdf} className={styles.pdfBtn}>📄 Gerar PDF</button>
        <div className={styles.validity}>Validade: 7 dias</div>
      </div>
    </aside>
  )
}

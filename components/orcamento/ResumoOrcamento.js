import CatIcon from '../CatIcon'
import { fmtBRL, prazoPreco } from '../../lib/format'

const btnGreen={background:'var(--green)',border:'none',borderRadius:'var(--radius)',color:'#000',fontSize:13,fontWeight:700,padding:'10px',cursor:'pointer'}

export default function ResumoOrcamento({
  cartItems, subtotal, desconto, total, totalPrazo,
  discPct, onDiscPctChange, discVal, onDiscValChange,
  cli, onCliChange, onRemoveItem, onGerarPdf,
}) {
  return (
    <aside style={{background:'var(--surface)',borderLeft:'1px solid var(--border)',position:'sticky',top:60,height:'calc(100vh - 60px)',display:'flex',flexDirection:'column',overflow:'hidden'}}>
      <div style={{padding:16,borderBottom:'1px solid var(--border)',flexShrink:0}}>
        <div style={{fontWeight:800,fontSize:14,display:'flex',alignItems:'center',justifyContent:'space-between'}}>Resumo <span style={{fontSize:12,fontWeight:500,color:'var(--text3)'}}>{cartItems.length} itens</span></div>
        <div style={{fontSize:11,color:'var(--text3)',marginTop:2}}>Itens do orçamento</div>
      </div>
      <div style={{flex:1,overflowY:'auto'}}>
        {!cartItems.length?<div style={{padding:'40px 16px',textAlign:'center',color:'var(--text3)',fontSize:13}}>Selecione componentes para montar o orçamento.</div>
        :cartItems.map(item=>{
          return(
            <div key={item.cat} style={{display:'flex',alignItems:'flex-start',gap:10,padding:'9px 14px',borderBottom:'1px solid var(--border)'}}>
              <div style={{flex:1,minWidth:0}}>
                <div style={{fontSize:10,fontWeight:700,textTransform:'uppercase',color:'var(--green)',marginBottom:1,display:'flex',alignItems:'center',gap:4}}><CatIcon cat={item.cat} size={12}/>{item.stepLabel}</div>
                <div style={{fontSize:12,fontWeight:600,lineHeight:1.3}}>{item.nome}{item.avulso&&<em style={{fontSize:10,opacity:.5}}> avulso</em>}</div>
              </div>
              <div style={{textAlign:'right',flexShrink:0}}>
                <div style={{fontFamily:'DM Mono,monospace',fontSize:12,color:'var(--text2)'}}>{fmtBRL(item.preco)}</div>
                <div style={{fontSize:10,color:'var(--amber)'}}>{fmtBRL((item.prazo||prazoPreco(item.preco))/12)}/x</div>
              </div>
              <button onClick={()=>onRemoveItem(item.cat)} style={{background:'none',border:'none',cursor:'pointer',color:'var(--text3)',fontSize:13,padding:2,lineHeight:1}}>✕</button>
            </div>
          )
        })}
      </div>
      <div style={{borderTop:'1px solid var(--border2)',padding:14,flexShrink:0}}>
        <div style={{display:'flex',gap:6,alignItems:'center',marginBottom:12}}>
          <span style={{fontSize:11,color:'var(--text3)',fontWeight:600}}>Desc.%</span>
          <input type="number" value={discPct} onChange={e=>onDiscPctChange(e.target.value)} placeholder="0" style={{width:60,background:'var(--surface2)',border:'1px solid var(--border2)',borderRadius:7,padding:'5px 8px',fontFamily:'DM Mono,monospace',fontSize:12,color:'var(--text)',outline:'none'}}/>
          <span style={{fontSize:11,color:'var(--text3)',fontWeight:600}}>R$</span>
          <input type="number" value={discVal} onChange={e=>onDiscValChange(e.target.value)} placeholder="0" style={{width:70,background:'var(--surface2)',border:'1px solid var(--border2)',borderRadius:7,padding:'5px 8px',fontFamily:'DM Mono,monospace',fontSize:12,color:'var(--text)',outline:'none'}}/>
        </div>
        {cartItems.length>0&&<>
          <div style={{display:'flex',justifyContent:'space-between',fontSize:12,color:'var(--text2)',marginBottom:4}}><span>Subtotal</span><span style={{fontFamily:'DM Mono,monospace'}}>{fmtBRL(subtotal)}</span></div>
          {desconto>0&&<div style={{display:'flex',justifyContent:'space-between',fontSize:12,color:'var(--green)',marginBottom:4}}><span>Desconto</span><span style={{fontFamily:'DM Mono,monospace'}}>− {fmtBRL(desconto)}</span></div>}
          <div style={{display:'flex',justifyContent:'space-between',fontSize:16,fontWeight:700,marginTop:10,paddingTop:10,borderTop:'1px solid var(--border)'}}><span>Total à vista</span><span style={{fontFamily:'DM Mono,monospace',color:'var(--green)'}}>{fmtBRL(total)}</span></div>
          <div style={{fontSize:11,color:'var(--amber)',textAlign:'right',marginTop:4,fontStyle:'italic'}}>ou 12x de {fmtBRL(totalPrazo/12)} no cartão de crédito (total {fmtBRL(totalPrazo)})</div>
        </>}
        <div style={{display:'flex',flexDirection:'column',gap:7,margin:'12px 0'}}>
          {[['nome','👤 Nome do cliente'],['tel','📱 WhatsApp'],['email','✉️ E-mail']].map(([k,ph])=>(
            <input key={k} placeholder={ph} value={cli[k]} onChange={e=>onCliChange(k,e.target.value)} style={{width:'100%',background:'var(--surface2)',border:'1px solid var(--border2)',borderRadius:7,padding:'7px 10px',fontSize:12,color:'var(--text)',outline:'none'}}/>
          ))}
          <textarea placeholder="📝 Observações…" value={cli.obs} onChange={e=>onCliChange('obs',e.target.value)} style={{width:'100%',background:'var(--surface2)',border:'1px solid var(--border2)',borderRadius:7,padding:'7px 10px',fontSize:12,color:'var(--text)',outline:'none',resize:'vertical',minHeight:48}}/>
        </div>
        <button onClick={onGerarPdf} style={{...btnGreen,width:'100%'}}>📄 Gerar PDF</button>
        <div style={{fontSize:10,color:'var(--text3)',textAlign:'center',marginTop:6}}>Validade: 7 dias</div>
      </div>
    </aside>
  )
}

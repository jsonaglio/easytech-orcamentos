import CatIcon from '../CatIcon'
import { fmtBRL, prazoPreco } from '../../lib/format'

export default function ProductCard({ product, selected, onSelect }) {
  const out = product.stock!==undefined && product.stock<=0
  return (
    <div onClick={()=>!out&&onSelect(product.id)} style={{background:selected?'var(--green-dark)':'var(--surface)',border:`1px solid ${selected?'var(--green)':'var(--border)'}`,borderRadius:'var(--radius-lg)',padding:14,cursor:out?'not-allowed':'pointer',opacity:out?.4:1,position:'relative',transition:'all .2s'}}>
      {selected&&<div style={{position:'absolute',top:10,right:10,background:'var(--green)',color:'#000',borderRadius:'50%',width:20,height:20,display:'flex',alignItems:'center',justifyContent:'center',fontSize:11,fontWeight:800}}>✓</div>}
      <CatIcon cat={product.cat} size={28} style={{display:'block',marginBottom:8}}/>
      {product.marca&&<div style={{fontSize:10,fontWeight:700,textTransform:'uppercase',letterSpacing:.8,color:'var(--text3)',marginBottom:4}}>{product.marca}</div>}
      <div style={{fontSize:13,fontWeight:600,lineHeight:1.3,marginBottom:4}}>{product.nome}</div>
      {product.desc&&<div style={{fontSize:11,color:'var(--text3)',marginBottom:8,lineHeight:1.4}}>{product.desc}</div>}
      <div style={{fontFamily:'DM Mono,monospace',fontSize:13,fontWeight:600,color:'var(--green)'}}>{fmtBRL(product.preco)} <span style={{fontSize:10,color:'var(--text3)',fontWeight:400}}>à vista</span></div>
      <div style={{fontSize:10,color:'var(--text3)',marginTop:2}}>ou 12x de {fmtBRL((product.prazo||prazoPreco(product.preco))/12)}</div>
      {product.stock!==undefined&&<div style={{fontSize:10,marginTop:4,fontWeight:700,color:product.stock<=0?'var(--red)':product.stock<=3?'var(--amber)':'var(--text3)'}}>{product.stock<=0?'⚠️ Sem estoque':product.stock<=3?`⚡ ${product.stock} un.`:`✓ ${product.stock} un.`}</div>}
    </div>
  )
}

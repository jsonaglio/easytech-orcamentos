import CatIcon from '../CatIcon'
import { fmtBRL, prazoPreco } from '../../lib/format'

export default function CatalogTable({ products, syncMsg, onEdit, onDelete }) {
  return (
    <div style={{background:'var(--surface)',border:'1px solid var(--border)',borderRadius:'var(--radius-lg)',overflow:'hidden'}}>
      <div style={{padding:'16px 20px',borderBottom:'1px solid var(--border)',display:'flex',alignItems:'center',justifyContent:'space-between'}}>
        <div style={{display:'flex',alignItems:'center',gap:8}}>
          <div style={{width:26,height:26,borderRadius:7,background:'var(--green-dark)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:12}}>📋</div>
          <span style={{fontSize:13,fontWeight:700}}>Produtos Cadastrados</span>
        </div>
        <div style={{display:'flex',alignItems:'center',gap:8}}>
          <span style={{fontSize:12,color:'var(--text3)'}}>{products.length} itens</span>
          <span style={{width:1,height:14,background:'var(--border2)'}}/>
          <span style={{fontSize:11,color:syncMsg.color}}>{syncMsg.text}</span>
        </div>
      </div>
      <div style={{overflowX:'auto'}}>
        <table style={{width:'100%',borderCollapse:'collapse',fontSize:13}}>
          <thead><tr>{['Produto','Categoria','Estoque','Custo','À Vista','12x (+10%)','Margem',''].map(h=><th key={h} style={{textAlign:'left',padding:'10px 14px',fontSize:10,fontWeight:700,textTransform:'uppercase',letterSpacing:.6,color:'var(--text3)',borderBottom:'1px solid var(--border)',background:'var(--surface2)',whiteSpace:'nowrap'}}>{h}</th>)}</tr></thead>
          <tbody>
            {!products.length?<tr><td colSpan={8} style={{textAlign:'center',padding:40,color:'var(--text3)'}}>Nenhum produto cadastrado</td></tr>
            :products.map((p,i)=>{
              const prazo=p.prazo||prazoPreco(p.preco),margem=p.custo>0?Math.round(((p.preco-p.custo)/p.preco)*100):null
              const mc=margem===null?'var(--text3)':margem>=30?'var(--green)':margem>=15?'var(--amber)':'var(--red)'
              const sc=!p.stock?'var(--red)':p.stock<=3?'var(--amber)':'var(--green)'
              return(<tr key={p.id} style={{background:i%2===0?'transparent':'rgba(255,255,255,.02)'}}>
                <td style={{padding:'11px 14px',borderBottom:'1px solid var(--border)'}}>
                  <div style={{fontWeight:600,display:'flex',alignItems:'center',gap:6}}><CatIcon cat={p.cat} size={16}/>{p.nome}</div>
                  {p.marca&&<div style={{fontSize:11,color:'var(--text3)'}}>{p.marca}</div>}
                  {p.desc&&<div style={{fontSize:11,color:'var(--text3)',maxWidth:200,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{p.desc}</div>}
                </td>
                <td style={{padding:'11px 14px',borderBottom:'1px solid var(--border)'}}><span style={{display:'inline-block',padding:'2px 9px',borderRadius:20,fontSize:11,fontWeight:600,background:'var(--green-dark)',color:'var(--green)'}}>{p.cat}</span></td>
                <td style={{padding:'11px 14px',borderBottom:'1px solid var(--border)',fontWeight:700,color:sc}}>{p.stock??'—'} un</td>
                <td style={{padding:'11px 14px',borderBottom:'1px solid var(--border)',fontFamily:'DM Mono,monospace',color:'var(--text3)'}}>{p.custo>0?fmtBRL(p.custo):'—'}</td>
                <td style={{padding:'11px 14px',borderBottom:'1px solid var(--border)',fontFamily:'DM Mono,monospace',color:'var(--green)',fontWeight:700}}>{fmtBRL(p.preco)}</td>
                <td style={{padding:'11px 14px',borderBottom:'1px solid var(--border)',fontFamily:'DM Mono,monospace',color:'var(--amber)',fontSize:12}}>{fmtBRL(prazo/12)}/x</td>
                <td style={{padding:'11px 14px',borderBottom:'1px solid var(--border)',fontWeight:700,color:mc}}>{margem!==null?`${margem}%`:'—'}</td>
                <td style={{padding:'11px 14px',borderBottom:'1px solid var(--border)'}}>
                  <div style={{display:'flex',gap:6}}>
                    <button onClick={()=>onEdit(p)} style={{background:'transparent',border:'1px solid rgba(34,197,94,.2)',borderRadius:7,color:'var(--green)',fontSize:12,padding:'4px 10px',cursor:'pointer'}}>✏️</button>
                    <button onClick={()=>onDelete(p.id)} style={{background:'transparent',border:'1px solid rgba(239,68,68,.2)',borderRadius:7,color:'var(--red)',fontSize:12,padding:'4px 10px',cursor:'pointer'}}>🗑</button>
                  </div>
                </td>
              </tr>)
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

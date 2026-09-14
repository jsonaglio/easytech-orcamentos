import { CATEGORIES } from '../../lib/constants'
import { fmtBRL, prazoPreco } from '../../lib/format'

const inpStyle={width:'100%',padding:'9px 12px',background:'var(--surface2)',border:'1px solid var(--border2)',borderRadius:'var(--radius)',fontSize:13,color:'var(--text)',outline:'none'}

export default function ProductForm({ values, onChange }) {
  return (
    <>
      <div style={{marginBottom:13}}>
        <label style={{display:'block',fontSize:11,fontWeight:700,color:'var(--text3)',textTransform:'uppercase',letterSpacing:.5,marginBottom:5}}>Categoria</label>
        <select value={values.cat} onChange={e=>onChange('cat',e.target.value)} style={inpStyle}>
          {Object.entries(CATEGORIES).map(([grp,cats])=>(<optgroup key={grp} label={grp}>{cats.map(c=><option key={c} value={c}>{c}</option>)}</optgroup>))}
        </select>
      </div>
      <div style={{marginBottom:13}}>
        <label style={{display:'block',fontSize:11,fontWeight:700,color:'var(--text3)',textTransform:'uppercase',letterSpacing:.5,marginBottom:5}}>Nome *</label>
        <input value={values.nome} onChange={e=>onChange('nome',e.target.value)} placeholder="Ex: RTX 5060 8GB" style={inpStyle}/>
      </div>
      {[['marca','Marca','Ex: NVIDIA, ASUS…'],['desc','Especificações','Ex: 8GB GDDR7…']].map(([k,lbl,ph])=>(
        <div key={k} style={{marginBottom:13}}>
          <label style={{display:'block',fontSize:11,fontWeight:700,color:'var(--text3)',textTransform:'uppercase',letterSpacing:.5,marginBottom:5}}>{lbl}</label>
          <input value={values[k]} onChange={e=>onChange(k,e.target.value)} placeholder={ph} style={inpStyle}/>
        </div>
      ))}
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:8,marginBottom:13}}>
        {[['stock','Estoque','1'],['custo','Custo (R$)','0,00'],['preco','À Vista (R$) *','0,00']].map(([k,lbl,ph])=>(
          <div key={k}><label style={{display:'block',fontSize:10,fontWeight:700,color:'var(--text3)',textTransform:'uppercase',letterSpacing:.4,marginBottom:5}}>{lbl}</label><input type="number" value={values[k]} onChange={e=>onChange(k,e.target.value)} placeholder={ph} style={{...inpStyle,padding:'9px 10px'}}/></div>
        ))}
      </div>
      {values.preco&&<div style={{fontSize:11,color:'var(--green)',marginBottom:12,padding:'8px 12px',background:'var(--green-dark)',borderRadius:7}}>À vista: <strong>{fmtBRL(parseFloat(values.preco)||0)}</strong> · 12x de <strong>{fmtBRL(prazoPreco(parseFloat(values.preco)||0)/12)}</strong> (+10%)</div>}
    </>
  )
}

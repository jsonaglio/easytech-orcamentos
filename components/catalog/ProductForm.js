import { CATEGORIES } from '../../lib/constants'
import { fmtBRL } from '../../lib/format'
import { parcela12x } from '../../lib/preco'
import styles from '../../styles/ProductForm.module.css'

export default function ProductForm({ values, onChange }) {
  return (
    <>
      <div className={styles.field}>
        <label className={styles.label}>Categoria</label>
        <select value={values.cat} onChange={e=>onChange('cat',e.target.value)} className={styles.input}>
          {Object.entries(CATEGORIES).map(([grp,cats])=>(<optgroup key={grp} label={grp}>{cats.map(c=><option key={c} value={c}>{c}</option>)}</optgroup>))}
        </select>
      </div>
      <div className={styles.field}>
        <label className={styles.label}>Nome *</label>
        <input value={values.nome} onChange={e=>onChange('nome',e.target.value)} placeholder="Ex: RTX 5060 8GB" className={styles.input}/>
      </div>
      {[['marca','Marca','Ex: NVIDIA, ASUS…'],['desc','Especificações','Ex: 8GB GDDR7…']].map(([k,lbl,ph])=>(
        <div key={k} className={styles.field}>
          <label className={styles.label}>{lbl}</label>
          <input value={values[k]} onChange={e=>onChange(k,e.target.value)} placeholder={ph} className={styles.input}/>
        </div>
      ))}
      <div className={styles.grid3}>
        {[['stock','Estoque','1'],['custo','Custo (R$)','0,00'],['preco','À Vista (R$) *','0,00']].map(([k,lbl,ph])=>(
          <div key={k}><label className={styles.labelSmall}>{lbl}</label><input type="number" value={values[k]} onChange={e=>onChange(k,e.target.value)} placeholder={ph} className={styles.inputSmall}/></div>
        ))}
      </div>
      {values.preco&&<div className={styles.preview}>À vista: <strong>{fmtBRL(parseFloat(values.preco)||0)}</strong> · 12x de <strong>{fmtBRL(parcela12x(parseFloat(values.preco)||0))}</strong> (+10%)</div>}
    </>
  )
}

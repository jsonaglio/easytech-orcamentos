import { CATEGORIES } from '../../lib/constants'
import { fmtBRL } from '../../lib/format'
import { parcela12x, PARCELAS } from '../../lib/preco'
import styles from '../../styles/ProductForm.module.css'

export default function ProductForm({ values, onChange }) {
  const preco = parseFloat(values.preco) || 0
  const campo = (k) => ({ value: values[k], onChange: e => onChange(k, e.target.value) })
  return (
    <div className={styles.form}>
      <label className="campo"><span>Categoria</span>
        <select className="entrada" {...campo('cat')}>
          {Object.entries(CATEGORIES).map(([grp, cats]) => (
            <optgroup key={grp} label={grp}>{cats.map(c => <option key={c} value={c}>{c}</option>)}</optgroup>
          ))}
        </select>
      </label>
      <label className="campo"><span>Nome</span><input className="entrada" required {...campo('nome')} placeholder="Ex.: RTX 5060 8GB" /></label>
      <label className="campo"><span>Marca</span><input className="entrada" {...campo('marca')} placeholder="Ex.: NVIDIA, ASUS" /></label>
      <label className="campo"><span>Especificações</span><input className="entrada" {...campo('desc')} placeholder="Ex.: 8GB GDDR7" /></label>
      <div className={styles.grid3}>
        <label className="campo"><span>Estoque</span><input className="entrada" type="number" inputMode="numeric" min="0" {...campo('stock')} /></label>
        <label className="campo"><span>Custo (R$)</span><input className="entrada" type="number" inputMode="decimal" min="0" step="0.01" {...campo('custo')} placeholder="0,00" /></label>
        <label className="campo"><span>À vista (R$)</span><input className="entrada" type="number" inputMode="decimal" min="0" step="0.01" required {...campo('preco')} placeholder="0,00" /></label>
      </div>
      {preco > 0 && <p className={styles.preview}>À vista {fmtBRL(preco)} · {PARCELAS}x de {fmtBRL(parcela12x(preco))} no cartão</p>}
    </div>
  )
}

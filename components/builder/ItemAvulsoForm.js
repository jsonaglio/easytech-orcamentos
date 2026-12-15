import Icon from '../Icon'
import styles from '../../styles/BuilderStep.module.css'

export default function ItemAvulsoForm({ stepLabel, nome, preco, onNomeChange, onPrecoChange, onAdd }) {
  return (
    <details className={styles.avulso}>
      <summary><Icon nome="plus" size={16} />Adicionar item fora do catálogo</summary>
      <form className={styles.avulsoForm} onSubmit={e => { e.preventDefault(); onAdd() }}>
        <label className="campo">
          <span>Descrição</span>
          <input className="entrada" value={nome} onChange={e => onNomeChange(e.target.value)} placeholder={`Item de ${stepLabel}`} />
        </label>
        <label className="campo">
          <span>Valor à vista (R$)</span>
          <input className="entrada" type="number" inputMode="decimal" min="0" step="0.01" value={preco} onChange={e => onPrecoChange(e.target.value)} placeholder="0,00" />
        </label>
        <button type="submit" className="btn-sec">Adicionar</button>
      </form>
    </details>
  )
}

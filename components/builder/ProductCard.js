import Icon from '../Icon'
import { fmtBRL } from '../../lib/format'
import { parcela12x, PARCELAS } from '../../lib/preco'
import styles from '../../styles/ProductCard.module.css'

// Opção do passo. Botão com aria-pressed: dá para escolher mais de um item por categoria.
export default function ProductCard({ product: p, selected, onSelect }) {
  const semEstoque = p.stock !== undefined && p.stock <= 0
  const estoque = p.stock === undefined ? null : semEstoque ? 'Sem estoque' : `${p.stock} em estoque`
  const detalhe = [p.marca, p.desc, estoque].filter(Boolean).join(' · ')
  return (
    <button type="button" onClick={() => onSelect(p.id)} disabled={semEstoque} aria-pressed={selected}
      className={`${styles.opt} ${selected ? styles.sel : ''}`}>
      <span className={styles.marca} aria-hidden="true">{selected && <Icon nome="check" size={14} strokeWidth={2.6} />}</span>
      <span className={styles.info}>
        <span className={styles.nome}>{p.nome}</span>
        {detalhe && <span className={styles.detalhe}>{detalhe}</span>}
      </span>
      <span className={styles.preco}>
        <span className={styles.vista}>{fmtBRL(p.preco)}</span>
        <span className={styles.parcela}>{PARCELAS}x {fmtBRL(parcela12x(p.preco))}</span>
      </span>
    </button>
  )
}

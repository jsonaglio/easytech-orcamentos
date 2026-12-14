import CatIcon from '../CatIcon'
import { fmtBRL } from '../../lib/format'
import { parcela12x } from '../../lib/preco'
import styles from '../../styles/ProductCard.module.css'

export default function ProductCard({ product, selected, onSelect }) {
  const out = product.stock!==undefined && product.stock<=0
  const stockClass = product.stock<=0?styles.stockOut:product.stock<=3?styles.stockLow:styles.stockOk
  return (
    <div onClick={()=>!out&&onSelect(product.id)} className={`${styles.card} ${selected?styles.cardSelected:''} ${out?styles.cardOut:''}`}>
      {selected&&<div className={styles.badge}>✓</div>}
      <CatIcon cat={product.cat} size={28} style={{display:'block',marginBottom:8}}/>
      {product.marca&&<div className={styles.brand}>{product.marca}</div>}
      <div className={styles.name}>{product.nome}</div>
      {product.desc&&<div className={styles.desc}>{product.desc}</div>}
      <div className={styles.price}>{fmtBRL(product.preco)} <span className={styles.priceLabel}>à vista</span></div>
      <div className={styles.installment}>ou 12x de {fmtBRL(parcela12x(product.preco))}</div>
      {product.stock!==undefined&&<div className={`${styles.stock} ${stockClass}`}>{product.stock<=0?'⚠️ Sem estoque':product.stock<=3?`⚡ ${product.stock} un.`:`✓ ${product.stock} un.`}</div>}
    </div>
  )
}

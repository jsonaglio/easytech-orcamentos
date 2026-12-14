import CatIcon from '../CatIcon'
import { fmtBRL } from '../../lib/format'
import { parcela12x } from '../../lib/preco'
import styles from '../../styles/CatalogTable.module.css'

export default function CatalogTable({ products, syncMsg, onEdit, onDelete }) {
  return (
    <div className={styles.wrap}>
      <div className={styles.head}>
        <div className={styles.headLeft}>
          <div className={styles.headIcon}>📋</div>
          <span className={styles.headTitle}>Produtos Cadastrados</span>
        </div>
        <div className={styles.headRight}>
          <span className={styles.headCount}>{products.length} itens</span>
          <span className={styles.headDivider}/>
          <span style={{fontSize:11,color:syncMsg.color}}>{syncMsg.text}</span>
        </div>
      </div>
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead><tr>{['Produto','Categoria','Estoque','Custo','À Vista','12x (+10%)','Margem',''].map(h=><th key={h} className={styles.th}>{h}</th>)}</tr></thead>
          <tbody>
            {!products.length?<tr><td colSpan={8} className={styles.tdEmpty}>Nenhum produto cadastrado</td></tr>
            :products.map(p=>{
              const parcela=parcela12x(p.preco),margem=p.custo>0?Math.round(((p.preco-p.custo)/p.preco)*100):null
              const mc=margem===null?'var(--text3)':margem>=30?'var(--green)':margem>=15?'var(--amber)':'var(--red)'
              const sc=!p.stock?'var(--red)':p.stock<=3?'var(--amber)':'var(--green)'
              return(<tr key={p.id} className={styles.tr}>
                <td className={styles.td}>
                  <div className={styles.prodName}><CatIcon cat={p.cat} size={16}/>{p.nome}</div>
                  {p.marca&&<div className={styles.prodBrand}>{p.marca}</div>}
                  {p.desc&&<div className={styles.prodDesc}>{p.desc}</div>}
                </td>
                <td className={styles.td}><span className={styles.catBadge}>{p.cat}</span></td>
                <td className={styles.td} style={{fontWeight:700,color:sc}}>{p.stock??'—'} un</td>
                <td className={`${styles.td} ${styles.priceCusto}`}>{p.custo>0?fmtBRL(p.custo):'—'}</td>
                <td className={`${styles.td} ${styles.priceVista}`}>{fmtBRL(p.preco)}</td>
                <td className={`${styles.td} ${styles.priceInstallment}`}>{fmtBRL(parcela)}/x</td>
                <td className={styles.td} style={{fontWeight:700,color:mc}}>{margem!==null?`${margem}%`:'—'}</td>
                <td className={styles.td}>
                  <div className={styles.actions}>
                    <button onClick={()=>onEdit(p)} className={styles.actionEdit}>✏️</button>
                    <button onClick={()=>onDelete(p.id)} className={styles.actionDelete}>🗑</button>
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

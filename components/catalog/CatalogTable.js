import Icon from '../Icon'
import CatIcon from '../CatIcon'
import { fmtBRL } from '../../lib/format'
import { parcela12x, PARCELAS } from '../../lib/preco'
import styles from '../../styles/CatalogTable.module.css'

export default function CatalogTable({ products, sync, onRetry, onEdit, onDelete }) {
  const carregando = sync.estado === 'carregando' && !products.length
  return (
    <section aria-labelledby="cat-titulo">
      <div className={styles.head}>
        <h2 id="cat-titulo">Produtos cadastrados</h2>
        <span className={styles.count}>{products.length} itens</span>
      </div>

      {sync.estado === 'erro' && (
        <div className={styles.erro} role="alert">
          <Icon nome="alert" />
          <span>Não foi possível carregar o catálogo.</span>
          <button type="button" className="btn-sec" onClick={onRetry}>Tentar de novo</button>
        </div>
      )}

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Produto</th>
              <th className={styles.num}>Estoque</th><th className={styles.num}>Custo</th>
              <th className={styles.num}>À vista</th><th className={styles.num}>{PARCELAS}x</th>
              <th className={styles.num}>Margem</th><th><span className="sr-only">Ações</span></th>
            </tr>
          </thead>
          <tbody>
            {carregando
              ? <tr><td colSpan={7} className={styles.vazio} role="status">Carregando catálogo…</td></tr>
              : !products.length
                ? <tr><td colSpan={7} className={styles.vazio}>Nenhum produto cadastrado. Use o formulário ao lado para começar.</td></tr>
                : products.map(p => {
                    const margem = p.custo > 0 ? Math.round(((p.preco - p.custo) / p.preco) * 100) : null
                    return (
                      <tr key={p.id}>
                        <td>
                          <div className={styles.nome}><CatIcon cat={p.cat} size={16} style={{ color: 'var(--text3)' }} />{p.nome}</div>
                          <div className={styles.detalhe}>{[p.cat, p.marca, p.desc].filter(Boolean).join(' · ')}</div>
                        </td>
                        <td className={styles.num}>{!p.stock ? <span className={styles.alerta}>Sem estoque</span> : p.stock}</td>
                        <td className={`${styles.num} ${styles.fraco}`}>{p.custo > 0 ? fmtBRL(p.custo) : '—'}</td>
                        <td className={`${styles.num} ${styles.forte}`}>{fmtBRL(p.preco)}</td>
                        <td className={`${styles.num} ${styles.fraco}`}>{fmtBRL(parcela12x(p.preco))}</td>
                        <td className={styles.num}>{margem === null ? '—' : <span className={margem < 15 ? styles.alerta : undefined}>{margem}%</span>}</td>
                        <td>
                          <div className={styles.acoes}>
                            <button type="button" className="btn-icone" onClick={() => onEdit(p)} aria-label={`Editar ${p.nome}`} title="Editar"><Icon nome="edit" size={16} /></button>
                            <button type="button" className={`btn-icone ${styles.apagar}`} onClick={() => onDelete(p.id)} aria-label={`Remover ${p.nome}`} title="Remover"><Icon nome="trash" size={16} /></button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
          </tbody>
        </table>
      </div>
    </section>
  )
}

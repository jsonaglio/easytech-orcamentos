import Icon from '../Icon'
import { fmtBRL } from '../../lib/format'
import { PARCELAS } from '../../lib/preco'
import styles from '../../styles/BarraTotal.module.css'

// Barra fixa no rodapé da montagem: total sempre visível e navegação entre passos.
export default function BarraTotal({ total, totalCartao, itens, onAbrir, podeVoltar, onVoltar, proximo, onProximo }) {
  return (
    <div className={styles.barra} role="region" aria-label="Total do orçamento">
      <div className={styles.inner}>
        <div className={styles.total}>
          <span className={styles.valor}>{fmtBRL(total)}</span>
          <span className={styles.cond}>à vista · ou {PARCELAS}x de {fmtBRL(totalCartao / PARCELAS)}</span>
        </div>
        <button type="button" className={`btn-sec ${styles.orc}`} onClick={onAbrir} aria-label={`Abrir orçamento, ${itens} itens`}>
          <Icon nome="receipt" /><span className={styles.longo}>Orçamento</span><span className={styles.qtd}>{itens}</span>
        </button>
        <button type="button" className={`btn-sec ${styles.voltar}`} onClick={onVoltar} disabled={!podeVoltar} aria-label="Passo anterior">
          <Icon nome="left" /><span className={styles.longo}>Voltar</span>
        </button>
        {proximo
          ? <button type="button" className="btn" onClick={onProximo}>
              <span className={styles.longo}>Próximo: {proximo}</span><span className={styles.curto}>Próximo</span><Icon nome="right" />
            </button>
          : <button type="button" className="btn" onClick={onAbrir}>Revisar orçamento<Icon nome="right" /></button>}
      </div>
    </div>
  )
}

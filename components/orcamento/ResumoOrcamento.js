import { useEffect, useRef } from 'react'
import Icon from '../Icon'
import { fmtBRL } from '../../lib/format'
import { PARCELAS } from '../../lib/preco'
import styles from '../../styles/ResumoOrcamento.module.css'

// Gaveta do orçamento: lateral no desktop, de baixo no celular.
export default function ResumoOrcamento({
  aberto, onFechar, cartItems, subtotal, desconto, total, totalCartao,
  discPct, onDiscPctChange, discVal, onDiscValChange,
  cli, onCliChange, onChangeQty, onGerarPdf, pdfTema, onPdfTemaChange,
}) {
  const painel = useRef(null)
  const fechar = useRef(onFechar)
  fechar.current = onFechar

  useEffect(() => {
    if (!aberto) return
    const anterior = document.activeElement
    painel.current?.focus()
    const tecla = (e) => { if (e.key === 'Escape') fechar.current() }
    document.addEventListener('keydown', tecla)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', tecla)
      document.body.style.overflow = ''
      anterior?.focus?.()
    }
  }, [aberto])

  if (!aberto) return null
  const n = cartItems.length

  return (
    <>
      <div className={styles.scrim} onClick={onFechar} aria-hidden="true" />
      <aside ref={painel} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="orc-titulo" className={styles.gaveta}>
        <div className={styles.cab}>
          <h2 id="orc-titulo">Orçamento</h2>
          <span className={styles.contagem}>{n} {n === 1 ? 'item' : 'itens'}</span>
          <button type="button" className="btn-icone" onClick={onFechar} aria-label="Fechar orçamento"><Icon nome="x" /></button>
        </div>

        <div className={styles.corpo}>
          {!n
            ? <p className={styles.vazio}>Nenhum item ainda. Escolha os componentes em cada passo ou adicione um item fora do catálogo.</p>
            : <ul className={styles.itens}>
                {cartItems.map(item => {
                  const qty = item.qty || 1
                  return (
                    <li key={item.uid} className={styles.item}>
                      <span className={styles.cat}>{item.stepLabel}{item.avulso && ' · fora do catálogo'}</span>
                      <span className={styles.nome}>{item.nome}</span>
                      <span className={styles.valor}>{fmtBRL(item.preco * qty)}</span>
                      <span className={styles.unit}>{qty > 1 ? `${fmtBRL(item.preco)} cada` : ''}</span>
                      <div className={styles.qtyCtl}>
                        <button type="button" className={styles.qbtn} onClick={() => onChangeQty(item.uid, -1)}
                          aria-label={qty <= 1 ? `Remover ${item.nome}` : `Diminuir quantidade de ${item.nome}`}>
                          <Icon nome={qty <= 1 ? 'trash' : 'minus'} size={15} />
                        </button>
                        <span className={styles.qval} aria-label={`Quantidade: ${qty}`}>{qty}</span>
                        <button type="button" className={styles.qbtn} onClick={() => onChangeQty(item.uid, 1)} aria-label={`Aumentar quantidade de ${item.nome}`}>
                          <Icon nome="plus" size={15} />
                        </button>
                      </div>
                    </li>
                  )
                })}
              </ul>}

          <div className={styles.grade2}>
            <label className="campo"><span>Desconto %</span>
              <input className="entrada" type="number" inputMode="decimal" min="0" max="100" value={discPct} onChange={e => onDiscPctChange(e.target.value)} placeholder="0" />
            </label>
            <label className="campo"><span>Desconto R$</span>
              <input className="entrada" type="number" inputMode="decimal" min="0" step="0.01" value={discVal} onChange={e => onDiscValChange(e.target.value)} placeholder="0,00" />
            </label>
          </div>

          <div className={styles.totais} aria-live="polite">
            {desconto > 0 && <>
              <div className={styles.linha}><span>Subtotal</span><span>{fmtBRL(subtotal)}</span></div>
              <div className={styles.linha}><span>Desconto</span><span>− {fmtBRL(desconto)}</span></div>
            </>}
            <div className={styles.grande}><span>Total à vista</span><strong>{fmtBRL(total)}</strong></div>
            <p className={styles.cond}>ou {PARCELAS}x de {fmtBRL(totalCartao / PARCELAS)} no cartão (total {fmtBRL(totalCartao)})</p>
          </div>

          <fieldset className={styles.secao}>
            <legend className={styles.secaoTit}>Cliente</legend>
            <label className="campo"><span>Nome</span>
              <input className="entrada" autoComplete="off" value={cli.nome} onChange={e => onCliChange('nome', e.target.value)} />
            </label>
            <div className={styles.grade2}>
              <label className="campo"><span>WhatsApp</span>
                <input className="entrada" type="tel" inputMode="tel" autoComplete="off" value={cli.tel} onChange={e => onCliChange('tel', e.target.value)} placeholder="(54) 9…" />
              </label>
              <label className="campo"><span>E-mail</span>
                <input className="entrada" type="email" autoComplete="off" value={cli.email} onChange={e => onCliChange('email', e.target.value)} placeholder="opcional" />
              </label>
            </div>
            <label className="campo"><span>Observações</span>
              <textarea className="entrada" value={cli.obs} onChange={e => onCliChange('obs', e.target.value)} />
            </label>
          </fieldset>

          <fieldset className={styles.secao}>
            <legend className={styles.secaoTit}>Cor do PDF</legend>
            <div className={styles.seg}>
              <button type="button" aria-pressed={pdfTema === 'escuro'} onClick={() => onPdfTemaChange('escuro')}>Escuro<small>para WhatsApp</small></button>
              <button type="button" aria-pressed={pdfTema === 'claro'} onClick={() => onPdfTemaChange('claro')}>Claro<small>para impressão</small></button>
            </div>
          </fieldset>
        </div>

        <div className={styles.rodape}>
          <button type="button" className="btn" onClick={onGerarPdf} disabled={!n}><Icon nome="file" />Gerar PDF</button>
          <p className={styles.validade}>Validade do orçamento: 7 dias</p>
        </div>
      </aside>
    </>
  )
}

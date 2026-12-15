import { useEffect, useRef } from 'react'
import ProductForm from './ProductForm'
import styles from '../../styles/EditModal.module.css'

export default function EditModal({ product, values, onChange, onCancel, onSave }) {
  const caixa = useRef(null)
  const cancelar = useRef(onCancel)
  cancelar.current = onCancel

  useEffect(() => {
    const anterior = document.activeElement
    caixa.current?.querySelector('input, select')?.focus()
    const tecla = (e) => { if (e.key === 'Escape') cancelar.current() }
    document.addEventListener('keydown', tecla)
    return () => { document.removeEventListener('keydown', tecla); anterior?.focus?.() }
  }, [])

  return (
    <div className={styles.fundo} onClick={e => { if (e.target === e.currentTarget) onCancel() }}>
      <form ref={caixa} className={styles.caixa} role="dialog" aria-modal="true" aria-labelledby="editar-titulo"
        onSubmit={e => { e.preventDefault(); onSave() }}>
        <h2 id="editar-titulo">Editar produto</h2>
        <p className={styles.sub}>{product.nome}</p>
        <ProductForm values={values} onChange={onChange} />
        <div className={styles.acoes}>
          <button type="button" className="btn-sec" onClick={onCancel}>Cancelar</button>
          <button type="submit" className="btn">Salvar alterações</button>
        </div>
      </form>
    </div>
  )
}

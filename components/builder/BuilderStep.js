import CatIcon from '../CatIcon'
import ProductCard from './ProductCard'
import ItemAvulsoForm from './ItemAvulsoForm'
import styles from '../../styles/BuilderStep.module.css'

export default function BuilderStep({
  stepIndex, stepsLength, stepMeta, search, onSearchChange,
  products, selectedProdIds, onSelectProduct, onGoToCatalog,
  avNome, avPreco, onAvNomeChange, onAvPrecoChange, onAddAvulso,
  onPrev, onNext, onFinish,
}) {
  return (
    <main className={styles.main}>
      <div className={styles.stepHeader}>
        <div className={styles.stepKicker}>Passo {stepIndex+1} de {stepsLength}</div>
        <div className={styles.stepTitle}>{stepMeta.label}</div>
        <div className={styles.stepSub}>{stepMeta.sub}</div>
      </div>
      <div className={styles.searchWrap}>
        <span className={styles.searchIcon}>🔎</span>
        <input value={search} onChange={e=>onSearchChange(e.target.value)} placeholder="Buscar produto…" className={styles.searchInput}/>
      </div>
      {!products.length?(
        <div className={styles.empty}>
          <CatIcon cat={stepMeta.key} size={36} style={{display:'block',margin:'0 auto 10px'}}/>
          <div className={styles.emptyTitle}>Nenhum <strong>{stepMeta.label}</strong> no catálogo</div>
          <div style={{fontSize:12}}><span className={styles.emptyLink} onClick={onGoToCatalog}>Cadastre no Catálogo</span> ou adicione avulso abaixo.</div>
        </div>
      ):(
        <div className={styles.grid}>
          {products.map(p=>(
            <ProductCard key={p.id} product={p} selected={selectedProdIds.includes(p.id)} onSelect={onSelectProduct} />
          ))}
        </div>
      )}
      <ItemAvulsoForm nome={avNome} preco={avPreco} onNomeChange={onAvNomeChange} onPrecoChange={onAvPrecoChange} onAdd={onAddAvulso} />
      <div className={styles.nav}>
        <button onClick={onPrev} disabled={stepIndex===0} className={`${styles.navBtn} ${stepIndex===0?styles.navBtnDisabled:''}`}>← Anterior</button>
        <span className={styles.navHint}>{stepMeta.required?'⚠️ Obrigatório':'Opcional — pode pular'}</span>
        <button onClick={stepIndex<stepsLength-1?onNext:onFinish} className={styles.navNext}>{stepIndex===stepsLength-1?'✅ Finalizar':'Próximo →'}</button>
      </div>
    </main>
  )
}

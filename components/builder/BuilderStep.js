import Icon from '../Icon'
import CatIcon from '../CatIcon'
import ProductCard from './ProductCard'
import ItemAvulsoForm from './ItemAvulsoForm'
import styles from '../../styles/BuilderStep.module.css'

export default function BuilderStep({
  steps, stepIndex, cart, onStepClick,
  search, onSearchChange, products, selectedProdIds, onSelectProduct,
  estadoCatalogo, onRetry, onGoToCatalog,
  avNome, avPreco, onAvNomeChange, onAvPrecoChange, onAddAvulso,
}) {
  const meta = steps[stepIndex]
  return (
    <main className={styles.main}>
      <nav aria-label="Passos da montagem">
        <ol className={styles.prog}>
          {steps.map((s, i) => {
            const feito = cart.some(c => c.cat === s.key)
            const atual = i === stepIndex
            return (
              <li key={s.key}>
                <button type="button" onClick={() => onStepClick(i)} title={s.label}
                  aria-current={atual ? 'step' : undefined}
                  aria-label={`Passo ${i + 1}: ${s.label}${feito ? ', escolhido' : ''}`}
                  className={`${styles.seg} ${feito ? styles.feito : ''} ${atual ? styles.atual : ''}`} />
              </li>
            )
          })}
        </ol>
      </nav>

      <header className={styles.cab}>
        <p className={styles.kicker}>Passo {stepIndex + 1} de {steps.length} · {meta.required ? 'Obrigatório' : 'Opcional'}</p>
        <h1 className={styles.titulo}>{meta.label}</h1>
        <p className={styles.sub}>{meta.sub}</p>
      </header>

      <label className={styles.busca}>
        <span className="sr-only">Buscar em {meta.label}</span>
        <Icon nome="search" />
        <input type="search" value={search} onChange={e => onSearchChange(e.target.value)}
          placeholder="Buscar por nome, marca ou especificação" />
      </label>

      <Lista meta={meta} search={search} products={products} selectedProdIds={selectedProdIds}
        onSelectProduct={onSelectProduct} estado={estadoCatalogo} onRetry={onRetry} onGoToCatalog={onGoToCatalog} />

      <ItemAvulsoForm stepLabel={meta.label} nome={avNome} preco={avPreco}
        onNomeChange={onAvNomeChange} onPrecoChange={onAvPrecoChange} onAdd={onAddAvulso} />
    </main>
  )
}

function Lista({ meta, search, products, selectedProdIds, onSelectProduct, estado, onRetry, onGoToCatalog }) {
  if (estado === 'erro' && !products.length) return (
    <div className={styles.estado} role="alert">
      <Icon nome="alert" size={22} />
      <p>Não foi possível carregar o catálogo.</p>
      <button type="button" className="btn-sec" onClick={onRetry}>Tentar de novo</button>
    </div>
  )
  if (estado === 'carregando' && !products.length) return (
    <div className={styles.lista} role="status" aria-label="Carregando catálogo">
      {[0, 1, 2].map(i => <div key={i} className={styles.esqueleto} />)}
    </div>
  )
  if (!products.length) return (
    <div className={styles.estado}>
      <CatIcon cat={meta.key} size={28} />
      {search
        ? <p>Nada encontrado para “{search}”.</p>
        : <p>Nenhum produto de {meta.label} no catálogo.</p>}
      {!search && <button type="button" className="btn-sec" onClick={onGoToCatalog}>Cadastrar no catálogo</button>}
      <p className={styles.dica}>Ou adicione um item fora do catálogo logo abaixo.</p>
    </div>
  )
  return (
    <div className={styles.lista}>
      {products.map(p => (
        <ProductCard key={p.id} product={p} selected={selectedProdIds.includes(p.id)} onSelect={onSelectProduct} />
      ))}
    </div>
  )
}

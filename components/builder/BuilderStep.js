import CatIcon from '../CatIcon'
import ProductCard from './ProductCard'
import ItemAvulsoForm from './ItemAvulsoForm'

const inpStyle={width:'100%',padding:'9px 12px',background:'var(--surface2)',border:'1px solid var(--border2)',borderRadius:'var(--radius)',fontSize:13,color:'var(--text)',outline:'none'}

export default function BuilderStep({
  stepIndex, stepsLength, stepMeta, search, onSearchChange,
  products, selectedProdId, onSelectProduct, onGoToCatalog,
  avNome, avPreco, onAvNomeChange, onAvPrecoChange, onAddAvulso,
  onPrev, onNext, onFinish,
}) {
  return (
    <main style={{padding:28,overflowY:'auto'}}>
      <div style={{marginBottom:22}}>
        <div style={{fontSize:11,fontWeight:700,textTransform:'uppercase',letterSpacing:1,color:'var(--green)',marginBottom:6}}>Passo {stepIndex+1} de {stepsLength}</div>
        <div style={{fontSize:24,fontWeight:800,letterSpacing:'-.5px'}}>{stepMeta.label}</div>
        <div style={{fontSize:13,color:'var(--text2)',marginTop:6}}>{stepMeta.sub}</div>
      </div>
      <div style={{position:'relative',marginBottom:16}}>
        <span style={{position:'absolute',left:12,top:'50%',transform:'translateY(-50%)',color:'var(--text3)',pointerEvents:'none'}}>🔎</span>
        <input value={search} onChange={e=>onSearchChange(e.target.value)} placeholder="Buscar produto…" style={{...inpStyle,paddingLeft:36}} onFocus={e=>e.target.style.borderColor='var(--green)'} onBlur={e=>e.target.style.borderColor='var(--border2)'}/>
      </div>
      {!products.length?(
        <div style={{textAlign:'center',padding:'48px 24px',color:'var(--text3)',border:'1px dashed var(--border2)',borderRadius:'var(--radius-lg)'}}>
          <CatIcon cat={stepMeta.key} size={36} style={{display:'block',margin:'0 auto 10px'}}/>
          <div style={{fontSize:14,marginBottom:8}}>Nenhum <strong>{stepMeta.label}</strong> no catálogo</div>
          <div style={{fontSize:12}}><span style={{color:'var(--green)',cursor:'pointer'}} onClick={onGoToCatalog}>Cadastre no Catálogo</span> ou adicione avulso abaixo.</div>
        </div>
      ):(
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(190px,1fr))',gap:12,marginBottom:24}}>
          {products.map(p=>(
            <ProductCard key={p.id} product={p} selected={selectedProdId===p.id} onSelect={onSelectProduct} />
          ))}
        </div>
      )}
      <ItemAvulsoForm nome={avNome} preco={avPreco} onNomeChange={onAvNomeChange} onPrecoChange={onAvPrecoChange} onAdd={onAddAvulso} />
      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginTop:24,paddingTop:18,borderTop:'1px solid var(--border)'}}>
        <button onClick={onPrev} disabled={stepIndex===0} style={{padding:'9px 18px',border:'1px solid var(--border2)',borderRadius:'var(--radius)',background:'transparent',color:'var(--text2)',fontSize:13,fontWeight:600,cursor:stepIndex===0?'not-allowed':'pointer',opacity:stepIndex===0?.3:1}}>← Anterior</button>
        <span style={{fontSize:12,color:'var(--text3)'}}>{stepMeta.required?'⚠️ Obrigatório':'Opcional — pode pular'}</span>
        <button onClick={stepIndex<stepsLength-1?onNext:onFinish} style={{padding:'9px 22px',border:'none',borderRadius:'var(--radius)',background:'var(--green)',color:'#000',fontSize:13,fontWeight:700,cursor:'pointer'}}>{stepIndex===stepsLength-1?'✅ Finalizar':'Próximo →'}</button>
      </div>
    </main>
  )
}

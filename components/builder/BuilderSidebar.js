import CatIcon from '../CatIcon'

export default function BuilderSidebar({ steps, currentStep, cart, progPct, onStepClick }) {
  return (
    <aside style={{background:'var(--surface)',borderRight:'1px solid var(--border)',position:'sticky',top:60,height:'calc(100vh - 60px)',overflowY:'auto'}}>
      <div style={{padding:'14px 18px',borderBottom:'1px solid var(--border)',marginBottom:8}}>
        <div style={{display:'flex',justifyContent:'space-between',fontSize:11,color:'var(--text3)',marginBottom:6}}><span>Progresso</span><span style={{color:'var(--green)',fontWeight:600}}>{progPct}%</span></div>
        <div style={{height:4,background:'var(--surface3)',borderRadius:2,overflow:'hidden'}}><div style={{height:'100%',width:`${progPct}%`,background:'var(--green)',borderRadius:2,transition:'width .4s'}}/></div>
      </div>
      <div style={{fontSize:10,fontWeight:700,textTransform:'uppercase',letterSpacing:1,color:'var(--text3)',padding:'0 18px 10px'}}>Componentes</div>
      {steps.map((s,i)=>{const isActive=i===currentStep,isDone=!!cart[s.key];return(
        <div key={s.key} onClick={()=>onStepClick(i)} style={{display:'flex',alignItems:'center',gap:12,padding:'10px 18px',cursor:'pointer',borderLeft:`3px solid ${isActive?'var(--green)':'transparent'}`,background:isActive?'var(--green-dark)':isDone?'rgba(34,197,94,.04)':'transparent'}}>
          <div style={{width:26,height:26,borderRadius:'50%',border:`2px solid ${isActive?'var(--green)':isDone?'var(--green-dim)':'var(--border2)'}`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:11,fontWeight:700,flexShrink:0,color:isActive?'#000':isDone?'var(--green)':'var(--text3)',background:isActive?'var(--green)':isDone?'var(--green-dark)':'transparent'}}>{isDone&&!isActive?'✓':i+1}</div>
          <div style={{flex:1,minWidth:0}}>
            <div style={{fontSize:12,fontWeight:600,color:isActive?'var(--green)':isDone?'var(--text)':'var(--text2)',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis',display:'flex',alignItems:'center',gap:6}}><CatIcon cat={s.key} size={14}/>{s.label}{!s.required&&<span style={{fontSize:9,opacity:.4}}>opc.</span>}</div>
            {cart[s.key]&&<div style={{fontSize:10,color:'var(--green)',opacity:.8,whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis',marginTop:1}}>{cart[s.key].nome.slice(0,22)}{cart[s.key].nome.length>22&&'…'}</div>}
          </div>
          {isDone&&<span style={{color:'var(--green)',fontSize:12}}>✓</span>}
        </div>
      )})}
    </aside>
  )
}

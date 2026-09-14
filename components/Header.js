export default function Header({ tab, onTabChange, syncMsg, syncing, onSync }) {
  return (
    <header style={{height:60,background:'var(--surface)',borderBottom:'1px solid var(--border2)',display:'flex',alignItems:'center',justifyContent:'space-between',padding:'0 24px',position:'sticky',top:0,zIndex:100}}>
      <div style={{display:'flex',alignItems:'center',gap:10}}>
        <img src="/logo.png" alt="Easy Tech" style={{height:36,objectFit:'contain'}} onError={e=>e.target.style.display='none'}/>
        <span style={{fontWeight:800,fontSize:16}}>Easy<span style={{color:'var(--green)'}}>Tech</span></span>
      </div>
      <div style={{display:'flex',gap:4,background:'var(--bg)',borderRadius:10,padding:4,border:'1px solid var(--border)'}}>
        {[['builder','🖥 Monte seu PC'],['catalog','📦 Catálogo']].map(([p,label])=>(
          <button key={p} onClick={()=>onTabChange(p)} style={{padding:'6px 18px',border:'none',borderRadius:7,fontSize:13,fontWeight:500,cursor:'pointer',background:tab===p?'var(--surface2)':'transparent',color:tab===p?'var(--green)':'var(--text2)'}}>{label}</button>
        ))}
      </div>
      <div style={{display:'flex',alignItems:'center',gap:10}}>
        <span style={{fontSize:11,color:syncMsg.color,display:'flex',alignItems:'center',gap:4}}><span style={{width:7,height:7,borderRadius:'50%',background:syncMsg.color,display:'inline-block'}}/>{syncMsg.text}</span>
        <button onClick={onSync} disabled={syncing} style={{background:'none',border:'1px solid var(--border2)',borderRadius:7,color:'var(--text2)',fontSize:12,padding:'5px 10px',cursor:'pointer'}}>{syncing?'…':'↻ Sync'}</button>
      </div>
    </header>
  )
}

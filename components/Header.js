import styles from '../styles/Header.module.css'

export default function Header({ tab, onTabChange, syncMsg, syncing, onSync, onSair }) {
  return (
    <header className={styles.header}>
      <div className={styles.brand}>
        <img src="/logo.png" alt="Easy Tech" className={styles.logo} onError={e=>e.target.style.display='none'}/>
        <span className={styles.brandName}>Easy<span className={styles.brandAccent}>Tech</span></span>
      </div>
      <div className={styles.tabs}>
        {[['builder','🖥 Monte seu PC'],['catalog','📦 Catálogo']].map(([p,label])=>(
          <button key={p} onClick={()=>onTabChange(p)} className={`${styles.tab} ${tab===p?styles.tabActive:''}`}>{label}</button>
        ))}
      </div>
      <div className={styles.syncArea}>
        <span className={styles.syncMsg} style={{color:syncMsg.color}}><span className={styles.syncDot} style={{background:syncMsg.color}}/>{syncMsg.text}</span>
        <button onClick={onSync} disabled={syncing} className={styles.syncBtn}>{syncing?'…':'↻ Sync'}</button>
        {onSair && <button onClick={onSair} className={styles.syncBtn}>Sair</button>}
      </div>
    </header>
  )
}

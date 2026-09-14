import CatIcon from '../CatIcon'
import styles from '../../styles/BuilderSidebar.module.css'

export default function BuilderSidebar({ steps, currentStep, cart, progPct, onStepClick }) {
  return (
    <aside className={styles.sidebar}>
      <div className={styles.progressBlock}>
        <div className={styles.progressRow}><span>Progresso</span><span className={styles.progressPct}>{progPct}%</span></div>
        <div className={styles.progressTrack}><div className={styles.progressFill} style={{width:`${progPct}%`}}/></div>
      </div>
      <div className={styles.sectionLabel}>Componentes</div>
      {steps.map((s,i)=>{const isActive=i===currentStep,isDone=!!cart[s.key];return(
        <div key={s.key} onClick={()=>onStepClick(i)} className={`${styles.step} ${isActive?styles.stepActive:isDone?styles.stepDone:''}`}>
          <div className={`${styles.stepBadge} ${isActive?styles.stepBadgeActive:isDone?styles.stepBadgeDone:''}`}>{isDone&&!isActive?'✓':i+1}</div>
          <div className={styles.stepInfo}>
            <div className={`${styles.stepLabel} ${isActive?styles.stepLabelActive:isDone?styles.stepLabelDone:''}`}><CatIcon cat={s.key} size={14}/>{s.label}{!s.required&&<span className={styles.stepOpt}>opc.</span>}</div>
            {cart[s.key]&&<div className={styles.stepProduct}>{cart[s.key].nome.slice(0,22)}{cart[s.key].nome.length>22&&'…'}{(cart[s.key].qty||1)>1&&<span className={styles.stepQty}>x{cart[s.key].qty}</span>}</div>}
          </div>
          {isDone&&<span className={styles.stepCheck}>✓</span>}
        </div>
      )})}
    </aside>
  )
}

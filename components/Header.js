import styles from '../styles/Header.module.css'
import Logo from './Logo'
import Icon from './Icon'

export default function Header({ tab, onTabChange, sync, syncing, onSync, onSair }) {
  return (
    <header className={styles.header}>
      <Logo altura={26} style={{ color: 'var(--green)', flex: 'none' }} />
      <nav className={styles.nav} aria-label="Seções">
        {[['builder', 'Montagem'], ['catalog', 'Catálogo']].map(([p, label]) => (
          <button key={p} type="button" onClick={() => onTabChange(p)} aria-current={tab === p ? 'page' : undefined}
            className={`${styles.tab} ${tab === p ? styles.on : ''}`}>{label}</button>
        ))}
      </nav>
      <div className={styles.acoes}>
        <span className={styles.sync} data-estado={sync.estado} role="status">{sync.text}</span>
        <button type="button" className={`btn-icone ${styles.recarregar}`} onClick={onSync} disabled={syncing} aria-label="Recarregar catálogo" title="Recarregar catálogo">
          <Icon nome="refresh" size={16} />
        </button>
        {onSair && <button type="button" className="btn-icone" onClick={onSair} aria-label="Sair" title="Sair"><Icon nome="logout" size={16} /></button>}
      </div>
    </header>
  )
}

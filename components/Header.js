import Link from 'next/link'
import { useRouter } from 'next/router'
import styles from '../styles/Header.module.css'
import Logo from './Logo'
import Icon from './Icon'

const ROTAS = [['/', 'Montagem'], ['/catalogo', 'Catálogo']]

export default function Header({ sync, syncing, onSync, onSair }) {
  const { pathname } = useRouter()
  return (
    <header className={styles.header}>
      <Link href="/" aria-label="Easy Tech, ir para a montagem" className={styles.marca}><Logo altura={26} /></Link>
      <nav className={styles.nav} aria-label="Seções">
        {ROTAS.map(([href, label]) => (
          <Link key={href} href={href} aria-current={pathname === href ? 'page' : undefined}
            className={`${styles.tab} ${pathname === href ? styles.on : ''}`}>{label}</Link>
        ))}
      </nav>
      <div className={styles.acoes}>
        <span className={styles.sync} data-estado={sync.estado} role="status">{sync.text}</span>
        <button type="button" className={`btn-icone ${styles.recarregar}`} onClick={onSync} disabled={syncing} aria-label="Recarregar catálogo" title="Recarregar catálogo">
          <Icon nome="refresh" size={16} />
        </button>
        <button type="button" className="btn-icone" onClick={onSair} aria-label="Sair" title="Sair"><Icon nome="logout" size={16} /></button>
      </div>
    </header>
  )
}

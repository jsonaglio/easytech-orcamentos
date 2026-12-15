import styles from '../styles/Toast.module.css'

export default function Toast({ message }) {
  return <div role="status" aria-live="polite" className={`${styles.toast} ${message ? styles.visivel : ''}`}>{message}</div>
}

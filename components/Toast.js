export default function Toast({ message }) {
  return (
    <div role="status" aria-live="polite" style={{
      position: 'fixed', top: 'calc(var(--header-h) + 12px)', left: '50%', zIndex: 100,
      transform: `translateX(-50%) translateY(${message ? '0' : '-6px'})`, opacity: message ? 1 : 0,
      transition: 'opacity .2s, transform .2s', pointerEvents: 'none', maxWidth: 'calc(100vw - 32px)',
      background: 'var(--surface2)', border: '1px solid var(--border2)', color: 'var(--text)',
      padding: '10px 18px', borderRadius: 'var(--radius)', fontSize: 14, fontWeight: 500,
    }}>{message}</div>
  )
}

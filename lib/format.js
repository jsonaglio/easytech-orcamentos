export const fmtBRL = (v) => Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
export const fmtDate = (d) => d.toLocaleDateString('pt-BR')
export const pad = (n) => String(n).padStart(2, '0')

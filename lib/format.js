export const TAXA_PRAZO = 0.10
export const prazoPreco = (v) => Number(v) * (1 + TAXA_PRAZO)
export const fmtBRL = (v) => Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
export const fmtDate = (d) => d.toLocaleDateString('pt-BR')
export const pad = (n) => String(n).padStart(2, '0')

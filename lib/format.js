export const fmtBRL = (v) => Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
export const fmtDate = (d) => d.toLocaleDateString('pt-BR')
export const pad = (n) => String(n).padStart(2, '0')
// Número exibido no PDF e no nome do arquivo: ORC-00042.
export const numeroOrcamento = (n) => 'ORC-' + String(n).padStart(5, '0')

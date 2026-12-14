// Única fonte da regra de preço. Só existem duas condições: à vista e 12x.
// 12x = (à vista × 1,10) ÷ 12. O total no cartão é arredondado para centavos.

export const TAXA_PRAZO = 0.10
export const PARCELAS = 12

const centavos = (v) => Math.round((Number(v) + Number.EPSILON) * 100) / 100

// Total no cartão de um valor à vista.
export const valorCartao = (avista) => centavos(Number(avista) * (1 + TAXA_PRAZO))

// Valor de cada parcela de 12x de um valor à vista.
export const parcela12x = (avista) => valorCartao(avista) / PARCELAS

// Orçamento completo. Desconto: o maior entre o valor em R$ e o percentual (regra atual).
// O desconto nunca passa do subtotal.
export function calcularOrcamento(itens, { descPct = 0, descVal = 0 } = {}) {
  const subtotal = centavos(itens.reduce((a, i) => a + Number(i.preco) * (i.qty || 1), 0))
  const pedido = Math.max(Number(descVal) || 0, subtotal * (Number(descPct) || 0) / 100)
  const desconto = Math.min(Math.max(0, centavos(pedido)), subtotal)
  const total = centavos(subtotal - desconto)
  return {
    subtotal,
    desconto,
    total,
    cartao: valorCartao(total),
    parcela: parcela12x(total),
  }
}

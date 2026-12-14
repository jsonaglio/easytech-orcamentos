import { test } from 'node:test'
import assert from 'node:assert/strict'
import { valorCartao, parcela12x, calcularOrcamento } from '../lib/preco.js'

const r2 = (v) => Math.round(v * 100) / 100

test('valor no cartão é o à vista + 10%, em centavos', () => {
  assert.equal(valorCartao(100), 110)
  assert.equal(valorCartao(99.99), 109.99)
  assert.equal(valorCartao(0), 0)
})

test('12x é (à vista × 1,10) ÷ 12', () => {
  assert.equal(r2(parcela12x(1000)), 91.67)
  assert.equal(r2(parcela12x(1200)), 110)
})

test('orçamento sem desconto', () => {
  const o = calcularOrcamento([{ preco: 1000, qty: 1 }])
  assert.equal(o.subtotal, 1000)
  assert.equal(o.desconto, 0)
  assert.equal(o.total, 1000)
  assert.equal(o.cartao, 1100)
  assert.equal(r2(o.parcela), 91.67)
})

test('quantidade entra no subtotal', () => {
  const o = calcularOrcamento([{ preco: 250, qty: 2 }, { preco: 100, qty: 1 }])
  assert.equal(o.subtotal, 600)
  assert.equal(o.total, 600)
})

test('desconto em R$ reduz o total e o cartão', () => {
  const o = calcularOrcamento([{ preco: 1000, qty: 1 }], { descVal: 100 })
  assert.equal(o.desconto, 100)
  assert.equal(o.total, 900)
  assert.equal(o.cartao, 990)
  assert.equal(r2(o.parcela), 82.5)
})

test('desconto em % usa o subtotal', () => {
  const o = calcularOrcamento([{ preco: 1000, qty: 2 }], { descPct: 10 })
  assert.equal(o.desconto, 200)
  assert.equal(o.total, 1800)
})

test('vale o maior entre R$ e %', () => {
  const o = calcularOrcamento([{ preco: 1000, qty: 1 }], { descPct: 5, descVal: 80 })
  assert.equal(o.desconto, 80)
  const p = calcularOrcamento([{ preco: 1000, qty: 1 }], { descPct: 15, descVal: 80 })
  assert.equal(p.desconto, 150)
})

test('desconto maior que o subtotal é limitado ao subtotal', () => {
  const o = calcularOrcamento([{ preco: 100, qty: 1 }], { descVal: 500 })
  assert.equal(o.desconto, 100)
  assert.equal(o.total, 0)
  assert.equal(o.cartao, 0)
})

test('valores negativos de desconto são ignorados', () => {
  const o = calcularOrcamento([{ preco: 100, qty: 1 }], { descVal: -50, descPct: -10 })
  assert.equal(o.desconto, 0)
  assert.equal(o.total, 100)
})

test('carrinho vazio', () => {
  const o = calcularOrcamento([])
  assert.equal(o.total, 0)
  assert.equal(o.cartao, 0)
})

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { produtoValido, idValido } from '../lib/validate.js'

const base = { nome: 'RTX 5060', cat: 'Placa de Vídeo', marca: 'NVIDIA', desc: '8GB', stock: 2, custo: 1500, preco: 2000 }

test('ID aceita letras, números, _ e -', () => {
  assert.equal(idValido('12'), true)
  assert.equal(idValido('abc_1-2'), true)
  assert.equal(idValido(''), false)
  assert.equal(idValido('a b'), false)
  assert.equal(idValido('x'.repeat(41)), false)
})

test('criação sem ID é aceita quando idOpcional', () => {
  const r = produtoValido(base, { idOpcional: true })
  assert.equal(r.erro, undefined)
  assert.equal(r.produto.id, undefined)
})

test('criação sem ID é recusada por padrão', () => {
  assert.equal(produtoValido(base).erro, 'ID inválido')
})

test('edição mantém o ID informado', () => {
  const r = produtoValido({ ...base, id: 7 }, { idOpcional: true })
  assert.equal(r.produto.id, 7)
})

test('campos extras e prazo gravado pelo cliente são descartados', () => {
  const r = produtoValido({ ...base, id: 7, prazo: 999, evil: 'x' })
  assert.equal(r.produto.prazo, undefined)
  assert.equal('evil' in r.produto, false)
})

test('preço negativo, nome vazio e estoque fracionado são recusados', () => {
  assert.equal(produtoValido({ ...base, id: 1, preco: -5 }).erro, 'Preço inválido')
  assert.equal(produtoValido({ ...base, id: 1, nome: '   ' }).erro, 'Nome inválido (até 120 caracteres)')
  assert.equal(produtoValido({ ...base, id: 1, stock: 1.5 }).erro, 'Estoque inválido')
})

test('textos são aparados', () => {
  const r = produtoValido({ ...base, id: 1, nome: '  Cooler  ' })
  assert.equal(r.produto.nome, 'Cooler')
})

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { numeroOrcamento } from '../lib/format.js'

test('número do orçamento tem 5 dígitos e não corta números maiores', () => {
  assert.equal(numeroOrcamento(1), 'ORC-00001')
  assert.equal(numeroOrcamento(42), 'ORC-00042')
  assert.equal(numeroOrcamento(123456), 'ORC-123456')
})

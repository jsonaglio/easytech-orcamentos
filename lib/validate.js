const ID_RE = /^[A-Za-z0-9_-]{1,40}$/

export const idValido = (id) => typeof id === 'string' && ID_RE.test(id)

const texto = (v, max, obrigatorio = false) =>
  typeof v === 'string' && v.trim().length <= max && (!obrigatorio || v.trim().length > 0)

const numero = (v, max, inteiro = false) =>
  typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= max && (!inteiro || Number.isInteger(v))

// Devolve só os campos conhecidos (lista branca). O preço parcelado não é gravado: é calculado em lib/preco.js.
// idOpcional: na criação o ID ainda não existe e é gerado no servidor.
export function produtoValido(p, { idOpcional = false } = {}) {
  if (!p || typeof p !== 'object') return { erro: 'Produto inválido' }
  const temId = p.id !== undefined && p.id !== null && p.id !== ''
  if (temId ? !idValido(String(p.id)) : !idOpcional) return { erro: 'ID inválido' }
  const opt = (v) => (v == null ? '' : v)
  if (!texto(p.nome, 120, true)) return { erro: 'Nome inválido (até 120 caracteres)' }
  if (!texto(p.cat, 60, true)) return { erro: 'Categoria inválida' }
  if (!texto(opt(p.marca), 80)) return { erro: 'Marca inválida (até 80 caracteres)' }
  if (!texto(opt(p.desc), 1000)) return { erro: 'Descrição muito longa (até 1000 caracteres)' }
  if (!numero(p.stock, 1000000, true)) return { erro: 'Estoque inválido' }
  if (!numero(p.custo, 10000000)) return { erro: 'Custo inválido' }
  if (!numero(p.preco, 10000000)) return { erro: 'Preço inválido' }
  return {
    produto: {
      id: temId ? p.id : undefined,
      nome: p.nome.trim(),
      cat: p.cat.trim(),
      marca: opt(p.marca).trim(),
      desc: opt(p.desc).trim(),
      stock: p.stock,
      custo: p.custo,
      preco: p.preco,
    },
  }
}

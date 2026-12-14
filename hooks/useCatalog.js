import { useState, useCallback, useEffect } from 'react'

// Regras desta tela:
// - Criar e editar: a lista só muda depois que o servidor confirma. Se falhar, nada muda e aparece o erro.
// - Excluir: confirma antes; a linha some na hora e volta se o servidor recusar.
export function useCatalog(showToast) {
  const [catalog, setCatalog] = useState([])
  const [syncing, setSyncing] = useState(false)
  const [syncMsg, setSyncMsg] = useState({ text: 'Carregando…', color: '#f59e0b' })
  const [form, setForm] = useState({ nome:'', cat:'Placa-Mãe', marca:'', desc:'', stock:'1', custo:'', preco:'' })
  const [editModal, setEditModal] = useState(null)
  const [editForm, setEditForm] = useState({})

  const loadCatalog = useCallback(async () => {
    setSyncing(true); setSyncMsg({ text:'Carregando…', color:'#f59e0b' })
    try {
      const res = await fetch('/api/produtos')
      const data = await res.json().catch(() => null)
      if (!res.ok || !Array.isArray(data)) throw new Error('catálogo')
      setCatalog(data)
      setSyncMsg({ text:`${data.length} produtos`, color:'#22c55e' })
    } catch {
      setSyncMsg({ text:'Erro ao carregar o catálogo', color:'#ef4444' })
    } finally { setSyncing(false) }
  }, [])

  useEffect(() => { loadCatalog() }, [loadCatalog])

  // Envia ao servidor e devolve o produto salvo (com ID gerado no servidor, se for novo).
  const salvar = async (produto) => {
    const res = await fetch('/api/produtos', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(produto) })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) throw new Error(data.error || 'Não foi possível salvar')
    return data.produto
  }

  const addProduct = async () => {
    if (!form.nome.trim()||!form.preco) { showToast('⚠️ Nome e preço são obrigatórios'); return }
    const produto = { nome:form.nome.trim(), cat:form.cat, marca:form.marca.trim(), desc:form.desc.trim(), stock:parseInt(form.stock)||0, custo:parseFloat(form.custo)||0, preco:parseFloat(form.preco) }
    try {
      const salvo = await salvar(produto)
      setCatalog(c => [...c, salvo])
      setForm(f => ({ ...f, nome:'', marca:'', desc:'', stock:'1', custo:'', preco:'' }))
      setSyncMsg({ text:`${salvo.nome} salvo`, color:'#22c55e' })
      showToast(`✅ ${salvo.nome} adicionado!`)
    } catch (e) {
      setSyncMsg({ text:'Erro ao salvar', color:'#ef4444' })
      showToast(`❌ ${e.message}. O produto não foi salvo.`)
    }
  }

  const deleteProduct = async (id) => {
    const alvo = catalog.find(p => p.id === id)
    if (!alvo) return
    if (!window.confirm(`Remover "${alvo.nome}" do catálogo? Esta ação não pode ser desfeita.`)) return
    const pos = catalog.indexOf(alvo)
    setCatalog(c => c.filter(p => p.id !== id))
    try {
      const res = await fetch(`/api/produtos/${encodeURIComponent(id)}`, { method:'DELETE' })
      if (!res.ok) throw new Error('remover')
      showToast('🗑 Removido')
    } catch {
      setCatalog(c => { const n = [...c]; n.splice(Math.min(pos, n.length), 0, alvo); return n })
      showToast('❌ Não foi possível remover. O produto voltou à lista.')
    }
  }

  const openEdit = (p) => { setEditForm({ nome:p.nome, cat:p.cat, marca:p.marca||'', desc:p.desc||'', stock:String(p.stock||0), custo:String(p.custo||''), preco:String(p.preco) }); setEditModal(p) }

  const saveEdit = async () => {
    if (!editForm.nome||!editForm.preco) { showToast('⚠️ Nome e preço são obrigatórios'); return }
    const updated = { id:editModal.id, nome:editForm.nome.trim(), cat:editForm.cat, marca:(editForm.marca||'').trim(), desc:(editForm.desc||'').trim(), stock:parseInt(editForm.stock)||0, custo:parseFloat(editForm.custo)||0, preco:parseFloat(editForm.preco) }
    try {
      const salvo = await salvar(updated)
      setCatalog(c => c.map(p => p.id === salvo.id ? salvo : p))
      setEditModal(null)
      showToast('✅ Produto atualizado!')
    } catch (e) {
      // Mantém o modal aberto com o que foi digitado, para a pessoa tentar de novo.
      showToast(`❌ ${e.message}. Alterações não salvas.`)
    }
  }

  return { catalog, syncing, syncMsg, loadCatalog, form, setForm, addProduct, deleteProduct, editModal, setEditModal, editForm, setEditForm, openEdit, saveEdit }
}

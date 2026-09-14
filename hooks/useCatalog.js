import { useState, useRef, useCallback, useEffect } from 'react'
import { prazoPreco } from '../lib/format'

export function useCatalog(showToast) {
  const [catalog, setCatalog] = useState([])
  const [syncing, setSyncing] = useState(false)
  const [syncMsg, setSyncMsg] = useState({ text: 'Carregando…', color: '#f59e0b' })
  const nextId = useRef(1)
  const [form, setForm] = useState({ nome:'', cat:'Placa-Mãe', marca:'', desc:'', stock:'1', custo:'', preco:'' })
  const [editModal, setEditModal] = useState(null)
  const [editForm, setEditForm] = useState({})

  const loadCatalog = useCallback(async () => {
    setSyncing(true); setSyncMsg({ text:'Carregando…', color:'#f59e0b' })
    try {
      const res = await fetch('/api/produtos'); const data = await res.json()
      if (Array.isArray(data)) {
        const normalized = data.map(p=>({...p, prazo:p.prazo||prazoPreco(p.preco)}))
        setCatalog(normalized); nextId.current = normalized.reduce((m,p)=>Math.max(m,Number(p.id)||0),0)+1
        setSyncMsg({ text:`${normalized.length} produtos`, color:'#22c55e' })
      }
    } catch { setSyncMsg({ text:'Erro de conexão', color:'#ef4444' }) }
    finally { setSyncing(false) }
  }, [])

  useEffect(() => { loadCatalog() }, [loadCatalog])

  const addProduct = async () => {
    if (!form.nome.trim()||!form.preco) { showToast('⚠️ Nome e preço são obrigatórios'); return }
    const preco = parseFloat(form.preco)
    const produto = { id:nextId.current++, nome:form.nome.trim(), cat:form.cat, marca:form.marca.trim(), desc:form.desc.trim(), stock:parseInt(form.stock)||0, custo:parseFloat(form.custo)||0, preco, prazo:prazoPreco(preco) }
    setCatalog(c=>[...c,produto]); setForm(f=>({...f,nome:'',marca:'',desc:'',stock:'1',custo:'',preco:''})); showToast(`✅ ${produto.nome} adicionado!`)
    try { await fetch('/api/produtos', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(produto) }); setSyncMsg({text:`${produto.nome} salvo`,color:'#22c55e'}) } catch {}
  }

  const deleteProduct = async (id) => { setCatalog(c=>c.filter(p=>p.id!==id)); showToast('🗑 Removido'); try { await fetch(`/api/produtos/${id}`,{method:'DELETE'}) } catch {} }

  const openEdit = (p) => { setEditForm({ nome:p.nome, cat:p.cat, marca:p.marca||'', desc:p.desc||'', stock:String(p.stock||0), custo:String(p.custo||''), preco:String(p.preco) }); setEditModal(p) }

  const saveEdit = async () => {
    if (!editForm.nome||!editForm.preco) { showToast('⚠️ Nome e preço são obrigatórios'); return }
    const preco = parseFloat(editForm.preco)
    const updated = { ...editModal, ...editForm, preco, prazo:prazoPreco(preco), custo:parseFloat(editForm.custo)||0, stock:parseInt(editForm.stock)||0 }
    setCatalog(c => c.map(p => p.id===updated.id ? updated : p))
    setEditModal(null); showToast('✅ Produto atualizado!')
    try { await fetch('/api/produtos', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(updated) }) } catch {}
  }

  return { catalog, syncing, syncMsg, loadCatalog, form, setForm, addProduct, deleteProduct, editModal, setEditModal, editForm, setEditForm, openEdit, saveEdit }
}

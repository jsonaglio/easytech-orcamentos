import { useState } from 'react'
import { STEPS } from '../lib/constants'
import { TAXA_PRAZO, prazoPreco } from '../lib/format'

export function useCart(catalog, step, showToast) {
  const [cart, setCart] = useState({})
  const [search, setSearch] = useState('')
  const [avNome, setAvNome] = useState('')
  const [avPreco, setAvPreco] = useState('')
  const [discPct, setDiscPct] = useState('')
  const [discVal, setDiscVal] = useState('')
  const [cli, setCli] = useState({ nome:'', tel:'', email:'', obs:'' })

  const selectProd = (prodId) => {
    const s=STEPS[step]; const prod=catalog.find(p=>p.id===prodId); if (!prod) return
    setCart(c=>{const nc={...c}; if(nc[s.key]?.prodId===prodId) delete nc[s.key]; else nc[s.key]={prodId,nome:prod.nome,preco:prod.preco,prazo:prod.prazo||prazoPreco(prod.preco),desc:prod.desc,marca:prod.marca,cat:s.key,avulso:false,qty:1}; return nc}); setSearch('')
  }

  const addAvulso = () => {
    if (!avNome.trim()||!avPreco) { showToast('⚠️ Preencha nome e valor'); return }
    const preco=parseFloat(avPreco); const s=STEPS[step]
    setCart(c=>({...c,[s.key]:{prodId:null,nome:avNome.trim(),preco,prazo:prazoPreco(preco),desc:'',marca:'',cat:s.key,avulso:true,qty:1}})); setAvNome(''); setAvPreco(''); showToast(`✅ ${avNome} adicionado`)
  }

  const changeQty = (key, delta) => {
    setCart(c => {
      const item = c[key]
      if (!item) return c
      const newQty = (item.qty || 1) + delta
      if (newQty <= 0) { const nc={...c}; delete nc[key]; return nc }
      return { ...c, [key]: { ...item, qty: newQty } }
    })
  }

  const cartItems = STEPS.filter(s=>cart[s.key]).map(s=>({...cart[s.key],stepLabel:s.label}))
  const subtotal = cartItems.reduce((a,c)=>a+c.preco*(c.qty||1),0)
  const subtotalPrazo = cartItems.reduce((a,c)=>a+(c.prazo||prazoPreco(c.preco))*(c.qty||1),0)
  const desconto = Math.max(parseFloat(discVal)||0,subtotal*(parseFloat(discPct)||0)/100)
  const total = Math.max(0,subtotal-desconto)
  const totalPrazo = Math.max(0,subtotalPrazo-desconto*(1+TAXA_PRAZO))
  const done = STEPS.filter(s=>cart[s.key]).length
  const progPct = Math.round((done/STEPS.length)*100)
  const stepProds = catalog.filter(p=>p.cat===STEPS[step].key&&(p.nome?.toLowerCase().includes(search.toLowerCase())||(p.marca||'').toLowerCase().includes(search.toLowerCase())||(p.desc||'').toLowerCase().includes(search.toLowerCase())))

  return { cart, search, setSearch, avNome, setAvNome, avPreco, setAvPreco, discPct, setDiscPct, discVal, setDiscVal, cli, setCli, selectProd, addAvulso, changeQty, cartItems, subtotal, desconto, total, totalPrazo, progPct, stepProds }
}

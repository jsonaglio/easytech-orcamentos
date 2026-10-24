import { useState } from 'react'
import { STEPS } from '../lib/constants'
import { TAXA_PRAZO, prazoPreco } from '../lib/format'

export function useCart(catalog, step, showToast) {
  const [cart, setCart] = useState([])
  const [search, setSearch] = useState('')
  const [avNome, setAvNome] = useState('')
  const [avPreco, setAvPreco] = useState('')
  const [discPct, setDiscPct] = useState('')
  const [discVal, setDiscVal] = useState('')
  const [cli, setCli] = useState({ nome:'', tel:'', email:'', obs:'' })

  // cart é uma lista: pode haver vários itens na mesma categoria (ex.: 2 SSDs, cooler box + kit de cooler).
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6)

  const selectProd = (prodId) => {
    const s=STEPS[step]; const prod=catalog.find(p=>p.id===prodId); if (!prod) return
    setCart(c=>{
      if (c.some(i=>i.prodId===prodId && i.cat===s.key)) return c.filter(i=>!(i.prodId===prodId && i.cat===s.key))
      return [...c,{uid:uid(),prodId,nome:prod.nome,preco:prod.preco,prazo:prod.prazo||prazoPreco(prod.preco),desc:prod.desc,marca:prod.marca,cat:s.key,avulso:false,qty:1}]
    }); setSearch('')
  }

  const addAvulso = () => {
    if (!avNome.trim()||!avPreco) { showToast('⚠️ Preencha nome e valor'); return }
    const preco=parseFloat(avPreco); const s=STEPS[step]
    if (!(preco>0)) { showToast('⚠️ Informe um valor válido'); return }
    setCart(c=>[...c,{uid:uid(),prodId:null,nome:avNome.trim(),preco,prazo:prazoPreco(preco),desc:'',marca:'',cat:s.key,avulso:true,qty:1}]); setAvNome(''); setAvPreco(''); showToast(`✅ ${avNome} adicionado`)
  }

  const changeQty = (id, delta) => {
    setCart(c => c.flatMap(item => {
      if (item.uid !== id) return [item]
      const q = (item.qty || 1) + delta
      return q <= 0 ? [] : [{ ...item, qty: q }]
    }))
  }

  const cartItems = STEPS.flatMap(s=>cart.filter(i=>i.cat===s.key).map(i=>({...i,stepLabel:s.label})))
  const subtotal = cartItems.reduce((a,c)=>a+c.preco*(c.qty||1),0)
  const subtotalPrazo = cartItems.reduce((a,c)=>a+(c.prazo||prazoPreco(c.preco))*(c.qty||1),0)
  const desconto = Math.max(parseFloat(discVal)||0,subtotal*(parseFloat(discPct)||0)/100)
  const total = Math.max(0,subtotal-desconto)
  const totalPrazo = Math.max(0,subtotalPrazo-desconto*(1+TAXA_PRAZO))
  const done = STEPS.filter(s=>cart.some(i=>i.cat===s.key)).length
  const progPct = Math.round((done/STEPS.length)*100)
  const stepProds = catalog.filter(p=>p.cat===STEPS[step].key&&(p.nome?.toLowerCase().includes(search.toLowerCase())||(p.marca||'').toLowerCase().includes(search.toLowerCase())||(p.desc||'').toLowerCase().includes(search.toLowerCase())))

  return { cart, search, setSearch, avNome, setAvNome, avPreco, setAvPreco, discPct, setDiscPct, discVal, setDiscVal, cli, setCli, selectProd, addAvulso, changeQty, cartItems, subtotal, desconto, total, totalPrazo, progPct, stepProds }
}

# Refatoração de Componentes — Easy Tech Orçamentos — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Quebrar `pages/index.js` (447 linhas, tudo inline) em componentes e hooks organizados, sem alterar nenhum comportamento visível do app.

**Architecture:** Extração incremental — cada task cria um arquivo novo (hook, componente ou lib) e imediatamente troca o código equivalente em `pages/index.js` para usá-lo, mantendo o app funcional e buildável a cada passo. Ordem: `lib/` → `hooks/` → `components/` (do mais isolado ao mais dependente) → limpeza final de `pages/index.js` → extração de CSS Modules. Ver spec completa em [docs/superpowers/specs/2026-09-14-component-refactor-design.md](../specs/2026-09-14-component-refactor-design.md).

**Tech Stack:** Next.js 14 (Pages Router), React 18, JavaScript puro, CSS Modules, jsPDF (via CDN, client-side).

**Adaptação de processo:** O projeto não tem suíte de testes automatizados (fora de escopo desta spec). Onde o template padrão desta skill pede "escreva o teste que falha / rode / implemente / rode de novo", os passos abaixo usam **"Extrair código" → "Atualizar `pages/index.js`" → "Verificar manualmente" → "Commit"**, com o servidor de dev (`easytech-orcamentos`, já registrado em `~/.claude/launch.json`) e `npx next build` como rede de segurança, conforme decidido na spec.

**Nota sobre lacunas da spec:** A árvore de arquivos da spec não posicionava explicitamente `STEPS`/`CATEGORIES` (dados de domínio) nem `CatIcon` (componente de ícone usado por `ProductCard`, `BuilderSidebar` e `CatalogTable`). Este plano os extrai para `lib/constants.js` e `components/CatIcon.js` respectivamente — é um detalhe de implementação que segue o espírito da spec (helpers puros em `lib/`, componentes de apresentação em `components/`), não uma mudança de decisão arquitetural.

---

### Task 1: `lib/constants.js`

**Files:**
- Create: `lib/constants.js`
- Modify: `pages/index.js:34-56`

- [ ] **Step 1: Extrair `STEPS` e `CATEGORIES`**

```js
// lib/constants.js
export const CATEGORIES = {
  '🖥 Componentes PC': ['Placa-Mãe','Processador','Memória RAM','Placa de Vídeo','Armazenamento','Fonte','Gabinete','Cooler'],
  '🖱 Periféricos': ['Monitor','Teclado','Mouse','Headset','Webcam','Mousepad'],
  '💻 Portáteis': ['Notebook','Smartphone'],
  '🔧 Serviços': ['Montagem','Instalação SO','Manutenção'],
  '📦 Outros': ['Acessório','Outro'],
}

export const STEPS = [
  { key: 'Placa-Mãe', label: 'Placa-Mãe', sub: 'Base do setup', required: true },
  { key: 'Processador', label: 'Processador', sub: 'O cérebro do computador', required: true },
  { key: 'Memória RAM', label: 'Memória RAM', sub: 'Velocidade e multitarefa', required: true },
  { key: 'Placa de Vídeo', label: 'Placa de Vídeo', sub: 'Games, design e renderização', required: false },
  { key: 'Armazenamento', label: 'Armazenamento', sub: 'SSD ou HD', required: true },
  { key: 'Fonte', label: 'Fonte', sub: 'Alimente tudo com segurança', required: true },
  { key: 'Gabinete', label: 'Gabinete', sub: 'Visual e ventilação do setup', required: false },
  { key: 'Cooler', label: 'Cooler', sub: 'Temperaturas sob controle', required: false },
  { key: 'Monitor', label: 'Monitor', sub: 'A janela do setup', required: false },
  { key: 'Teclado', label: 'Teclado', sub: 'Periférico de entrada', required: false },
  { key: 'Mouse', label: 'Mouse', sub: 'Precisão nos movimentos', required: false },
  { key: 'Headset', label: 'Headset', sub: 'Áudio imersivo', required: false },
  { key: 'Montagem', label: 'Montagem', sub: 'Montagem profissional Easy Tech', required: false },
]
```

- [ ] **Step 2: Atualizar `pages/index.js`**

Remover (linhas 34-56 do arquivo atual):

```js
const CATEGORIES = {
  '🖥 Componentes PC': ['Placa-Mãe','Processador','Memória RAM','Placa de Vídeo','Armazenamento','Fonte','Gabinete','Cooler'],
  '🖱 Periféricos': ['Monitor','Teclado','Mouse','Headset','Webcam','Mousepad'],
  '💻 Portáteis': ['Notebook','Smartphone'],
  '🔧 Serviços': ['Montagem','Instalação SO','Manutenção'],
  '📦 Outros': ['Acessório','Outro'],
}

const STEPS = [
  { key: 'Placa-Mãe', label: 'Placa-Mãe', sub: 'Base do setup', required: true },
  { key: 'Processador', label: 'Processador', sub: 'O cérebro do computador', required: true },
  { key: 'Memória RAM', label: 'Memória RAM', sub: 'Velocidade e multitarefa', required: true },
  { key: 'Placa de Vídeo', label: 'Placa de Vídeo', sub: 'Games, design e renderização', required: false },
  { key: 'Armazenamento', label: 'Armazenamento', sub: 'SSD ou HD', required: true },
  { key: 'Fonte', label: 'Fonte', sub: 'Alimente tudo com segurança', required: true },
  { key: 'Gabinete', label: 'Gabinete', sub: 'Visual e ventilação do setup', required: false },
  { key: 'Cooler', label: 'Cooler', sub: 'Temperaturas sob controle', required: false },
  { key: 'Monitor', label: 'Monitor', sub: 'A janela do setup', required: false },
  { key: 'Teclado', label: 'Teclado', sub: 'Periférico de entrada', required: false },
  { key: 'Mouse', label: 'Mouse', sub: 'Precisão nos movimentos', required: false },
  { key: 'Headset', label: 'Headset', sub: 'Áudio imersivo', required: false },
  { key: 'Montagem', label: 'Montagem', sub: 'Montagem profissional Easy Tech', required: false },
]
```

Adicionar no topo, junto aos outros imports (linha 2):

```js
import { STEPS, CATEGORIES } from '../lib/constants'
```

- [ ] **Step 3: Verificar**

Run: `npx next build`
Expected: `✓ Compiled successfully`, sem erros de `STEPS`/`CATEGORIES` undefined.

- [ ] **Step 4: Commit**

```bash
git add lib/constants.js pages/index.js
git commit -m "refactor: extract STEPS and CATEGORIES to lib/constants.js"
```

---

### Task 2: `lib/format.js`

**Files:**
- Create: `lib/format.js`
- Modify: `pages/index.js:4-8`

- [ ] **Step 1: Extrair helpers de formatação**

```js
// lib/format.js
export const TAXA_PRAZO = 0.10
export const prazoPreco = (v) => Number(v) * (1 + TAXA_PRAZO)
export const fmtBRL = (v) => Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
export const fmtDate = (d) => d.toLocaleDateString('pt-BR')
export const pad = (n) => String(n).padStart(2, '0')
```

- [ ] **Step 2: Atualizar `pages/index.js`**

Remover:

```js
const TAXA_PRAZO = 0.10
const prazoPreco = (v) => Number(v) * (1 + TAXA_PRAZO)
const fmtBRL = (v) => Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
const fmtDate = (d) => d.toLocaleDateString('pt-BR')
const pad = (n) => String(n).padStart(2, '0')
```

Adicionar junto aos imports:

```js
import { TAXA_PRAZO, prazoPreco, fmtBRL, fmtDate, pad } from '../lib/format'
```

- [ ] **Step 3: Verificar**

Run: `npx next build`
Expected: `✓ Compiled successfully`.

- [ ] **Step 4: Commit**

```bash
git add lib/format.js pages/index.js
git commit -m "refactor: extract price/date formatting helpers to lib/format.js"
```

---

### Task 3: `components/CatIcon.js`

**Files:**
- Create: `components/CatIcon.js`
- Modify: `pages/index.js:10-32`

- [ ] **Step 1: Extrair `CatIcon`**

```jsx
// components/CatIcon.js
const CAT_ICON_B64 = {
  motherboard: '/icons/motherboard.svg', cpu: '/icons/cpu.svg',
  ram: '/icons/ram.svg', gpu: '/icons/gpu.svg', ssd: '/icons/ssd.svg',
  psu: '/icons/psu.svg', gabinete: '/icons/gabinete.svg', cooler: '/icons/cooler.svg',
  monitor: '/icons/monitor.svg', teclado: '/icons/teclado.svg',
  mouse: '/icons/mouse.svg', headset: '/icons/headset.svg', montagem: '/icons/montagem.svg',
}

export default function CatIcon({ cat, size=20, style={} }) {
  const map = {
    'Placa-Mãe': CAT_ICON_B64.motherboard, 'Processador': CAT_ICON_B64.cpu,
    'Memória RAM': CAT_ICON_B64.ram, 'Placa de Vídeo': CAT_ICON_B64.gpu,
    'Armazenamento': CAT_ICON_B64.ssd, 'Fonte': CAT_ICON_B64.psu,
    'Gabinete': CAT_ICON_B64.gabinete, 'Cooler': CAT_ICON_B64.cooler,
    'Monitor': CAT_ICON_B64.monitor, 'Teclado': CAT_ICON_B64.teclado,
    'Mouse': CAT_ICON_B64.mouse, 'Headset': CAT_ICON_B64.headset,
    'Montagem': CAT_ICON_B64.montagem,
  }
  const src = map[cat]
  const fallback = { 'Webcam':'📸','Mousepad':'🖱','Notebook':'💻','Smartphone':'📱','Instalação SO':'💾','Manutenção':'🔩','Acessório':'🔗','Outro':'📦' }
  if (src) return <img src={src} alt={cat} style={{ width:size, height:size, objectFit:'contain', ...style }} />
  return <span style={{ fontSize:size, ...style }}>{fallback[cat]||'📦'}</span>
}
```

- [ ] **Step 2: Atualizar `pages/index.js`**

Remover:

```js
const CAT_ICON_B64 = {
  motherboard: '/icons/motherboard.svg', cpu: '/icons/cpu.svg',
  ram: '/icons/ram.svg', gpu: '/icons/gpu.svg', ssd: '/icons/ssd.svg',
  psu: '/icons/psu.svg', gabinete: '/icons/gabinete.svg', cooler: '/icons/cooler.svg',
  monitor: '/icons/monitor.svg', teclado: '/icons/teclado.svg',
  mouse: '/icons/mouse.svg', headset: '/icons/headset.svg', montagem: '/icons/montagem.svg',
}

const CatIcon = ({ cat, size=20, style={} }) => {
  const map = {
    'Placa-Mãe': CAT_ICON_B64.motherboard, 'Processador': CAT_ICON_B64.cpu,
    'Memória RAM': CAT_ICON_B64.ram, 'Placa de Vídeo': CAT_ICON_B64.gpu,
    'Armazenamento': CAT_ICON_B64.ssd, 'Fonte': CAT_ICON_B64.psu,
    'Gabinete': CAT_ICON_B64.gabinete, 'Cooler': CAT_ICON_B64.cooler,
    'Monitor': CAT_ICON_B64.monitor, 'Teclado': CAT_ICON_B64.teclado,
    'Mouse': CAT_ICON_B64.mouse, 'Headset': CAT_ICON_B64.headset,
    'Montagem': CAT_ICON_B64.montagem,
  }
  const src = map[cat]
  const fallback = { 'Webcam':'📸','Mousepad':'🖱','Notebook':'💻','Smartphone':'📱','Instalação SO':'💾','Manutenção':'🔩','Acessório':'🔗','Outro':'📦' }
  if (src) return <img src={src} alt={cat} style={{ width:size, height:size, objectFit:'contain', ...style }} />
  return <span style={{ fontSize:size, ...style }}>{fallback[cat]||'📦'}</span>
}
```

Adicionar junto aos imports:

```js
import CatIcon from '../components/CatIcon'
```

- [ ] **Step 3: Verificar**

Run: `npx next build`
Expected: `✓ Compiled successfully`.

Depois, com `npm run dev` rodando (server `easytech-orcamentos`), abrir `http://localhost:3000` e conferir visualmente que os ícones de categoria continuam aparecendo na sidebar do builder e no grid de produtos, exatamente como antes.

- [ ] **Step 4: Commit**

```bash
git add components/CatIcon.js pages/index.js
git commit -m "refactor: extract CatIcon component"
```

---

### Task 4: `components/Toast.js`

**Files:**
- Create: `components/Toast.js`
- Modify: `pages/index.js:201`

- [ ] **Step 1: Extrair `Toast`**

```jsx
// components/Toast.js
export default function Toast({ message }) {
  return (
    <div style={{position:'fixed',bottom:24,left:'50%',transform:`translateX(-50%) translateY(${message?'0':'8px'})`,background:'var(--surface)',border:'1px solid var(--border2)',color:'var(--text)',padding:'10px 20px',borderRadius:50,fontSize:13,fontWeight:500,zIndex:999,opacity:message?1:0,transition:'all .25s',pointerEvents:'none',whiteSpace:'nowrap'}}>{message}</div>
  )
}
```

- [ ] **Step 2: Atualizar `pages/index.js`**

Substituir:

```jsx
      <div style={{position:'fixed',bottom:24,left:'50%',transform:`translateX(-50%) translateY(${toast?'0':'8px'})`,background:'var(--surface)',border:'1px solid var(--border2)',color:'var(--text)',padding:'10px 20px',borderRadius:50,fontSize:13,fontWeight:500,zIndex:999,opacity:toast?1:0,transition:'all .25s',pointerEvents:'none',whiteSpace:'nowrap'}}>{toast}</div>
```

Por:

```jsx
      <Toast message={toast} />
```

Adicionar import:

```js
import Toast from '../components/Toast'
```

- [ ] **Step 3: Verificar**

Run: `npx next build` → `✓ Compiled successfully`.

No dev server: clicar em "↻ Sync" ou tentar adicionar um item avulso sem preencher os campos, e confirmar que a notificação flutuante continua aparecendo embaixo e sumindo depois de ~2,5s.

- [ ] **Step 4: Commit**

```bash
git add components/Toast.js pages/index.js
git commit -m "refactor: extract Toast component"
```

---

### Task 5: `components/Header.js`

**Files:**
- Create: `components/Header.js`
- Modify: `pages/index.js:203-217`

- [ ] **Step 1: Extrair `Header`**

```jsx
// components/Header.js
export default function Header({ tab, onTabChange, syncMsg, syncing, onSync }) {
  return (
    <header style={{height:60,background:'var(--surface)',borderBottom:'1px solid var(--border2)',display:'flex',alignItems:'center',justifyContent:'space-between',padding:'0 24px',position:'sticky',top:0,zIndex:100}}>
      <div style={{display:'flex',alignItems:'center',gap:10}}>
        <img src="/logo.png" alt="Easy Tech" style={{height:36,objectFit:'contain'}} onError={e=>e.target.style.display='none'}/>
        <span style={{fontWeight:800,fontSize:16}}>Easy<span style={{color:'var(--green)'}}>Tech</span></span>
      </div>
      <div style={{display:'flex',gap:4,background:'var(--bg)',borderRadius:10,padding:4,border:'1px solid var(--border)'}}>
        {[['builder','🖥 Monte seu PC'],['catalog','📦 Catálogo']].map(([p,label])=>(
          <button key={p} onClick={()=>onTabChange(p)} style={{padding:'6px 18px',border:'none',borderRadius:7,fontSize:13,fontWeight:500,cursor:'pointer',background:tab===p?'var(--surface2)':'transparent',color:tab===p?'var(--green)':'var(--text2)'}}>{label}</button>
        ))}
      </div>
      <div style={{display:'flex',alignItems:'center',gap:10}}>
        <span style={{fontSize:11,color:syncMsg.color,display:'flex',alignItems:'center',gap:4}}><span style={{width:7,height:7,borderRadius:'50%',background:syncMsg.color,display:'inline-block'}}/>{syncMsg.text}</span>
        <button onClick={onSync} disabled={syncing} style={{background:'none',border:'1px solid var(--border2)',borderRadius:7,color:'var(--text2)',fontSize:12,padding:'5px 10px',cursor:'pointer'}}>{syncing?'…':'↻ Sync'}</button>
      </div>
    </header>
  )
}
```

- [ ] **Step 2: Atualizar `pages/index.js`**

Substituir todo o bloco `<header>...</header>` por:

```jsx
      <Header tab={tab} onTabChange={setTab} syncMsg={syncMsg} syncing={syncing} onSync={loadCatalog} />
```

Adicionar import:

```js
import Header from '../components/Header'
```

- [ ] **Step 3: Verificar**

Run: `npx next build` → `✓ Compiled successfully`.

No dev server: conferir logo, alternância entre as abas "Monte seu PC"/"Catálogo" e o botão de Sync (estado "Carregando…"/"N produtos"/"Erro de conexão").

- [ ] **Step 4: Commit**

```bash
git add components/Header.js pages/index.js
git commit -m "refactor: extract Header component"
```

---

### Task 6: `hooks/useCatalog.js`

**Files:**
- Create: `hooks/useCatalog.js`
- Modify: `pages/index.js:60-64,73-75,77-85,89-100,102,104-110,112`

- [ ] **Step 1: Extrair estado e lógica de catálogo**

```js
// hooks/useCatalog.js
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
```

- [ ] **Step 2: Atualizar `pages/index.js`**

Remover os `useState`/`useRef` correspondentes a catálogo:

```js
  const [catalog, setCatalog] = useState([])
  const [syncing, setSyncing] = useState(false)
  const [syncMsg, setSyncMsg] = useState({ text: 'Carregando…', color: '#f59e0b' })
  const [toast, setToast] = useState('')
  const nextId = useRef(1)
```

Por (mantendo `toast`, que não pertence ao catálogo):

```js
  const [toast, setToast] = useState('')
```

Remover:

```js
  const [form, setForm] = useState({ nome:'', cat:'Placa-Mãe', marca:'', desc:'', stock:'1', custo:'', preco:'' })
  const [editModal, setEditModal] = useState(null)
  const [editForm, setEditForm] = useState({})

  const openEdit = (p) => { setEditForm({ nome:p.nome, cat:p.cat, marca:p.marca||'', desc:p.desc||'', stock:String(p.stock||0), custo:String(p.custo||''), preco:String(p.preco) }); setEditModal(p) }
  const saveEdit = async () => {
    if (!editForm.nome||!editForm.preco) { showToast('⚠️ Nome e preço são obrigatórios'); return }
    const preco = parseFloat(editForm.preco)
    const updated = { ...editModal, ...editForm, preco, prazo:prazoPreco(preco), custo:parseFloat(editForm.custo)||0, stock:parseInt(editForm.stock)||0 }
    setCatalog(c => c.map(p => p.id===updated.id ? updated : p))
    setEditModal(null); showToast('✅ Produto atualizado!')
    try { await fetch('/api/produtos', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(updated) }) } catch {}
  }

  const showToast = useCallback((msg) => { setToast(msg); setTimeout(()=>setToast(''),2500) }, [])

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
```

Por (logo após a linha `const [toast, setToast] = useState('')`):

```js
  const showToast = useCallback((msg) => { setToast(msg); setTimeout(()=>setToast(''),2500) }, [])
  const { catalog, syncing, syncMsg, loadCatalog, form, setForm, addProduct, deleteProduct, editModal, setEditModal, editForm, setEditForm, openEdit, saveEdit } = useCatalog(showToast)
```

Adicionar import:

```js
import { useCatalog } from '../hooks/useCatalog'
```

`useCallback` continua sendo usado (por `showToast`), então o import de `react` no topo do arquivo não muda. `useRef` e `useEffect` deixam de ser usados diretamente em `index.js` — remover do import de `react` se não sobrarem outros usos (confirme com busca: `grep -n "useRef\|useEffect" pages/index.js` antes de remover).

- [ ] **Step 3: Verificar**

Run: `npx next build` → `✓ Compiled successfully`.

No dev server: aba Catálogo — cadastrar um produto novo, confirmar que aparece na tabela; editar um produto existente e salvar; excluir um produto. Aba Monte seu PC — confirmar que o grid de produtos do passo atual continua populado a partir do catálogo.

- [ ] **Step 4: Commit**

```bash
git add hooks/useCatalog.js pages/index.js
git commit -m "refactor: extract catalog state and logic to useCatalog hook"
```

---

### Task 7: `hooks/useCart.js`

**Files:**
- Create: `hooks/useCart.js`
- Modify: `pages/index.js:66-72,114-134`

- [ ] **Step 1: Extrair estado e lógica do carrinho**

```js
// hooks/useCart.js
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
    setCart(c=>{const nc={...c}; if(nc[s.key]?.prodId===prodId) delete nc[s.key]; else nc[s.key]={prodId,nome:prod.nome,preco:prod.preco,prazo:prod.prazo||prazoPreco(prod.preco),desc:prod.desc,marca:prod.marca,cat:s.key,avulso:false}; return nc}); setSearch('')
  }

  const addAvulso = () => {
    if (!avNome.trim()||!avPreco) { showToast('⚠️ Preencha nome e valor'); return }
    const preco=parseFloat(avPreco); const s=STEPS[step]
    setCart(c=>({...c,[s.key]:{prodId:null,nome:avNome.trim(),preco,prazo:prazoPreco(preco),desc:'',marca:'',cat:s.label,avulso:true}})); setAvNome(''); setAvPreco(''); showToast(`✅ ${avNome} adicionado`)
  }

  const removeCart = (key) => setCart(c=>{const nc={...c};delete nc[key];return nc})
  const cartItems = STEPS.filter(s=>cart[s.key]).map(s=>({...cart[s.key],stepLabel:s.label}))
  const subtotal = cartItems.reduce((a,c)=>a+c.preco,0)
  const subtotalPrazo = cartItems.reduce((a,c)=>a+(c.prazo||prazoPreco(c.preco)),0)
  const desconto = Math.max(parseFloat(discVal)||0,subtotal*(parseFloat(discPct)||0)/100)
  const total = Math.max(0,subtotal-desconto)
  const totalPrazo = Math.max(0,subtotalPrazo-desconto*(1+TAXA_PRAZO))
  const done = STEPS.filter(s=>cart[s.key]).length
  const progPct = Math.round((done/STEPS.length)*100)
  const stepProds = catalog.filter(p=>p.cat===STEPS[step].key&&(p.nome?.toLowerCase().includes(search.toLowerCase())||(p.marca||'').toLowerCase().includes(search.toLowerCase())||(p.desc||'').toLowerCase().includes(search.toLowerCase())))

  return { cart, search, setSearch, avNome, setAvNome, avPreco, setAvPreco, discPct, setDiscPct, discVal, setDiscVal, cli, setCli, selectProd, addAvulso, removeCart, cartItems, subtotal, desconto, total, totalPrazo, progPct, stepProds }
}
```

- [ ] **Step 2: Atualizar `pages/index.js`**

Remover:

```js
  const [step, setStep] = useState(0)
  const [cart, setCart] = useState({})
  const [search, setSearch] = useState('')
  const [avNome, setAvNome] = useState('')
  const [avPreco, setAvPreco] = useState('')
  const [discPct, setDiscPct] = useState('')
  const [discVal, setDiscVal] = useState('')
  const [cli, setCli] = useState({ nome:'', tel:'', email:'', obs:'' })
```

Por:

```js
  const [step, setStep] = useState(0)
```

Remover:

```js
  const selectProd = (prodId) => {
    const s=STEPS[step]; const prod=catalog.find(p=>p.id===prodId); if (!prod) return
    setCart(c=>{const nc={...c}; if(nc[s.key]?.prodId===prodId) delete nc[s.key]; else nc[s.key]={prodId,nome:prod.nome,preco:prod.preco,prazo:prod.prazo||prazoPreco(prod.preco),desc:prod.desc,marca:prod.marca,cat:s.key,avulso:false}; return nc}); setSearch('')
  }

  const addAvulso = () => {
    if (!avNome.trim()||!avPreco) { showToast('⚠️ Preencha nome e valor'); return }
    const preco=parseFloat(avPreco); const s=STEPS[step]
    setCart(c=>({...c,[s.key]:{prodId:null,nome:avNome.trim(),preco,prazo:prazoPreco(preco),desc:'',marca:'',cat:s.label,avulso:true}})); setAvNome(''); setAvPreco(''); showToast(`✅ ${avNome} adicionado`)
  }

  const removeCart = (key) => setCart(c=>{const nc={...c};delete nc[key];return nc})
  const cartItems = STEPS.filter(s=>cart[s.key]).map(s=>({...cart[s.key],stepLabel:s.label}))
  const subtotal = cartItems.reduce((a,c)=>a+c.preco,0)
  const subtotalPrazo = cartItems.reduce((a,c)=>a+(c.prazo||prazoPreco(c.preco)),0)
  const desconto = Math.max(parseFloat(discVal)||0,subtotal*(parseFloat(discPct)||0)/100)
  const total = Math.max(0,subtotal-desconto)
  const totalPrazo = Math.max(0,subtotalPrazo-desconto*(1+TAXA_PRAZO))
  const done = STEPS.filter(s=>cart[s.key]).length
  const progPct = Math.round((done/STEPS.length)*100)
  const stepProds = catalog.filter(p=>p.cat===STEPS[step].key&&(p.nome?.toLowerCase().includes(search.toLowerCase())||(p.marca||'').toLowerCase().includes(search.toLowerCase())||(p.desc||'').toLowerCase().includes(search.toLowerCase())))
```

Por:

```js
  const { cart, search, setSearch, avNome, setAvNome, avPreco, setAvPreco, discPct, setDiscPct, discVal, setDiscVal, cli, setCli, selectProd, addAvulso, removeCart, cartItems, subtotal, desconto, total, totalPrazo, progPct, stepProds } = useCart(catalog, step, showToast)
```

Adicionar import:

```js
import { useCart } from '../hooks/useCart'
```

- [ ] **Step 3: Verificar**

Run: `npx next build` → `✓ Compiled successfully`.

No dev server: selecionar produtos em 2-3 passos, adicionar um item avulso, aplicar desconto (%, depois R$), remover um item do resumo, confirmar que subtotal/desconto/total/parcela e a barra de progresso atualizam corretamente.

- [ ] **Step 4: Commit**

```bash
git add hooks/useCart.js pages/index.js
git commit -m "refactor: extract cart state and pricing logic to useCart hook"
```

---

### Task 8: `hooks/usePdfOrcamento.js`

**Files:**
- Create: `hooks/usePdfOrcamento.js`
- Modify: `pages/index.js:136-186`

- [ ] **Step 1: Extrair geração de PDF**

```js
// hooks/usePdfOrcamento.js
import { fmtBRL, fmtDate, pad } from '../lib/format'

export function usePdfOrcamento({ cartItems, cli, desconto, subtotal, total, totalPrazo, showToast }) {
  const exportPDF = async () => {
    if (!cartItems.length) { showToast('Adicione itens ao orcamento'); return }
    if (!window.jspdf) { await new Promise((res,rej)=>{const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';s.onload=res;s.onerror=rej;document.head.appendChild(s)}) }
    const {jsPDF}=window.jspdf; const doc=new jsPDF({unit:'pt',format:'a4'}); const W=595,H=842,M=28
    const rgb=(h)=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]
    const fill=(h)=>{const[r,g,b]=rgb(h);doc.setFillColor(r,g,b)}
    const clr=(h)=>{const[r,g,b]=rgb(h);doc.setTextColor(r,g,b)}
    const strk=(h)=>{const[r,g,b]=rgb(h);doc.setDrawColor(r,g,b)}
    const box=(x,y,w,h)=>doc.rect(x,y,w,h,'F')
    const rbox=(x,y,w,h,r)=>doc.roundedRect(x,y,w,h,r,r,'F')
    const txt=(t,x,y)=>doc.text(String(t),x,y)
    const safe=(s)=>(s||'').replace(/[^\x00-\x7E\xC0-\xFF]/g,'').trim()
    let logoB64=null; try{const res=await fetch('/logo.png');const blob=await res.blob();logoB64=await new Promise(r=>{const rd=new FileReader();rd.onload=e=>r(e.target.result);rd.readAsDataURL(blob)})}catch{}
    fill('#0D0D0D');box(0,0,W,H)
    const HDR_H=110;fill('#1A1A1A');box(0,0,W,HDR_H);fill('#22C55E');box(0,HDR_H-3,W,3)
    if(logoB64)doc.addImage(logoB64,'PNG',M,14,82,82)
    doc.setFont('helvetica','bold');doc.setFontSize(30);clr('#22C55E');let cx=M+100
    for(const ch of 'EASYTECH'){txt(ch,cx,62);cx+=doc.getTextWidth(ch)+3}
    doc.setFont('helvetica','normal');doc.setFontSize(8);clr('#555555');txt('S T O R E',M+100,78)
    const nowDate=new Date();doc.setFontSize(9);clr('#A0A0A0');txt(fmtDate(nowDate),W-M-doc.getTextWidth(fmtDate(nowDate)),22)
    const CLI_Y=HDR_H+4,CLI_H=64;fill('#222222');box(0,CLI_Y,W,CLI_H);fill('#2A2A2A');box(0,CLI_Y,W,1);box(0,CLI_Y+CLI_H-1,W,1)
    doc.setFont('helvetica','normal');doc.setFontSize(7.5);clr('#555555');txt('CLIENTE',M,CLI_Y+18);txt('TELEFONE',W/2,CLI_Y+18)
    doc.setFont('helvetica','bold');doc.setFontSize(13);clr('#F0F0F0');txt(safe(cli.nome)||'CLIENTE',M,CLI_Y+42);txt(safe(cli.tel)||'-',W/2,CLI_Y+42)
    const LBL_Y=CLI_Y+CLI_H+22;doc.setFont('helvetica','bold');doc.setFontSize(10);clr('#22C55E');txt('DESCRICAO DO PRODUTO',M,LBL_Y);fill('#22C55E');box(M,LBL_Y+4,162,1.5)
    const ITEM_ROW_H=36,BOX_H=16+cartItems.length*ITEM_ROW_H+10,BOX_Y=LBL_Y+12
    fill('#1E1E1E');strk('#2A2A2A');doc.setLineWidth(1);doc.roundedRect(M,BOX_Y,W-2*M,BOX_H,5,5,'FD')
    let iy=BOX_Y+24
    cartItems.forEach((item,i)=>{
      doc.setFont('helvetica','bold');doc.setFontSize(8);clr('#22C55E');txt(item.stepLabel.toUpperCase(),M+12,iy-10)
      doc.setFont('helvetica','bold');doc.setFontSize(10);clr('#F0F0F0');txt(safe(item.nome)+(item.marca?' - '+safe(item.marca):''),M+12,iy)
      const prazo=item.prazo||fmtBRL===fmtBRL&&item.prazo;clr('#22C55E');doc.setFontSize(10)
      const pStr=fmtBRL(item.preco);txt(pStr,W-M-12-doc.getTextWidth(pStr),iy)
      clr('#A0A0A0');doc.setFont('helvetica','normal');doc.setFontSize(8);const iStr='12x '+fmtBRL((item.prazo||item.preco*1.1)/12);txt(iStr,W-M-12-doc.getTextWidth(iStr),iy+13)
      if(i<cartItems.length-1){fill('#2A2A2A');box(M+12,iy+20,W-2*M-24,0.5)};iy+=ITEM_ROW_H
    })
    let totY=BOX_Y+BOX_H+16
    if(desconto>0){doc.setFont('helvetica','normal');doc.setFontSize(9);clr('#A0A0A0');txt('Subtotal',M,totY);txt(fmtBRL(subtotal),W-M-doc.getTextWidth(fmtBRL(subtotal)),totY);totY+=16;clr('#22C55E');txt('Desconto',M,totY);const dStr='- '+fmtBRL(desconto);txt(dStr,W-M-doc.getTextWidth(dStr),totY);totY+=16}
    doc.setFont('helvetica','normal');doc.setFontSize(9);clr('#A0A0A0');const instTotal='ou 12x de '+fmtBRL(totalPrazo/12)+' no cartao de credito (total '+fmtBRL(totalPrazo)+')';txt(instTotal,W/2-doc.getTextWidth(instTotal)/2,totY+14)
    if(cli.obs){clr('#555555');doc.setFontSize(8);txt('Obs: '+safe(cli.obs),M,totY+28)}
    const VAL_Y=totY+24,VAL_H=54;fill('#22C55E');rbox(M,VAL_Y,W-2*M,VAL_H,27)
    doc.setFont('helvetica','bold');doc.setFontSize(11);clr('#000000');txt('VALOR A VISTA',M+26,VAL_Y+VAL_H/2+4);doc.setFontSize(18);const vs=fmtBRL(total);txt(vs,W-M-doc.getTextWidth(vs)-26,VAL_Y+VAL_H/2+6)
    const FTR_H=72,FTR_Y=H-FTR_H;fill('#1A1A1A');box(0,FTR_Y,W,FTR_H);fill('#22C55E');box(0,FTR_Y,W,2)
    if(logoB64)doc.addImage(logoB64,'PNG',M,FTR_Y+12,44,44)
    doc.setFont('helvetica','bold');doc.setFontSize(9);clr('#F0F0F0');txt('EASYTECH STORE',M+54,FTR_Y+26)
    doc.setFontSize(8);clr('#22C55E');txt('INSTAGRAM: @EASYTECHSTORERS',M+54,FTR_Y+38);txt('WHATSAPP: (54) 99137-0566',M+54,FTR_Y+49);txt('WWW.EASYTECHSTORE.COM.BR',M+54,FTR_Y+60)
    const validDate=new Date(nowDate);validDate.setDate(validDate.getDate()+7)
    doc.setFont('helvetica','normal');doc.setFontSize(8);clr('#A0A0A0');const vLabel='VALIDADE DO ORCAMENTO: '+fmtDate(validDate);txt(vLabel,W-M-doc.getTextWidth(vLabel),FTR_Y+36)
    const numOrcPDF='ORC-'+nowDate.getFullYear()+pad(nowDate.getMonth()+1)+pad(nowDate.getDate())+'-'+String(Math.floor(Math.random()*1000)).padStart(3,'0')
    clr('#555555');doc.setFontSize(7);txt(numOrcPDF,W-M-doc.getTextWidth(numOrcPDF),FTR_Y+48)
    doc.save('Orcamento_EasyTech_'+(cli.nome?cli.nome.replace(/\s+/g,'_'):'cliente')+'.pdf');showToast('PDF gerado!')
  }
  return { exportPDF }
}
```

**Atenção:** a linha do item individual usa `prazoPreco` no original (`item.prazo||prazoPreco(item.preco)`) — mantenha esse import e essa chamada exatamente como no arquivo atual em vez da variação mostrada acima; copie a linha 166-168 originais literalmente:

```js
      const prazo=item.prazo||prazoPreco(item.preco);clr('#22C55E');doc.setFontSize(10)
      const pStr=fmtBRL(item.preco);txt(pStr,W-M-12-doc.getTextWidth(pStr),iy)
      clr('#A0A0A0');doc.setFont('helvetica','normal');doc.setFontSize(8);const iStr='12x '+fmtBRL(prazo/12);txt(iStr,W-M-12-doc.getTextWidth(iStr),iy+13)
```

e adicione `prazoPreco` ao import de `../lib/format` no topo do hook.

- [ ] **Step 2: Atualizar `pages/index.js`**

Remover a função `exportPDF` inteira (linhas 136-186).

Adicionar, junto às outras chamadas de hook:

```js
  const { exportPDF } = usePdfOrcamento({ cartItems, cli, desconto, subtotal, total, totalPrazo, showToast })
```

Adicionar import:

```js
import { usePdfOrcamento } from '../hooks/usePdfOrcamento'
```

- [ ] **Step 3: Verificar**

Run: `npx next build` → `✓ Compiled successfully`.

No dev server: adicionar pelo menos 1 item ao orçamento, preencher nome do cliente, clicar "📄 Gerar PDF", confirmar toast "PDF gerado!" e que o PDF baixado contém o texto "no cartão de crédito" (o texto que corrigimos antes desta refatoração) na linha de parcelamento total.

- [ ] **Step 4: Commit**

```bash
git add hooks/usePdfOrcamento.js pages/index.js
git commit -m "refactor: extract PDF generation to usePdfOrcamento hook"
```

---

### Task 9: `components/builder/ProductCard.js`

**Files:**
- Create: `components/builder/ProductCard.js`
- Modify: `pages/index.js:257-267`

- [ ] **Step 1: Extrair card de produto**

```jsx
// components/builder/ProductCard.js
import CatIcon from '../CatIcon'
import { fmtBRL, prazoPreco } from '../../lib/format'

export default function ProductCard({ product, selected, onSelect }) {
  const out = product.stock!==undefined && product.stock<=0
  return (
    <div onClick={()=>!out&&onSelect(product.id)} style={{background:selected?'var(--green-dark)':'var(--surface)',border:`1px solid ${selected?'var(--green)':'var(--border)'}`,borderRadius:'var(--radius-lg)',padding:14,cursor:out?'not-allowed':'pointer',opacity:out?.4:1,position:'relative',transition:'all .2s'}}>
      {selected&&<div style={{position:'absolute',top:10,right:10,background:'var(--green)',color:'#000',borderRadius:'50%',width:20,height:20,display:'flex',alignItems:'center',justifyContent:'center',fontSize:11,fontWeight:800}}>✓</div>}
      <CatIcon cat={product.cat} size={28} style={{display:'block',marginBottom:8}}/>
      {product.marca&&<div style={{fontSize:10,fontWeight:700,textTransform:'uppercase',letterSpacing:.8,color:'var(--text3)',marginBottom:4}}>{product.marca}</div>}
      <div style={{fontSize:13,fontWeight:600,lineHeight:1.3,marginBottom:4}}>{product.nome}</div>
      {product.desc&&<div style={{fontSize:11,color:'var(--text3)',marginBottom:8,lineHeight:1.4}}>{product.desc}</div>}
      <div style={{fontFamily:'DM Mono,monospace',fontSize:13,fontWeight:600,color:'var(--green)'}}>{fmtBRL(product.preco)} <span style={{fontSize:10,color:'var(--text3)',fontWeight:400}}>à vista</span></div>
      <div style={{fontSize:10,color:'var(--text3)',marginTop:2}}>ou 12x de {fmtBRL((product.prazo||prazoPreco(product.preco))/12)}</div>
      {product.stock!==undefined&&<div style={{fontSize:10,marginTop:4,fontWeight:700,color:product.stock<=0?'var(--red)':product.stock<=3?'var(--amber)':'var(--text3)'}}>{product.stock<=0?'⚠️ Sem estoque':product.stock<=3?`⚡ ${product.stock} un.`:`✓ ${product.stock} un.`}</div>}
    </div>
  )
}
```

- [ ] **Step 2: Atualizar `pages/index.js`**

Substituir:

```jsx
              <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(190px,1fr))',gap:12,marginBottom:24}}>
                {stepProds.map(p=>{const isSel=cart[STEPS[step].key]?.prodId===p.id,out=p.stock!==undefined&&p.stock<=0;return(
                  <div key={p.id} onClick={()=>!out&&selectProd(p.id)} style={{background:isSel?'var(--green-dark)':'var(--surface)',border:`1px solid ${isSel?'var(--green)':'var(--border)'}`,borderRadius:'var(--radius-lg)',padding:14,cursor:out?'not-allowed':'pointer',opacity:out?.4:1,position:'relative',transition:'all .2s'}}>
                    {isSel&&<div style={{position:'absolute',top:10,right:10,background:'var(--green)',color:'#000',borderRadius:'50%',width:20,height:20,display:'flex',alignItems:'center',justifyContent:'center',fontSize:11,fontWeight:800}}>✓</div>}
                    <CatIcon cat={p.cat} size={28} style={{display:'block',marginBottom:8}}/>
                    {p.marca&&<div style={{fontSize:10,fontWeight:700,textTransform:'uppercase',letterSpacing:.8,color:'var(--text3)',marginBottom:4}}>{p.marca}</div>}
                    <div style={{fontSize:13,fontWeight:600,lineHeight:1.3,marginBottom:4}}>{p.nome}</div>
                    {p.desc&&<div style={{fontSize:11,color:'var(--text3)',marginBottom:8,lineHeight:1.4}}>{p.desc}</div>}
                    <div style={{fontFamily:'DM Mono,monospace',fontSize:13,fontWeight:600,color:'var(--green)'}}>{fmtBRL(p.preco)} <span style={{fontSize:10,color:'var(--text3)',fontWeight:400}}>à vista</span></div>
                    <div style={{fontSize:10,color:'var(--text3)',marginTop:2}}>ou 12x de {fmtBRL((p.prazo||prazoPreco(p.preco))/12)}</div>
                    {p.stock!==undefined&&<div style={{fontSize:10,marginTop:4,fontWeight:700,color:p.stock<=0?'var(--red)':p.stock<=3?'var(--amber)':'var(--text3)'}}>{p.stock<=0?'⚠️ Sem estoque':p.stock<=3?`⚡ ${p.stock} un.`:`✓ ${p.stock} un.`}</div>}
                  </div>
                )})}
              </div>
```

Por:

```jsx
              <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(190px,1fr))',gap:12,marginBottom:24}}>
                {stepProds.map(p=>(
                  <ProductCard key={p.id} product={p} selected={cart[STEPS[step].key]?.prodId===p.id} onSelect={selectProd} />
                ))}
              </div>
```

Adicionar import:

```js
import ProductCard from '../components/builder/ProductCard'
```

- [ ] **Step 3: Verificar**

Run: `npx next build` → `✓ Compiled successfully`.

No dev server: comparar visualmente o grid de produtos de um passo com produtos cadastrados (mesmo layout, preços, selo de selecionado, aviso de estoque), clicar para selecionar/desselecionar um produto.

- [ ] **Step 4: Commit**

```bash
git add components/builder/ProductCard.js pages/index.js
git commit -m "refactor: extract ProductCard component"
```

---

### Task 10: `components/builder/ItemAvulsoForm.js`

**Files:**
- Create: `components/builder/ItemAvulsoForm.js`
- Modify: `pages/index.js:271-278`

- [ ] **Step 1: Extrair form de item avulso**

```jsx
// components/builder/ItemAvulsoForm.js
const inpStyle={width:'100%',padding:'9px 12px',background:'var(--surface2)',border:'1px solid var(--border2)',borderRadius:'var(--radius)',fontSize:13,color:'var(--text)',outline:'none'}

export default function ItemAvulsoForm({ nome, preco, onNomeChange, onPrecoChange, onAdd }) {
  return (
    <div style={{border:'1px dashed var(--border2)',borderRadius:'var(--radius-lg)',padding:18,marginTop:4}}>
      <div style={{fontSize:11,fontWeight:700,textTransform:'uppercase',letterSpacing:.6,color:'var(--text3)',marginBottom:12}}>✏️ Item fora do catálogo</div>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10,marginBottom:10}}>
        <div><label style={{display:'block',fontSize:11,fontWeight:700,color:'var(--text3)',textTransform:'uppercase',letterSpacing:.5,marginBottom:5}}>Descrição</label><input value={nome} onChange={e=>onNomeChange(e.target.value)} placeholder="Nome do produto" style={inpStyle}/></div>
        <div><label style={{display:'block',fontSize:11,fontWeight:700,color:'var(--text3)',textTransform:'uppercase',letterSpacing:.5,marginBottom:5}}>Valor à vista (R$)</label><input type="number" value={preco} onChange={e=>onPrecoChange(e.target.value)} placeholder="0,00" style={inpStyle}/></div>
      </div>
      <button onClick={onAdd} style={{background:'transparent',border:'1px solid var(--border2)',borderRadius:'var(--radius)',color:'var(--text2)',fontSize:13,fontWeight:600,padding:'9px 18px',cursor:'pointer'}}>➕ Adicionar avulso</button>
    </div>
  )
}
```

- [ ] **Step 2: Atualizar `pages/index.js`**

Substituir:

```jsx
            <div style={{border:'1px dashed var(--border2)',borderRadius:'var(--radius-lg)',padding:18,marginTop:4}}>
              <div style={{fontSize:11,fontWeight:700,textTransform:'uppercase',letterSpacing:.6,color:'var(--text3)',marginBottom:12}}>✏️ Item fora do catálogo</div>
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10,marginBottom:10}}>
                <div><label style={{display:'block',fontSize:11,fontWeight:700,color:'var(--text3)',textTransform:'uppercase',letterSpacing:.5,marginBottom:5}}>Descrição</label><input value={avNome} onChange={e=>setAvNome(e.target.value)} placeholder="Nome do produto" style={inpStyle}/></div>
                <div><label style={{display:'block',fontSize:11,fontWeight:700,color:'var(--text3)',textTransform:'uppercase',letterSpacing:.5,marginBottom:5}}>Valor à vista (R$)</label><input type="number" value={avPreco} onChange={e=>setAvPreco(e.target.value)} placeholder="0,00" style={inpStyle}/></div>
              </div>
              <button onClick={addAvulso} style={{background:'transparent',border:'1px solid var(--border2)',borderRadius:'var(--radius)',color:'var(--text2)',fontSize:13,fontWeight:600,padding:'9px 18px',cursor:'pointer'}}>➕ Adicionar avulso</button>
            </div>
```

Por:

```jsx
            <ItemAvulsoForm nome={avNome} preco={avPreco} onNomeChange={setAvNome} onPrecoChange={setAvPreco} onAdd={addAvulso} />
```

Adicionar import:

```js
import ItemAvulsoForm from '../components/builder/ItemAvulsoForm'
```

- [ ] **Step 3: Verificar**

Run: `npx next build` → `✓ Compiled successfully`.

No dev server: preencher e clicar "➕ Adicionar avulso", confirmar toast e que o item aparece no resumo; tentar submeter vazio e confirmar o toast de aviso.

- [ ] **Step 4: Commit**

```bash
git add components/builder/ItemAvulsoForm.js pages/index.js
git commit -m "refactor: extract ItemAvulsoForm component"
```

---

### Task 11: `components/builder/BuilderSidebar.js`

**Files:**
- Create: `components/builder/BuilderSidebar.js`
- Modify: `pages/index.js:221-237`

- [ ] **Step 1: Extrair sidebar de passos**

```jsx
// components/builder/BuilderSidebar.js
import CatIcon from '../CatIcon'

export default function BuilderSidebar({ steps, currentStep, cart, progPct, onStepClick }) {
  return (
    <aside style={{background:'var(--surface)',borderRight:'1px solid var(--border)',position:'sticky',top:60,height:'calc(100vh - 60px)',overflowY:'auto'}}>
      <div style={{padding:'14px 18px',borderBottom:'1px solid var(--border)',marginBottom:8}}>
        <div style={{display:'flex',justifyContent:'space-between',fontSize:11,color:'var(--text3)',marginBottom:6}}><span>Progresso</span><span style={{color:'var(--green)',fontWeight:600}}>{progPct}%</span></div>
        <div style={{height:4,background:'var(--surface3)',borderRadius:2,overflow:'hidden'}}><div style={{height:'100%',width:`${progPct}%`,background:'var(--green)',borderRadius:2,transition:'width .4s'}}/></div>
      </div>
      <div style={{fontSize:10,fontWeight:700,textTransform:'uppercase',letterSpacing:1,color:'var(--text3)',padding:'0 18px 10px'}}>Componentes</div>
      {steps.map((s,i)=>{const isActive=i===currentStep,isDone=!!cart[s.key];return(
        <div key={s.key} onClick={()=>onStepClick(i)} style={{display:'flex',alignItems:'center',gap:12,padding:'10px 18px',cursor:'pointer',borderLeft:`3px solid ${isActive?'var(--green)':'transparent'}`,background:isActive?'var(--green-dark)':isDone?'rgba(34,197,94,.04)':'transparent'}}>
          <div style={{width:26,height:26,borderRadius:'50%',border:`2px solid ${isActive?'var(--green)':isDone?'var(--green-dim)':'var(--border2)'}`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:11,fontWeight:700,flexShrink:0,color:isActive?'#000':isDone?'var(--green)':'var(--text3)',background:isActive?'var(--green)':isDone?'var(--green-dark)':'transparent'}}>{isDone&&!isActive?'✓':i+1}</div>
          <div style={{flex:1,minWidth:0}}>
            <div style={{fontSize:12,fontWeight:600,color:isActive?'var(--green)':isDone?'var(--text)':'var(--text2)',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis',display:'flex',alignItems:'center',gap:6}}><CatIcon cat={s.key} size={14}/>{s.label}{!s.required&&<span style={{fontSize:9,opacity:.4}}>opc.</span>}</div>
            {cart[s.key]&&<div style={{fontSize:10,color:'var(--green)',opacity:.8,whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis',marginTop:1}}>{cart[s.key].nome.slice(0,22)}{cart[s.key].nome.length>22&&'…'}</div>}
          </div>
          {isDone&&<span style={{color:'var(--green)',fontSize:12}}>✓</span>}
        </div>
      )})}
    </aside>
  )
}
```

- [ ] **Step 2: Atualizar `pages/index.js`**

Substituir todo o bloco `<aside>...</aside>` da sidebar de progresso/passos (o primeiro `<aside>` dentro do grid do builder) por:

```jsx
          <BuilderSidebar steps={STEPS} currentStep={step} cart={cart} progPct={progPct} onStepClick={(i)=>{setStep(i);setSearch('')}} />
```

Adicionar import:

```js
import BuilderSidebar from '../components/builder/BuilderSidebar'
```

- [ ] **Step 3: Verificar**

Run: `npx next build` → `✓ Compiled successfully`.

No dev server: clicar em diferentes passos na sidebar, confirmar que o passo ativo, os concluídos (✓ verde) e a barra de progresso continuam corretos.

- [ ] **Step 4: Commit**

```bash
git add components/builder/BuilderSidebar.js pages/index.js
git commit -m "refactor: extract BuilderSidebar component"
```

---

### Task 12: `components/builder/BuilderStep.js`

**Files:**
- Create: `components/builder/BuilderStep.js`
- Modify: `pages/index.js:239-284`

Este componente compõe `ProductCard` e `ItemAvulsoForm` internamente e também assume a navegação "Anterior/Próximo" — a spec não nomeou um componente separado para a navegação, e ela está fortemente acoplada à troca de passo, então fica aqui.

- [ ] **Step 1: Extrair painel do passo atual**

```jsx
// components/builder/BuilderStep.js
import CatIcon from '../CatIcon'
import ProductCard from './ProductCard'
import ItemAvulsoForm from './ItemAvulsoForm'

const inpStyle={width:'100%',padding:'9px 12px',background:'var(--surface2)',border:'1px solid var(--border2)',borderRadius:'var(--radius)',fontSize:13,color:'var(--text)',outline:'none'}

export default function BuilderStep({
  stepIndex, stepsLength, stepMeta, search, onSearchChange,
  products, selectedProdId, onSelectProduct, onGoToCatalog,
  avNome, avPreco, onAvNomeChange, onAvPrecoChange, onAddAvulso,
  onPrev, onNext, onFinish,
}) {
  return (
    <main style={{padding:28,overflowY:'auto'}}>
      <div style={{marginBottom:22}}>
        <div style={{fontSize:11,fontWeight:700,textTransform:'uppercase',letterSpacing:1,color:'var(--green)',marginBottom:6}}>Passo {stepIndex+1} de {stepsLength}</div>
        <div style={{fontSize:24,fontWeight:800,letterSpacing:'-.5px'}}>{stepMeta.label}</div>
        <div style={{fontSize:13,color:'var(--text2)',marginTop:6}}>{stepMeta.sub}</div>
      </div>
      <div style={{position:'relative',marginBottom:16}}>
        <span style={{position:'absolute',left:12,top:'50%',transform:'translateY(-50%)',color:'var(--text3)',pointerEvents:'none'}}>🔎</span>
        <input value={search} onChange={e=>onSearchChange(e.target.value)} placeholder="Buscar produto…" style={{...inpStyle,paddingLeft:36}} onFocus={e=>e.target.style.borderColor='var(--green)'} onBlur={e=>e.target.style.borderColor='var(--border2)'}/>
      </div>
      {!products.length?(
        <div style={{textAlign:'center',padding:'48px 24px',color:'var(--text3)',border:'1px dashed var(--border2)',borderRadius:'var(--radius-lg)'}}>
          <CatIcon cat={stepMeta.key} size={36} style={{display:'block',margin:'0 auto 10px'}}/>
          <div style={{fontSize:14,marginBottom:8}}>Nenhum <strong>{stepMeta.label}</strong> no catálogo</div>
          <div style={{fontSize:12}}><span style={{color:'var(--green)',cursor:'pointer'}} onClick={onGoToCatalog}>Cadastre no Catálogo</span> ou adicione avulso abaixo.</div>
        </div>
      ):(
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(190px,1fr))',gap:12,marginBottom:24}}>
          {products.map(p=>(
            <ProductCard key={p.id} product={p} selected={selectedProdId===p.id} onSelect={onSelectProduct} />
          ))}
        </div>
      )}
      <ItemAvulsoForm nome={avNome} preco={avPreco} onNomeChange={onAvNomeChange} onPrecoChange={onAvPrecoChange} onAdd={onAddAvulso} />
      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginTop:24,paddingTop:18,borderTop:'1px solid var(--border)'}}>
        <button onClick={onPrev} disabled={stepIndex===0} style={{padding:'9px 18px',border:'1px solid var(--border2)',borderRadius:'var(--radius)',background:'transparent',color:'var(--text2)',fontSize:13,fontWeight:600,cursor:stepIndex===0?'not-allowed':'pointer',opacity:stepIndex===0?.3:1}}>← Anterior</button>
        <span style={{fontSize:12,color:'var(--text3)'}}>{stepMeta.required?'⚠️ Obrigatório':'Opcional — pode pular'}</span>
        <button onClick={stepIndex<stepsLength-1?onNext:onFinish} style={{padding:'9px 22px',border:'none',borderRadius:'var(--radius)',background:'var(--green)',color:'#000',fontSize:13,fontWeight:700,cursor:'pointer'}}>{stepIndex===stepsLength-1?'✅ Finalizar':'Próximo →'}</button>
      </div>
    </main>
  )
}
```

- [ ] **Step 2: Atualizar `pages/index.js`**

Substituir todo o bloco `<main>...</main>` (título do passo, busca, grid, `ItemAvulsoForm`, navegação) por:

```jsx
          <BuilderStep
            stepIndex={step}
            stepsLength={STEPS.length}
            stepMeta={STEPS[step]}
            search={search}
            onSearchChange={setSearch}
            products={stepProds}
            selectedProdId={cart[STEPS[step].key]?.prodId}
            onSelectProduct={selectProd}
            onGoToCatalog={()=>setTab('catalog')}
            avNome={avNome}
            avPreco={avPreco}
            onAvNomeChange={setAvNome}
            onAvPrecoChange={setAvPreco}
            onAddAvulso={addAvulso}
            onPrev={()=>{if(step>0){setStep(s=>s-1);setSearch('')}}}
            onNext={()=>{if(step<STEPS.length-1){setStep(s=>s+1);setSearch('')}}}
            onFinish={()=>showToast('🎉 Configuração concluída!')}
          />
```

Remover os imports/usos de `ItemAvulsoForm` e `ProductCard` de `pages/index.js` se não forem mais usados diretamente ali (`grep -n "ItemAvulsoForm\|ProductCard" pages/index.js` para confirmar).

Adicionar import:

```js
import BuilderStep from '../components/builder/BuilderStep'
```

- [ ] **Step 3: Verificar**

Run: `npx next build` → `✓ Compiled successfully`.

No dev server: percorrer os 13 passos com "Próximo →"/"← Anterior", buscar um produto pelo nome, selecionar produto, adicionar avulso, e no último passo confirmar o toast "🎉 Configuração concluída!" ao clicar "✅ Finalizar".

- [ ] **Step 4: Commit**

```bash
git add components/builder/BuilderStep.js pages/index.js
git commit -m "refactor: extract BuilderStep component"
```

---

### Task 13: `components/orcamento/ResumoOrcamento.js`

**Files:**
- Create: `components/orcamento/ResumoOrcamento.js`
- Modify: `pages/index.js:286-329`

- [ ] **Step 1: Extrair painel de resumo**

```jsx
// components/orcamento/ResumoOrcamento.js
import CatIcon from '../CatIcon'
import { fmtBRL, prazoPreco } from '../../lib/format'
import { STEPS } from '../../lib/constants'

const btnGreen={background:'var(--green)',border:'none',borderRadius:'var(--radius)',color:'#000',fontSize:13,fontWeight:700,padding:'10px',cursor:'pointer'}

export default function ResumoOrcamento({
  cartItems, subtotal, desconto, total, totalPrazo,
  discPct, onDiscPctChange, discVal, onDiscValChange,
  cli, onCliChange, onRemoveItem, onGerarPdf,
}) {
  return (
    <aside style={{background:'var(--surface)',borderLeft:'1px solid var(--border)',position:'sticky',top:60,height:'calc(100vh - 60px)',display:'flex',flexDirection:'column',overflow:'hidden'}}>
      <div style={{padding:16,borderBottom:'1px solid var(--border)',flexShrink:0}}>
        <div style={{fontWeight:800,fontSize:14,display:'flex',alignItems:'center',justifyContent:'space-between'}}>Resumo <span style={{fontSize:12,fontWeight:500,color:'var(--text3)'}}>{cartItems.length} itens</span></div>
        <div style={{fontSize:11,color:'var(--text3)',marginTop:2}}>Itens do orçamento</div>
      </div>
      <div style={{flex:1,overflowY:'auto'}}>
        {!cartItems.length?<div style={{padding:'40px 16px',textAlign:'center',color:'var(--text3)',fontSize:13}}>Selecione componentes para montar o orçamento.</div>
        :cartItems.map(item=>{
          return(
            <div key={item.cat} style={{display:'flex',alignItems:'flex-start',gap:10,padding:'9px 14px',borderBottom:'1px solid var(--border)'}}>
              <div style={{flex:1,minWidth:0}}>
                <div style={{fontSize:10,fontWeight:700,textTransform:'uppercase',color:'var(--green)',marginBottom:1,display:'flex',alignItems:'center',gap:4}}><CatIcon cat={item.cat} size={12}/>{item.stepLabel}</div>
                <div style={{fontSize:12,fontWeight:600,lineHeight:1.3}}>{item.nome}{item.avulso&&<em style={{fontSize:10,opacity:.5}}> avulso</em>}</div>
              </div>
              <div style={{textAlign:'right',flexShrink:0}}>
                <div style={{fontFamily:'DM Mono,monospace',fontSize:12,color:'var(--text2)'}}>{fmtBRL(item.preco)}</div>
                <div style={{fontSize:10,color:'var(--amber)'}}>{fmtBRL((item.prazo||prazoPreco(item.preco))/12)}/x</div>
              </div>
              <button onClick={()=>onRemoveItem(item.cat)} style={{background:'none',border:'none',cursor:'pointer',color:'var(--text3)',fontSize:13,padding:2,lineHeight:1}}>✕</button>
            </div>
          )
        })}
      </div>
      <div style={{borderTop:'1px solid var(--border2)',padding:14,flexShrink:0}}>
        <div style={{display:'flex',gap:6,alignItems:'center',marginBottom:12}}>
          <span style={{fontSize:11,color:'var(--text3)',fontWeight:600}}>Desc.%</span>
          <input type="number" value={discPct} onChange={e=>onDiscPctChange(e.target.value)} placeholder="0" style={{width:60,background:'var(--surface2)',border:'1px solid var(--border2)',borderRadius:7,padding:'5px 8px',fontFamily:'DM Mono,monospace',fontSize:12,color:'var(--text)',outline:'none'}}/>
          <span style={{fontSize:11,color:'var(--text3)',fontWeight:600}}>R$</span>
          <input type="number" value={discVal} onChange={e=>onDiscValChange(e.target.value)} placeholder="0" style={{width:70,background:'var(--surface2)',border:'1px solid var(--border2)',borderRadius:7,padding:'5px 8px',fontFamily:'DM Mono,monospace',fontSize:12,color:'var(--text)',outline:'none'}}/>
        </div>
        {cartItems.length>0&&<>
          <div style={{display:'flex',justifyContent:'space-between',fontSize:12,color:'var(--text2)',marginBottom:4}}><span>Subtotal</span><span style={{fontFamily:'DM Mono,monospace'}}>{fmtBRL(subtotal)}</span></div>
          {desconto>0&&<div style={{display:'flex',justifyContent:'space-between',fontSize:12,color:'var(--green)',marginBottom:4}}><span>Desconto</span><span style={{fontFamily:'DM Mono,monospace'}}>− {fmtBRL(desconto)}</span></div>}
          <div style={{display:'flex',justifyContent:'space-between',fontSize:16,fontWeight:700,marginTop:10,paddingTop:10,borderTop:'1px solid var(--border)'}}><span>Total à vista</span><span style={{fontFamily:'DM Mono,monospace',color:'var(--green)'}}>{fmtBRL(total)}</span></div>
          <div style={{fontSize:11,color:'var(--amber)',textAlign:'right',marginTop:4,fontStyle:'italic'}}>ou 12x de {fmtBRL(totalPrazo/12)} no cartão de crédito (total {fmtBRL(totalPrazo)})</div>
        </>}
        <div style={{display:'flex',flexDirection:'column',gap:7,margin:'12px 0'}}>
          {[['nome','👤 Nome do cliente'],['tel','📱 WhatsApp'],['email','✉️ E-mail']].map(([k,ph])=>(
            <input key={k} placeholder={ph} value={cli[k]} onChange={e=>onCliChange(k,e.target.value)} style={{width:'100%',background:'var(--surface2)',border:'1px solid var(--border2)',borderRadius:7,padding:'7px 10px',fontSize:12,color:'var(--text)',outline:'none'}}/>
          ))}
          <textarea placeholder="📝 Observações…" value={cli.obs} onChange={e=>onCliChange('obs',e.target.value)} style={{width:'100%',background:'var(--surface2)',border:'1px solid var(--border2)',borderRadius:7,padding:'7px 10px',fontSize:12,color:'var(--text)',outline:'none',resize:'vertical',minHeight:48}}/>
        </div>
        <button onClick={onGerarPdf} style={{...btnGreen,width:'100%'}}>📄 Gerar PDF</button>
        <div style={{fontSize:10,color:'var(--text3)',textAlign:'center',marginTop:6}}>Validade: 7 dias</div>
      </div>
    </aside>
  )
}
```

`STEPS` não é usado no corpo final (o `.find` original foi supérfluo — `item.stepLabel` já vem pronto do `useCart`), então remova o import de `STEPS` deste arquivo se não sobrar nenhum uso.

- [ ] **Step 2: Atualizar `pages/index.js`**

Substituir todo o segundo `<aside>...</aside>` (painel de resumo) por:

```jsx
          <ResumoOrcamento
            cartItems={cartItems}
            subtotal={subtotal}
            desconto={desconto}
            total={total}
            totalPrazo={totalPrazo}
            discPct={discPct}
            onDiscPctChange={setDiscPct}
            discVal={discVal}
            onDiscValChange={setDiscVal}
            cli={cli}
            onCliChange={(k,v)=>setCli(c=>({...c,[k]:v}))}
            onRemoveItem={removeCart}
            onGerarPdf={exportPDF}
          />
```

Adicionar import:

```js
import ResumoOrcamento from '../components/orcamento/ResumoOrcamento'
```

- [ ] **Step 3: Verificar**

Run: `npx next build` → `✓ Compiled successfully`.

No dev server: conferir lista de itens, remover um item, aplicar desconto, preencher dados do cliente, gerar PDF — tudo deve se comportar exatamente como antes da extração.

- [ ] **Step 4: Commit**

```bash
git add components/orcamento/ResumoOrcamento.js pages/index.js
git commit -m "refactor: extract ResumoOrcamento component"
```

---

### Task 14: `components/catalog/ProductForm.js`

**Files:**
- Create: `components/catalog/ProductForm.js`
- Modify: `pages/index.js:342-362,421-437`

Componente reutilizável nos dois usos (cadastro e edição). Renderiza só os campos — cabeçalho e botões de ação continuam em cada usuário do componente.

- [ ] **Step 1: Extrair campos do formulário de produto**

```jsx
// components/catalog/ProductForm.js
import { CATEGORIES } from '../../lib/constants'
import { fmtBRL, prazoPreco } from '../../lib/format'

const inpStyle={width:'100%',padding:'9px 12px',background:'var(--surface2)',border:'1px solid var(--border2)',borderRadius:'var(--radius)',fontSize:13,color:'var(--text)',outline:'none'}

export default function ProductForm({ values, onChange }) {
  return (
    <>
      <div style={{marginBottom:13}}>
        <label style={{display:'block',fontSize:11,fontWeight:700,color:'var(--text3)',textTransform:'uppercase',letterSpacing:.5,marginBottom:5}}>Categoria</label>
        <select value={values.cat} onChange={e=>onChange('cat',e.target.value)} style={inpStyle}>
          {Object.entries(CATEGORIES).map(([grp,cats])=>(<optgroup key={grp} label={grp}>{cats.map(c=><option key={c} value={c}>{c}</option>)}</optgroup>))}
        </select>
      </div>
      <div style={{marginBottom:13}}>
        <label style={{display:'block',fontSize:11,fontWeight:700,color:'var(--text3)',textTransform:'uppercase',letterSpacing:.5,marginBottom:5}}>Nome *</label>
        <input value={values.nome} onChange={e=>onChange('nome',e.target.value)} placeholder="Ex: RTX 5060 8GB" style={inpStyle}/>
      </div>
      {[['marca','Marca','Ex: NVIDIA, ASUS…'],['desc','Especificações','Ex: 8GB GDDR7…']].map(([k,lbl,ph])=>(
        <div key={k} style={{marginBottom:13}}>
          <label style={{display:'block',fontSize:11,fontWeight:700,color:'var(--text3)',textTransform:'uppercase',letterSpacing:.5,marginBottom:5}}>{lbl}</label>
          <input value={values[k]} onChange={e=>onChange(k,e.target.value)} placeholder={ph} style={inpStyle}/>
        </div>
      ))}
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:8,marginBottom:13}}>
        {[['stock','Estoque','1'],['custo','Custo (R$)','0,00'],['preco','À Vista (R$) *','0,00']].map(([k,lbl,ph])=>(
          <div key={k}><label style={{display:'block',fontSize:10,fontWeight:700,color:'var(--text3)',textTransform:'uppercase',letterSpacing:.4,marginBottom:5}}>{lbl}</label><input type="number" value={values[k]} onChange={e=>onChange(k,e.target.value)} placeholder={ph} style={{...inpStyle,padding:'9px 10px'}}/></div>
        ))}
      </div>
      {values.preco&&<div style={{fontSize:11,color:'var(--green)',marginBottom:12,padding:'8px 12px',background:'var(--green-dark)',borderRadius:7}}>À vista: <strong>{fmtBRL(parseFloat(values.preco)||0)}</strong> · 12x de <strong>{fmtBRL(prazoPreco(parseFloat(values.preco)||0)/12)}</strong> (+10%)</div>}
    </>
  )
}
```

- [ ] **Step 2: Atualizar `pages/index.js` — painel de cadastro**

Substituir:

```jsx
            <div style={{padding:20}}>
              <div style={{marginBottom:13}}>
                <label style={{display:'block',fontSize:11,fontWeight:700,color:'var(--text3)',textTransform:'uppercase',letterSpacing:.5,marginBottom:5}}>Categoria</label>
                <select value={form.cat} onChange={e=>setForm(f=>({...f,cat:e.target.value}))} style={inpStyle}>
                  {Object.entries(CATEGORIES).map(([grp,cats])=>(<optgroup key={grp} label={grp}>{cats.map(c=><option key={c} value={c}>{c}</option>)}</optgroup>))}
                </select>
              </div>
              <div style={{marginBottom:13}}>
                <label style={{display:'block',fontSize:11,fontWeight:700,color:'var(--text3)',textTransform:'uppercase',letterSpacing:.5,marginBottom:5}}>Nome *</label>
                <input value={form.nome} onChange={e=>setForm(f=>({...f,nome:e.target.value}))} placeholder="Ex: RTX 5060 8GB" style={inpStyle}/>
              </div>
              {[['marca','Marca','Ex: NVIDIA, ASUS…'],['desc','Especificações','Ex: 8GB GDDR7…']].map(([k,lbl,ph])=>(
                <div key={k} style={{marginBottom:13}}>
                  <label style={{display:'block',fontSize:11,fontWeight:700,color:'var(--text3)',textTransform:'uppercase',letterSpacing:.5,marginBottom:5}}>{lbl}</label>
                  <input value={form[k]} onChange={e=>setForm(f=>({...f,[k]:e.target.value}))} placeholder={ph} style={inpStyle}/>
                </div>
              ))}
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:8,marginBottom:13}}>
                {[['stock','Estoque','1'],['custo','Custo (R$)','0,00'],['preco','À Vista (R$) *','0,00']].map(([k,lbl,ph])=>(
                  <div key={k}><label style={{display:'block',fontSize:10,fontWeight:700,color:'var(--text3)',textTransform:'uppercase',letterSpacing:.4,marginBottom:5}}>{lbl}</label><input type="number" value={form[k]} onChange={e=>setForm(f=>({...f,[k]:e.target.value}))} placeholder={ph} style={{...inpStyle,padding:'9px 10px'}}/></div>
                ))}
              </div>
              {form.preco&&<div style={{fontSize:11,color:'var(--green)',marginBottom:12,padding:'8px 12px',background:'var(--green-dark)',borderRadius:7}}>À vista: <strong>{fmtBRL(parseFloat(form.preco)||0)}</strong> · 12x de <strong>{fmtBRL(prazoPreco(parseFloat(form.preco)||0)/12)}</strong> (+10%)</div>}
              <button onClick={addProduct} style={{...btnGreen,width:'100%'}}>➕ Adicionar ao Catálogo</button>
            </div>
```

Por:

```jsx
            <div style={{padding:20}}>
              <ProductForm values={form} onChange={(k,v)=>setForm(f=>({...f,[k]:v}))} />
              <button onClick={addProduct} style={{...btnGreen,width:'100%'}}>➕ Adicionar ao Catálogo</button>
            </div>
```

- [ ] **Step 3: Atualizar `pages/index.js` — modal de edição**

Substituir:

```jsx
            <div style={{marginBottom:13}}>
              <label style={{display:'block',fontSize:11,fontWeight:700,color:'var(--text3)',textTransform:'uppercase',letterSpacing:.5,marginBottom:5}}>Categoria</label>
              <select value={editForm.cat} onChange={e=>setEditForm(f=>({...f,cat:e.target.value}))} style={inpStyle}>
                {Object.entries(CATEGORIES).map(([grp,cats])=>(<optgroup key={grp} label={grp}>{cats.map(c=><option key={c} value={c}>{c}</option>)}</optgroup>))}
              </select>
            </div>
            {[['nome','Nome *'],['marca','Marca'],['desc','Especificações']].map(([k,lbl])=>(
              <div key={k} style={{marginBottom:13}}>
                <label style={{display:'block',fontSize:11,fontWeight:700,color:'var(--text3)',textTransform:'uppercase',letterSpacing:.5,marginBottom:5}}>{lbl}</label>
                <input value={editForm[k]} onChange={e=>setEditForm(f=>({...f,[k]:e.target.value}))} style={inpStyle}/>
              </div>
            ))}
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:8,marginBottom:13}}>
              {[['stock','Estoque'],['custo','Custo (R$)'],['preco','À Vista (R$) *']].map(([k,lbl])=>(
                <div key={k}><label style={{display:'block',fontSize:10,fontWeight:700,color:'var(--text3)',textTransform:'uppercase',letterSpacing:.4,marginBottom:5}}>{lbl}</label><input type="number" value={editForm[k]} onChange={e=>setEditForm(f=>({...f,[k]:e.target.value}))} style={{...inpStyle,padding:'9px 10px'}}/></div>
              ))}
            </div>
            {editForm.preco&&<div style={{fontSize:11,color:'var(--green)',marginBottom:16,padding:'8px 12px',background:'var(--green-dark)',borderRadius:7}}>À vista: <strong>{fmtBRL(parseFloat(editForm.preco)||0)}</strong> · 12x de <strong>{fmtBRL(prazoPreco(parseFloat(editForm.preco)||0)/12)}</strong> (+10%)</div>}
```

Por:

```jsx
            <ProductForm values={editForm} onChange={(k,v)=>setEditForm(f=>({...f,[k]:v}))} />
```

Adicionar import:

```js
import ProductForm from '../components/catalog/ProductForm'
```

- [ ] **Step 4: Verificar**

Run: `npx next build` → `✓ Compiled successfully`.

No dev server: cadastrar um produto novo pelo painel esquerdo do Catálogo, depois editar um produto existente pelo modal — ambos os formulários devem ficar visualmente idênticos ao que eram antes.

- [ ] **Step 5: Commit**

```bash
git add components/catalog/ProductForm.js pages/index.js
git commit -m "refactor: extract ProductForm component, shared by add and edit flows"
```

---

### Task 15: `components/catalog/EditModal.js`

**Files:**
- Create: `components/catalog/EditModal.js`
- Modify: `pages/index.js:415-444`

- [ ] **Step 1: Extrair modal de edição**

```jsx
// components/catalog/EditModal.js
import ProductForm from './ProductForm'

const btnGreen={background:'var(--green)',border:'none',borderRadius:'var(--radius)',color:'#000',fontSize:13,fontWeight:700,padding:'10px',cursor:'pointer'}

export default function EditModal({ product, values, onChange, onCancel, onSave }) {
  return (
    <div style={{position:'fixed',inset:0,background:'rgba(0,0,0,.75)',zIndex:200,display:'flex',alignItems:'center',justifyContent:'center',padding:20}}>
      <div style={{background:'var(--surface)',border:'1px solid var(--border2)',borderRadius:16,padding:28,width:520,maxWidth:'95vw',maxHeight:'90vh',overflowY:'auto'}}>
        <div style={{fontWeight:800,fontSize:16,marginBottom:4}}>✏️ Editar Produto</div>
        <div style={{fontSize:12,color:'var(--text2)',marginBottom:20}}>{product.nome}</div>
        <ProductForm values={values} onChange={onChange} />
        <div style={{display:'flex',gap:10,justifyContent:'flex-end'}}>
          <button onClick={onCancel} style={{padding:'9px 20px',border:'1px solid var(--border2)',borderRadius:'var(--radius)',background:'transparent',color:'var(--text2)',fontSize:13,fontWeight:600,cursor:'pointer'}}>Cancelar</button>
          <button onClick={onSave} style={{...btnGreen,padding:'9px 20px'}}>💾 Salvar alterações</button>
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Atualizar `pages/index.js`**

Substituir:

```jsx
      {editModal&&(
        <div style={{position:'fixed',inset:0,background:'rgba(0,0,0,.75)',zIndex:200,display:'flex',alignItems:'center',justifyContent:'center',padding:20}}>
          <div style={{background:'var(--surface)',border:'1px solid var(--border2)',borderRadius:16,padding:28,width:520,maxWidth:'95vw',maxHeight:'90vh',overflowY:'auto'}}>
            <div style={{fontWeight:800,fontSize:16,marginBottom:4}}>✏️ Editar Produto</div>
            <div style={{fontSize:12,color:'var(--text2)',marginBottom:20}}>{editModal.nome}</div>
            <ProductForm values={editForm} onChange={(k,v)=>setEditForm(f=>({...f,[k]:v}))} />
            <div style={{display:'flex',gap:10,justifyContent:'flex-end'}}>
              <button onClick={()=>setEditModal(null)} style={{padding:'9px 20px',border:'1px solid var(--border2)',borderRadius:'var(--radius)',background:'transparent',color:'var(--text2)',fontSize:13,fontWeight:600,cursor:'pointer'}}>Cancelar</button>
              <button onClick={saveEdit} style={{...btnGreen,padding:'9px 20px'}}>💾 Salvar alterações</button>
            </div>
          </div>
        </div>
      )}
```

Por:

```jsx
      {editModal&&(
        <EditModal
          product={editModal}
          values={editForm}
          onChange={(k,v)=>setEditForm(f=>({...f,[k]:v}))}
          onCancel={()=>setEditModal(null)}
          onSave={saveEdit}
        />
      )}
```

Adicionar import:

```js
import EditModal from '../components/catalog/EditModal'
```

- [ ] **Step 3: Verificar**

Run: `npx next build` → `✓ Compiled successfully`.

No dev server: abrir o modal de edição a partir da tabela do catálogo (botão ✏️), editar campos, salvar; abrir de novo e cancelar.

- [ ] **Step 4: Commit**

```bash
git add components/catalog/EditModal.js pages/index.js
git commit -m "refactor: extract EditModal component"
```

---

### Task 16: `components/catalog/CatalogTable.js`

**Files:**
- Create: `components/catalog/CatalogTable.js`
- Modify: `pages/index.js:367-411`

- [ ] **Step 1: Extrair tabela de produtos**

```jsx
// components/catalog/CatalogTable.js
import CatIcon from '../CatIcon'
import { fmtBRL, prazoPreco } from '../../lib/format'

export default function CatalogTable({ products, syncMsg, onEdit, onDelete }) {
  return (
    <div style={{background:'var(--surface)',border:'1px solid var(--border)',borderRadius:'var(--radius-lg)',overflow:'hidden'}}>
      <div style={{padding:'16px 20px',borderBottom:'1px solid var(--border)',display:'flex',alignItems:'center',justifyContent:'space-between'}}>
        <div style={{display:'flex',alignItems:'center',gap:8}}>
          <div style={{width:26,height:26,borderRadius:7,background:'var(--green-dark)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:12}}>📋</div>
          <span style={{fontSize:13,fontWeight:700}}>Produtos Cadastrados</span>
        </div>
        <div style={{display:'flex',alignItems:'center',gap:8}}>
          <span style={{fontSize:12,color:'var(--text3)'}}>{products.length} itens</span>
          <span style={{width:1,height:14,background:'var(--border2)'}}/>
          <span style={{fontSize:11,color:syncMsg.color}}>{syncMsg.text}</span>
        </div>
      </div>
      <div style={{overflowX:'auto'}}>
        <table style={{width:'100%',borderCollapse:'collapse',fontSize:13}}>
          <thead><tr>{['Produto','Categoria','Estoque','Custo','À Vista','12x (+10%)','Margem',''].map(h=><th key={h} style={{textAlign:'left',padding:'10px 14px',fontSize:10,fontWeight:700,textTransform:'uppercase',letterSpacing:.6,color:'var(--text3)',borderBottom:'1px solid var(--border)',background:'var(--surface2)',whiteSpace:'nowrap'}}>{h}</th>)}</tr></thead>
          <tbody>
            {!products.length?<tr><td colSpan={8} style={{textAlign:'center',padding:40,color:'var(--text3)'}}>Nenhum produto cadastrado</td></tr>
            :products.map((p,i)=>{
              const prazo=p.prazo||prazoPreco(p.preco),margem=p.custo>0?Math.round(((p.preco-p.custo)/p.preco)*100):null
              const mc=margem===null?'var(--text3)':margem>=30?'var(--green)':margem>=15?'var(--amber)':'var(--red)'
              const sc=!p.stock?'var(--red)':p.stock<=3?'var(--amber)':'var(--green)'
              return(<tr key={p.id} style={{background:i%2===0?'transparent':'rgba(255,255,255,.02)'}}>
                <td style={{padding:'11px 14px',borderBottom:'1px solid var(--border)'}}>
                  <div style={{fontWeight:600,display:'flex',alignItems:'center',gap:6}}><CatIcon cat={p.cat} size={16}/>{p.nome}</div>
                  {p.marca&&<div style={{fontSize:11,color:'var(--text3)'}}>{p.marca}</div>}
                  {p.desc&&<div style={{fontSize:11,color:'var(--text3)',maxWidth:200,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{p.desc}</div>}
                </td>
                <td style={{padding:'11px 14px',borderBottom:'1px solid var(--border)'}}><span style={{display:'inline-block',padding:'2px 9px',borderRadius:20,fontSize:11,fontWeight:600,background:'var(--green-dark)',color:'var(--green)'}}>{p.cat}</span></td>
                <td style={{padding:'11px 14px',borderBottom:'1px solid var(--border)',fontWeight:700,color:sc}}>{p.stock??'—'} un</td>
                <td style={{padding:'11px 14px',borderBottom:'1px solid var(--border)',fontFamily:'DM Mono,monospace',color:'var(--text3)'}}>{p.custo>0?fmtBRL(p.custo):'—'}</td>
                <td style={{padding:'11px 14px',borderBottom:'1px solid var(--border)',fontFamily:'DM Mono,monospace',color:'var(--green)',fontWeight:700}}>{fmtBRL(p.preco)}</td>
                <td style={{padding:'11px 14px',borderBottom:'1px solid var(--border)',fontFamily:'DM Mono,monospace',color:'var(--amber)',fontSize:12}}>{fmtBRL(prazo/12)}/x</td>
                <td style={{padding:'11px 14px',borderBottom:'1px solid var(--border)',fontWeight:700,color:mc}}>{margem!==null?`${margem}%`:'—'}</td>
                <td style={{padding:'11px 14px',borderBottom:'1px solid var(--border)'}}>
                  <div style={{display:'flex',gap:6}}>
                    <button onClick={()=>onEdit(p)} style={{background:'transparent',border:'1px solid rgba(34,197,94,.2)',borderRadius:7,color:'var(--green)',fontSize:12,padding:'4px 10px',cursor:'pointer'}}>✏️</button>
                    <button onClick={()=>onDelete(p.id)} style={{background:'transparent',border:'1px solid rgba(239,68,68,.2)',borderRadius:7,color:'var(--red)',fontSize:12,padding:'4px 10px',cursor:'pointer'}}>🗑</button>
                  </div>
                </td>
              </tr>)
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Atualizar `pages/index.js`**

Substituir o segundo `<div>` do grid do catálogo (bloco da tabela, de `<div style={{background:'var(--surface)'...` até o `</div>` que fecha a tabela) por:

```jsx
          <CatalogTable products={catalog} syncMsg={syncMsg} onEdit={openEdit} onDelete={deleteProduct} />
```

Adicionar import:

```js
import CatalogTable from '../components/catalog/CatalogTable'
```

- [ ] **Step 3: Verificar**

Run: `npx next build` → `✓ Compiled successfully`.

No dev server: aba Catálogo — confirmar que a tabela lista todos os produtos com cor de margem/estoque corretas, e que os botões ✏️/🗑 funcionam.

- [ ] **Step 4: Commit**

```bash
git add components/catalog/CatalogTable.js pages/index.js
git commit -m "refactor: extract CatalogTable component"
```

---

### Task 17: Limpeza final de `pages/index.js`

**Files:**
- Modify: `pages/index.js`

- [ ] **Step 1: Revisar o arquivo inteiro**

Abra `pages/index.js` e confirme que ele contém apenas:
- Imports (React, Next `Head`, hooks, componentes, `lib/constants`, `lib/format`)
- Estado local mínimo: `tab`, `step`
- As três chamadas de hook: `useCatalog`, `useCart`, `usePdfOrcamento`
- `showToast` (único helper que ainda faz sentido ficar aqui, pois orquestra `toast`/`setToast`, que não pertence a nenhum hook de feature)
- O JSX de composição: `<Head>`, `<Toast>`, `<Header>`, e o switch entre `tab==='builder'` (`BuilderSidebar` + `BuilderStep` + `ResumoOrcamento`) e `tab==='catalog'` (painel de cadastro com `ProductForm` + `CatalogTable`), mais `{editModal && <EditModal/>}`

- [ ] **Step 2: Remover imports não usados**

Rodar:

```bash
grep -n "^import" pages/index.js
```

Para cada import, confirmar com `grep -n "<Nome>" pages/index.js` (excluindo a linha do próprio import) que o identificador ainda é usado no arquivo. Remover qualquer import órfão (ex: `CatIcon`, `CATEGORIES`, `prazoPreco` podem ter deixado de ser usados diretamente em `pages/index.js` após as extrações).

- [ ] **Step 3: Verificar — build**

Run: `npx next build`
Expected: `✓ Compiled successfully`, sem warnings de variável não usada.

- [ ] **Step 4: Verificar — QA manual completo**

No dev server (`npm run dev` via config `easytech-orcamentos`):
1. Builder: percorrer os 13 passos, selecionar produto em pelo menos 3 passos, adicionar 1 item avulso, usar "← Anterior"/"Próximo →", confirmar toast final em "✅ Finalizar"
2. Resumo: aplicar desconto %, depois desconto R$, remover 1 item, confirmar subtotal/desconto/total/parcela e o texto "no cartão de crédito"
3. Gerar PDF com nome de cliente preenchido, conferir download e conteúdo
4. Catálogo: cadastrar produto, editar produto (modal), excluir produto
5. Alternar entre as abas "Monte seu PC" e "Catálogo" repetidamente, confirmar que o estado de cada aba se mantém coerente

- [ ] **Step 5: Commit**

```bash
git add pages/index.js
git commit -m "refactor: clean up pages/index.js to pure orchestration"
```

---

### Task 18: CSS Modules — `Header` e `BuilderSidebar`

**Files:**
- Create: `styles/Header.module.css`, `styles/BuilderSidebar.module.css`
- Modify: `components/Header.js`, `components/builder/BuilderSidebar.js`

Critério da spec: componente com mais de ~5 regras de estilo ou estados condicionais de estilo vira CSS Module. Ambos qualificam. Estilos verdadeiramente dinâmicos (cor que depende de estado) continuam via `className` condicional — sem propriedades inline restantes.

- [ ] **Step 1: `styles/Header.module.css`**

```css
.header { height: 60px; background: var(--surface); border-bottom: 1px solid var(--border2); display: flex; align-items: center; justify-content: space-between; padding: 0 24px; position: sticky; top: 0; z-index: 100; }
.brand { display: flex; align-items: center; gap: 10px; }
.logo { height: 36px; object-fit: contain; }
.brandName { font-weight: 800; font-size: 16px; }
.brandAccent { color: var(--green); }
.tabs { display: flex; gap: 4px; background: var(--bg); border-radius: 10px; padding: 4px; border: 1px solid var(--border); }
.tab { padding: 6px 18px; border: none; border-radius: 7px; font-size: 13px; font-weight: 500; cursor: pointer; background: transparent; color: var(--text2); }
.tabActive { background: var(--surface2); color: var(--green); }
.syncArea { display: flex; align-items: center; gap: 10px; }
.syncMsg { font-size: 11px; display: flex; align-items: center; gap: 4px; }
.syncDot { width: 7px; height: 7px; border-radius: 50%; display: inline-block; }
.syncBtn { background: none; border: 1px solid var(--border2); border-radius: 7px; color: var(--text2); font-size: 12px; padding: 5px 10px; cursor: pointer; }
```

- [ ] **Step 2: Atualizar `components/Header.js`**

```jsx
// components/Header.js
import styles from '../styles/Header.module.css'

export default function Header({ tab, onTabChange, syncMsg, syncing, onSync }) {
  return (
    <header className={styles.header}>
      <div className={styles.brand}>
        <img src="/logo.png" alt="Easy Tech" className={styles.logo} onError={e=>e.target.style.display='none'}/>
        <span className={styles.brandName}>Easy<span className={styles.brandAccent}>Tech</span></span>
      </div>
      <div className={styles.tabs}>
        {[['builder','🖥 Monte seu PC'],['catalog','📦 Catálogo']].map(([p,label])=>(
          <button key={p} onClick={()=>onTabChange(p)} className={`${styles.tab} ${tab===p?styles.tabActive:''}`}>{label}</button>
        ))}
      </div>
      <div className={styles.syncArea}>
        <span className={styles.syncMsg} style={{color:syncMsg.color}}><span className={styles.syncDot} style={{background:syncMsg.color}}/>{syncMsg.text}</span>
        <button onClick={onSync} disabled={syncing} className={styles.syncBtn}>{syncing?'…':'↻ Sync'}</button>
      </div>
    </header>
  )
}
```

(`syncMsg.color` continua inline pois é uma cor dinâmica vinda de dados, não um estado booleano simples — não há ganho em modelar isso como classe CSS.)

- [ ] **Step 3: `styles/BuilderSidebar.module.css`**

```css
.sidebar { background: var(--surface); border-right: 1px solid var(--border); position: sticky; top: 60px; height: calc(100vh - 60px); overflow-y: auto; }
.progressBlock { padding: 14px 18px; border-bottom: 1px solid var(--border); margin-bottom: 8px; }
.progressRow { display: flex; justify-content: space-between; font-size: 11px; color: var(--text3); margin-bottom: 6px; }
.progressPct { color: var(--green); font-weight: 600; }
.progressTrack { height: 4px; background: var(--surface3); border-radius: 2px; overflow: hidden; }
.progressFill { height: 100%; background: var(--green); border-radius: 2px; transition: width .4s; }
.sectionLabel { font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; color: var(--text3); padding: 0 18px 10px; }
.step { display: flex; align-items: center; gap: 12px; padding: 10px 18px; cursor: pointer; border-left: 3px solid transparent; background: transparent; }
.stepActive { border-left-color: var(--green); background: var(--green-dark); }
.stepDone { background: rgba(34,197,94,.04); }
.stepBadge { width: 26px; height: 26px; border-radius: 50%; border: 2px solid var(--border2); display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 700; flex-shrink: 0; color: var(--text3); background: transparent; }
.stepBadgeActive { border-color: var(--green); color: #000; background: var(--green); }
.stepBadgeDone { border-color: var(--green-dim); color: var(--green); background: var(--green-dark); }
.stepInfo { flex: 1; min-width: 0; }
.stepLabel { font-size: 12px; font-weight: 600; color: var(--text2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; display: flex; align-items: center; gap: 6px; }
.stepLabelActive { color: var(--green); }
.stepLabelDone { color: var(--text); }
.stepOpt { font-size: 9px; opacity: .4; }
.stepProduct { font-size: 10px; color: var(--green); opacity: .8; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; margin-top: 1px; }
.stepCheck { color: var(--green); font-size: 12px; }
```

- [ ] **Step 4: Atualizar `components/builder/BuilderSidebar.js`**

```jsx
// components/builder/BuilderSidebar.js
import CatIcon from '../CatIcon'
import styles from '../../styles/BuilderSidebar.module.css'

export default function BuilderSidebar({ steps, currentStep, cart, progPct, onStepClick }) {
  return (
    <aside className={styles.sidebar}>
      <div className={styles.progressBlock}>
        <div className={styles.progressRow}><span>Progresso</span><span className={styles.progressPct}>{progPct}%</span></div>
        <div className={styles.progressTrack}><div className={styles.progressFill} style={{width:`${progPct}%`}}/></div>
      </div>
      <div className={styles.sectionLabel}>Componentes</div>
      {steps.map((s,i)=>{const isActive=i===currentStep,isDone=!!cart[s.key];return(
        <div key={s.key} onClick={()=>onStepClick(i)} className={`${styles.step} ${isActive?styles.stepActive:isDone?styles.stepDone:''}`}>
          <div className={`${styles.stepBadge} ${isActive?styles.stepBadgeActive:isDone?styles.stepBadgeDone:''}`}>{isDone&&!isActive?'✓':i+1}</div>
          <div className={styles.stepInfo}>
            <div className={`${styles.stepLabel} ${isActive?styles.stepLabelActive:isDone?styles.stepLabelDone:''}`}><CatIcon cat={s.key} size={14}/>{s.label}{!s.required&&<span className={styles.stepOpt}>opc.</span>}</div>
            {cart[s.key]&&<div className={styles.stepProduct}>{cart[s.key].nome.slice(0,22)}{cart[s.key].nome.length>22&&'…'}</div>}
          </div>
          {isDone&&<span className={styles.stepCheck}>✓</span>}
        </div>
      )})}
    </aside>
  )
}
```

- [ ] **Step 5: Verificar**

Run: `npx next build` → `✓ Compiled successfully`.

No dev server: comparar visualmente (zoom no header e na sidebar) contra o comportamento anterior — mesmas cores, mesmos estados ativo/concluído, mesma barra de progresso.

- [ ] **Step 6: Commit**

```bash
git add styles/Header.module.css styles/BuilderSidebar.module.css components/Header.js components/builder/BuilderSidebar.js
git commit -m "refactor: extract Header and BuilderSidebar styles to CSS Modules"
```

---

### Task 19: CSS Modules — `BuilderStep` e `ProductCard`

**Files:**
- Create: `styles/BuilderStep.module.css`, `styles/ProductCard.module.css`
- Modify: `components/builder/BuilderStep.js`, `components/builder/ProductCard.js`

- [ ] **Step 1: `styles/ProductCard.module.css`**

```css
.card { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius-lg); padding: 14px; cursor: pointer; position: relative; transition: all .2s; }
.cardSelected { background: var(--green-dark); border-color: var(--green); }
.cardOut { cursor: not-allowed; opacity: .4; }
.badge { position: absolute; top: 10px; right: 10px; background: var(--green); color: #000; border-radius: 50%; width: 20px; height: 20px; display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 800; }
.brand { font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: .8px; color: var(--text3); margin-bottom: 4px; }
.name { font-size: 13px; font-weight: 600; line-height: 1.3; margin-bottom: 4px; }
.desc { font-size: 11px; color: var(--text3); margin-bottom: 8px; line-height: 1.4; }
.price { font-family: 'DM Mono', monospace; font-size: 13px; font-weight: 600; color: var(--green); }
.priceLabel { font-size: 10px; color: var(--text3); font-weight: 400; }
.installment { font-size: 10px; color: var(--text3); margin-top: 2px; }
.stock { font-size: 10px; margin-top: 4px; font-weight: 700; }
.stockOut { color: var(--red); }
.stockLow { color: var(--amber); }
.stockOk { color: var(--text3); }
```

- [ ] **Step 2: Atualizar `components/builder/ProductCard.js`**

```jsx
// components/builder/ProductCard.js
import CatIcon from '../CatIcon'
import { fmtBRL, prazoPreco } from '../../lib/format'
import styles from '../../styles/ProductCard.module.css'

export default function ProductCard({ product, selected, onSelect }) {
  const out = product.stock!==undefined && product.stock<=0
  const stockClass = product.stock<=0?styles.stockOut:product.stock<=3?styles.stockLow:styles.stockOk
  return (
    <div onClick={()=>!out&&onSelect(product.id)} className={`${styles.card} ${selected?styles.cardSelected:''} ${out?styles.cardOut:''}`}>
      {selected&&<div className={styles.badge}>✓</div>}
      <CatIcon cat={product.cat} size={28} style={{display:'block',marginBottom:8}}/>
      {product.marca&&<div className={styles.brand}>{product.marca}</div>}
      <div className={styles.name}>{product.nome}</div>
      {product.desc&&<div className={styles.desc}>{product.desc}</div>}
      <div className={styles.price}>{fmtBRL(product.preco)} <span className={styles.priceLabel}>à vista</span></div>
      <div className={styles.installment}>ou 12x de {fmtBRL((product.prazo||prazoPreco(product.preco))/12)}</div>
      {product.stock!==undefined&&<div className={`${styles.stock} ${stockClass}`}>{product.stock<=0?'⚠️ Sem estoque':product.stock<=3?`⚡ ${product.stock} un.`:`✓ ${product.stock} un.`}</div>}
    </div>
  )
}
```

- [ ] **Step 3: `styles/BuilderStep.module.css`**

```css
.stepHeader { margin-bottom: 22px; }
.stepKicker { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; color: var(--green); margin-bottom: 6px; }
.stepTitle { font-size: 24px; font-weight: 800; letter-spacing: -.5px; }
.stepSub { font-size: 13px; color: var(--text2); margin-top: 6px; }
.searchWrap { position: relative; margin-bottom: 16px; }
.searchIcon { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: var(--text3); pointer-events: none; }
.searchInput { width: 100%; padding: 9px 12px 9px 36px; background: var(--surface2); border: 1px solid var(--border2); border-radius: var(--radius); font-size: 13px; color: var(--text); outline: none; }
.searchInput:focus { border-color: var(--green); }
.empty { text-align: center; padding: 48px 24px; color: var(--text3); border: 1px dashed var(--border2); border-radius: var(--radius-lg); }
.emptyIcon { display: block; margin: 0 auto 10px; }
.emptyTitle { font-size: 14px; margin-bottom: 8px; }
.emptyLink { color: var(--green); cursor: pointer; }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(190px, 1fr)); gap: 12px; margin-bottom: 24px; }
.nav { display: flex; align-items: center; justify-content: space-between; margin-top: 24px; padding-top: 18px; border-top: 1px solid var(--border); }
.navBtn { padding: 9px 18px; border: 1px solid var(--border2); border-radius: var(--radius); background: transparent; color: var(--text2); font-size: 13px; font-weight: 600; cursor: pointer; }
.navBtnDisabled { cursor: not-allowed; opacity: .3; }
.navHint { font-size: 12px; color: var(--text3); }
.navNext { padding: 9px 22px; border: none; border-radius: var(--radius); background: var(--green); color: #000; font-size: 13px; font-weight: 700; cursor: pointer; }
```

- [ ] **Step 4: Atualizar `components/builder/BuilderStep.js`**

```jsx
// components/builder/BuilderStep.js
import CatIcon from '../CatIcon'
import ProductCard from './ProductCard'
import ItemAvulsoForm from './ItemAvulsoForm'
import styles from '../../styles/BuilderStep.module.css'

export default function BuilderStep({
  stepIndex, stepsLength, stepMeta, search, onSearchChange,
  products, selectedProdId, onSelectProduct, onGoToCatalog,
  avNome, avPreco, onAvNomeChange, onAvPrecoChange, onAddAvulso,
  onPrev, onNext, onFinish,
}) {
  return (
    <main style={{padding:28,overflowY:'auto'}}>
      <div className={styles.stepHeader}>
        <div className={styles.stepKicker}>Passo {stepIndex+1} de {stepsLength}</div>
        <div className={styles.stepTitle}>{stepMeta.label}</div>
        <div className={styles.stepSub}>{stepMeta.sub}</div>
      </div>
      <div className={styles.searchWrap}>
        <span className={styles.searchIcon}>🔎</span>
        <input value={search} onChange={e=>onSearchChange(e.target.value)} placeholder="Buscar produto…" className={styles.searchInput}/>
      </div>
      {!products.length?(
        <div className={styles.empty}>
          <CatIcon cat={stepMeta.key} size={36} style={{display:'block',margin:'0 auto 10px'}}/>
          <div className={styles.emptyTitle}>Nenhum <strong>{stepMeta.label}</strong> no catálogo</div>
          <div style={{fontSize:12}}><span className={styles.emptyLink} onClick={onGoToCatalog}>Cadastre no Catálogo</span> ou adicione avulso abaixo.</div>
        </div>
      ):(
        <div className={styles.grid}>
          {products.map(p=>(
            <ProductCard key={p.id} product={p} selected={selectedProdId===p.id} onSelect={onSelectProduct} />
          ))}
        </div>
      )}
      <ItemAvulsoForm nome={avNome} preco={avPreco} onNomeChange={onAvNomeChange} onPrecoChange={onAvPrecoChange} onAdd={onAddAvulso} />
      <div className={styles.nav}>
        <button onClick={onPrev} disabled={stepIndex===0} className={`${styles.navBtn} ${stepIndex===0?styles.navBtnDisabled:''}`}>← Anterior</button>
        <span className={styles.navHint}>{stepMeta.required?'⚠️ Obrigatório':'Opcional — pode pular'}</span>
        <button onClick={stepIndex<stepsLength-1?onNext:onFinish} className={styles.navNext}>{stepIndex===stepsLength-1?'✅ Finalizar':'Próximo →'}</button>
      </div>
    </main>
  )
}
```

(`onFocus`/`onBlur` de troca de cor da borda da busca saem do JS inline porque `:focus` no CSS Module já cobre o mesmo efeito.)

- [ ] **Step 5: Verificar**

Run: `npx next build` → `✓ Compiled successfully`.

No dev server: repetir o fluxo de busca + seleção de produto + navegação de passos, e focar o campo de busca para confirmar que a borda ainda fica verde.

- [ ] **Step 6: Commit**

```bash
git add styles/BuilderStep.module.css styles/ProductCard.module.css components/builder/BuilderStep.js components/builder/ProductCard.js
git commit -m "refactor: extract BuilderStep and ProductCard styles to CSS Modules"
```

---

### Task 20: CSS Modules — `ResumoOrcamento`

**Files:**
- Create: `styles/ResumoOrcamento.module.css`
- Modify: `components/orcamento/ResumoOrcamento.js`

- [ ] **Step 1: `styles/ResumoOrcamento.module.css`**

```css
.panel { background: var(--surface); border-left: 1px solid var(--border); position: sticky; top: 60px; height: calc(100vh - 60px); display: flex; flex-direction: column; overflow: hidden; }
.head { padding: 16px; border-bottom: 1px solid var(--border); flex-shrink: 0; }
.headTitle { font-weight: 800; font-size: 14px; display: flex; align-items: center; justify-content: space-between; }
.headCount { font-size: 12px; font-weight: 500; color: var(--text3); }
.headSub { font-size: 11px; color: var(--text3); margin-top: 2px; }
.list { flex: 1; overflow-y: auto; }
.emptyList { padding: 40px 16px; text-align: center; color: var(--text3); font-size: 13px; }
.item { display: flex; align-items: flex-start; gap: 10px; padding: 9px 14px; border-bottom: 1px solid var(--border); }
.itemInfo { flex: 1; min-width: 0; }
.itemCat { font-size: 10px; font-weight: 700; text-transform: uppercase; color: var(--green); margin-bottom: 1px; display: flex; align-items: center; gap: 4px; }
.itemName { font-size: 12px; font-weight: 600; line-height: 1.3; }
.itemAvulso { font-size: 10px; opacity: .5; }
.itemPrices { text-align: right; flex-shrink: 0; }
.itemPrice { font-family: 'DM Mono', monospace; font-size: 12px; color: var(--text2); }
.itemInstallment { font-size: 10px; color: var(--amber); }
.itemRemove { background: none; border: none; cursor: pointer; color: var(--text3); font-size: 13px; padding: 2px; line-height: 1; }
.footer { border-top: 1px solid var(--border2); padding: 14px; flex-shrink: 0; }
.discRow { display: flex; gap: 6px; align-items: center; margin-bottom: 12px; }
.discLabel { font-size: 11px; color: var(--text3); font-weight: 600; }
.discInputPct { width: 60px; background: var(--surface2); border: 1px solid var(--border2); border-radius: 7px; padding: 5px 8px; font-family: 'DM Mono', monospace; font-size: 12px; color: var(--text); outline: none; }
.discInputVal { width: 70px; background: var(--surface2); border: 1px solid var(--border2); border-radius: 7px; padding: 5px 8px; font-family: 'DM Mono', monospace; font-size: 12px; color: var(--text); outline: none; }
.totalsRow { display: flex; justify-content: space-between; font-size: 12px; color: var(--text2); margin-bottom: 4px; }
.totalsRow span:last-child { font-family: 'DM Mono', monospace; }
.discountRow { color: var(--green); }
.grandRow { display: flex; justify-content: space-between; font-size: 16px; font-weight: 700; margin-top: 10px; padding-top: 10px; border-top: 1px solid var(--border); }
.grandRow span:last-child { font-family: 'DM Mono', monospace; color: var(--green); }
.installmentNote { font-size: 11px; color: var(--amber); text-align: right; margin-top: 4px; font-style: italic; }
.cliFields { display: flex; flex-direction: column; gap: 7px; margin: 12px 0; }
.cliInput { width: 100%; background: var(--surface2); border: 1px solid var(--border2); border-radius: 7px; padding: 7px 10px; font-size: 12px; color: var(--text); outline: none; }
.cliTextarea { width: 100%; background: var(--surface2); border: 1px solid var(--border2); border-radius: 7px; padding: 7px 10px; font-size: 12px; color: var(--text); outline: none; resize: vertical; min-height: 48px; }
.pdfBtn { background: var(--green); border: none; border-radius: var(--radius); color: #000; font-size: 13px; font-weight: 700; padding: 10px; cursor: pointer; width: 100%; }
.validity { font-size: 10px; color: var(--text3); text-align: center; margin-top: 6px; }
```

- [ ] **Step 2: Atualizar `components/orcamento/ResumoOrcamento.js`**

```jsx
// components/orcamento/ResumoOrcamento.js
import CatIcon from '../CatIcon'
import { fmtBRL, prazoPreco } from '../../lib/format'
import styles from '../../styles/ResumoOrcamento.module.css'

export default function ResumoOrcamento({
  cartItems, subtotal, desconto, total, totalPrazo,
  discPct, onDiscPctChange, discVal, onDiscValChange,
  cli, onCliChange, onRemoveItem, onGerarPdf,
}) {
  return (
    <aside className={styles.panel}>
      <div className={styles.head}>
        <div className={styles.headTitle}>Resumo <span className={styles.headCount}>{cartItems.length} itens</span></div>
        <div className={styles.headSub}>Itens do orçamento</div>
      </div>
      <div className={styles.list}>
        {!cartItems.length?<div className={styles.emptyList}>Selecione componentes para montar o orçamento.</div>
        :cartItems.map(item=>(
          <div key={item.cat} className={styles.item}>
            <div className={styles.itemInfo}>
              <div className={styles.itemCat}><CatIcon cat={item.cat} size={12}/>{item.stepLabel}</div>
              <div className={styles.itemName}>{item.nome}{item.avulso&&<em className={styles.itemAvulso}> avulso</em>}</div>
            </div>
            <div className={styles.itemPrices}>
              <div className={styles.itemPrice}>{fmtBRL(item.preco)}</div>
              <div className={styles.itemInstallment}>{fmtBRL((item.prazo||prazoPreco(item.preco))/12)}/x</div>
            </div>
            <button onClick={()=>onRemoveItem(item.cat)} className={styles.itemRemove}>✕</button>
          </div>
        ))}
      </div>
      <div className={styles.footer}>
        <div className={styles.discRow}>
          <span className={styles.discLabel}>Desc.%</span>
          <input type="number" value={discPct} onChange={e=>onDiscPctChange(e.target.value)} placeholder="0" className={styles.discInputPct}/>
          <span className={styles.discLabel}>R$</span>
          <input type="number" value={discVal} onChange={e=>onDiscValChange(e.target.value)} placeholder="0" className={styles.discInputVal}/>
        </div>
        {cartItems.length>0&&<>
          <div className={styles.totalsRow}><span>Subtotal</span><span>{fmtBRL(subtotal)}</span></div>
          {desconto>0&&<div className={`${styles.totalsRow} ${styles.discountRow}`}><span>Desconto</span><span>− {fmtBRL(desconto)}</span></div>}
          <div className={styles.grandRow}><span>Total à vista</span><span>{fmtBRL(total)}</span></div>
          <div className={styles.installmentNote}>ou 12x de {fmtBRL(totalPrazo/12)} no cartão de crédito (total {fmtBRL(totalPrazo)})</div>
        </>}
        <div className={styles.cliFields}>
          {[['nome','👤 Nome do cliente'],['tel','📱 WhatsApp'],['email','✉️ E-mail']].map(([k,ph])=>(
            <input key={k} placeholder={ph} value={cli[k]} onChange={e=>onCliChange(k,e.target.value)} className={styles.cliInput}/>
          ))}
          <textarea placeholder="📝 Observações…" value={cli.obs} onChange={e=>onCliChange('obs',e.target.value)} className={styles.cliTextarea}/>
        </div>
        <button onClick={onGerarPdf} className={styles.pdfBtn}>📄 Gerar PDF</button>
        <div className={styles.validity}>Validade: 7 dias</div>
      </div>
    </aside>
  )
}
```

- [ ] **Step 3: Verificar**

Run: `npx next build` → `✓ Compiled successfully`.

No dev server: repetir a checagem completa do painel de resumo (itens, desconto, total, texto "no cartão de crédito", campos do cliente, Gerar PDF).

- [ ] **Step 4: Commit**

```bash
git add styles/ResumoOrcamento.module.css components/orcamento/ResumoOrcamento.js
git commit -m "refactor: extract ResumoOrcamento styles to CSS Modules"
```

---

### Task 21: CSS Modules — `ProductForm` e `CatalogTable`

**Files:**
- Create: `styles/ProductForm.module.css`, `styles/CatalogTable.module.css`
- Modify: `components/catalog/ProductForm.js`, `components/catalog/CatalogTable.js`

- [ ] **Step 1: `styles/ProductForm.module.css`**

```css
.field { margin-bottom: 13px; }
.label { display: block; font-size: 11px; font-weight: 700; color: var(--text3); text-transform: uppercase; letter-spacing: .5px; margin-bottom: 5px; }
.labelSmall { display: block; font-size: 10px; font-weight: 700; color: var(--text3); text-transform: uppercase; letter-spacing: .4px; margin-bottom: 5px; }
.input { width: 100%; padding: 9px 12px; background: var(--surface2); border: 1px solid var(--border2); border-radius: var(--radius); font-size: 13px; color: var(--text); outline: none; }
.inputSmall { width: 100%; padding: 9px 10px; background: var(--surface2); border: 1px solid var(--border2); border-radius: var(--radius); font-size: 13px; color: var(--text); outline: none; }
.grid3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 8px; margin-bottom: 13px; }
.preview { font-size: 11px; color: var(--green); margin-bottom: 12px; padding: 8px 12px; background: var(--green-dark); border-radius: 7px; }
```

- [ ] **Step 2: Atualizar `components/catalog/ProductForm.js`**

```jsx
// components/catalog/ProductForm.js
import { CATEGORIES } from '../../lib/constants'
import { fmtBRL, prazoPreco } from '../../lib/format'
import styles from '../../styles/ProductForm.module.css'

export default function ProductForm({ values, onChange }) {
  return (
    <>
      <div className={styles.field}>
        <label className={styles.label}>Categoria</label>
        <select value={values.cat} onChange={e=>onChange('cat',e.target.value)} className={styles.input}>
          {Object.entries(CATEGORIES).map(([grp,cats])=>(<optgroup key={grp} label={grp}>{cats.map(c=><option key={c} value={c}>{c}</option>)}</optgroup>))}
        </select>
      </div>
      <div className={styles.field}>
        <label className={styles.label}>Nome *</label>
        <input value={values.nome} onChange={e=>onChange('nome',e.target.value)} placeholder="Ex: RTX 5060 8GB" className={styles.input}/>
      </div>
      {[['marca','Marca','Ex: NVIDIA, ASUS…'],['desc','Especificações','Ex: 8GB GDDR7…']].map(([k,lbl,ph])=>(
        <div key={k} className={styles.field}>
          <label className={styles.label}>{lbl}</label>
          <input value={values[k]} onChange={e=>onChange(k,e.target.value)} placeholder={ph} className={styles.input}/>
        </div>
      ))}
      <div className={styles.grid3}>
        {[['stock','Estoque','1'],['custo','Custo (R$)','0,00'],['preco','À Vista (R$) *','0,00']].map(([k,lbl,ph])=>(
          <div key={k}><label className={styles.labelSmall}>{lbl}</label><input type="number" value={values[k]} onChange={e=>onChange(k,e.target.value)} placeholder={ph} className={styles.inputSmall}/></div>
        ))}
      </div>
      {values.preco&&<div className={styles.preview}>À vista: <strong>{fmtBRL(parseFloat(values.preco)||0)}</strong> · 12x de <strong>{fmtBRL(prazoPreco(parseFloat(values.preco)||0)/12)}</strong> (+10%)</div>}
    </>
  )
}
```

- [ ] **Step 3: `styles/CatalogTable.module.css`**

```css
.wrap { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius-lg); overflow: hidden; }
.head { padding: 16px 20px; border-bottom: 1px solid var(--border); display: flex; align-items: center; justify-content: space-between; }
.headLeft { display: flex; align-items: center; gap: 8px; }
.headIcon { width: 26px; height: 26px; border-radius: 7px; background: var(--green-dark); display: flex; align-items: center; justify-content: center; font-size: 12px; }
.headTitle { font-size: 13px; font-weight: 700; }
.headRight { display: flex; align-items: center; gap: 8px; }
.headCount { font-size: 12px; color: var(--text3); }
.headDivider { width: 1px; height: 14px; background: var(--border2); }
.tableWrap { overflow-x: auto; }
.table { width: 100%; border-collapse: collapse; font-size: 13px; }
.th { text-align: left; padding: 10px 14px; font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: .6px; color: var(--text3); border-bottom: 1px solid var(--border); background: var(--surface2); white-space: nowrap; }
.tdEmpty { text-align: center; padding: 40px; color: var(--text3); }
.tr:nth-child(even) { background: rgba(255,255,255,.02); }
.td { padding: 11px 14px; border-bottom: 1px solid var(--border); }
.prodName { font-weight: 600; display: flex; align-items: center; gap: 6px; }
.prodBrand { font-size: 11px; color: var(--text3); }
.prodDesc { font-size: 11px; color: var(--text3); max-width: 200px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.catBadge { display: inline-block; padding: 2px 9px; border-radius: 20px; font-size: 11px; font-weight: 600; background: var(--green-dark); color: var(--green); }
.priceVista { font-family: 'DM Mono', monospace; color: var(--green); font-weight: 700; }
.priceInstallment { font-family: 'DM Mono', monospace; color: var(--amber); font-size: 12px; }
.priceCusto { font-family: 'DM Mono', monospace; color: var(--text3); }
.actions { display: flex; gap: 6px; }
.actionEdit { background: transparent; border: 1px solid rgba(34,197,94,.2); border-radius: 7px; color: var(--green); font-size: 12px; padding: 4px 10px; cursor: pointer; }
.actionDelete { background: transparent; border: 1px solid rgba(239,68,68,.2); border-radius: 7px; color: var(--red); font-size: 12px; padding: 4px 10px; cursor: pointer; }
```

- [ ] **Step 4: Atualizar `components/catalog/CatalogTable.js`**

```jsx
// components/catalog/CatalogTable.js
import CatIcon from '../CatIcon'
import { fmtBRL, prazoPreco } from '../../lib/format'
import styles from '../../styles/CatalogTable.module.css'

export default function CatalogTable({ products, syncMsg, onEdit, onDelete }) {
  return (
    <div className={styles.wrap}>
      <div className={styles.head}>
        <div className={styles.headLeft}>
          <div className={styles.headIcon}>📋</div>
          <span className={styles.headTitle}>Produtos Cadastrados</span>
        </div>
        <div className={styles.headRight}>
          <span className={styles.headCount}>{products.length} itens</span>
          <span className={styles.headDivider}/>
          <span style={{fontSize:11,color:syncMsg.color}}>{syncMsg.text}</span>
        </div>
      </div>
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead><tr>{['Produto','Categoria','Estoque','Custo','À Vista','12x (+10%)','Margem',''].map(h=><th key={h} className={styles.th}>{h}</th>)}</tr></thead>
          <tbody>
            {!products.length?<tr><td colSpan={8} className={styles.tdEmpty}>Nenhum produto cadastrado</td></tr>
            :products.map(p=>{
              const prazo=p.prazo||prazoPreco(p.preco),margem=p.custo>0?Math.round(((p.preco-p.custo)/p.preco)*100):null
              const mc=margem===null?'var(--text3)':margem>=30?'var(--green)':margem>=15?'var(--amber)':'var(--red)'
              const sc=!p.stock?'var(--red)':p.stock<=3?'var(--amber)':'var(--green)'
              return(<tr key={p.id} className={styles.tr}>
                <td className={styles.td}>
                  <div className={styles.prodName}><CatIcon cat={p.cat} size={16}/>{p.nome}</div>
                  {p.marca&&<div className={styles.prodBrand}>{p.marca}</div>}
                  {p.desc&&<div className={styles.prodDesc}>{p.desc}</div>}
                </td>
                <td className={styles.td}><span className={styles.catBadge}>{p.cat}</span></td>
                <td className={styles.td} style={{fontWeight:700,color:sc}}>{p.stock??'—'} un</td>
                <td className={`${styles.td} ${styles.priceCusto}`}>{p.custo>0?fmtBRL(p.custo):'—'}</td>
                <td className={`${styles.td} ${styles.priceVista}`}>{fmtBRL(p.preco)}</td>
                <td className={`${styles.td} ${styles.priceInstallment}`}>{fmtBRL(prazo/12)}/x</td>
                <td className={styles.td} style={{fontWeight:700,color:mc}}>{margem!==null?`${margem}%`:'—'}</td>
                <td className={styles.td}>
                  <div className={styles.actions}>
                    <button onClick={()=>onEdit(p)} className={styles.actionEdit}>✏️</button>
                    <button onClick={()=>onDelete(p.id)} className={styles.actionDelete}>🗑</button>
                  </div>
                </td>
              </tr>)
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
```

(`nth-child` no CSS Module cobre a listra zebrada sem precisar de `i%2` no JS — a prop `i` do `.map` deixa de ser necessária aqui.)

- [ ] **Step 5: Verificar**

Run: `npx next build` → `✓ Compiled successfully`.

No dev server: aba Catálogo completa — cadastrar produto (conferir preview de preço), editar (modal reaproveitando o mesmo `ProductForm`), tabela com zebra, cores de margem/estoque e badges de categoria.

- [ ] **Step 6: Commit**

```bash
git add styles/ProductForm.module.css styles/CatalogTable.module.css components/catalog/ProductForm.js components/catalog/CatalogTable.js
git commit -m "refactor: extract ProductForm and CatalogTable styles to CSS Modules"
```

---

### Task 22: Verificação final

**Files:** nenhum (apenas validação)

- [ ] **Step 1: Build de produção**

Run: `npx next build`
Expected: `✓ Compiled successfully`, sem warnings.

- [ ] **Step 2: QA manual completo (repetir checklist da spec)**

No dev server:
1. Builder: 13 passos, busca, seleção de produto, item avulso, navegação, toast de finalização
2. Catálogo: criar, editar, excluir produto
3. Resumo: desconto %/R$, remover item, texto "no cartão de crédito", Gerar PDF (conferir conteúdo do PDF baixado)
4. Alternância de abas preservando estado
5. Responsividade básica: redimensionar a janela e conferir que nada quebra visivelmente (a responsividade completa fica para o bloco 4 do plano geral)

- [ ] **Step 3: Conferir tamanho final de `pages/index.js`**

Run: `wc -l pages/index.js`
Expected: bem abaixo das 447 linhas originais — a maior parte do código agora vive em `components/`, `hooks/` e `lib/`.

- [ ] **Step 4: Parar o servidor de dev**

Encerrar o preview local antes de considerar a task concluída.

- [ ] **Step 5: Commit final (se houver ajustes pendentes)**

```bash
git status
# se houver mudanças não commitadas dos steps de verificação, revisar e commitar
```

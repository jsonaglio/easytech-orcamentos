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

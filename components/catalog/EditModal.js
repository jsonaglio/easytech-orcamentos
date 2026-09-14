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

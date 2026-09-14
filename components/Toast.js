export default function Toast({ message }) {
  return (
    <div style={{position:'fixed',bottom:24,left:'50%',transform:`translateX(-50%) translateY(${message?'0':'8px'})`,background:'var(--surface)',border:'1px solid var(--border2)',color:'var(--text)',padding:'10px 20px',borderRadius:50,fontSize:13,fontWeight:500,zIndex:999,opacity:message?1:0,transition:'all .25s',pointerEvents:'none',whiteSpace:'nowrap'}}>{message}</div>
  )
}

import { fmtBRL, fmtDate, pad, prazoPreco } from '../lib/format'

// Paletas do PDF. 'claro' é pensado para impressão: fundo branco, texto escuro, acento mais escuro (contraste no papel).
const TEMAS = {
  escuro: { bg:'#0D0D0D', hdr:'#1A1A1A', cli:'#222222', box:'#1E1E1E', line:'#2A2A2A', lbl:'#555555', sub:'#A0A0A0', txt:'#F0F0F0', acc:'#22C55E', acct:'#22C55E', pill:'#000000' },
  claro:  { bg:'#FFFFFF', hdr:'#F4F4F5', cli:'#F4F4F5', box:'#FFFFFF', line:'#D4D4D8', lbl:'#6B7280', sub:'#52525B', txt:'#111111', acc:'#16A34A', acct:'#15803D', pill:'#FFFFFF' },
}

export function usePdfOrcamento({ cartItems, cli, desconto, subtotal, total, totalPrazo, showToast, tema = 'escuro' }) {
  const exportPDF = async () => {
    if (!cartItems.length) { showToast('Adicione itens ao orcamento'); return }
    if (!window.jspdf) { await new Promise((res,rej)=>{const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';s.onload=res;s.onerror=rej;document.head.appendChild(s)}) }
    const P=TEMAS[tema]||TEMAS.escuro; const {jsPDF}=window.jspdf; const doc=new jsPDF({unit:'pt',format:'a4'}); const W=595,H=842,M=28
    const rgb=(h)=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]
    const fill=(h)=>{const[r,g,b]=rgb(h);doc.setFillColor(r,g,b)}
    const clr=(h)=>{const[r,g,b]=rgb(h);doc.setTextColor(r,g,b)}
    const strk=(h)=>{const[r,g,b]=rgb(h);doc.setDrawColor(r,g,b)}
    const box=(x,y,w,h)=>doc.rect(x,y,w,h,'F')
    const rbox=(x,y,w,h,r)=>doc.roundedRect(x,y,w,h,r,r,'F')
    const txt=(t,x,y)=>doc.text(String(t),x,y)
    const safe=(s)=>(s||'').replace(/[^\x00-\x7E\xC0-\xFF]/g,'').trim()
    let logoB64=null; try{const res=await fetch('/logo.png');const blob=await res.blob();logoB64=await new Promise(r=>{const rd=new FileReader();rd.onload=e=>r(e.target.result);rd.readAsDataURL(blob)})}catch{}
    fill(P.bg);box(0,0,W,H)
    const HDR_H=110;fill(P.hdr);box(0,0,W,HDR_H);fill(P.acc);box(0,HDR_H-3,W,3)
    if(logoB64)doc.addImage(logoB64,'PNG',M,14,82,82)
    doc.setFont('helvetica','bold');doc.setFontSize(30);clr(P.acct);let cx=M+100
    for(const ch of 'EASYTECH'){txt(ch,cx,62);cx+=doc.getTextWidth(ch)+3}
    doc.setFont('helvetica','normal');doc.setFontSize(8);clr(P.lbl);txt('S T O R E',M+100,78)
    const nowDate=new Date();doc.setFontSize(9);clr(P.sub);txt(fmtDate(nowDate),W-M-doc.getTextWidth(fmtDate(nowDate)),22)
    const CLI_Y=HDR_H+4,CLI_H=64;fill(P.cli);box(0,CLI_Y,W,CLI_H);fill(P.line);box(0,CLI_Y,W,1);box(0,CLI_Y+CLI_H-1,W,1)
    doc.setFont('helvetica','normal');doc.setFontSize(7.5);clr(P.lbl);txt('CLIENTE',M,CLI_Y+18);txt('TELEFONE',W/2,CLI_Y+18)
    doc.setFont('helvetica','bold');doc.setFontSize(13);clr(P.txt);txt(safe(cli.nome)||'CLIENTE',M,CLI_Y+42);txt(safe(cli.tel)||'-',W/2,CLI_Y+42)
    const LBL_Y=CLI_Y+CLI_H+22;doc.setFont('helvetica','bold');doc.setFontSize(10);clr(P.acct);txt('DESCRICAO DO PRODUTO',M,LBL_Y);fill(P.acc);box(M,LBL_Y+4,162,1.5)
    const ITEM_ROW_H=36,BOX_H=16+cartItems.length*ITEM_ROW_H+10,BOX_Y=LBL_Y+12
    fill(P.box);strk(P.line);doc.setLineWidth(1);doc.roundedRect(M,BOX_Y,W-2*M,BOX_H,5,5,'FD')
    let iy=BOX_Y+24
    cartItems.forEach((item,i)=>{
      const qty=item.qty||1
      const itemPreco=item.preco*qty
      const itemPrazo=(item.prazo||prazoPreco(item.preco))*qty
      doc.setFont('helvetica','bold');doc.setFontSize(8);clr(P.acct);txt(item.stepLabel.toUpperCase(),M+12,iy-10)
      doc.setFont('helvetica','bold');doc.setFontSize(10);clr(P.txt);txt(safe(item.nome)+(item.marca?' - '+safe(item.marca):'')+(qty>1?` (x${qty})`:''),M+12,iy)
      const prazo=itemPrazo;clr(P.acct);doc.setFontSize(10)
      const pStr=fmtBRL(itemPreco);txt(pStr,W-M-12-doc.getTextWidth(pStr),iy)
      clr(P.sub);doc.setFont('helvetica','normal');doc.setFontSize(8);const iStr='12x '+fmtBRL(prazo/12);txt(iStr,W-M-12-doc.getTextWidth(iStr),iy+13)
      if(i<cartItems.length-1){fill(P.line);box(M+12,iy+20,W-2*M-24,0.5)};iy+=ITEM_ROW_H
    })
    let totY=BOX_Y+BOX_H+16
    if(desconto>0){doc.setFont('helvetica','normal');doc.setFontSize(9);clr(P.sub);txt('Subtotal',M,totY);txt(fmtBRL(subtotal),W-M-doc.getTextWidth(fmtBRL(subtotal)),totY);totY+=16;clr(P.acct);txt('Desconto',M,totY);const dStr='- '+fmtBRL(desconto);txt(dStr,W-M-doc.getTextWidth(dStr),totY);totY+=16}
    doc.setFont('helvetica','normal');doc.setFontSize(9);clr(P.sub);const instTotal='ou 12x de '+fmtBRL(totalPrazo/12)+' no cartao de credito (total '+fmtBRL(totalPrazo)+')';txt(instTotal,W/2-doc.getTextWidth(instTotal)/2,totY+14)
    if(cli.obs){clr(P.lbl);doc.setFontSize(8);txt('Obs: '+safe(cli.obs),M,totY+28)}
    const VAL_Y=totY+24,VAL_H=54;fill(P.acc);rbox(M,VAL_Y,W-2*M,VAL_H,27)
    doc.setFont('helvetica','bold');doc.setFontSize(11);clr(P.pill);txt('VALOR A VISTA',M+26,VAL_Y+VAL_H/2+4);doc.setFontSize(18);const vs=fmtBRL(total);txt(vs,W-M-doc.getTextWidth(vs)-26,VAL_Y+VAL_H/2+6)
    const FTR_H=72,FTR_Y=H-FTR_H;fill(P.hdr);box(0,FTR_Y,W,FTR_H);fill(P.acc);box(0,FTR_Y,W,2)
    if(logoB64)doc.addImage(logoB64,'PNG',M,FTR_Y+12,44,44)
    doc.setFont('helvetica','bold');doc.setFontSize(9);clr(P.txt);txt('EASYTECH STORE',M+54,FTR_Y+26)
    doc.setFontSize(8);clr(P.acct);txt('INSTAGRAM: @EASYTECHSTORERS',M+54,FTR_Y+38);txt('WHATSAPP: (54) 99137-0566',M+54,FTR_Y+49);txt('WWW.EASYTECHSTORE.COM.BR',M+54,FTR_Y+60)
    const validDate=new Date(nowDate);validDate.setDate(validDate.getDate()+7)
    doc.setFont('helvetica','normal');doc.setFontSize(8);clr(P.sub);const vLabel='VALIDADE DO ORCAMENTO: '+fmtDate(validDate);txt(vLabel,W-M-doc.getTextWidth(vLabel),FTR_Y+36)
    const numOrcPDF='ORC-'+nowDate.getFullYear()+pad(nowDate.getMonth()+1)+pad(nowDate.getDate())+'-'+String(Math.floor(Math.random()*1000)).padStart(3,'0')
    clr(P.lbl);doc.setFontSize(7);txt(numOrcPDF,W-M-doc.getTextWidth(numOrcPDF),FTR_Y+48)
    doc.save('Orcamento_EasyTech_'+(tema==='claro'?'impressao_':'')+(cli.nome?cli.nome.replace(/\s+/g,'_'):'cliente')+'.pdf');showToast('PDF gerado!')
  }

  return { exportPDF }
}

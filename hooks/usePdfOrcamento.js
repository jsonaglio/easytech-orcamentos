import { fmtBRL, fmtDate, pad } from '../lib/format'
import { parcela12x, PARCELAS } from '../lib/preco'

// Paletas do PDF. 'claro' é pensado para impressão: fundo branco, texto escuro, acento mais escuro (contraste no papel).
const TEMAS = {
  escuro: { bg:'#0D0D0D', hdr:'#1A1A1A', cli:'#222222', box:'#1E1E1E', line:'#2A2A2A', lbl:'#555555', sub:'#A0A0A0', txt:'#F0F0F0', acc:'#22C55E', acct:'#22C55E', pill:'#000000' },
  claro:  { bg:'#FFFFFF', hdr:'#F4F4F5', cli:'#F4F4F5', box:'#FFFFFF', line:'#D4D4D8', lbl:'#6B7280', sub:'#52525B', txt:'#111111', acc:'#16A34A', acct:'#15803D', pill:'#FFFFFF' },
}

export function usePdfOrcamento({ cartItems, cli, desconto, subtotal, total, totalCartao, showToast, tema = 'escuro' }) {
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
    const FTR_H=72,FTR_Y=H-FTR_H,LIM=FTR_Y-14
    const newPage=()=>{doc.addPage();fill(P.bg);box(0,0,W,H)}
    const right=(t,x,y)=>txt(t,x-doc.getTextWidth(String(t)),y)
    const wrap=(t,w)=>t?doc.splitTextToSize(String(t),w):[]
    fill(P.bg);box(0,0,W,H)
    const HDR_H=110;fill(P.hdr);box(0,0,W,HDR_H);fill(P.acc);box(0,HDR_H-3,W,3)
    if(logoB64)doc.addImage(logoB64,'PNG',M,14,82,82)
    doc.setFont('helvetica','bold');doc.setFontSize(30);clr(P.acct);let cx=M+100
    for(const ch of 'EASYTECH'){txt(ch,cx,62);cx+=doc.getTextWidth(ch)+3}
    doc.setFont('helvetica','normal');doc.setFontSize(8);clr(P.lbl);txt('S T O R E',M+100,78)
    const nowDate=new Date();doc.setFontSize(9);clr(P.sub);right(fmtDate(nowDate),W-M,22)
    const CLI_Y=HDR_H+4,CLI_H=64;fill(P.cli);box(0,CLI_Y,W,CLI_H);fill(P.line);box(0,CLI_Y,W,1);box(0,CLI_Y+CLI_H-1,W,1)
    const email=safe(cli.email),telX=email?W*0.45:W/2,emX=W*0.68
    doc.setFont('helvetica','normal');doc.setFontSize(7.5);clr(P.lbl);txt('CLIENTE',M,CLI_Y+18);txt('TELEFONE',telX,CLI_Y+18);if(email)txt('E-MAIL',emX,CLI_Y+18)
    doc.setFont('helvetica','bold');doc.setFontSize(13);clr(P.txt);txt(wrap(safe(cli.nome)||'CLIENTE',telX-M-12)[0],M,CLI_Y+42);txt(safe(cli.tel)||'-',telX,CLI_Y+42)
    if(email){doc.setFontSize(9.5);txt(wrap(email,W-M-emX)[0],emX,CLI_Y+42)}
    const LBL_Y=CLI_Y+CLI_H+22;doc.setFont('helvetica','bold');doc.setFontSize(10);clr(P.acct);txt('DESCRIÇÃO DO PRODUTO',M,LBL_Y);fill(P.acc);box(M,LBL_Y+4,162,1.5)

    // Mede cada item (nome pode quebrar em varias linhas) para decidir onde cabe e onde comeca a proxima pagina.
    const NAME_W=W-2*M-24-110
    const rows=cartItems.map(item=>{
      const qty=item.qty||1
      const nome=safe(item.nome)+(item.marca?' - '+safe(item.marca):'')+(qty>1?` (x${qty})`:'')
      doc.setFont('helvetica','bold');doc.setFontSize(10)
      const nl=wrap(nome,NAME_W)
      doc.setFont('helvetica','normal');doc.setFontSize(8)
      const dl=wrap(safe(item.desc),NAME_W).slice(0,2)
      return{item,qty,nl,dl,h:20+nl.length*12+dl.length*10+12}
    })
    let boxY=LBL_Y+12,y=boxY,i=0
    while(i<rows.length){
      const chunk=[];let hsum=14
      while(i<rows.length&&(chunk.length===0||boxY+hsum+rows[i].h+10<=LIM)){chunk.push(rows[i]);hsum+=rows[i].h;i++}
      fill(P.box);strk(P.line);doc.setLineWidth(1);doc.roundedRect(M,boxY,W-2*M,hsum+4,5,5,'FD')
      let iy=boxY+14
      chunk.forEach((r,k)=>{
        const{item,qty,nl,dl}=r
        const itemPreco=item.preco*qty
        doc.setFont('helvetica','bold');doc.setFontSize(8);clr(P.acct);txt(item.stepLabel.toUpperCase(),M+12,iy+4)
        doc.setFont('helvetica','bold');doc.setFontSize(10);clr(P.txt);nl.forEach((l,n)=>txt(l,M+12,iy+18+n*12))
        doc.setFont('helvetica','normal');doc.setFontSize(8);clr(P.sub);dl.forEach((l,n)=>txt(l,M+12,iy+18+nl.length*12+n*10-2))
        doc.setFont('helvetica','bold');doc.setFontSize(10);clr(P.acct);right(fmtBRL(itemPreco),W-M-12,iy+18)
        clr(P.sub);doc.setFont('helvetica','normal');doc.setFontSize(8);right('12x '+fmtBRL(parcela12x(itemPreco)),W-M-12,iy+31)
        if(k<chunk.length-1){fill(P.line);box(M+12,iy+r.h-6,W-2*M-24,0.5)}
        iy+=r.h
      })
      y=boxY+hsum+4
      if(i<rows.length){newPage();doc.setFont('helvetica','bold');doc.setFontSize(9);clr(P.acct);txt('EASYTECH STORE - ORÇAMENTO (continuação)',M,34);boxY=48}
    }

    // Totais, observacoes e pill de valor: se nao couberem, vao para uma pagina nova.
    const obsL=cli.obs?wrap(safe(cli.obs),W-2*M):[]
    const need=16+(desconto>0?32:0)+20+(obsL.length?18+obsL.length*11:0)+10+54
    if(y+need>LIM){newPage();y=30}
    let totY=y+16
    if(desconto>0){doc.setFont('helvetica','normal');doc.setFontSize(9);clr(P.sub);txt('Subtotal',M,totY);right(fmtBRL(subtotal),W-M,totY);totY+=16;clr(P.acct);txt('Desconto',M,totY);right('- '+fmtBRL(desconto),W-M,totY);totY+=16}
    doc.setFont('helvetica','normal');doc.setFontSize(9);clr(P.sub);const instTotal='ou '+PARCELAS+'x de '+fmtBRL(totalCartao/PARCELAS)+' no cartão de crédito (total '+fmtBRL(totalCartao)+')';txt(instTotal,W/2-doc.getTextWidth(instTotal)/2,totY+4)
    totY+=16
    if(obsL.length){
      doc.setFont('helvetica','bold');doc.setFontSize(8);clr(P.acct);txt('OBSERVAÇÕES',M,totY+8)
      doc.setFont('helvetica','normal');doc.setFontSize(9);clr(P.txt);obsL.forEach((l,n)=>txt(l,M,totY+21+n*11))
      totY+=18+obsL.length*11
    }
    const VAL_Y=totY+10,VAL_H=54;fill(P.acc);rbox(M,VAL_Y,W-2*M,VAL_H,27)
    doc.setFont('helvetica','bold');doc.setFontSize(11);clr(P.pill);txt('VALOR A VISTA',M+26,VAL_Y+VAL_H/2+4);doc.setFontSize(18);right(fmtBRL(total),W-M-26,VAL_Y+VAL_H/2+6)

    // Rodape em todas as paginas
    const validDate=new Date(nowDate);validDate.setDate(validDate.getDate()+7)
    const numOrcPDF='ORC-'+nowDate.getFullYear()+pad(nowDate.getMonth()+1)+pad(nowDate.getDate())+'-'+String(Math.floor(Math.random()*1000)).padStart(3,'0')
    const nPages=doc.getNumberOfPages()
    for(let pg=1;pg<=nPages;pg++){
      doc.setPage(pg);fill(P.hdr);box(0,FTR_Y,W,FTR_H);fill(P.acc);box(0,FTR_Y,W,2)
      if(logoB64)doc.addImage(logoB64,'PNG',M,FTR_Y+12,44,44)
      doc.setFont('helvetica','bold');doc.setFontSize(9);clr(P.txt);txt('EASYTECH STORE',M+54,FTR_Y+26)
      doc.setFontSize(8);clr(P.acct);txt('INSTAGRAM: @EASYTECHSTORERS',M+54,FTR_Y+38);txt('WHATSAPP: (54) 99137-0566',M+54,FTR_Y+49);txt('WWW.EASYTECHSTORE.COM.BR',M+54,FTR_Y+60)
      doc.setFont('helvetica','normal');doc.setFontSize(8);clr(P.sub);right('VALIDADE DO ORÇAMENTO: '+fmtDate(validDate),W-M,FTR_Y+36)
      clr(P.lbl);doc.setFontSize(7);right(numOrcPDF+(nPages>1?'  -  PAG. '+pg+'/'+nPages:''),W-M,FTR_Y+48)
    }
    doc.save('Orcamento_EasyTech_'+(tema==='claro'?'impressao_':'')+(cli.nome?cli.nome.replace(/\s+/g,'_'):'cliente')+'.pdf');showToast('PDF gerado!')
  }

  return { exportPDF }
}

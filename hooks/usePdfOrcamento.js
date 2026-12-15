import { fmtBRL, fmtDate, numeroOrcamento } from '../lib/format'
import { parcela12x, PARCELAS } from '../lib/preco'
import { desenhaLogo } from '../lib/logoPdf'
import { carregaFonte } from '../lib/fontePdf'

// Paletas do PDF, as mesmas da interface. 'claro' é para impressão: o verde só aparece em faixas e na barra do total;
// texto fica preto, porque verde sobre branco não tem contraste suficiente no papel.
const TEMAS = {
  escuro: { bg:'#0A0A0A', hdr:'#121212', cli:'#161616', box:'#121212', line:'#2A2A2A', lbl:'#8A8A8A', sub:'#A3A3A3', txt:'#F2F2F2', acc:'#54C72C', acct:'#54C72C', pill:'#0A0A0A', logo:'#54C72C' },
  claro:  { bg:'#FFFFFF', hdr:'#F4F4F4', cli:'#F4F4F4', box:'#FFFFFF', line:'#DDDDDD', lbl:'#6B6B6B', sub:'#4D4D4D', txt:'#111111', acc:'#54C72C', acct:'#111111', pill:'#0A0A0A', logo:'#111111' },
}

export function usePdfOrcamento({ cartItems, cli, desconto, subtotal, total, totalCartao, showToast, tema = 'escuro' }) {
  const exportPDF = async () => {
    if (!cartItems.length) { showToast('Adicione itens ao orçamento'); return }
    // Número reservado no servidor antes de montar o PDF: sem número, não gera (evita orçamento sem identificação).
    let numOrcPDF
    try {
      const r=await fetch('/api/orcamentos/numero',{method:'POST'}); const d=await r.json().catch(()=>({}))
      if(!r.ok||!Number.isInteger(d.numero)) throw new Error('numero')
      numOrcPDF=numeroOrcamento(d.numero)
    } catch { showToast('Não foi possível gerar o número do orçamento. Tente de novo.'); return }
    const { jsPDF } = await import('jspdf') // carregado só ao gerar o PDF
    const P=TEMAS[tema]||TEMAS.escuro; const doc=new jsPDF({unit:'pt',format:'a4'}); const W=595,H=842,M=28
    const F=await carregaFonte(doc); doc.setFont(F,'normal') // Montserrat; Helvetica se a fonte não carregar
    const rgb=(h)=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]
    const fill=(h)=>{const[r,g,b]=rgb(h);doc.setFillColor(r,g,b)}
    const clr=(h)=>{const[r,g,b]=rgb(h);doc.setTextColor(r,g,b)}
    const strk=(h)=>{const[r,g,b]=rgb(h);doc.setDrawColor(r,g,b)}
    const box=(x,y,w,h)=>doc.rect(x,y,w,h,'F')
    const rbox=(x,y,w,h,r)=>doc.roundedRect(x,y,w,h,r,r,'F')
    const txt=(t,x,y)=>doc.text(String(t),x,y)
    // As fontes do PDF cobrem Latin-1: mantém acentos, ·, º e ª; remove emoji e outros símbolos.
    const safe=(s)=>(s||'').replace(/[^\x00-\x7E\xA0-\xFF]/g,'').trim()
    const FTR_H=72,FTR_Y=H-FTR_H,LIM=FTR_Y-14
    const newPage=()=>{doc.addPage();fill(P.bg);box(0,0,W,H)}
    const cabContinuacao=()=>{desenhaLogo(doc,{x:M,y:14,altura:22,cor:rgb(P.logo)});doc.setFont(F,'bold');doc.setFontSize(9);clr(P.acct);txt('ORÇAMENTO (continuação)',M+100,30)}
    const right=(t,x,y)=>txt(t,x-doc.getTextWidth(String(t)),y)
    const wrap=(t,w)=>t?doc.splitTextToSize(String(t),w):[]
    fill(P.bg);box(0,0,W,H)
    const HDR_H=110;fill(P.hdr);box(0,0,W,HDR_H);fill(P.acc);box(0,HDR_H-3,W,3)
    desenhaLogo(doc,{x:M,y:26,altura:60,cor:rgb(P.logo)})
    const nowDate=new Date();doc.setFontSize(9);clr(P.sub);right(fmtDate(nowDate),W-M,22)
    const CLI_Y=HDR_H+4,CLI_H=64;fill(P.cli);box(0,CLI_Y,W,CLI_H);fill(P.line);box(0,CLI_Y,W,1);box(0,CLI_Y+CLI_H-1,W,1)
    const email=safe(cli.email),telX=email?W*0.45:W/2,emX=W*0.68
    doc.setFont(F,'normal');doc.setFontSize(7.5);clr(P.lbl);txt('CLIENTE',M,CLI_Y+18);txt('TELEFONE',telX,CLI_Y+18);if(email)txt('E-MAIL',emX,CLI_Y+18)
    doc.setFont(F,'bold');doc.setFontSize(13);clr(P.txt);txt(wrap(safe(cli.nome)||'CLIENTE',telX-M-12)[0],M,CLI_Y+42);txt(safe(cli.tel)||'-',telX,CLI_Y+42)
    if(email){doc.setFontSize(9.5);txt(wrap(email,W-M-emX)[0],emX,CLI_Y+42)}
    const LBL_Y=CLI_Y+CLI_H+22;doc.setFont(F,'bold');doc.setFontSize(10);clr(P.acct);txt('DESCRIÇÃO DO PRODUTO',M,LBL_Y);fill(P.acc);box(M,LBL_Y+4,doc.getTextWidth('DESCRIÇÃO DO PRODUTO'),1.5)

    // Mede cada item (nome pode quebrar em varias linhas) para decidir onde cabe e onde comeca a proxima pagina.
    const NAME_W=W-2*M-24-110
    const rows=cartItems.map(item=>{
      const qty=item.qty||1
      const nome=safe(item.nome)+(item.marca?' - '+safe(item.marca):'')+(qty>1?` (x${qty})`:'')
      doc.setFont(F,'bold');doc.setFontSize(10)
      const nl=wrap(nome,NAME_W)
      doc.setFont(F,'normal');doc.setFontSize(8)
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
        doc.setFont(F,'bold');doc.setFontSize(8);clr(P.acct);txt(item.stepLabel.toUpperCase(),M+12,iy+4)
        doc.setFont(F,'bold');doc.setFontSize(10);clr(P.txt);nl.forEach((l,n)=>txt(l,M+12,iy+18+n*12))
        doc.setFont(F,'normal');doc.setFontSize(8);clr(P.sub);dl.forEach((l,n)=>txt(l,M+12,iy+18+nl.length*12+n*10-2))
        doc.setFont(F,'bold');doc.setFontSize(10);clr(P.acct);right(fmtBRL(itemPreco),W-M-12,iy+18)
        clr(P.sub);doc.setFont(F,'normal');doc.setFontSize(8);right('12x '+fmtBRL(parcela12x(itemPreco)),W-M-12,iy+31)
        if(k<chunk.length-1){fill(P.line);box(M+12,iy+r.h-6,W-2*M-24,0.5)}
        iy+=r.h
      })
      y=boxY+hsum+4
      if(i<rows.length){newPage();cabContinuacao();boxY=48}
    }

    // Totais, observacoes e pill de valor: se nao couberem, vao para uma pagina nova.
    doc.setFont(F,'normal');doc.setFontSize(9) // mesma fonte usada para desenhar a observação
    const obsL=cli.obs?wrap(safe(cli.obs),W-2*M):[]
    const need=16+(desconto>0?32:0)+20+(obsL.length?18+obsL.length*11:0)+10+54
    if(y+need>LIM){newPage();cabContinuacao();y=48}
    let totY=y+16
    if(desconto>0){doc.setFont(F,'normal');doc.setFontSize(9);clr(P.sub);txt('Subtotal',M,totY);right(fmtBRL(subtotal),W-M,totY);totY+=16;clr(P.acct);txt('Desconto',M,totY);right('- '+fmtBRL(desconto),W-M,totY);totY+=16}
    doc.setFont(F,'normal');doc.setFontSize(9);clr(P.sub);const instTotal='ou '+PARCELAS+'x de '+fmtBRL(totalCartao/PARCELAS)+' no cartão de crédito (total '+fmtBRL(totalCartao)+')';txt(instTotal,W/2-doc.getTextWidth(instTotal)/2,totY+4)
    totY+=16
    if(obsL.length){
      doc.setFont(F,'bold');doc.setFontSize(8);clr(P.acct);txt('OBSERVAÇÕES',M,totY+8)
      doc.setFont(F,'normal');doc.setFontSize(9);clr(P.txt);obsL.forEach((l,n)=>txt(l,M,totY+21+n*11))
      totY+=18+obsL.length*11
    }
    const VAL_Y=totY+10,VAL_H=54;fill(P.acc);rbox(M,VAL_Y,W-2*M,VAL_H,27)
    doc.setFont(F,'bold');doc.setFontSize(11);clr(P.pill);txt('TOTAL À VISTA',M+26,VAL_Y+VAL_H/2+4);doc.setFontSize(18);right(fmtBRL(total),W-M-26,VAL_Y+VAL_H/2+6)

    // Rodape em todas as paginas
    const validDate=new Date(nowDate);validDate.setDate(validDate.getDate()+7)
    const nPages=doc.getNumberOfPages()
    for(let pg=1;pg<=nPages;pg++){
      doc.setPage(pg);fill(P.hdr);box(0,FTR_Y,W,FTR_H);fill(P.acc);box(0,FTR_Y,W,2)
      desenhaLogo(doc,{x:M,y:FTR_Y+14,altura:44,cor:rgb(P.logo),simbolo:true})
      doc.setFontSize(8);clr(P.acct);txt('INSTAGRAM: @EASYTECHSTORERS',M+62,FTR_Y+26);txt('WHATSAPP: (54) 99137-0566',M+62,FTR_Y+38);txt('WWW.EASYTECHSTORE.COM.BR',M+62,FTR_Y+50)
      doc.setFont(F,'normal');doc.setFontSize(8);clr(P.sub);right('VALIDADE DO ORÇAMENTO: '+fmtDate(validDate),W-M,FTR_Y+36)
      clr(P.lbl);doc.setFontSize(7);right(numOrcPDF+(nPages>1?'  -  PAG. '+pg+'/'+nPages:''),W-M,FTR_Y+48)
    }
    doc.save(numOrcPDF+'_EasyTech_'+(tema==='claro'?'impressao_':'')+(safe(cli.nome)?safe(cli.nome).replace(/\s+/g,'_'):'cliente')+'.pdf');showToast(`PDF ${numOrcPDF} gerado`)
  }

  return { exportPDF }
}

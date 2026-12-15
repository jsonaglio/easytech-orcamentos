// Embute a Montserrat (TTF em /public/fonts, pesos 400 e 700) no jsPDF.
// Se o download falhar, devolve 'helvetica' e o PDF sai mesmo assim.
let cache = null

const paraBase64 = (buf) => {
  const bytes = new Uint8Array(buf)
  let s = ''
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  return btoa(s)
}

export async function carregaFonte(doc) {
  try {
    cache ??= Promise.all([400, 700].map(peso =>
      fetch(`/fonts/montserrat-${peso}.ttf`).then(r => { if (!r.ok) throw new Error('fonte'); return r.arrayBuffer() }).then(paraBase64)))
    const [normal, bold] = await cache
    doc.addFileToVFS('Montserrat-400.ttf', normal)
    doc.addFont('Montserrat-400.ttf', 'Montserrat', 'normal')
    doc.addFileToVFS('Montserrat-700.ttf', bold)
    doc.addFont('Montserrat-700.ttf', 'Montserrat', 'bold')
    return 'Montserrat'
  } catch {
    cache = null
    return 'helvetica'
  }
}

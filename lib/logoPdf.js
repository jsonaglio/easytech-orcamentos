import { LOGO_VIEWBOX, LOGO_PATHS, LOGO_SIMBOLO_IDX } from './logoPaths'

const SIMBOLO_VIEWBOX = [32, 378, 368, 324]

// Desenha o logo como vetor no jsPDF (sem imagem). Devolve a largura usada.
export function desenhaLogo(doc, { x, y, altura, cor, simbolo = false }) {
  const [vx, vy, vw, vh] = simbolo ? SIMBOLO_VIEWBOX : LOGO_VIEWBOX
  const s = altura / vh
  const idx = simbolo ? LOGO_SIMBOLO_IDX : LOGO_PATHS.map((_, i) => i)
  doc.setFillColor(...cor)
  for (const i of idx) {
    const pts = LOGO_PATHS[i]
    const [x0, y0] = pts[0]
    const ox = x + (x0 - vx) * s
    const oy = y + (y0 - vy) * s
    // doc.lines espera deslocamentos em relação ao ponto anterior
    const relativos = pts.slice(1).map(([px, py], k) => [(px - pts[k][0]) * s, (py - pts[k][1]) * s])
    doc.lines(relativos, ox, oy, [1, 1], 'F', true)
  }
  return vw * s
}

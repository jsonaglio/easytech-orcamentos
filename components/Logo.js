import { LOGO_VIEWBOX, LOGO_PATHS, LOGO_SIMBOLO_IDX } from '../lib/logoPaths'

const SIMBOLO_VIEWBOX = [32, 378, 368, 324]

const toD = (pts) => 'M' + pts.map(([x, y]) => `${x} ${y}`).join(' L') + ' Z'

// Logo em SVG inline. A cor vem do CSS (currentColor); o texto do logo é desenho, não fonte.
export default function Logo({ variante = 'horizontal', altura = 36, style, className }) {
  const simbolo = variante === 'simbolo'
  const [x, y, w, h] = simbolo ? SIMBOLO_VIEWBOX : LOGO_VIEWBOX
  const idx = simbolo ? LOGO_SIMBOLO_IDX : LOGO_PATHS.map((_, i) => i)
  return (
    <svg
      role="img"
      aria-label="Easy Tech"
      viewBox={`${x} ${y} ${w} ${h}`}
      height={altura}
      width={(altura * w) / h}
      fill="currentColor"
      style={style}
      className={className}
    >
      {idx.map((i) => <path key={i} d={toD(LOGO_PATHS[i])} />)}
    </svg>
  )
}

import Icon from './Icon'

const ARQUIVO = {
  'Placa-Mãe': 'motherboard', 'Processador': 'cpu', 'Memória RAM': 'ram', 'Placa de Vídeo': 'gpu',
  'Armazenamento': 'ssd', 'Fonte': 'psu', 'Gabinete': 'gabinete', 'Cooler': 'cooler',
  'Monitor': 'monitor', 'Teclado': 'teclado', 'Mouse': 'mouse', 'Headset': 'headset', 'Montagem': 'montagem',
}

// O SVG da categoria vira máscara: a cor vem do texto em volta (currentColor), não do arquivo.
export default function CatIcon({ cat, size = 20, className }) {
  const arq = ARQUIVO[cat]
  if (!arq) return <Icon nome="box" size={size} className={className} />
  const mask = `url(/icons/${arq}.svg) center / contain no-repeat`
  // style só com valores dinâmicos (tamanho e arquivo da categoria)
  return <span aria-hidden="true" className={className} style={{ display: 'inline-block', flex: 'none', width: size, height: size, background: 'currentColor', WebkitMask: mask, mask }} />
}

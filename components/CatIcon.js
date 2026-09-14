const CAT_ICON_B64 = {
  motherboard: '/icons/motherboard.svg', cpu: '/icons/cpu.svg',
  ram: '/icons/ram.svg', gpu: '/icons/gpu.svg', ssd: '/icons/ssd.svg',
  psu: '/icons/psu.svg', gabinete: '/icons/gabinete.svg', cooler: '/icons/cooler.svg',
  monitor: '/icons/monitor.svg', teclado: '/icons/teclado.svg',
  mouse: '/icons/mouse.svg', headset: '/icons/headset.svg', montagem: '/icons/montagem.svg',
}

export default function CatIcon({ cat, size=20, style={} }) {
  const map = {
    'Placa-Mãe': CAT_ICON_B64.motherboard, 'Processador': CAT_ICON_B64.cpu,
    'Memória RAM': CAT_ICON_B64.ram, 'Placa de Vídeo': CAT_ICON_B64.gpu,
    'Armazenamento': CAT_ICON_B64.ssd, 'Fonte': CAT_ICON_B64.psu,
    'Gabinete': CAT_ICON_B64.gabinete, 'Cooler': CAT_ICON_B64.cooler,
    'Monitor': CAT_ICON_B64.monitor, 'Teclado': CAT_ICON_B64.teclado,
    'Mouse': CAT_ICON_B64.mouse, 'Headset': CAT_ICON_B64.headset,
    'Montagem': CAT_ICON_B64.montagem,
  }
  const src = map[cat]
  const fallback = { 'Webcam':'📸','Mousepad':'🖱','Notebook':'💻','Smartphone':'📱','Instalação SO':'💾','Manutenção':'🔩','Acessório':'🔗','Outro':'📦' }
  if (src) return <img src={src} alt={cat} style={{ width:size, height:size, objectFit:'contain', ...style }} />
  return <span style={{ fontSize:size, ...style }}>{fallback[cat]||'📦'}</span>
}

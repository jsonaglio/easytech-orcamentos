export const CATEGORIES = {
  '🖥 Componentes PC': ['Placa-Mãe','Processador','Memória RAM','Placa de Vídeo','Armazenamento','Fonte','Gabinete','Cooler'],
  '🖱 Periféricos': ['Monitor','Teclado','Mouse','Headset','Webcam','Mousepad'],
  '💻 Portáteis': ['Notebook','Smartphone'],
  '🔧 Serviços': ['Montagem','Instalação SO','Manutenção'],
  '📦 Outros': ['Acessório','Outro'],
}

export const STEPS = [
  { key: 'Placa-Mãe', label: 'Placa-Mãe', sub: 'Base do setup', required: true },
  { key: 'Processador', label: 'Processador', sub: 'O cérebro do computador', required: true },
  { key: 'Memória RAM', label: 'Memória RAM', sub: 'Velocidade e multitarefa', required: true },
  { key: 'Placa de Vídeo', label: 'Placa de Vídeo', sub: 'Games, design e renderização', required: false },
  { key: 'Armazenamento', label: 'Armazenamento', sub: 'SSD ou HD', required: true },
  { key: 'Fonte', label: 'Fonte', sub: 'Alimente tudo com segurança', required: true },
  { key: 'Gabinete', label: 'Gabinete', sub: 'Visual e ventilação do setup', required: false },
  { key: 'Cooler', label: 'Cooler', sub: 'Temperaturas sob controle', required: false },
  { key: 'Monitor', label: 'Monitor', sub: 'A janela do setup', required: false },
  { key: 'Teclado', label: 'Teclado', sub: 'Periférico de entrada', required: false },
  { key: 'Mouse', label: 'Mouse', sub: 'Precisão nos movimentos', required: false },
  { key: 'Headset', label: 'Headset', sub: 'Áudio imersivo', required: false },
  { key: 'Montagem', label: 'Montagem', sub: 'Montagem profissional Easy Tech', required: false },
]

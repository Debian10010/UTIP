// Constantes globais do sistema UTIP

export const PROVINCES = [
  'Niassa',
  'Cabo Delgado',
  'Nampula',
  'Zambézia',
  'Tete',
  'Manica',
  'Sofala',
  'Inhambane',
  'Gaza',
  'Província de Maputo',
  'Cidade de Maputo',
]

export const MODULES = [
  {
    id: 'strategic',
    number: '01',
    title: 'Inteligência Estratégica',
    short: 'Estratégica',
    color: '#245B8F',
    bg: '#EBF3FB',
    desc: 'Cenários, riscos e ameaças à segurança nacional.',
  },
  {
    id: 'criminal',
    number: '02',
    title: 'Inteligência Criminal',
    short: 'Criminal',
    color: '#C94A4A',
    bg: '#FDEAEA',
    desc: 'Combate ao crime, protecção de pessoas e redução de vulnerabilidades.',
  },
  {
    id: 'operational',
    number: '03',
    title: 'Inteligência Operacional e Territorial',
    short: 'Operacional',
    color: '#21865B',
    bg: '#E8F6F1',
    desc: 'Garantir a presença, a resposta e a coordenação no terreno.',
  },
  {
    id: 'digital',
    number: '04',
    title: 'Inteligência Digital, Dados e IA',
    short: 'Digital e IA',
    color: '#7C3AED',
    bg: '#F3F0FD',
    desc: 'Dados que geram conhecimento, tecnologia que multiplica a eficácia.',
  },
]

export const VALIDATION_STATES = [
  'Rascunho',
  'Submetido',
  'Em validação',
  'Validado',
  'Devolvido para correcção',
  'Arquivado',
]

export const CONFIDENCE_LEVELS = ['Baixa', 'Média', 'Alta']

export const TREND_OPTIONS = [
  'Melhoria',
  'Estável',
  'Agravamento',
  'Situação mista',
  'Sem dados suficientes',
]

export const PRIORITY_OPTIONS = ['Baixa', 'Média', 'Alta', 'Crítica']

// Categorias por módulo
export const STRATEGIC_CATEGORIES = [
  'Segurança pública',
  'Estabilidade social',
  'Economia e meios de subsistência',
  'Infra-estruturas críticas',
  'Fronteiras e dinâmica regional',
  'Riscos ambientais',
  'Riscos digitais e cibersegurança',
  'Instabilidade política',
  'Criminalidade organizada transnacional',
  'Terrorismo e extremismo',
  'Outros',
]

export const CRIMINAL_CATEGORIES = [
  'Crimes contra o património',
  'Crimes violentos',
  'Crimes económicos e financeiros',
  'Tráfico de drogas',
  'Tráfico de pessoas',
  'Crimes ambientais',
  'Cibercrime',
  'Crimes fronteiriços e transnacionais',
  'Corrupção e branqueamento de capitais',
  'Outros',
]

export const OPERATIONAL_CATEGORIES = [
  'Patrulhamento',
  'Operação específica',
  'Posto de controlo',
  'Acção comunitária',
  'Apoio humanitário',
  'Monitorização territorial',
  'Coordenação interinstitucional',
  'Outros',
]

export const DIGITAL_CATEGORIES = [
  'Cibersegurança',
  'Sistemas de informação',
  'Rede e comunicações',
  'Bases de dados',
  'IA / Machine Learning',
  'Fraudes digitais',
  'Qualidade dos dados',
  'Outros',
]

export const EXECUTION_STATES = [
  'Não iniciada',
  'Em curso',
  'Concluída',
  'Atrasada',
  'Cancelada',
  'Em análise',
]

export const IMPACT_LEVELS = ['Baixo', 'Médio', 'Alto', 'Crítico']

export const SYSTEM_TYPES = [
  'Sistema de Gestão',
  'Plataforma Digital',
  'Rede Corporativa',
  'Base de Dados',
  'Serviços de IA',
  'Outros',
]

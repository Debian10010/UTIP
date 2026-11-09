// Constantes globais do sistema UTIP
// República de Moçambique — Polícia da República de Moçambique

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

// Estados oficiais de validação e fluxo do sistema
export const VALIDATION_STATES = [
  'Pendente',
  'Em análise',
  'Validado',
  'Rejeitado',
  'Rascunho',
  'Submetido',
  'Em validação',
  'Devolvido para correcção',
  'Arquivado',
]

// ── CLASSIFICAÇÕES OFICIAIS DO MÓDULO 1 (EXCEL UTIP) ─────────────────────────
export const STRATEGIC_PERIODICITIES = [
  'Diário',
  'Semanal',
  'Mensal',
  'Trimestral',
]

export const STRATEGIC_TRENDS = [
  'Melhoria',
  'Estável',
  'Agravamento',
  'Situação mista',
  'Sem dados',
]

export const STRATEGIC_IMPACTS = [
  'Baixo',
  'Moderado',
  'Alto',
  'Crítico',
  'Não avaliado',
]

export const STRATEGIC_TIME_HORIZONS = [
  'Imediato',
  'Curto prazo',
  'Médio prazo',
  'Longo prazo',
]

export const STRATEGIC_PRIORITIES = [
  'Normal',
  'Prioritária',
  'Urgente',
]

export const STRATEGIC_VERIFICATION_STATES = [
  'Pendente',
  'Em análise',
  'Verificado',
]

export const STRATEGIC_RECORD_STATES = [
  'Pendente',
  'Em análise',
  'Validado',
  'Rejeitado',
]

export const STRATEGIC_CONFIDENCE_LEVELS = [
  'Baixa',
  'Média',
  'Alta',
  'Muito Alta',
]

export const STRATEGIC_CATEGORIES = [
  'Segurança pública',
  'Estabilidade social',
  'Economia e meios de subsistência',
  'Infra-estruturas críticas',
  'Fronteiras e dinâmica regional',
  'Riscos ambientais',
  'Riscos digitais e tecnológicos',
  'Avaliação estratégica territorial',
  'Criminalidade organizada transnacional',
  'Terrorismo e extremismo',
  'Outros',
]

export const STRATEGIC_PRODUCTS = [
  'Relatório de situação estratégica',
  'Nota de alerta estratégico',
  'Análise de tendências',
  'Relatório de risco estratégico',
  'Nota de análise estratégica',
  'Recomendações para decisão',
]

// Compatibilidade com módulos existentes
export const CONFIDENCE_LEVELS = ['Baixa', 'Média', 'Alta', 'Muito Alta']
export const TREND_OPTIONS = ['Melhoria', 'Estável', 'Agravamento', 'Situação mista', 'Sem dados']
export const PRIORITY_OPTIONS = ['Normal', 'Prioritária', 'Urgente', 'Baixa', 'Média', 'Alta', 'Crítica']
export const IMPACT_LEVELS = ['Baixo', 'Moderado', 'Médio', 'Alto', 'Crítico', 'Não avaliado']

// Módulo 3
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

// Módulo 4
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

export const SYSTEM_TYPES = [
  'Sistema de Gestão',
  'Plataforma Digital',
  'Rede Corporativa',
  'Base de Dados',
  'Serviços de IA',
  'Outros',
]


// Módulo 2 — Inteligência Criminal (Oficial UTIP)
export const CRIMINAL_PERIODICITIES = [
  'Diário',
  'Semanal',
  'Mensal',
  'Trimestral',
]

export const CRIMINAL_CATEGORIES = [
  'Crimes contra pessoas',
  'Crimes contra património',
  'Crimes violentos',
  'Crime organizado',
  'Crimes económico-financeiros',
  'Tráfico de drogas',
  'Tráfico de pessoas',
  'Cibercrime',
  'Crimes rodoviários',
  'Violência doméstica',
  'Crimes ambientais',
  'Crimes fronteiriços e transnacionais',
  'Outros',
]

export const CRIMINAL_TRENDS = [
  'Aumentou',
  'Estável',
  'Diminuiu',
  'Mista',
  'Sem dados suficientes',
]

export const CRIMINAL_VERIFICATION_STATES = [
  'Pendente',
  'Em análise',
  'Verificado',
]

export const CRIMINAL_RECURRENT_PATTERNS = [
  'Sim',
  'Não',
  'Em confirmação',
  'Por determinar',
]

export const CRIMINAL_COMMUNITY_IMPACTS = [
  'Baixo',
  'Moderado',
  'Alto',
  'Crítico',
  'Não avaliado',
]

export const CRIMINAL_RELIABILITY_LEVELS = [
  'Baixa',
  'Média',
  'Alta',
  'Não avaliada',
]

export const CRIMINAL_CONFIDENCE_LEVELS = [
  'Baixa',
  'Média',
  'Alta',
  'Não avaliada',
]

export const CRIMINAL_ANALYTICAL_PRIORITIES = [
  'Rotina',
  'Prioritária',
  'Urgente',
]

export const CRIMINAL_REQUIRED_PRODUCTS = [
  'Relatório estatístico',
  'Análise de tendências',
  'Alerta analítico',
  'Briefing',
  'Relatório temático',
  'Outro',
]

export const CRIMINAL_RECORD_STATES = [
  'Pendente',
  'Em análise',
  'Validado',
  'Rejeitado',
]

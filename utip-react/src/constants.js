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

// ── Lista Oficial de Meses em Português e Anos de Referência ──────────────────
export const ALL_MONTHS_PT = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
]

export const REFERENCE_YEARS = [2026, 2025, 2024, 2023, 2022]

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
export const OPERATIONAL_CATEGORIES_LEGACY = [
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


// Módulo 3 — Inteligência Operacional e Territorial (Oficial UTIP)
export const OPERATIONAL_PERIODICITIES = [
  'Diário',
  'Semanal',
  'Mensal',
  'Trimestral',
]

export const OPERATIONAL_CATEGORIES = [
  'Planeamento e coordenação',
  'Patrulhamento (registo agregado)',
  'Gestão de ocorrências',
  'Protecção comunitária',
  'Coordenação de resposta',
  'Gestão de recursos',
  'Prevenção e sensibilização',
  'Apoio interinstitucional',
  'Outra categoria autorizada',
]

export const OPERATIONAL_INCIDENCE_AREAS = [
  'Urbana',
  'Periurbana',
  'Rural',
  'Mista',
  'Não especificada',
]

export const OPERATIONAL_TRENDS = [
  'Agravamento',
  'Estável',
  'Redução',
  'Crescente',
  'Decrescente',
  'Não aplicável',
]

export const OPERATIONAL_VERIFICATION_STATES = [
  'Não verificado',
  'Em verificação',
  'Verificado',
  'Inconclusivo',
]

export const OPERATIONAL_COORDINATION_LEVELS = [
  'Elevada',
  'Moderada',
  'Reduzida',
  'Não avaliada',
  'Parcialmente adequada',
  'Adequados',
]

export const OPERATIONAL_AVAILABLE_RESOURCES = [
  'Adequados',
  'Parcialmente adequados',
  'Insuficientes',
  'Não avaliados',
]

export const OPERATIONAL_CONSTRAINTS = [
  'Pessoal',
  'Equipamento',
  'Transporte',
  'Comunicações',
  'Formação',
  'Coordenação',
  'Logística',
  'Outro constrangimento geral',
  'Sem constrangimento reportado',
]

export const OPERATIONAL_COMMUNITY_IMPACTS = [
  'Sem impacto identificado',
  'Baixo',
  'Moderado',
  'Elevado',
  'Não avaliado',
]

export const OPERATIONAL_PRIORITIES = [
  'Crítica',
  'Alta',
  'Média',
  'Baixa',
]

export const OPERATIONAL_RESPONSE_STATES = [
  'Pendente',
  'Em tratamento',
  'Encaminhada',
  'Concluída',
  'Sem resposta registada',
  'Não aplicável',
]

export const OPERATIONAL_RECORD_STATES = [
  'Rascunho',
  'Submetido',
  'Em validação',
  'Validado',
  'Devolvido para correcção',
]

export const OPERATIONAL_REQUIRED_PRODUCTS = [
  'Relatório de situação',
  'Análise de tendências',
  'Mapa temático agregado',
  'Relatório de desempenho',
  'Nota de alerta não sensível',
  'Recomendação de gestão',
]
// ── MÓDULO 4 — INTELIGÊNCIA DIGITAL, DADOS E IA (OFICIAL UTIP) ──────────────

export const DIGITAL_DOMAINS = [
  'Sistemas de informação',
  'Dados e qualidade',
  'Cibersegurança (registo agregado)',
  'Inteligência Artificial e automação',
  'Infraestrutura digital',
  'Privacidade e protecção de dados',
  'Interoperabilidade',
  'Continuidade de serviço',
  'Literacia e formação digital',
]

export const DIGITAL_RECORD_CATEGORIES = [
  'Incidente',
  'Indicador de desempenho',
  'Avaliação de sistema',
  'Avaliação de dados',
  'Avaliação de IA',
  'Necessidade de apoio',
  'Risco identificado',
  'Melhoria proposta',
]

export const DIGITAL_SYSTEM_STATES = [
  'Operacional',
  'Degradado',
  'Indisponível',
  'Em manutenção',
  'Não avaliado',
  'Não aplicável',
]

export const DIGITAL_IMPACT_LEVELS = [
  'Baixo',
  'Moderado',
  'Elevado',
  'Crítico',
  'Não avaliado',
]

export const DIGITAL_VERIFICATION_STATES = [
  'Não verificado',
  'Em verificação',
  'Verificado',
  'Inconclusivo',
]

export const DIGITAL_RISK_CATEGORIES = [
  'Baixo',
  'Moderado',
  'Elevado',
  'Crítico',
  'Não avaliado',
]

export const DIGITAL_PRIORITIES = [
  'Crítica',
  'Alta',
  'Média',
  'Baixa',
]

export const DIGITAL_RESPONSE_MEASURES = [
  'Actualização/patch autorizado',
  'Recuperação/restauro',
  'Revisão de acessos autorizada',
  'Análise técnica',
  'Formação e sensibilização',
  'Melhoria de processo',
  'Escalonamento institucional',
  'Outra medida autorizada',
  'Não aplicável',
]

export const DIGITAL_RESPONSE_STATES = [
  'Pendente',
  'Em tratamento',
  'Encaminhada',
  'Concluída',
  'Sem resposta registada',
  'Não aplicável',
]

export const DIGITAL_DATA_TYPES = [
  'Dados agregados',
  'Dados administrativos',
  'Dados operacionais agregados',
  'Dados pessoais',
  'Dados sensíveis',
  'Metadados',
  'Dados públicos',
  'Não determinado',
]

export const DIGITAL_PERSONAL_DATA_OPTIONS = [
  'Sim',
  'Não',
  'Por determinar',
]

export const DIGITAL_PRIVACY_ASSESSMENTS = [
  'Concluída',
  'Pendente',
  'Não necessária',
  'A avaliar',
]

export const DIGITAL_AI_USE_OPTIONS = [
  'Sim',
  'Não',
  'Em avaliação',
  'Não aplicável',
]

export const DIGITAL_AI_PURPOSES = [
  'Apoio à análise',
  'Classificação de informação',
  'Detecção de padrões agregados',
  'Previsão/estimativa',
  'Automação administrativa',
  'Pesquisa documental',
  'Outro uso autorizado',
  'Não especificado',
]

export const DIGITAL_SUPERVISION_LEVELS = [
  'Obrigatória e documentada',
  'Parcial',
  'Não confirmada',
  'Não aplicável',
]

export const DIGITAL_BIAS_RISK_OPTIONS = [
  'Identificado',
  'Não identificado',
  'Por avaliar',
  'Não aplicável',
]

export const DIGITAL_DATA_QUALITY_OPTIONS = [
  'Boa',
  'Suficiente',
  'Limitada',
  'Não avaliada',
]

export const DIGITAL_RECORD_STATES = [
  'Rascunho',
  'Submetido',
  'Em validação',
  'Validado',
  'Devolvido para correcção',
]

export const DIGITAL_INTELLIGENCE_PRODUCTS = [
  'Relatório de situação digital',
  'Painel de indicadores',
  'Avaliação de qualidade de dados',
  'Nota de risco agregado',
  'Avaliação de IA responsável',
  'Recomendação de melhoria',
  'Relatório de continuidade',
]

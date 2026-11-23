// Constantes da Estrutura e Hierarquia Institucional da República de Moçambique
// UTIP — Unidade Técnica de Inteligência Policial
// Sistema Integrado de Inteligência Policial (SIIP — UTIP)

export const INSTITUTIONS = [
  {
    id: 'PRM',
    name: 'Polícia da República de Moçambique',
    acronym: 'PRM',
    color: '#0A2E5C',
    levels: [
      { id: 'Nacional', label: 'Comando-Geral (Nacional)' },
      { id: 'Provincial', label: 'Comando Provincial' },
      { id: 'Distrital', label: 'Comando Distrital' },
      { id: 'Esquadra', label: 'Esquadra Policial / Posto Policial' },
    ],
  },
  {
    id: 'SERNIC',
    name: 'Serviço Nacional de Investigação Criminal',
    acronym: 'SERNIC',
    color: '#D01B28',
    levels: [
      { id: 'Nacional', label: 'Direcção Central (Nacional)' },
      { id: 'Provincial', label: 'Direcção Provincial' },
      { id: 'Distrital', label: 'Direcção Distrital' },
      { id: 'Unidade', label: 'Unidade de Investigação Criminal / Brigada' },
    ],
  },
  {
    id: 'UTIP',
    name: 'Unidade Técnica de Inteligência Policial',
    acronym: 'UTIP',
    color: '#163A5F',
    levels: [
      { id: 'Nacional', label: 'Direcção Nacional da UTIP (Central)' },
      { id: 'Provincial', label: 'Célula Provincial de Inteligência Integrada' },
      { id: 'Distrital', label: 'Secção Distrital de Análise' },
    ],
  },
  {
    id: 'MINT',
    name: 'Ministério do Interior',
    acronym: 'MINT',
    color: '#C6A45C',
    levels: [
      { id: 'Nacional', label: 'Gabinete Ministerial / Direcção Nacional' },
    ],
  },
]

export const TERRITORIAL_LEVELS = [
  { id: 'Nacional', label: 'Nacional (Todo o Território de Moçambique)' },
  { id: 'Provincial', label: 'Provincial (Restrito à Província)' },
  { id: 'Distrital', label: 'Distrital (Restrito ao Distrito)' },
  { id: 'Esquadra', label: 'Esquadra da PRM (Restrito à Esquadra)' },
  { id: 'Unidade', label: 'Unidade do SERNIC (Restrito à Unidade)' },
]

export const SYSTEM_MODULES = [
  {
    id: 1,
    key: 'strategic',
    number: '01',
    label: 'Módulo 1 — Inteligência Estratégica',
    responsible: 'Comando Distrital (inserção), Comando Provincial e Comando Nacional',
  },
  {
    id: 2,
    key: 'criminal',
    number: '02',
    label: 'Módulo 2 — Inteligência Criminal',
    responsible: 'PRM (Esquadras) e SERNIC (Unidades de Investigação)',
  },
  {
    id: 3,
    key: 'operational',
    number: '03',
    label: 'Módulo 3 — Inteligência Operacional',
    responsible: 'Esquadras da PRM (inserção operacional), Supervisão Distrital e Provincial',
  },
  {
    id: 4,
    key: 'digital',
    number: '04',
    label: 'Módulo 4 — Inteligência Digital, Dados e Tecnologia',
    responsible: 'UTIP — Componente Tecnológica, Analítica e Integração de Dados M1+M2+M3',
  },
]

// Mapeamento Completo e Oficial das 11 Províncias e Distritos de Moçambique
export const MOZAMBIQUE_TERRITORY = {
  'Cabo Delgado': [
    'Pemba',
    'Ancuabe',
    'Balama',
    'Chiúre',
    'Ibo',
    'Macomia',
    'Mecúfi',
    'Meluco',
    'Mocímboa da Praia',
    'Montepuez',
    'Mueda',
    'Muidumbe',
    'Namuno',
    'Nangade',
    'Palma',
    'Quissanga',
  ],
  'Niassa': [
    'Lichinga',
    'Cuamba',
    'Lago',
    'Majune',
    'Mandimba',
    'Marrupa',
    'Maúa',
    'Mavago',
    'Mecanhelas',
    'Mecula',
    'Metarica',
    'Muembe',
    "N'gauma",
    'Sanga',
  ],
  'Nampula': [
    'Nampula',
    'Angoche',
    'Eráti',
    'Ilha de Moçambique',
    'Lalaua',
    'Larde',
    'Liúpo',
    'Malema',
    'Meconta',
    'Mecubúri',
    'Memba',
    'Mogincual',
    'Mogovolas',
    'Moma',
    'Monapo',
    'Mossuril',
    'Muecate',
    'Murrupula',
    'Nacala-Porto',
    'Nacala-a-Velha',
    'Nacarôa',
    'Rapale',
    'Ribáuè',
  ],
  'Zambézia': [
    'Quelimane',
    'Alto Molócue',
    'Chinde',
    'Derre',
    'Gilé',
    'Gurué',
    'Ile',
    'Inhassunge',
    'Luabo',
    'Lugela',
    'Maganja da Costa',
    'Milange',
    'Mocuba',
    'Mocubela',
    'Molumbo',
    'Mopeia',
    'Morrumbala',
    'Mulevala',
    'Namacurra',
    'Namarroi',
    'Nicoadala',
    'Pebane',
  ],
  'Tete': [
    'Tete',
    'Angónia',
    'Cahora-Bassa',
    'Changara',
    'Chifunde',
    'Chiuta',
    'Dôa',
    'Macanga',
    'Magoé',
    'Marara',
    'Marávia',
    'Moatize',
    'Mutarara',
    'Tsangano',
    'Zumbo',
  ],
  'Manica': [
    'Chimoio',
    'Báruè',
    'Gondola',
    'Guro',
    'Macate',
    'Machaze',
    'Macossa',
    'Manica',
    'Mossurize',
    'Sussundenga',
    'Tambara',
    'Vanduzi',
  ],
  'Sofala': [
    'Beira',
    'Búzi',
    'Caia',
    'Chemba',
    'Cheringoma',
    'Chibabava',
    'Dondo',
    'Gorongosa',
    'Machanga',
    'Marínguè',
    'Marromeu',
    'Muanza',
    'Nhamatanda',
  ],
  'Inhambane': [
    'Inhambane',
    'Funhalouro',
    'Govuro',
    'Homoíne',
    'Inharrime',
    'Inhassoro',
    'Jangamo',
    'Mabote',
    'Massinga',
    'Maxixe',
    'Morrumbene',
    'Panda',
    'Vilankulo',
    'Zavala',
  ],
  'Gaza': [
    'Xai-Xai',
    'Bilene',
    'Chibuto',
    'Chicualacuala',
    'Chigubo',
    'Chókwè',
    'Chongoene',
    'Guijá',
    'Limpopo',
    'Mabalane',
    'Manjacaze',
    'Mapai',
    'Massangena',
    'Massingir',
  ],
  'Província de Maputo': [
    'Matola',
    'Boane',
    'Magude',
    'Manhiça',
    'Marracuene',
    'Matutuíne',
    'Moamba',
    'Namaacha',
  ],
  'Cidade de Maputo': [
    'KaMpfumo',
    'KaMaxakeni',
    'KaMavota',
    'KaMubukwana',
    'KaTembe',
    'KaNyaka',
    'KaGuava',
  ],
}

// Obter distritos para uma dada província
export function getDistrictsForProvince(province) {
  if (!province || province === 'Todas' || province === 'Nacional') {
    return []
  }
  const cleanProv = province.trim()
  if (MOZAMBIQUE_TERRITORY[cleanProv]) return MOZAMBIQUE_TERRITORY[cleanProv]
  if (cleanProv === 'Maputo Província' || cleanProv === 'Província de Maputo') return MOZAMBIQUE_TERRITORY['Província de Maputo']
  if (cleanProv === 'Maputo Cidade' || cleanProv === 'Cidade de Maputo') return MOZAMBIQUE_TERRITORY['Cidade de Maputo']
  if (cleanProv === 'Maputo') return [...MOZAMBIQUE_TERRITORY['Província de Maputo'], ...MOZAMBIQUE_TERRITORY['Cidade de Maputo']]
  return []
}

// Obter todos os distritos agrupados por província
export function getAllDistrictsGrouped() {
  return MOZAMBIQUE_TERRITORY
}

// Obter lista plana de todos os distritos
export function getAllDistrictsList() {
  const all = []
  Object.entries(MOZAMBIQUE_TERRITORY).forEach(([prov, dists]) => {
    dists.forEach((d) => all.push({ province: prov, district: d }))
  })
  return all
}

// Obter a província de um distrito
export function getProvinceForDistrict(districtName) {
  if (!districtName) return null
  for (const [prov, dists] of Object.entries(MOZAMBIQUE_TERRITORY)) {
    if (dists.some((d) => d.toLowerCase() === districtName.toLowerCase())) {
      return prov
    }
  }
  return null
}

// Obter esquadras da PRM ou unidades do SERNIC de um distrito
export function getUnitsForDistrict(province, district, institution = 'PRM') {
  if (!district) return []

  if (institution === 'PRM') {
    return [
      `1.ª Esquadra da PRM — ${district}`,
      `2.ª Esquadra da PRM — ${district}`,
      `3.ª Esquadra da PRM — ${district}`,
      `Comando Distrital da PRM — ${district}`,
      `Posto Policial Central — ${district}`,
    ]
  }

  if (institution === 'SERNIC') {
    return [
      `Brigada de Investigação Criminal — ${district}`,
      `Subunidade Operacional do SERNIC — ${district}`,
      `Gabinete de Instrução Processual — ${district}`,
      `Direcção Distrital do SERNIC — ${district}`,
    ]
  }

  if (institution === 'UTIP') {
    return [
      `Célula de Inteligência Integrada — ${district}`,
      `Posto de Recolha de Dados UTIP — ${district}`,
    ]
  }

  return [`Unidade Institucional — ${district}`]
}

// ── 18 PERFIS FUNCIONAIS OFICIAIS DO SISTEMA UTIP ────────────────────────────
export const FUNCTIONAL_PROFILES = [
  // ── Módulo 1: Inteligência Estratégica ──
  {
    id: 'COMANDO_DISTRITAL_M1',
    label: 'Comando Distrital M1',
    category: 'Módulo 1',
    institution: 'PRM',
    level: 'Distrital',
    authorizedModules: [1],
    defaultPermissions: ['consulta', 'insercao', 'edicao'],
    description: 'Inserção exclusiva de dados estratégicos do seu distrito. Consulta e actualização distrital.',
    canInsert: true,
    insertionScope: 'district',
  },
  {
    id: 'COMANDO_PROVINCIAL_M1',
    label: 'Comando Provincial M1',
    category: 'Módulo 1',
    institution: 'PRM',
    level: 'Provincial',
    authorizedModules: [1],
    defaultPermissions: ['consulta', 'validacao', 'exportacao'],
    description: 'Acompanha dados dos distritos da sua província, valida ou devolve registos para correcção.',
    canInsert: false,
    canValidate: true,
  },
  {
    id: 'COMANDO_NACIONAL_M1',
    label: 'Comando Nacional M1',
    category: 'Módulo 1',
    institution: 'PRM',
    level: 'Nacional',
    authorizedModules: [1],
    defaultPermissions: ['consulta', 'validacao', 'exportacao', 'view_national'],
    description: 'Consulta consolidada de todas as províncias e distritos. Indicadores nacionais e estratégicos.',
    canInsert: false,
  },
  {
    id: 'ANALISTA_M1',
    label: 'Analista M1',
    category: 'Módulo 1',
    institution: 'PRM',
    level: 'Provincial',
    authorizedModules: [1],
    defaultPermissions: ['consulta', 'exportacao'],
    description: 'Produz análises estratégicas e avaliações de cenários dentro do âmbito territorial atribuído.',
    canInsert: false,
  },

  // ── Módulo 2: Inteligência Criminal (PRM e SERNIC) ──
  {
    id: 'PRM_ESQUADRA_M2',
    label: 'PRM Esquadra M2',
    category: 'Módulo 2',
    institution: 'PRM',
    level: 'Esquadra',
    authorizedModules: [2],
    defaultPermissions: ['consulta', 'insercao', 'edicao'],
    description: 'Submissão de dados criminais da sua própria esquadra PRM. Não acede a dados de outras unidades.',
    canInsert: true,
    insertionScope: 'station',
  },
  {
    id: 'SERNIC_UNIDADE_M2',
    label: 'SERNIC Unidade M2',
    category: 'Módulo 2',
    institution: 'SERNIC',
    level: 'Unidade',
    authorizedModules: [2],
    defaultPermissions: ['consulta', 'insercao', 'edicao'],
    description: 'Submissão de dados de investigação criminal da sua unidade SERNIC. Segregação rigorosa PRM/SERNIC.',
    canInsert: true,
    insertionScope: 'unit',
  },
  {
    id: 'RESPONSAVEL_DISTRITAL_M2',
    label: 'Responsável Distrital M2',
    category: 'Módulo 2',
    institution: 'PRM',
    level: 'Distrital',
    authorizedModules: [2],
    defaultPermissions: ['consulta', 'validacao', 'edicao', 'exportacao'],
    description: 'Acompanha, classifica e valida registos do seu distrito. Produz relatórios criminais distritais.',
    canInsert: false,
    canValidate: true,
  },
  {
    id: 'ANALISTA_PROVINCIAL_M2',
    label: 'Analista Provincial M2',
    category: 'Módulo 2',
    institution: 'PRM',
    level: 'Provincial',
    authorizedModules: [2],
    defaultPermissions: ['consulta', 'exportacao'],
    description: 'Consulta informação criminal dos distritos da sua província e elabora relatórios provinciais.',
    canInsert: false,
  },
  {
    id: 'ANALISTA_NACIONAL_M2',
    label: 'Analista Nacional M2',
    category: 'Módulo 2',
    institution: 'UTIP',
    level: 'Nacional',
    authorizedModules: [2],
    defaultPermissions: ['consulta', 'exportacao', 'view_national'],
    description: 'Consulta criminal nacional consolidada. Compara indicadores respeitando as restrições de classificação.',
    canInsert: false,
  },

  // ── Módulo 3: Inteligência Operacional (Esquadras da PRM) ──
  {
    id: 'PRM_ESQUADRA_M3',
    label: 'PRM Esquadra M3',
    category: 'Módulo 3',
    institution: 'PRM',
    level: 'Esquadra',
    authorizedModules: [3],
    defaultPermissions: ['consulta', 'insercao', 'edicao'],
    description: 'Inserção operacional exclusiva pela esquadra PRM. Efectivo, rondas, patrulhamento e resposta imediata.',
    canInsert: true,
    insertionScope: 'station',
  },
  {
    id: 'SUPERVISOR_DISTRITAL_M3',
    label: 'Supervisor Distrital M3',
    category: 'Módulo 3',
    institution: 'PRM',
    level: 'Distrital',
    authorizedModules: [3],
    defaultPermissions: ['consulta', 'validacao', 'edicao', 'exportacao'],
    description: 'Supervisiona a actividade operacional das esquadras do distrito. Valida relatórios distritais.',
    canInsert: false,
    canValidate: true,
  },
  {
    id: 'SUPERVISOR_PROVINCIAL_M3',
    label: 'Supervisor Provincial M3',
    category: 'Módulo 3',
    institution: 'PRM',
    level: 'Provincial',
    authorizedModules: [3],
    defaultPermissions: ['consulta', 'validacao', 'exportacao'],
    description: 'Supervisão operacional dos distritos da província. Indicadores e alocação táctica de meios.',
    canInsert: false,
    canValidate: true,
  },
  {
    id: 'ANALISTA_NACIONAL_M3',
    label: 'Analista Nacional M3',
    category: 'Módulo 3',
    institution: 'PRM',
    level: 'Nacional',
    authorizedModules: [3],
    defaultPermissions: ['consulta', 'exportacao', 'view_national'],
    description: 'Visão operacional consolidada de todas as províncias e distritos.',
    canInsert: false,
  },

  // ── Módulo 4 e Perfis Gerais do Sistema ──
  {
    id: 'ADMINISTRADOR_NACIONAL_UTIP',
    label: 'Administrador Nacional UTIP',
    category: 'Geral / Governação',
    institution: 'UTIP',
    level: 'Nacional',
    authorizedModules: [1, 2, 3, 4],
    defaultPermissions: [
      'consulta',
      'insercao',
      'edicao',
      'validacao',
      'administracao',
      'exportacao',
      'view_national',
      'manage_users',
    ],
    description: 'Gestão completa de utilizadores, perfis, permissões, parâmetros e auditoria do sistema.',
    canInsert: true,
    canValidate: true,
    isAdmin: true,
  },
  {
    id: 'DIRECCAO_UTIP',
    label: 'Direcção UTIP / MINT',
    category: 'Geral / Governação',
    institution: 'UTIP',
    level: 'Nacional',
    authorizedModules: [1, 2, 3, 4],
    defaultPermissions: ['consulta', 'exportacao', 'executivo_mint', 'view_national', 'view_executive'],
    description: 'Acompanhamento executivo e estratégico dos 4 módulos e situação geral do país.',
    canInsert: false,
    isExecutive: true,
  },
  {
    id: 'ANALISTA_M4',
    label: 'Analista M4 (Dados e IA)',
    category: 'Módulo 4',
    institution: 'UTIP',
    level: 'Nacional',
    authorizedModules: [1, 2, 3, 4],
    defaultPermissions: ['consulta', 'insercao', 'edicao', 'exportacao', 'ai_analysis', 'view_national'],
    description: 'Acede aos dados agregados de M1, M2 e M3, gera relatórios estatísticos e inteligência analítica.',
    canInsert: true, // Em M4
  },
  {
    id: 'AUDITOR',
    label: 'Auditor do Sistema',
    category: 'Geral / Governação',
    institution: 'UTIP',
    level: 'Nacional',
    authorizedModules: [1, 2, 3, 4],
    defaultPermissions: ['consulta', 'auditoria', 'view_national'],
    description: 'Auditoria de acessos, logs de operações e validações. Não insere nem modifica dados operacionais.',
    canInsert: false,
  },
]

export const PERMISSION_OPTIONS = [
  { id: 'consulta', label: 'Consultar (Visualização de registos no âmbito autorizado)' },
  { id: 'insercao', label: 'Inserir (Criação de novos registos conforme nível e perfil)' },
  { id: 'edicao', label: 'Editar (Modificação de registos próprios autorizados)' },
  { id: 'validacao', label: 'Validar (Homologação, aprovação ou devolução de dados)' },
  { id: 'exportacao', label: 'Exportar (Emissão de relatórios oficiais PDF e Excel)' },
  { id: 'administracao', label: 'Administrar (Gestão de utilizadores, perfis e configurações)' },
]

// ── REGRAS E FUNÇÕES AUXILIARES DE RBAC E SEGREGAÇÃO INSTITUCIONAL ─────────

/**
 * Verifica se um utilizador pode inserir registos num módulo específico.
 * - M1: Apenas Comando Distrital (COMANDO_DISTRITAL_M1 ou Distrital PRM) ou Administrador.
 * - M2: Esquadras PRM (PRM_ESQUADRA_M2), Unidades SERNIC (SERNIC_UNIDADE_M2) ou Responsável Distrital autorizado.
 * - M3: Exclusivo Esquadras PRM (PRM_ESQUADRA_M3) ou Administrador.
 * - M4: Analista M4 ou Administrador.
 */
export function canUserInsertInModule(user, moduleKey) {
  if (!user) return false
  const role = user.role || user.functionalProfile
  if (role === 'ADMINISTRADOR_NACIONAL_UTIP' || role === 'admin_nacional') return true

  const perms = Array.isArray(user.permissions) ? user.permissions : []
  if (!perms.includes('insercao')) return false

  if (moduleKey === 'strategic' || moduleKey === 1) {
    return role === 'COMANDO_DISTRITAL_M1' || user.territorialLevel === 'Distrital'
  }

  if (moduleKey === 'criminal' || moduleKey === 2) {
    return (
      role === 'PRM_ESQUADRA_M2' ||
      role === 'SERNIC_UNIDADE_M2' ||
      role === 'RESPONSAVEL_DISTRITAL_M2' ||
      user.territorialLevel === 'Esquadra' ||
      user.territorialLevel === 'Unidade' ||
      user.territorialLevel === 'Distrital' ||
      user.territorialLevel === 'Local'
    )
  }

  if (moduleKey === 'operational' || moduleKey === 3) {
    return (
      role === 'PRM_ESQUADRA_M3' ||
      user.territorialLevel === 'Esquadra' ||
      user.territorialLevel === 'Local'
    )
  }

  if (moduleKey === 'digital' || moduleKey === 4) {
    return role === 'ANALISTA_M4' || user.institution === 'UTIP'
  }

  return false
}

/**
 * Validação de dados num módulo:
 * Provincial e Distrital com permissão 'validacao'.
 */
export function canUserValidateInModule(user, moduleKey) {
  if (!user) return false
  const role = user.role || user.functionalProfile
  if (role === 'ADMINISTRADOR_NACIONAL_UTIP' || role === 'admin_nacional') return true
  const perms = Array.isArray(user.permissions) ? user.permissions : []
  return perms.includes('validacao')
}

/**
 * Filtra registos aplicando:
 * 1. Segregação Institucional M2: PRM vs SERNIC
 * 2. Restrição Territorial: Nacional vs Provincial vs Distrital vs Esquadra
 */
export function filterRecordsByRBAC(records, user, moduleKey = null) {
  if (!Array.isArray(records)) return []
  if (!user) return []

  const role = user.role || user.functionalProfile
  const userInst = user.institution || 'PRM'
  const userTerritory = user.territorialLevel || 'Nacional'
  const userProvince = user.province || 'Nacional'
  const userDistrict = user.district || ''
  const userUnit = user.unit || user.station || ''

  // Administrador Geral e Direcção UTIP / MINT acedem a nível nacional
  if (
    role === 'ADMINISTRADOR_NACIONAL_UTIP' ||
    role === 'admin_nacional' ||
    role === 'DIRECCAO_UTIP' ||
    role === 'dirigente_executivo' ||
    userInst === 'MINT'
  ) {
    return records
  }

  return records.filter((r) => {
    if (!r) return false

    // ── 1. Segregação Institucional PRM vs SERNIC no Módulo 2 ──
    if (moduleKey === 'criminal' || moduleKey === 2 || r.moduleKey === 'criminal') {
      const recordInst = r.institution || (r.reportingUnit?.includes('SERNIC') ? 'SERNIC' : 'PRM')
      const hasCrossAuth = Array.isArray(user.permissions) && user.permissions.includes('cross_institution')

      if (!hasCrossAuth) {
        if (userInst === 'SERNIC' && recordInst === 'PRM') return false
        if (userInst === 'PRM' && recordInst === 'SERNIC') return false
      }
    }

    // ── 2. Restrição Territorial ──
    if (userTerritory === 'Nacional' || userProvince === 'Nacional') {
      return true
    }

    if (userTerritory === 'Provincial') {
      return r.province === userProvince || (!r.province && false)
    }

    if (userTerritory === 'Distrital') {
      if (r.province !== userProvince) return false
      if (userDistrict && r.district && r.district !== userDistrict) return false
      return true
    }

    if (userTerritory === 'Esquadra' || userTerritory === 'Unidade' || userTerritory === 'Local') {
      if (r.province !== userProvince) return false
      if (userDistrict && r.district && r.district !== userDistrict) return false
      if (userUnit && (r.unit || r.station || r.reportingUnit)) {
        const rUnit = r.unit || r.station || r.reportingUnit || ''
        if (rUnit && !rUnit.toLowerCase().includes(userUnit.toLowerCase()) && !userUnit.toLowerCase().includes(rUnit.toLowerCase())) {
          return false
        }
      }
      return true
    }

    return true
  })
}

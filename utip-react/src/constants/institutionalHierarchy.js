// Constantes da Estrutura e Hierarquia Institucional da República de Moçambique
// UTIP — Unidade Técnica de Inteligência Policial
// Instituições: PRM, SERNIC e MINT

export const INSTITUTIONS = [
  {
    id: 'PRM',
    name: 'Polícia da República de Moçambique',
    acronym: 'PRM',
    color: '#0A2E5C',
    levels: [
      { id: 'Comando-Geral', label: 'Comando-Geral (Nacional)' },
      { id: 'Comando Provincial', label: 'Comando Provincial' },
      { id: 'Comando Distrital', label: 'Comando Distrital' },
      { id: 'Esquadra', label: 'Esquadra Policial' },
      { id: 'Posto Policial', label: 'Posto Policial' },
    ],
    positions: {
      'Comando-Geral': [
        'Comandante-Geral da PRM',
        'Vice-Comandante-Geral da PRM',
        'Chefe do Estado-Maior do Comando-Geral',
        'Director Nacional de Inteligência Policial',
        'Chefe de Departamento Central da UTIP',
        'Analista Central de Inteligência Estratégica',
        'Oficial Superior de Validação e Qualidade',
      ],
      'Comando Provincial': [
        'Comandante Provincial da PRM',
        'Chefe de Estado-Maior Provincial',
        'Chefe da Secção Provincial de Inteligência',
        'Analista Provincial de Informações',
        'Oficial de Validação Provincial',
      ],
      'Comando Distrital': [
        'Comandante Distrital da PRM',
        'Chefe das Operações Distrital',
        'Oficial de Informações Policiais Distrital',
        'Técnico de Recolha Distrital',
      ],
      'Esquadra': [
        'Comandante de Esquadra',
        'Chefe de Operações da Esquadra',
        'Oficial de Dia / Piquete',
        'Registador de Ocorrências e Patrulhamento',
      ],
      'Posto Policial': [
        'Chefe do Posto Policial',
        'Agente Operacional de Proximidade',
        'Agente de Piquete e Rondas',
      ],
    },
  },
  {
    id: 'SERNIC',
    name: 'Serviço Nacional de Investigação Criminal',
    acronym: 'SERNIC',
    color: '#D01B28',
    levels: [
      { id: 'Direcção Central', label: 'Direcção-Geral / Central (Nacional)' },
      { id: 'Direcção Provincial', label: 'Direcção Provincial' },
      { id: 'Direcção Distrital', label: 'Direcção Distrital' },
    ],
    positions: {
      'Direcção Central': [
        'Director-Geral do SERNIC',
        'Director-Geral Adjunto do SERNIC',
        'Director Central de Operações e Investigação',
        'Chefe de Departamento de Inteligência Criminal Central',
        'Analista Central de Fenomenologia Criminal',
        'Perito Criminalístico Chefe',
      ],
      'Direcção Provincial': [
        'Director Provincial do SERNIC',
        'Chefe de Departamento de Investigação Criminal',
        'Chefe de Brigada Provincial de Homicídios / Narcóticos',
        'Analista de Inteligência Criminal Provincial',
        'Instrutor de Processos Provincial',
      ],
      'Direcção Distrital': [
        'Director Distrital do SERNIC',
        'Chefe de Brigada de Investigação Distrital',
        'Investigador Criminal de 1.ª Classe',
        'Agente de Investigação e Diligências',
      ],
    },
  },
  {
    id: 'MINT',
    name: 'Ministério do Interior',
    acronym: 'MINT',
    color: '#C6A45C',
    levels: [
      { id: 'Gabinete Ministerial', label: 'Gabinete do Ministro (Superior)' },
      { id: 'Direcção Nacional', label: 'Direcção Nacional / Técnica' },
    ],
    positions: {
      'Gabinete Ministerial': [
        'Ministro do Interior',
        'Vice-Ministro do Interior',
        'Secretário Permanente do MINT',
        'Assessor Técnico Principal do Ministro',
        'Director de Gabinete do Ministro',
      ],
      'Direcção Nacional': [
        'Director Nacional de Estudos e Estratégia',
        'Técnico Superior de Políticas de Segurança',
        'Auditor Superior de Governação e Direitos',
      ],
    },
  },
]

export const TERRITORIAL_LEVELS = [
  { id: 'Nacional', label: 'Nacional (Todo o Território de Moçambique)' },
  { id: 'Provincial', label: 'Provincial (Restrito à Província)' },
  { id: 'Distrital', label: 'Distrital (Restrito ao Distrito)' },
  { id: 'Local', label: 'Local (Esquadra / Posto Policial)' },
]

export const SYSTEM_MODULES = [
  { id: 1, key: 'strategic', label: 'Módulo 1 — Inteligência Estratégica', responsible: 'Comando-Geral, Comandantes Provinciais e Analistas Estratégicos' },
  { id: 2, key: 'criminal', label: 'Módulo 2 — Inteligência Criminal', responsible: 'PRM Distrital/Provincial, Investigação Criminal e SERNIC Distrital/Provincial' },
  { id: 3, key: 'operational', label: 'Módulo 3 — Operacional e Territorial', responsible: 'Comandantes de Esquadras, Postos Policiais, Chefes de Operações' },
  { id: 4, key: 'digital', label: 'Módulo 4 — Inteligência Integrada, Dados e IA', responsible: 'Analistas Centrais, Coordenações dos Módulos, Comando-Geral e MINT' },
]

export const PERMISSION_OPTIONS = [
  { id: 'consulta', label: 'Consulta (Visualização de registos e indicadores autorizados)' },
  { id: 'insercao', label: 'Inserção (Recolha e criação de novos registos)' },
  { id: 'edicao', label: 'Edição (Alteração de registos no âmbito autorizado)' },
  { id: 'validacao', label: 'Validação (Homologação, aprovação e devolução de dados)' },
  { id: 'exportacao', label: 'Exportação (Emissão de relatórios oficiais PDF e Excel)' },
  { id: 'administracao', label: 'Administração (Gestão de utilizadores e configurações)' },
  { id: 'executivo_mint', label: 'Acesso Executivo MINT (Painel Ministerial do Ministro)' },
]

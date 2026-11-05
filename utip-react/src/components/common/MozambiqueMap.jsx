import React, { useState } from 'react'
import mapMozambiqueImg from '../../assets/map-mozambique.png'

// Metadados das 11 províncias de Moçambique com polígonos e centros ajustados à imagem oficial de referência (588 x 692)
const PROVINCES_DATA = [
  {
    id: 'Niassa',
    name: 'Niassa',
    region: 'Norte',
    capital: 'Lichinga',
    risk: 'Baixo',
    score: '2.1',
    refColor: '#ea675a',
    center: [335, 156],
    pinPos: [335, 140],
    labelPos: [335, 160],
    polygon: '276,95 320,95 385,92 398,140 385,170 330,235 305,235 285,170 276,120',
  },
  {
    id: 'Cabo Delgado',
    name: 'Cabo Delgado',
    region: 'Norte',
    capital: 'Pemba',
    risk: 'Crítico',
    score: '3.8',
    refColor: '#c075b6',
    center: [428, 136],
    pinPos: [428, 120],
    labelPos: [505, 125],
    polygon: '385,92 468,72 469,130 465,185 418,188 388,165',
  },
  {
    id: 'Nampula',
    name: 'Nampula',
    region: 'Norte',
    capital: 'Nampula',
    risk: 'Alto',
    score: '3.6',
    refColor: '#f5f2a6',
    center: [420, 230],
    pinPos: [420, 220],
    labelPos: [420, 215],
    polygon: '388,168 420,188 465,185 475,245 440,285 412,260 345,222 385,172',
  },
  {
    id: 'Zambézia',
    name: 'Zambézia',
    region: 'Centro',
    capital: 'Quelimane',
    risk: 'Alto',
    score: '3.2',
    refColor: '#edd97e',
    center: [355, 285],
    pinPos: [355, 275],
    labelPos: [355, 280],
    polygon: '330,235 385,175 412,260 440,285 415,350 350,345 320,310 290,280 290,250',
  },
  {
    id: 'Tete',
    name: 'Tete',
    region: 'Centro',
    capital: 'Tete',
    risk: 'Moderado',
    score: '2.9',
    refColor: '#e8bf41',
    center: [210, 230],
    pinPos: [210, 220],
    labelPos: [205, 230],
    polygon: '128,220 180,188 250,205 290,250 270,270 240,288 198,270 135,255',
  },
  {
    id: 'Manica',
    name: 'Manica',
    region: 'Centro',
    capital: 'Chimoio',
    risk: 'Moderado',
    score: '2.6',
    refColor: '#c1ce93',
    center: [230, 360],
    pinPos: [230, 350],
    labelPos: [175, 360],
    polygon: '220,275 250,285 245,340 255,380 255,438 198,442 215,350 220,290',
  },
  {
    id: 'Sofala',
    name: 'Sofala',
    region: 'Centro',
    capital: 'Beira',
    risk: 'Alto',
    score: '3.1',
    refColor: '#87dbb2',
    center: [275, 360],
    pinPos: [275, 350],
    labelPos: [325, 385],
    polygon: '250,285 290,285 320,310 318,360 275,428 255,438 245,350',
  },
  {
    id: 'Inhambane',
    name: 'Inhambane',
    region: 'Sul',
    capital: 'Inhambane',
    risk: 'Baixo',
    score: '2.3',
    refColor: '#81e359',
    center: [265, 495],
    pinPos: [265, 485],
    labelPos: [340, 495],
    polygon: '258,430 285,450 300,520 290,555 260,550 245,520 225,440',
  },
  {
    id: 'Gaza',
    name: 'Gaza',
    region: 'Sul',
    capital: 'Xai-Xai',
    risk: 'Baixo',
    score: '2.4',
    refColor: '#6fd757',
    center: [205, 510],
    pinPos: [205, 500],
    labelPos: [205, 510],
    polygon: '198,442 255,438 225,440 245,520 260,550 220,572 165,535 170,470',
  },
  {
    id: 'Província de Maputo',
    name: 'Prov. Maputo',
    region: 'Sul',
    capital: 'Matola',
    risk: 'Alto',
    score: '3.0',
    refColor: '#ea3ca5',
    center: [200, 585],
    pinPos: [198, 580],
    labelPos: [250, 610],
    polygon: '185,538 220,572 220,625 188,625 185,575',
  },
  {
    id: 'Cidade de Maputo',
    name: 'C. Maputo',
    region: 'Sul',
    capital: 'Maputo',
    risk: 'Crítico',
    score: '3.9',
    refColor: '#db2777',
    center: [215, 608],
    pinPos: [215, 606],
    labelPos: [250, 630],
    polygon: '208,600 225,600 225,616 208,616',
  },
]

const RISK_COLORS = {
  'Crítico': '#ef4444',
  'Alto': '#f97316',
  'Moderado': '#eab308',
  'Baixo': '#10b981',
}

export default function MozambiqueMap({
  selectedProvince = null,
  onSelectProvince = () => {},
  showLabels = true,
  theme = 'dark', // 'dark' | 'light'
  customRiskMap = null,
  height = 420,
  className = '',
}) {
  const [hovered, setHovered] = useState(null)
  const [viewMode, setViewMode] = useState('reference') // 'reference' (oficial com cores da imagem) | 'risk' (camada de risco)

  const isDark = theme === 'dark'

  return (
    <div
      className={`relative flex flex-col items-center justify-between p-3 rounded-2xl border transition-colors duration-200 select-none ${
        isDark
          ? 'bg-[#0b1726] border-slate-700/60 text-white shadow-xl'
          : 'bg-white border-slate-200 text-slate-800 shadow-sm'
      } ${className}`}
      style={{ minHeight: height }}
    >
      {/* Barra de Controlo e Legenda Superior */}
      <div className="w-full flex items-center justify-between gap-2 mb-2 z-20">
        <div className="flex items-center gap-1.5 bg-black/30 backdrop-blur-md px-2.5 py-1 rounded-lg border border-white/10 text-[11px]">
          <span className="text-[#C6A45C] font-bold uppercase tracking-wider">Modo:</span>
          <button
            onClick={() => setViewMode('reference')}
            className={`px-2 py-0.5 rounded text-[10px] font-bold transition ${
              viewMode === 'reference'
                ? 'bg-[#245B8F] text-white shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Oficial
          </button>
          <button
            onClick={() => setViewMode('risk')}
            className={`px-2 py-0.5 rounded text-[10px] font-bold transition ${
              viewMode === 'risk'
                ? 'bg-red-600 text-white shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Risco
          </button>
        </div>

        {/* Legenda de Risco Compacta */}
        <div className="flex items-center gap-2 bg-black/30 backdrop-blur-md px-2.5 py-1 rounded-lg border border-white/10 text-[10px]">
          {Object.entries(RISK_COLORS).map(([lvl, color]) => (
            <div key={lvl} className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: color }}></span>
              <span className="text-slate-300 font-medium hidden sm:inline">{lvl}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Contentor do Mapa (Imagem de Referência + Camada SVG Interactiva) */}
      <div className="relative w-full flex-1 flex items-center justify-center overflow-hidden">
        {/* Imagem de Referência Oficial */}
        <div className="relative max-h-[380px] w-auto aspect-[588/692] flex items-center justify-center">
          <img
            src={mapMozambiqueImg}
            alt="Mapa Oficial de Moçambique por Províncias"
            className="w-full h-full object-contain pointer-events-none drop-shadow-2xl select-none"
            style={{
              filter: isDark
                ? 'drop-shadow(0 10px 25px rgba(0,0,0,0.65)) contrast(1.05)'
                : 'drop-shadow(0 10px 20px rgba(0,0,0,0.25))',
            }}
          />

          {/* SVG Overlay Interactivo (Exactamente 588 x 692) */}
          <svg
            viewBox="0 0 588 692"
            className="absolute inset-0 w-full h-full"
            preserveAspectRatio="xMidYMid meet"
          >
            <defs>
              <filter id="moz-glow" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="5" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
            </defs>

            {PROVINCES_DATA.map((prov) => {
              const riskLevel = customRiskMap?.[prov.name] || prov.risk
              const riskColor = RISK_COLORS[riskLevel] || '#64748b'
              const isSelected = selectedProvince === prov.name || selectedProvince === prov.id
              const isHover = hovered?.id === prov.id

              return (
                <g
                  key={prov.id}
                  className="cursor-pointer transition-all duration-200"
                  onClick={() => onSelectProvince(isSelected ? null : prov.name)}
                  onMouseEnter={() => setHovered(prov)}
                  onMouseLeave={() => setHovered(null)}
                >
                  {/* Polígono de Destaque / Máscara de Risco */}
                  <polygon
                    points={prov.polygon}
                    fill={viewMode === 'risk' ? riskColor : isSelected ? '#ffffff' : prov.refColor}
                    fillOpacity={
                      viewMode === 'risk'
                        ? isSelected
                          ? 0.75
                          : isHover
                          ? 0.55
                          : 0.35
                        : isSelected
                        ? 0.35
                        : isHover
                        ? 0.2
                        : 0
                    }
                    stroke={
                      isSelected
                        ? '#ffffff'
                        : isHover
                        ? '#38bdf8'
                        : viewMode === 'risk'
                        ? riskColor
                        : 'transparent'
                    }
                    strokeWidth={isSelected ? 3.5 : isHover ? 2.5 : 1}
                    filter={isSelected ? 'url(#moz-glow)' : undefined}
                    className="transition-all duration-150"
                  />

                  {/* Pin / Marcador de Risco no Centro da Província */}
                  <g transform={`translate(${prov.pinPos[0]}, ${prov.pinPos[1]})`}>
                    {/* Anel de Pulso se seleccionado */}
                    {isSelected && (
                      <circle
                        cx="0"
                        cy="0"
                        r="11"
                        fill="none"
                        stroke="#ffffff"
                        strokeWidth="2"
                        className="animate-ping opacity-75"
                      />
                    )}
                    <circle
                      cx="0"
                      cy="0"
                      r={isSelected ? 6 : isHover ? 5 : 3.5}
                      fill={viewMode === 'risk' ? riskColor : '#ffffff'}
                      stroke={isSelected ? '#ffffff' : '#0f172a'}
                      strokeWidth={isSelected ? 2.5 : 1.5}
                      className="transition-all duration-150 drop-shadow"
                    />
                  </g>

                  {/* Nome da Província em modo interactivo extra */}
                  {showLabels && isSelected && (
                    <text
                      x={prov.center[0]}
                      y={prov.center[1] + 16}
                      fill="#ffffff"
                      fontSize="11"
                      fontWeight="800"
                      textAnchor="middle"
                      className="pointer-events-none select-none"
                      style={{
                        textShadow:
                          '0 2px 4px rgba(0,0,0,0.9), 0 0 8px rgba(0,0,0,0.8)',
                      }}
                    >
                      {prov.name}
                    </text>
                  )}
                </g>
              )
            })}
          </svg>
        </div>
      </div>

      {/* Tooltip Flutuante com Estatísticas e Risco */}
      {hovered && (
        <div className="absolute bottom-12 left-4 bg-slate-900/95 text-white backdrop-blur-md px-3.5 py-2 rounded-xl border border-slate-700 text-xs shadow-2xl pointer-events-none z-30 min-w-[170px] animate-fade-in">
          <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-1 mb-1">
            <span className="font-bold text-white text-[13px]">{hovered.name}</span>
            <span className="text-[10px] text-[#C6A45C] font-semibold">{hovered.region}</span>
          </div>
          <div className="space-y-0.5 text-[11px]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-400">Capital:</span>
              <span className="font-medium text-slate-200">{hovered.capital}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-400">Nível de Risco:</span>
              <span
                className="font-bold flex items-center gap-1"
                style={{ color: RISK_COLORS[hovered.risk] }}
              >
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: RISK_COLORS[hovered.risk] }}
                ></span>
                {hovered.risk} ({hovered.score})
              </span>
            </div>
          </div>
          <div className="text-[9px] text-slate-400 mt-1.5 pt-1 border-t border-white/10 text-center">
            Clique para filtrar dados no sistema
          </div>
        </div>
      )}

      {/* Rodapé: Indicador de Província Seleccionada & Filtro */}
      <div className="w-full flex items-center justify-between mt-2 pt-2 border-t border-white/10 text-xs z-20">
        {selectedProvince ? (
          <div className="flex items-center gap-2">
            <span className="text-slate-400 text-[11px]">Província Seleccionada:</span>
            <span className="font-bold text-[#C6A45C] bg-[#C6A45C]/15 px-2.5 py-0.5 rounded-md border border-[#C6A45C]/40 text-[11px]">
              {selectedProvince}
            </span>
            <button
              onClick={() => onSelectProvince(null)}
              className="text-[11px] text-slate-400 hover:text-white underline cursor-pointer ml-1"
            >
              Limpar filtro
            </button>
          </div>
        ) : (
          <span className="text-slate-400 text-[10px]">
            Selecione uma província no mapa para filtrar os registos do sistema.
          </span>
        )}

        <div className="text-[10px] text-slate-400">11 Províncias • República de Moçambique</div>
      </div>
    </div>
  )
}

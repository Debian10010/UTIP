import React, { useState } from 'react'

// Mapa SVG puro de Moçambique — 11 províncias
// Coordenadas adaptadas à forma real do país (viewBox 0 0 500 700)
// Cores baseadas na imagem de referência oficial
const PROVINCES_DATA = [
  {
    id: 'Niassa',
    name: 'Niassa',
    region: 'Norte',
    capital: 'Lichinga',
    refColor: '#e05a4e',
    labelPos: [220, 148],
    // Polígono Niassa — noroeste grande
    polygon: '100,80 155,72 210,68 260,75 285,100 290,135 275,175 240,210 205,230 175,220 140,205 115,180 95,145 90,110',
  },
  {
    id: 'Cabo Delgado',
    name: 'Cabo Delgado',
    region: 'Norte',
    capital: 'Pemba',
    refColor: '#a855c8',
    labelPos: [355, 115],
    // Polígono Cabo Delgado — nordeste
    polygon: '285,100 310,80 345,65 385,60 415,70 425,95 420,130 405,165 375,180 345,175 310,155 290,135',
  },
  {
    id: 'Nampula',
    name: 'Nampula',
    region: 'Norte',
    capital: 'Nampula',
    refColor: '#d4c84e',
    labelPos: [355, 225],
    // Polígono Nampula — centro-norte costa
    polygon: '290,135 310,155 345,175 375,180 405,165 420,195 415,235 390,265 355,275 320,265 295,245 275,220 270,195 275,175 290,165',
  },
  {
    id: 'Zambézia',
    name: 'Zambézia',
    region: 'Centro',
    capital: 'Quelimane',
    refColor: '#e8c040',
    labelPos: [300, 318],
    // Polígono Zambézia — centro-norte
    polygon: '205,230 240,210 275,220 295,245 320,265 355,275 365,310 340,345 305,355 265,345 230,330 205,305 195,275 200,250',
  },
  {
    id: 'Tete',
    name: 'Tete',
    region: 'Centro',
    capital: 'Tete',
    refColor: '#d4a020',
    labelPos: [160, 258],
    // Polígono Tete — centro-oeste
    polygon: '90,195 115,180 140,205 175,220 205,230 200,250 195,275 175,295 150,300 120,285 90,265 75,240 80,215',
  },
  {
    id: 'Manica',
    name: 'Manica',
    region: 'Centro',
    capital: 'Chimoio',
    refColor: '#c8d890',
    labelPos: [165, 365],
    // Polígono Manica — centro
    polygon: '150,300 175,295 195,275 205,305 230,330 225,365 215,400 200,430 175,440 155,420 145,390 140,355 145,320',
  },
  {
    id: 'Sofala',
    name: 'Sofala',
    region: 'Centro',
    capital: 'Beira',
    refColor: '#50c8a0',
    labelPos: [255, 385],
    // Polígono Sofala — centro-este costa
    polygon: '230,330 265,345 305,355 320,380 310,420 285,445 255,455 230,445 215,420 215,400 225,365',
  },
  {
    id: 'Inhambane',
    name: 'Inhambane',
    region: 'Sul',
    capital: 'Inhambane',
    refColor: '#70d060',
    labelPos: [290, 510],
    // Polígono Inhambane — sul-este costa
    polygon: '255,455 285,445 310,420 335,440 345,480 335,520 315,555 285,565 265,545 250,510 245,475',
  },
  {
    id: 'Gaza',
    name: 'Gaza',
    region: 'Sul',
    capital: 'Xai-Xai',
    refColor: '#50c840',
    labelPos: [195, 510],
    // Polígono Gaza — sul interior
    polygon: '175,440 200,430 215,445 245,475 250,510 245,540 220,565 195,570 170,555 155,525 155,490 160,460',
  },
  {
    id: 'Província de Maputo',
    name: 'Prov. Maputo',
    region: 'Sul',
    capital: 'Matola',
    refColor: '#e040a8',
    labelPos: [195, 610],
    // Polígono Maputo Província — sul
    polygon: '175,555 195,570 220,565 230,585 225,620 205,630 180,620 165,595 165,575',
  },
  {
    id: 'Cidade de Maputo',
    name: 'Cidade de Maputo',
    region: 'Sul',
    capital: 'Maputo',
    refColor: '#e82080',
    labelPos: [255, 625],
    // Polígono Cidade de Maputo — pequena área sul
    polygon: '225,615 245,615 248,635 228,638',
  },
]

const RISK_COLORS = {
  Crítico: '#ef4444',
  Alto: '#f97316',
  Moderado: '#eab308',
  Baixo: '#10b981',
  'Não avaliado': '#94a3b8',
}

export default function MozambiqueMap({
  selectedProvince = null,
  onSelectProvince = () => {},
  showLabels = true,
  theme = 'dark',
  customRiskMap = null,
  height = 440,
  className = '',
}) {
  const [hovered, setHovered] = useState(null)

  const isDark = theme === 'dark'

  function getProvinceColor(prov) {
    if (customRiskMap && customRiskMap[prov.id]) {
      return RISK_COLORS[customRiskMap[prov.id]] || prov.refColor
    }
    return prov.refColor
  }

  function getRiskLabel(prov) {
    if (customRiskMap && customRiskMap[prov.id]) return customRiskMap[prov.id]
    return 'N/A'
  }

  return (
    <div
      className={`relative flex flex-col items-center rounded-2xl border transition-colors duration-200 select-none p-2 ${
        isDark
          ? 'bg-[#0d1f38] border-slate-700/60 text-white shadow-xl'
          : 'bg-white border-slate-200 text-slate-800 shadow-sm'
      } ${className}`}
      style={{ minHeight: height }}
    >
      {/* Título */}
      <div className="w-full flex items-center justify-between mb-1 px-1 z-10">
        <div className="flex items-center gap-2">
          <span className={`text-[11px] font-bold uppercase tracking-widest ${isDark ? 'text-[#C6A45C]' : 'text-slate-600'}`}>
            Mapa de Moçambique
          </span>
        </div>
        {selectedProvince && (
          <button
            onClick={() => onSelectProvince(null)}
            className="text-[10px] text-slate-400 hover:text-white underline cursor-pointer"
          >
            Limpar filtro
          </button>
        )}
      </div>

      {/* SVG do mapa */}
      <div className="flex-1 w-full flex items-center justify-center overflow-hidden">
        <svg
          viewBox="60 55 390 605"
          width="100%"
          style={{ maxHeight: height - 60, display: 'block' }}
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <filter id="moz-shadow" x="-10%" y="-10%" width="130%" height="130%">
              <feDropShadow dx="3" dy="4" stdDeviation="4" floodColor="#000000" floodOpacity="0.5" />
            </filter>
            <filter id="moz-glow" x="-20%" y="-20%" width="150%" height="150%">
              <feGaussianBlur stdDeviation="3" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Fundo escuro (oceano) */}
          <rect x="60" y="55" width="390" height="605" fill={isDark ? '#0d1f38' : '#e8f4fc'} rx="12" />

          {/* Províncias */}
          {PROVINCES_DATA.map((prov) => {
            const isSelected = selectedProvince === prov.id
            const isHover = hovered?.id === prov.id
            const fillColor = getProvinceColor(prov)

            return (
              <g
                key={prov.id}
                onClick={() => onSelectProvince(isSelected ? null : prov.id)}
                onMouseEnter={() => setHovered(prov)}
                onMouseLeave={() => setHovered(null)}
                style={{ cursor: 'pointer' }}
                filter={isSelected ? 'url(#moz-glow)' : undefined}
              >
                <polygon
                  points={prov.polygon}
                  fill={fillColor}
                  stroke={isSelected ? '#ffffff' : isDark ? '#1e3a5f' : '#ffffff'}
                  strokeWidth={isSelected ? 2.5 : isHover ? 2 : 1.2}
                  opacity={isHover || isSelected ? 1 : 0.88}
                  style={{ transition: 'all 0.15s ease' }}
                />
                {/* Destaque hover */}
                {isHover && (
                  <polygon
                    points={prov.polygon}
                    fill="white"
                    opacity={0.15}
                    stroke="none"
                    style={{ pointerEvents: 'none' }}
                  />
                )}
                {/* Label da província */}
                {showLabels && (
                  <text
                    x={prov.labelPos[0]}
                    y={prov.labelPos[1]}
                    textAnchor="middle"
                    fontSize={prov.id === 'Cidade de Maputo' ? '7' : prov.id === 'Província de Maputo' ? '8.5' : '10'}
                    fontWeight="700"
                    fill={isDark ? '#ffffff' : '#1e293b'}
                    style={{
                      pointerEvents: 'none',
                      textShadow: '0 1px 3px rgba(0,0,0,0.8)',
                      paintOrder: 'stroke',
                    }}
                    stroke={isDark ? '#0d1f38' : 'white'}
                    strokeWidth="2.5"
                    strokeLinejoin="round"
                    paintOrder="stroke"
                  >
                    {prov.name}
                  </text>
                )}
              </g>
            )
          })}

          {/* Indicador de selecção */}
          {selectedProvince && (() => {
            const sel = PROVINCES_DATA.find((p) => p.id === selectedProvince)
            if (!sel) return null
            return (
              <circle
                cx={sel.labelPos[0]}
                cy={sel.labelPos[1] - 16}
                r="5"
                fill="#ffffff"
                stroke="#C6A45C"
                strokeWidth="2"
                className="animate-ping"
                style={{ animationDuration: '1.5s' }}
              />
            )
          })()}
        </svg>
      </div>

      {/* Tooltip Flutuante */}
      {hovered && (
        <div
          className="absolute left-4 bottom-14 bg-slate-900/95 text-white backdrop-blur-md px-3 py-2 rounded-xl border border-slate-700 text-xs shadow-2xl pointer-events-none z-30 min-w-[160px]"
          style={{ transition: 'opacity 0.15s' }}
        >
          <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-1 mb-1">
            <span className="font-bold text-white text-[13px]">{hovered.name}</span>
            <span className="text-[10px] text-[#C6A45C] font-semibold">{hovered.region}</span>
          </div>
          <div className="space-y-0.5 text-[11px]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-400">Capital:</span>
              <span className="font-medium text-slate-200">{hovered.capital}</span>
            </div>
            {customRiskMap && customRiskMap[hovered.id] && (
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-400">Risco:</span>
                <span
                  className="font-bold"
                  style={{ color: RISK_COLORS[customRiskMap[hovered.id]] }}
                >
                  {customRiskMap[hovered.id]}
                </span>
              </div>
            )}
          </div>
          <div className="text-[9px] text-slate-400 mt-1 pt-1 border-t border-white/10 text-center">
            Clique para filtrar dados
          </div>
        </div>
      )}

      {/* Rodapé */}
      <div className="w-full flex items-center justify-between mt-1 pt-1 border-t border-white/10 text-[10px] px-1">
        {selectedProvince ? (
          <span className="font-bold text-[#C6A45C]">▶ {selectedProvince}</span>
        ) : (
          <span className={isDark ? 'text-slate-500' : 'text-slate-400'}>
            Clique numa província para filtrar
          </span>
        )}
        <span className={isDark ? 'text-slate-500' : 'text-slate-400'}>11 Províncias · Moçambique</span>
      </div>
    </div>
  )
}

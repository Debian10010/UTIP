import React, { useState } from 'react'

// Representação vectorial simplificada e topologicamente precisa das 11 províncias de Moçambique
const PROVINCE_PATHS = [
  {
    id: 'Cabo Delgado',
    name: 'Cabo Delgado',
    risk: 'Crítico',
    score: '3.8',
    d: 'M 195,30 L 255,40 L 265,95 L 225,100 L 190,80 Z',
    labelX: 230,
    labelY: 70,
    center: [230, 70],
  },
  {
    id: 'Niassa',
    name: 'Niassa',
    risk: 'Baixo',
    score: '2.1',
    d: 'M 140,45 L 195,30 L 190,80 L 225,100 L 190,145 L 145,130 L 130,85 Z',
    labelX: 175,
    labelY: 90,
    center: [175, 90],
  },
  {
    id: 'Nampula',
    name: 'Nampula',
    risk: 'Alto',
    score: '3.6',
    d: 'M 225,100 L 265,95 L 285,150 L 245,175 L 205,155 L 190,145 Z',
    labelX: 245,
    labelY: 140,
    center: [245, 140],
  },
  {
    id: 'Zambézia',
    name: 'Zambézia',
    risk: 'Alto',
    score: '3.2',
    d: 'M 165,160 L 205,155 L 245,175 L 220,230 L 175,225 L 150,185 Z',
    labelX: 195,
    labelY: 195,
    center: [195, 195],
  },
  {
    id: 'Tete',
    name: 'Tete',
    risk: 'Moderado',
    score: '2.9',
    d: 'M 85,135 L 145,130 L 165,160 L 140,195 L 100,185 L 75,155 Z',
    labelX: 115,
    labelY: 160,
    center: [115, 160],
  },
  {
    id: 'Manica',
    name: 'Manica',
    risk: 'Moderado',
    score: '2.6',
    d: 'M 105,190 L 140,195 L 135,265 L 100,260 Z',
    labelX: 118,
    labelY: 230,
    center: [118, 230],
  },
  {
    id: 'Sofala',
    name: 'Sofala',
    risk: 'Alto',
    score: '3.1',
    d: 'M 140,195 L 175,225 L 180,270 L 135,265 Z',
    labelX: 155,
    labelY: 245,
    center: [155, 245],
  },
  {
    id: 'Inhambane',
    name: 'Inhambane',
    risk: 'Baixo',
    score: '2.3',
    d: 'M 135,265 L 180,270 L 175,340 L 135,325 Z',
    labelX: 155,
    labelY: 300,
    center: [155, 300],
  },
  {
    id: 'Gaza',
    name: 'Gaza',
    risk: 'Baixo',
    score: '2.4',
    d: 'M 90,270 L 135,265 L 135,325 L 125,370 L 85,340 Z',
    labelX: 105,
    labelY: 315,
    center: [105, 315],
  },
  {
    id: 'Província de Maputo',
    name: 'Prov. Maputo',
    risk: 'Alto',
    score: '3.0',
    d: 'M 80,345 L 125,370 L 115,410 L 75,395 Z',
    labelX: 95,
    labelY: 385,
    center: [95, 385],
  },
  {
    id: 'Cidade de Maputo',
    name: 'C. Maputo',
    risk: 'Crítico',
    score: '3.9',
    d: 'M 115,385 L 128,385 L 125,402 L 112,402 Z',
    labelX: 120,
    labelY: 395,
    center: [120, 395],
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
  theme = 'dark', // 'dark' (as in overview) or 'light' (as in module pages)
  customRiskMap = null,
  height = 420,
}) {
  const [hovered, setHovered] = useState(null)

  const isDark = theme === 'dark'

  return (
    <div className={`relative flex flex-col items-center justify-center p-3 rounded-xl border ${
      isDark ? 'bg-[#0f1d2e] border-slate-700/60 text-white' : 'bg-white border-slate-200 text-slate-800'
    }`} style={{ minHeight: height }}>
      {/* Legenda de Risco */}
      <div className="absolute top-3 right-3 text-xs bg-black/40 backdrop-blur-md p-2 rounded-lg border border-white/10 space-y-1 z-10">
        <div className="font-semibold text-[11px] uppercase tracking-wider text-slate-300 mb-1">Nível de Risco</div>
        {Object.entries(RISK_COLORS).map(([lvl, color]) => (
          <div key={lvl} className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: color }}></span>
            <span className="text-[11px] text-slate-200">{lvl}</span>
          </div>
        ))}
      </div>

      {/* SVG Map */}
      <svg
        viewBox="50 15 250 420"
        className="w-full max-h-[380px] drop-shadow-xl"
        style={{ filter: 'drop-shadow(0 4px 12px rgba(0,0,0,0.3))' }}
      >
        <defs>
          <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Ocean Background / Borders */}
        <g>
          {PROVINCE_PATHS.map((prov) => {
            const riskLevel = customRiskMap?.[prov.name] || prov.risk
            const fillColor = RISK_COLORS[riskLevel] || '#64748b'
            const isSelected = selectedProvince === prov.name || selectedProvince === prov.id
            const isHover = hovered?.id === prov.id

            return (
              <g
                key={prov.id}
                className="cursor-pointer transition-all duration-200"
                onClick={() => onSelectProvince(prov.id === selectedProvince ? null : prov.id)}
                onMouseEnter={() => setHovered(prov)}
                onMouseLeave={() => setHovered(null)}
              >
                <path
                  d={prov.d}
                  fill={fillColor}
                  fillOpacity={isSelected ? 1 : isHover ? 0.9 : 0.78}
                  stroke={isSelected ? '#ffffff' : isHover ? '#cbd5e1' : '#0f172a'}
                  strokeWidth={isSelected ? 3 : isHover ? 2 : 1.2}
                  className="transition-all duration-150"
                  filter={isSelected ? 'url(#glow)' : undefined}
                />

                {/* Node indicator */}
                <circle
                  cx={prov.center[0]}
                  cy={prov.center[1]}
                  r={isSelected ? 5 : 3.5}
                  fill="#ffffff"
                  stroke={fillColor}
                  strokeWidth={2}
                />

                {/* Name Label */}
                {showLabels && (
                  <text
                    x={prov.labelX}
                    y={prov.labelY}
                    fill={isDark ? '#ffffff' : '#0f172a'}
                    fontSize="7.5"
                    fontWeight="700"
                    textAnchor="middle"
                    className="pointer-events-none select-none drop-shadow"
                    style={{ textShadow: '0 1px 3px rgba(0,0,0,0.8)' }}
                  >
                    {prov.name}
                  </text>
                )}
              </g>
            )
          })}
        </g>
      </svg>

      {/* Floating Tooltip */}
      {hovered && (
        <div className="absolute bottom-4 left-4 bg-slate-900/90 text-white backdrop-blur-md px-3 py-1.5 rounded-lg border border-slate-700 text-xs shadow-lg pointer-events-none z-20">
          <div className="font-bold text-slate-100">{hovered.name}</div>
          <div className="flex items-center gap-2 mt-0.5">
            <span className="text-slate-400">Risco:</span>
            <span className="font-semibold" style={{ color: RISK_COLORS[hovered.risk] }}>
              {hovered.risk} ({hovered.score})
            </span>
          </div>
        </div>
      )}

      {selectedProvince && (
        <div className="mt-2 text-xs flex items-center gap-2">
          <span className="text-slate-400">Filtrado por:</span>
          <span className="font-bold text-[#C6A45C] bg-[#C6A45C]/10 px-2 py-0.5 rounded border border-[#C6A45C]/30">
            {selectedProvince}
          </span>
          <button
            onClick={() => onSelectProvince(null)}
            className="text-[10px] text-slate-400 hover:text-white underline ml-1"
          >
            Limpar filtro
          </button>
        </div>
      )}
    </div>
  )
}

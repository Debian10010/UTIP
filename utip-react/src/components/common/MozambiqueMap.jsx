import React, { useState } from 'react'
import { useTheme } from '../../hooks/useTheme'
import mapImg from '../../assets/map-mozambique.png'

// Metadados oficiais das 11 províncias de Moçambique
// Posições percentuais exatas (x, y) sobre a imagem oficial de referência (588 x 692 px)
const PROVINCES_HOTSPOTS = [
  {
    id: 'Niassa',
    name: 'Niassa',
    region: 'Norte',
    capital: 'Lichinga',
    xPct: 56.5,
    yPct: 22.5,
    color: '#e05a4e',
  },
  {
    id: 'Cabo Delgado',
    name: 'Cabo Delgado',
    region: 'Norte',
    capital: 'Pemba',
    xPct: 74.0,
    yPct: 20.0,
    color: '#a855c8',
  },
  {
    id: 'Nampula',
    name: 'Nampula',
    region: 'Norte',
    capital: 'Nampula',
    xPct: 71.5,
    yPct: 33.2,
    color: '#d4c84e',
  },
  {
    id: 'Zambézia',
    name: 'Zambézia',
    region: 'Centro',
    capital: 'Quelimane',
    xPct: 60.5,
    yPct: 41.2,
    color: '#e8c040',
  },
  {
    id: 'Tete',
    name: 'Tete',
    region: 'Centro',
    capital: 'Tete',
    xPct: 35.8,
    yPct: 34.0,
    color: '#d4a020',
  },
  {
    id: 'Manica',
    name: 'Manica',
    region: 'Centro',
    capital: 'Chimoio',
    xPct: 39.0,
    yPct: 52.0,
    color: '#c8d890',
  },
  {
    id: 'Sofala',
    name: 'Sofala',
    region: 'Centro',
    capital: 'Beira',
    xPct: 46.8,
    yPct: 52.0,
    color: '#50c8a0',
  },
  {
    id: 'Inhambane',
    name: 'Inhambane',
    region: 'Sul',
    capital: 'Inhambane',
    xPct: 45.0,
    yPct: 72.2,
    color: '#70d060',
  },
  {
    id: 'Gaza',
    name: 'Gaza',
    region: 'Sul',
    capital: 'Xai-Xai',
    xPct: 34.8,
    yPct: 73.8,
    color: '#50c840',
  },
  {
    id: 'Província de Maputo',
    name: 'Prov. Maputo',
    region: 'Sul',
    capital: 'Matola',
    xPct: 34.0,
    yPct: 85.2,
    color: '#e040a8',
  },
  {
    id: 'Cidade de Maputo',
    name: 'Cidade de Maputo',
    region: 'Sul',
    capital: 'Maputo',
    xPct: 37.0,
    yPct: 87.8,
    color: '#db2777',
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
  theme = null,
  customRiskMap = null,
  height = 280,
  className = '',
}) {
  const [hovered, setHovered] = useState(null)
  let themeIsDark = true
  try {
    const t = useTheme()
    themeIsDark = t?.isDark ?? true
  } catch {}
  const isDark = theme ? theme === 'dark' : themeIsDark

  return (
    <div
      className={`relative flex flex-col items-center justify-between rounded-xl transition-colors select-none p-2 w-full overflow-hidden ${
        isDark
          ? 'bg-[#0d1f36] border border-slate-700/60 text-white shadow-md'
          : 'bg-white border border-slate-200 text-slate-800 shadow-sm'
      } ${className}`}
      style={{
        height: typeof height === 'number' ? `${height}px` : height,
        maxHeight: typeof height === 'number' ? `${height}px` : height,
      }}
    >
      {/* Barra de Título Superior */}
      <div className="w-full flex items-center justify-between px-2 mb-1 z-20">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#C6A45C] animate-pulse"></span>
          <span className={`text-[11px] font-bold uppercase tracking-wider ${isDark ? 'text-[#C6A45C]' : 'text-slate-700'}`}>
            Mapa de Moçambique
          </span>
        </div>
        {selectedProvince && (
          <button
            onClick={() => onSelectProvince && onSelectProvince(null)}
            className="text-[11px] text-amber-400 hover:text-amber-300 underline font-medium cursor-pointer"
          >
            Limpar filtro ({selectedProvince})
          </button>
        )}
      </div>

      {/* Área da Imagem Oficial de Moçambique com Hotspots Interativos */}
      <div
        className="relative flex-1 w-full flex items-center justify-center p-1 overflow-hidden"
        style={{ minHeight: 0, height: '100%' }}
      >
        <div
          className="relative inline-block max-w-full max-h-full"
          style={{ height: '100%', maxHeight: typeof height === 'number' ? `${Math.max(80, height - 55)}px` : 'calc(100% - 55px)' }}
        >
          {/* Imagem Oficial Fiel de Referência */}
          <img
            src={mapImg}
            alt="Mapa Oficial de Moçambique"
            className="block max-h-full w-auto object-contain mx-auto pointer-events-none drop-shadow-md"
            style={{ maxHeight: typeof height === 'number' ? `${Math.max(80, height - 55)}px` : '100%' }}
          />

          {/* Hotspots e Marcadores Interativos em cada Província */}
          {PROVINCES_HOTSPOTS.map((prov) => {
            const isSelected =
              selectedProvince === prov.id ||
              (prov.id === 'Província de Maputo' && selectedProvince === 'Maputo Província')
            const isHover = hovered?.id === prov.id
            const risk = customRiskMap ? customRiskMap[prov.id] : null
            const markerColor = risk && RISK_COLORS[risk] ? RISK_COLORS[risk] : prov.color

            return (
              <div
                key={prov.id}
                onClick={() => onSelectProvince(isSelected ? null : prov.id)}
                onMouseEnter={() => setHovered(prov)}
                onMouseLeave={() => setHovered(null)}
                className="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer group z-10"
                style={{
                  left: `${prov.xPct}%`,
                  top: `${prov.yPct}%`,
                }}
                title={prov.name}
              >
                {/* Efeito de pulso quando selecionado */}
                {isSelected && (
                  <span
                    className="absolute -inset-2 rounded-full animate-ping opacity-75"
                    style={{ backgroundColor: markerColor }}
                  />
                )}

                {/* Marcador / Pin */}
                <div
                  className={`relative flex items-center justify-center rounded-full transition-transform duration-200 ${
                    isSelected
                      ? 'scale-125 ring-2 ring-white shadow-lg'
                      : isHover
                      ? 'scale-110 ring-1 ring-white/80 shadow-md'
                      : 'opacity-90 hover:opacity-100'
                  }`}
                  style={{
                    width: isSelected ? '18px' : isHover ? '16px' : '12px',
                    height: isSelected ? '18px' : isHover ? '16px' : '12px',
                    backgroundColor: markerColor,
                    border: '2px solid #ffffff',
                    boxShadow: '0 2px 6px rgba(0,0,0,0.4)',
                  }}
                >
                  <span className="w-1 h-1 rounded-full bg-white"></span>
                </div>

                {/* Badge com Nome da Província (visível em hover ou se selecionado) */}
                {(isHover || isSelected) && (
                  <div
                    className="absolute left-1/2 -translate-x-1/2 top-full mt-1 px-2 py-0.5 rounded text-[10px] font-bold text-white whitespace-nowrap shadow-xl pointer-events-none z-30"
                    style={{
                      backgroundColor: 'rgba(15, 23, 42, 0.95)',
                      border: `1px solid ${markerColor}`,
                    }}
                  >
                    {prov.name}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Tooltip Flutuante com Detalhes da Província */}
      {hovered && (
        <div className="absolute bottom-10 left-3 bg-slate-900/95 text-white backdrop-blur-md px-3 py-2 rounded-xl border border-slate-700 text-xs shadow-2xl pointer-events-none z-30 min-w-[160px]">
          <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-1 mb-1">
            <span className="font-bold text-white text-[12px]">{hovered.name}</span>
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

      {/* Rodapé Informativo */}
      <div className="w-full flex items-center justify-between px-2 pt-1 border-t border-white/10 text-[10px] z-20">
        {selectedProvince ? (
          <span className="font-bold text-[#C6A45C]">
            Província ativa: {selectedProvince}
          </span>
        ) : (
          <span className={isDark ? 'text-slate-400' : 'text-slate-500'}>
            Clique numa província para filtrar
          </span>
        )}
        <span className={isDark ? 'text-slate-500' : 'text-slate-400'}>
          11 Províncias de Moçambique
        </span>
      </div>
    </div>
  )
}

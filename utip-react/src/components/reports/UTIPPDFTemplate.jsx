import React, { useRef, forwardRef } from 'react'
import {
  Shield, TrendingUp, AlertTriangle, CheckCircle2,
  FileSpreadsheet, Download, Info, Star, Database, MapPin,
  ClipboardList, Lightbulb, FileText, Check,
} from 'lucide-react'
import { exportInfographicPDF } from '../../services/exportService'

// ─── Paleta de Cores Oficiais da Identidade Visual UTIP ───────────────────────
export const UTIP_COLORS = {
  BLUE_DARK:   '#003B78', // Azul-escuro institucional
  BLUE_MID:    '#075CB5', // Azul institucional principal
  BLUE_LIGHT:  '#B9DEFA', // Azul-claro para bordas e badges
  BLUE_PALE:   '#DCEEFA', // Azul muito suave para fundos de aviso
  BG_PANEL:    '#F4F8FC', // Fundo principal da página infográfica
  WHITE:       '#FFFFFF',
  RED:         '#D71920', // Vermelho institucional (Alto / Urgente)
  GREEN:       '#20A447', // Verde institucional (Baixo / Rotina / Estável)
  ORANGE:      '#F39216', // Laranja institucional (Misto / Moderado)
  GREY_LINE:   '#E2E8F0', // Linhas e divisórias sutis
  GREY_TEXT:   '#64748B',
  DARK_NAVY:   '#00224A',
}

/**
 * UTIPPDFTemplate — Template Central e Reutilizável de Relatórios Infográficos PDF
 * 
 * Reproduz fielmente a arquitetura visual do modelo oficial (Painel_Inteligencia_Estrategica_Modulo_1.pdf):
 * - Proporção exata 3:2 (1024px de largura por 682px de altura)
 * - Cabeçalho institucional azul-escuro com degradê, escudo, skyline e badge de período
 * - Faixa de aviso institucional destacada (100% dados simulados) com listras inclinadas
 * - Linha 1: 3 cartões principais de indicadores / gráficos (182px altura)
 * - Linha 2: 3 cartões analíticos complementares (182px altura)
 * - Linha 3: 2 painéis (Leitura Estratégica ~60% e Caixa de Alerta/Contexto ~40%)
 * - Rodapé decorativo com ondas azuis institucionais
 */
const UTIPPDFTemplate = forwardRef(function UTIPPDFTemplate({
  id = 'utip-infographic-root',
  moduleTag = 'MÓDULO 1 — INTELIGÊNCIA ESTRATÉGICA',
  title = 'PAINEL DOS DADOS SIMULADOS',
  subtitle = 'Segurança Pública • Estabilidade Social • Riscos Estratégicos',
  period = '01 – 31 Outubro 2026',
  warningText = '100% DADOS SIMULADOS — NÃO REPRESENTAM REGISTOS OU ESTATÍSTICAS OFICIAIS',
  headerIcon: HeaderIcon = TrendingUp,
  headerGradient = `linear-gradient(90deg, #00224A 0%, #003B78 50%, #054C96 100%)`,
  actionTitle = 'Infográfico Institucional Oficial',
  onExportExcel = null,
  excelFilename = 'UTIP_Relatorio.xlsx',
  pdfFilename = 'UTIP_Relatorio_Infografico.pdf',
  showActions = true,
  // Conteúdo das Linhas
  row1Cards = [], // Array de até 3 objetos: { title, icon: Icon, content, footerBadge }
  row2Cards = [], // Array de até 3 objetos: { title, icon: Icon, content }
  // Linha 3: Leitura e Alerta
  readingTitle = 'Leitura Estratégica',
  readingIcon: ReadingIcon = Lightbulb,
  readingItems = [], // Array de strings ou nós
  alertTitle = null,
  alertMessage = 'Este módulo apresenta contexto, tendências e riscos estratégicos — não contagens de casos criminais.',
  alertIcon = null,
  children = null,
}, ref) {
  const innerRef = useRef(null)
  const printRef = ref || innerRef

  const handleDownloadPDF = () => {
    const el = printRef.current || document.getElementById(id)
    if (el) {
      exportInfographicPDF(el, pdfFilename)
    }
  }

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      
      {/* ── Barra de Ações Superior (Excluída da captura do PDF) ─────────────── */}
      {showActions && (
        <div
          data-html2canvas-ignore="true"
          style={{
            width: '100%',
            maxWidth: 1024,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 10,
            padding: '8px 4px',
          }}
        >
          <div style={{ fontSize: 13, fontWeight: 700, color: UTIP_COLORS.BLUE_DARK, display: 'flex', alignItems: 'center', gap: 6 }}>
            <Shield style={{ width: 16, height: 16, color: UTIP_COLORS.BLUE_MID }} />
            <span>{actionTitle}</span>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            {onExportExcel && (
              <button
                onClick={onExportExcel}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '7px 14px',
                  background: '#10B981',
                  borderRadius: 8,
                  border: 'none',
                  color: '#fff',
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: 'pointer',
                  boxShadow: '0 1px 2px rgba(0,0,0,0.1)',
                }}
              >
                <FileSpreadsheet style={{ width: 14, height: 14 }} /> Baixar Excel (.xlsx)
              </button>
            )}
            <button
              onClick={handleDownloadPDF}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                padding: '7px 16px',
                background: UTIP_COLORS.BLUE_MID,
                borderRadius: 8,
                border: 'none',
                color: '#fff',
                fontSize: 12,
                fontWeight: 700,
                cursor: 'pointer',
                boxShadow: '0 2px 6px rgba(7,92,181,0.3)',
              }}
            >
              <Download style={{ width: 14, height: 14 }} /> Descarregar PDF (Infográfico)
            </button>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════════════
          PAINEL INFOGRÁFICO PIXEL-PERFECT (ÁREA CAPTURADA PELO PDF)
          Proporção Exata 3:2 (1024px x 682px)
         ═══════════════════════════════════════════════════════════════════════ */}
      <div
        id={id}
        ref={printRef}
        style={{
          width: 1024,
          minWidth: 1024,
          maxWidth: 1024,
          height: 682,
          minHeight: 682,
          maxHeight: 682,
          backgroundColor: UTIP_COLORS.BG_PANEL,
          borderRadius: 12,
          overflow: 'hidden',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
          border: '1px solid #CBD5E1',
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          fontFamily: "'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, sans-serif",
          boxSizing: 'border-box',
        }}
      >

        {/* ── 1. CABEÇALHO INSTITUCIONAL AZUL-ESCURO ─────────────────────────── */}
        <div
          style={{
            height: 98,
            minHeight: 98,
            maxHeight: 98,
            background: headerGradient,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 24px',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          {/* Lado Esquerdo: Escudo com Ícone + Títulos Institucionais */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, zIndex: 2 }}>
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: '50%',
                background: '#00224A',
                border: `3px solid ${UTIP_COLORS.BLUE_LIGHT}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
                flexShrink: 0,
              }}
            >
              <div
                style={{
                  width: 46,
                  height: 46,
                  borderRadius: 8,
                  background: 'rgba(255,255,255,0.08)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <HeaderIcon style={{ width: 28, height: 28, color: '#FFFFFF', strokeWidth: 2.4 }} />
              </div>
            </div>

            <div>
              <div
                style={{
                  fontSize: 22,
                  fontWeight: 900,
                  color: UTIP_COLORS.WHITE,
                  letterSpacing: '0.2px',
                  lineHeight: 1.1,
                  textTransform: 'uppercase',
                }}
              >
                {moduleTag}
              </div>
              <div
                style={{
                  fontSize: 16,
                  fontWeight: 800,
                  fontStyle: 'italic',
                  color: UTIP_COLORS.WHITE,
                  letterSpacing: '0.5px',
                  marginTop: 3,
                  textTransform: 'uppercase',
                }}
              >
                {title}
              </div>
              <div
                style={{
                  fontSize: 12,
                  fontStyle: 'italic',
                  color: UTIP_COLORS.BLUE_LIGHT,
                  marginTop: 2,
                  letterSpacing: '0.2px',
                }}
              >
                {subtitle}
              </div>
            </div>
          </div>

          {/* Lado Direito: Skyline Urbano com fusão e badge de período */}
          <div
            style={{
              position: 'absolute',
              right: 0,
              top: 0,
              height: '100%',
              width: 380,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              paddingRight: 20,
              zIndex: 1,
            }}
          >
            <img
              src="/skyline-header.png"
              alt="Skyline"
              style={{
                position: 'absolute',
                right: 0,
                top: 0,
                height: '100%',
                width: 320,
                objectFit: 'cover',
                opacity: 0.9,
                maskImage: 'linear-gradient(to left, rgba(0,0,0,1) 60%, rgba(0,0,0,0) 100%)',
                WebkitMaskImage: 'linear-gradient(to left, rgba(0,0,0,1) 60%, rgba(0,0,0,0) 100%)',
                pointerEvents: 'none',
              }}
            />

            {/* Badge de Período Institucional */}
            <div
              style={{
                position: 'relative',
                zIndex: 3,
                background: 'rgba(0, 39, 84, 0.85)',
                border: `1.5px solid ${UTIP_COLORS.BLUE_LIGHT}`,
                borderRadius: 20,
                padding: '5px 16px',
                fontSize: 12,
                fontWeight: 700,
                color: UTIP_COLORS.WHITE,
                letterSpacing: '0.2px',
                boxShadow: '0 2px 6px rgba(0,0,0,0.25)',
              }}
            >
              Período: {period}
            </div>
          </div>
        </div>

        {/* ── 2. FAIXA DE AVISO DE DADOS SIMULADOS ───────────────────────────── */}
        <div
          style={{
            height: 28,
            minHeight: 28,
            maxHeight: 28,
            background: UTIP_COLORS.BLUE_PALE,
            borderBottom: `1px solid ${UTIP_COLORS.BLUE_LIGHT}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 20px',
            position: 'relative',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 18,
                height: 18,
                borderRadius: '50%',
                background: UTIP_COLORS.BLUE_MID,
                color: UTIP_COLORS.WHITE,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 11,
                fontWeight: 900,
                fontFamily: 'serif',
                fontStyle: 'italic',
                flexShrink: 0,
              }}
            >
              i
            </div>
            <span
              style={{
                fontSize: 11.5,
                fontWeight: 800,
                color: UTIP_COLORS.RED,
                letterSpacing: '0.3px',
                textTransform: 'uppercase',
              }}
            >
              {warningText}
            </span>
          </div>

          {/* Listras decorativas inclinadas no canto direito */}
          <div style={{ display: 'flex', gap: 4, transform: 'skewX(-25deg)', marginRight: 4 }}>
            <div style={{ width: 6, height: 14, background: UTIP_COLORS.BLUE_MID }} />
            <div style={{ width: 6, height: 14, background: UTIP_COLORS.BLUE_MID }} />
            <div style={{ width: 6, height: 14, background: UTIP_COLORS.BLUE_MID }} />
          </div>
        </div>

        {/* ── 3. ÁREA DE CONTEÚDO MODULAR ────────────────────────────────────── */}
        <div
          style={{
            flex: 1,
            padding: '10px 18px 8px 18px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            position: 'relative',
          }}
        >
          {children ? (
            children
          ) : (
            <>
              {/* ── LINHA 1: 3 CARTÕES PRINCIPAIS (182px) ────────────────────── */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, height: 182 }}>
                {row1Cards.map((card, idx) => {
                  const CardIcon = card.icon || MapPin
                  return (
                    <div
                      key={idx}
                      style={{
                        background: UTIP_COLORS.WHITE,
                        border: `1px solid ${UTIP_COLORS.GREY_LINE}`,
                        borderRadius: 10,
                        overflow: 'hidden',
                        display: 'flex',
                        flexDirection: 'column',
                        boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
                      }}
                    >
                      <div
                        style={{
                          background: UTIP_COLORS.BLUE_DARK,
                          height: 27,
                          minHeight: 27,
                          display: 'flex',
                          alignItems: 'center',
                          gap: 8,
                          padding: '0 12px',
                        }}
                      >
                        <CardIcon style={{ width: 14, height: 14, color: UTIP_COLORS.WHITE }} />
                        <span style={{ fontSize: 11.5, fontWeight: 800, color: UTIP_COLORS.WHITE, letterSpacing: '0.2px' }}>
                          {card.title}
                        </span>
                      </div>

                      <div style={{ flex: 1, padding: card.padding || '4px 6px 0 0', display: 'flex', flexDirection: 'column' }}>
                        {card.content}
                      </div>

                      {card.footerBadge && (
                        <div
                          style={{
                            background: UTIP_COLORS.BLUE_PALE,
                            borderTop: `1px solid ${UTIP_COLORS.BLUE_LIGHT}`,
                            height: 22,
                            minHeight: 22,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: 10.5,
                            fontWeight: 700,
                            color: UTIP_COLORS.BLUE_DARK,
                          }}
                        >
                          {card.footerBadge}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>

              {/* ── LINHA 2: 3 CARTÕES ANALÍTICOS (182px) ────────────────────── */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, height: 182 }}>
                {row2Cards.map((card, idx) => {
                  const CardIcon = card.icon || ClipboardList
                  return (
                    <div
                      key={idx}
                      style={{
                        background: UTIP_COLORS.WHITE,
                        border: `1px solid ${UTIP_COLORS.GREY_LINE}`,
                        borderRadius: 10,
                        overflow: 'hidden',
                        display: 'flex',
                        flexDirection: 'column',
                        boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
                      }}
                    >
                      <div
                        style={{
                          background: UTIP_COLORS.BLUE_DARK,
                          height: 27,
                          minHeight: 27,
                          display: 'flex',
                          alignItems: 'center',
                          gap: 8,
                          padding: '0 12px',
                        }}
                      >
                        <CardIcon style={{ width: 14, height: 14, color: UTIP_COLORS.WHITE }} />
                        <span style={{ fontSize: 11.5, fontWeight: 800, color: UTIP_COLORS.WHITE, letterSpacing: '0.2px' }}>
                          {card.title}
                        </span>
                      </div>

                      <div style={{ flex: 1, padding: card.padding || '6px 10px', display: 'flex', flexDirection: 'column' }}>
                        {card.content}
                      </div>
                    </div>
                  )
                })}
              </div>

              {/* ── LINHA 3: LEITURA ESTRATÉGICA & ALERTA INSTITUCIONAL (108px) ── */}
              <div style={{ display: 'grid', gridTemplateColumns: '1.25fr 0.75fr', gap: 12, height: 108 }}>
                {/* Painel Esquerdo: Leitura Estratégica */}
                <div
                  style={{
                    background: UTIP_COLORS.WHITE,
                    border: `1px solid ${UTIP_COLORS.GREY_LINE}`,
                    borderRadius: 10,
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
                  }}
                >
                  <div
                    style={{
                      background: UTIP_COLORS.BLUE_DARK,
                      height: 27,
                      minHeight: 27,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: '0 12px',
                    }}
                  >
                    <ReadingIcon style={{ width: 14, height: 14, color: UTIP_COLORS.WHITE }} />
                    <span style={{ fontSize: 11.5, fontWeight: 800, color: UTIP_COLORS.WHITE, letterSpacing: '0.2px' }}>
                      {readingTitle}
                    </span>
                  </div>

                  <div
                    style={{
                      flex: 1,
                      background: '#F0F6FC',
                      padding: '8px 12px',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-around',
                    }}
                  >
                    {readingItems.map((line, i) => (
                      <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 7 }}>
                        <div
                          style={{
                            width: 14,
                            height: 14,
                            borderRadius: '50%',
                            background: UTIP_COLORS.BLUE_MID,
                            color: UTIP_COLORS.WHITE,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: 9,
                            fontWeight: 900,
                            flexShrink: 0,
                            marginTop: 1,
                          }}
                        >
                          ✓
                        </div>
                        <span style={{ fontSize: 10.5, color: '#0f172a', lineHeight: 1.35, fontWeight: 500 }}>
                          {line}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Painel Direito: Caixa de Contexto Institucional */}
                <div
                  style={{
                    background: UTIP_COLORS.BLUE_PALE,
                    border: `1px solid ${UTIP_COLORS.BLUE_LIGHT}`,
                    borderRadius: 10,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '0 16px',
                    gap: 12,
                    position: 'relative',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      width: 44,
                      height: 44,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <svg width="44" height="40" viewBox="0 0 44 40" fill="none">
                      <path
                        d="M22 2L42 37H2L22 2Z"
                        fill={UTIP_COLORS.BLUE_DARK}
                        stroke={UTIP_COLORS.WHITE}
                        strokeWidth="1.5"
                      />
                      <rect x="20.5" y="14" width="3" height="12" rx="1.5" fill={UTIP_COLORS.WHITE} />
                      <circle cx="22" cy="30" r="1.8" fill={UTIP_COLORS.WHITE} />
                    </svg>
                  </div>

                  <span
                    style={{
                      fontSize: 12,
                      fontWeight: 800,
                      color: UTIP_COLORS.BLUE_DARK,
                      lineHeight: 1.35,
                      letterSpacing: '0.1px',
                    }}
                  >
                    {alertMessage}
                  </span>
                </div>
              </div>
            </>
          )}

          {/* ── 4. ELEMENTO DE ONDAS NO RODAPÉ DIREITO ──────────────────────── */}
          <img
            src="/waves-footer.png"
            alt="Waves"
            style={{
              position: 'absolute',
              right: 0,
              bottom: 0,
              height: 42,
              pointerEvents: 'none',
              opacity: 0.9,
              zIndex: 0,
            }}
          />
        </div>
      </div>
    </div>
  )
})

export default UTIPPDFTemplate

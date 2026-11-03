# RELATÓRIO TÉCNICO E ARQUITECTURAL DE ENTREGA FINAL
## SISTEMA INTEGRADO DE INTELIGÊNCIA POLICIAL — UTIP
### POLÍCIA DA REPÚBLICA DE MOÇAMBIQUE (PRM) · REPÚBLICA DE MOÇAMBIQUE

---

> **Classificação Institucional:** DOCUMENTAÇÃO DE SISTEMA / RESERVADO  
> **Arquitectura Tecnológica:** Pilha Completa MERN (MongoDB Atlas, Express.js, React.js, Node.js)  
> **Comunicação em Tempo Real:** WebSockets via Socket.IO  
> **Âmbito Territorial:** 11 Unidades Provinciais da República de Moçambique  
> **Data de Homologação:** Novembro de 2026  
> **Nota de Conformidade:** *DADOS SIMULADOS — AMBIENTE DEMONSTRATIVO INSTITUCIONAL*

---

## 1. Sumário Executivo do Sistema

O **Sistema Integrado de Inteligência Policial — UTIP** foi integralmente concebido e desenvolvido de raiz para dotar a Polícia da República de Moçambique de uma plataforma centralizada de inteligência estratégica, criminal, operacional, digital e preditiva.

A solução cumpre a totalidade dos requisitos técnicos, analíticos e de identidade visual fornecidos nas especificações de referência:
1. **Frontend React:** Fiel aos esquemas e layouts visuais institucionais (Dashboard Principal, Módulos 1, 2, 3 e Módulo 4 com Área A e Área B ampliada com 18 secções de relatório oficial).
2. **Backend Node.js & Express:** Desenvolvido em ESM moderno com arquitectura em camadas (Controllers, Services, Models, Middlewares e WebSockets).
3. **Persistência Híbrida e Resiliente MongoDB:** Suporte nativo a MongoDB Atlas com fallback resiliente para base local ou de memória, além de persistência local no navegador via IndexedDB.
4. **Motor Analítico de IA e Processamento em Fila:** Mecanismo estatístico multidimensional que correlaciona os Módulos 1, 2 e 3 em tempo real através de uma fila com agrupamento em lote (*debounce de 3 segundos*), emitindo eventos para todos os utilizadores conectados via Socket.IO.

---

## 2. Arquitectura Global da Solução (Pilha MERN)

```mermaid
flowchart TD
    subgraph Frontend["Frontend React 19 (SPA / Tailwind CSS)"]
        UI_Dash["Painel Nacional / Dashboard"]
        UI_M1["Módulo 1: Estratégico"]
        UI_M2["Módulo 2: Criminal"]
        UI_M3["Módulo 3: Operacional"]
        UI_M4["Módulo 4: Digital, Dados & IA"]
        UI_Maps["Cartografia Oficial Moçambique (11 Províncias)"]
        UI_Alerts["Centro de Alertas & Notificações"]
        UI_Users["Gestão de Utilizadores & RBAC"]
        SocketClient["Socket.IO Client (Tempo Real)"]
    end

    subgraph Backend["Backend Node.js / Express.js"]
        AuthMiddleware["Middleware JWT & RBAC (6 Perfis)"]
        AuditMiddleware["Trilha de Auditoria (AuditLog)"]
        REST_API["API RESTful (/api/...)"]
        IngestionService["Motor de Ingestão de Ficheiros Excel (.xlsx)"]
        AIEngine["Central de IA & Análise Integrada"]
        Queue["Fila com Agrupamento em Lote (Debounce 3s)"]
        SocketServer["Socket.IO Server"]
        ReportGen["Gerador Oficial PDF / Excel (18 Secções)"]
    end

    subgraph Storage["Camada de Dados e Persistência"]
        AtlasDB[("MongoDB Atlas / Local mongod")]
        IndexedDB[("IndexedDB Local no Navegador")]
    end

    Frontend <-->|REST API / JSON| Backend
    SocketServer <-->|Eventos Bidireccionais (ai:update)| SocketClient
    REST_API --> AuthMiddleware --> AuditMiddleware
    Backend --> AtlasDB
    Frontend -.->|Resiliência Offline| IndexedDB
    AIEngine --> Queue --> AIEngine
    AIEngine --> ReportGen
```

---

## 3. Identidade Visual e Frontend Fiel às Referências

### 3.1. Dashboard Principal (`Dashboard do sistema utip.png`)
- **5 Cartões KPI de Topo:**
  1. *Ocorrências Criminais Totais:* 1.284 registos (+16% face ao período homólogo).
  2. *Actividades Operacionais:* 432 planeadas | 375 realizadas (Taxa de Execução: 87%).
  3. *Taxa de Resolução Táctica:* 68% dos casos encaminhados resolvidos com êxito.
  4. *Alertas Críticos Activos:* 12 alertas prioritários em monitorização contínua.
  5. *Cobertura Territorial:* 11 províncias integralmente integradas.
- **4 Cartões dos Módulos em Cores Institucionais:**
  - Azul Institucional (`#245B8F`): Módulo 1 — Inteligência Estratégica.
  - Vermelho Operacional (`#C94A4A`): Módulo 2 — Inteligência Criminal.
  - Verde Esmeralda (`#21865B`): Módulo 3 — Operacional e Territorial.
  - Dourado Moçambicano (`#C6A45C`): Módulo 4 — Inteligência Digital, Dados e IA.
- **Cartografia de Situação de Moçambique:** Mapa vectorial das 11 províncias com classificação de risco em tempo real.
- **Gráficos Institucionais:** Evolução temporal de 12 meses, donut de categorias criminais, alertas recentes e últimos relatórios homologados.

### 3.2. Módulo 1 — Inteligência Estratégica (`modulo 1.jpeg`)
- **1. Visão Geral:** Mapa de Moçambique interactivo, províncias analisadas, registos recebidos e validados.
- **2. Tendência Geral da Situação:** Donut comparativo (Melhoria, Estável, Agravamento, Situação mista).
- **3. Nível de Risco Estratégico por Província:** Barras empilhadas cobrindo Niassa, Cabo Delgado, Nampula, Zambézia, Tete, Manica, Sofala, Inhambane, Gaza, Maputo Província e Cidade de Maputo.
- **4. Principais Temas Estratégicos:** Segurança pública, estabilidade social, infra-estruturas críticas e fronteiras.
- **5. Impacto Potencial:** Distribuição proporcional (Crítico, Alto, Curto prazo, Imediato).
- **6. Riscos e Ameaças Principais:** Identificação de factores desestabilizadores.
- **7. Cenários Prospectivos:** Cenários Provável e Alternativo com medidas de contenção.
- **8. Directrizes e Recomendações:** 5 recomendações prioritárias numeradas.
- **9. Acções Oficiais:** Adição de novo registo e exportação de relatórios em PDF e Excel.

### 3.3. Módulo 2 — Inteligência Criminal (`modulo 2.jpeg`)
- **Distribuição Territorial:** Cartografia com 1.284 ocorrências distribuídas pelas 11 províncias.
- **Lista de 10 Categorias Criminais:** Criminalidade violenta (24%), crimes patrimoniais (22%), tráfico de drogas (9%), crimes económicos (12%), tráfico de pessoas (7%), crimes ambientais (6%), cibercrime (5%), crimes fronteiriços (8%), etc.
- **Evolução Comparativa:** Tendência mensal Jan–Set com variação percentual.
- **Scores Numéricos de Risco:** Indicadores calibrados entre 2.1 e 3.9 por região.
- **Padrões Recorrentes & Alvos Afectados:** Análise de modús operandi e itinerários de fuga.
- **Tabela de 10 Indicadores:** Detenções (368), armas apreendidas (87), drogas interceptadas (142 kg), redes desmanteladas (18).

### 3.4. Módulo 3 — Inteligência Operacional e Territorial (`modulo 3.jpeg`)
- **Abas de Navegação:** Painel Geral, Planeamento, Recursos e Constrangimentos.
- **6 Cartões KPI Oficiais:** 432 actividades planeadas, 375 realizadas, 87% taxa de execução, 48 operações em curso, 26 operações conjuntas, 9 não iniciadas.
- **Desdobramento por Tipo:** Patrulhamento ostensivo (28%), postos de controlo (20%), operações específicas (15%), apoio comunitário (12%), apoio humanitário e investigação.
- **Gráfico Semestral:** Evolução comparativa Abr–Set (Planeadas vs Realizadas).
- **Cobertura Territorial:** Percentagem de cobertura por província e alocação de meios auto.
- **Recursos Logísticos:** Nível de combustível, comunicações rádio e prontidão de meios de intervenção.

### 3.5. Módulo 4 — Inteligência Digital, Dados e IA (`modulo 4.png` + Secção 5 Ampliada)
- **Área A (Gestão Digital):**
  - 5 Cartões KPI de Cibersegurança e TI.
  - Incidentes por Categoria, Evolução Temporal e Incidentes por Sistema (SGPS, CAD, SIGPOL, Transmissões).
  - Estado dos Modelos de Inteligência Artificial (100% Operacional, precisão de 94.2%).
  - Alertas Digitais e Tabela Paginada dos últimos incidentes com formulário de inserção.
- **Área B (Central de IA e Análise Integrada):**
  - **Cruzamento Automático Tripartido (M1 + M2 + M3):** Algoritmo que funde a severidade estratégica com a pressão de ocorrências criminais e os meios policiais no terreno.
  - **Índice Composto de Risco Policial (ICRP):** Escala estatística ponderada de 0 a 100 pontos:
    $$\text{ICRP} = 0.45 \cdot S_{\text{criminal}} + 0.25 \cdot S_{\text{estratégico}} + 0.20 \cdot S_{\text{défice operacional}} + 0.10 \cdot S_{\text{digital}}$$
  - **Mapa Inteligente de Hotspots:** Identificação de províncias críticas (Cabo Delgado com score de 88/100 e Cidade de Maputo com 82/100).
  - **Défices Operacionais Policiais:** Detecção de desfasamento entre o volume de crimes e o efectivo policial empregue.
  - **Cenários Prospectivos com Intervalos de Incerteza:** 3 cenários preditivos calculados com probabilidades associadas (62%, 26%, 12%).
  - **Assistente Virtual Policial:** Chat interactivo baseado em regras de inteligência policial para apoio à tomada de decisão rápida.
  - **Gerador de Relatórios Oficiais com 18 Secções Obrigatórias.**

---

## 4. Backend Desenvolvido de Raiz e MongoDB Atlas

### 4.1. Modelos Mongoose Implementados
Localizados no directório `server/models/`:

| Modelo | Ficheiro | Descrição e Finalidade |
|---|---|---|
| **`User`** | `server/models/User.js` | Utilizadores institucionais, credenciais seguras com bcrypt, perfis RBAC, departamento e província. |
| **`StrategicRecord`** | `server/models/StrategicRecord.js` | Registos de inteligência estratégica do Módulo 1 (tendências, horizontes temporais, impactos). |
| **`CriminalRecord`** | `server/models/CriminalRecord.js` | Ocorrências criminais do Módulo 2 (categorias, volumes, variações, apreensões). |
| **`OperationalRecord`** | `server/models/OperationalRecord.js` | Operações do Módulo 3 (efectivos, viaturas, estados de execução, operações conjuntas). |
| **`DigitalRecord`** | `server/models/DigitalRecord.js` | Incidentes tecnológicos e cibersegurança do Módulo 4 (sistemas, gravidade, acções de mitigação). |
| **`AIAnalysis`** | `server/models/AIAnalysis.js` | Resultados consolidados das avaliações do motor de IA (ICRP, rankings, cenários, directrizes). |
| **`IntelligenceReport`** | `server/models/IntelligenceReport.js` | Relatórios oficiais institucionais estruturados com as 18 secções homologadas. |
| **`Notification`** | `server/models/Notification.js` | Alertas em tempo real categorizados por gravidade (Crítica, Alta, Média) e província. |
| **`AuditLog`** | `server/models/AuditLog.js` | Trilha de auditoria formal (utilizador, acção, IP, módulo, estado HTTP). |
| **`AnalysisJob`** | `server/models/AnalysisJob.js` | Registo de trabalhos da fila assíncrona de processamento da IA com controlo de debounce. |
| **`RiskAssessment`** | `server/models/RiskAssessment.js` | Avaliação de risco desagregada por cada uma das 11 províncias de Moçambique. |

### 4.2. Autenticação e Permissões Baseadas em Funções (RBAC)
Protecção implementada através de tokens **JSON Web Token (JWT)** no middleware `server/middleware/auth.js`:

| Perfil de Utilizador | Função | Permissões no Sistema |
|---|---|---|
| **Administrador de Sistema** (`admin`) | `admin.demo` | Controlo total, gestão de infra-estrutura, auditoria e recarregamento de bases. |
| **Comandante Geral / Direcção** (`comandante`) | `comandante.demo` | Homologação de relatórios, envio de notificações e despacho de forças. |
| **Analista de Inteligência** (`analista`) | `analista.demo` | Inserção, edição e análise nos 4 módulos; execução de simulações de IA. |
| **Responsável Provincial** (`responsavel_provincial`) | `provincial.demo` | Validação de dados provinciais de recolha territorial. |
| **Operador Autorizado** (`operador`) | `operador.demo` | Inserção e actualização de registos operacionais de campo. |
| **Auditor de Conformidade** (`auditor`) | `auditor.demo` | Consulta e auditoria de conformidade legal e salvaguarda ética. |

*Palavra-passe predefinida de demonstração institucional:* `UTIP-Demo-2026!`

### 4.3. Base de Dados Resiliente e Conexão Híbrida
O ficheiro `server/config/db.js` gere a conectividade de forma adaptativa:
1. **Conexão Principal MongoDB Atlas:** Lê a variável `MONGODB_URI` no `.env`.
2. **Ambiente Local Autónomo:** Conecta à instância mongod local na porta standard `27017` com base de dados `utip_db`.
3. **Resiliência Zero-Crash:** Caso o servidor remoto esteja inacessível, a aplicação activa o modo de memória local sem interromper o serviço aos analistas.

### 4.4. Ingestão Automatizada dos Questionários Excel (.xlsx)
O serviço `server/services/excelIngestion.js` processa directamente os 4 ficheiros Excel de simulação:
- `UTIP_Modulo_1_Questionario_Simulado_Mocambique.xlsx`
- `UTIP_Modulo_2_Questionario_Simulado_Mocambique.xlsx`
- `UTIP_Modulo_3_Questionario_Simulado_Mocambique.xlsx`
- `UTIP_Modulo_4_Questionario_Simulado_Mocambique (1).xlsx`

O script mapeia 100% das linhas e colunas (cerca de 44 registos estruturados) correspondentes às 11 províncias de Moçambique, populando as colecções do MongoDB com integridade referencial.

---

## 5. Central de IA e Actualização Automática

### 5.1. Fila de Eventos com Agrupamento em Lote (*Debounce de 3s*)
Sempre que um analista ou operador cria, edita ou elimina um registo nos Módulos 1, 2 ou 3:
1. A rota intercepta o pedido e invoca `triggerDebouncedAnalysis({ module, action, recordId })`.
2. Um trabalho `AnalysisJob` é registado com estado `PENDENTE`.
3. O temporizador reinicia com uma janela de **3.000 ms** (3 segundos) para agrupar inserções em lote e evitar sobrecarga de processamento.
4. Ao término da janela, a função `runFullAIAnalysis()` consolida as informações e salva a nova versão em `AIAnalysis`.

### 5.2. Comunicação Bidireccional em Tempo Real (Socket.IO)
Assim que a análise é recalculada:
```javascript
io.emit('ai:update', {
  success: true,
  analysis,
  timestamp: new Date().toISOString()
})
```
Todos os navegadores conectados recebem instantaneamente a actualização dos KPIs, mapa de calor, directrizes operacionais e alertas, sem necessidade de recarregar a página (*F5*).

### 5.3. As 18 Secções Obrigatórias do Relatório Oficial de Apoio à Decisão
Estruturadas e geradas pelo serviço `server/services/reportGenerator.js`:
1. *Enquadramento Legal e Síntese Executiva Institucional*
2. *Metodologia Estatística e Fontes de Informação*
3. *Panorama Estratégico da Segurança Nacional em Moçambique*
4. *Análise Detalhada da Criminalidade Violenta*
5. *Tráfico Ilícito, Contrabando e Redes Transnacionais*
6. *Crimes Económicos, Financeiros e Corrupção*
7. *Segurança Cibernética, Infra-estruturas Críticas e Ataques Digitais*
8. *Cartografia e Georreferenciação do Risco Provincial (11 Províncias)*
9. *Avaliação da Capacidade de Resposta Operacional da PRM*
10. *Défices de Cobertura e Zonas de Vulnerabilidade Policial*
11. *Padrões Temporais, Cronologia de Incidentes e Sazonalidade*
12. *Análise Preditiva e Pontos Críticos de Maior Risco (Hotspots)*
13. *Cenários Prospectivos Policiais e Intervalos de Incerteza*
14. *Directrizes Tácticas de Emprego Operacional da Força*
15. *Medidas de Prevenção Criminal Proactiva e Policiamento Comunitário*
16. *Necessidades Logísticas, Meios de Mobilidade e Dotação de Pessoal*
17. *Conformidade Legal, Salvaguarda Ética e Governação de Dados*
18. *Conclusão, Parecer da UTIP e Homologação de Comando*

### 5.4. Exportação de Relatórios via API REST
- `GET /api/reports/:id/pdf`: Transfere o relatório formatado em PDF de alta resolução com cabeçalhos oficiais da República de Moçambique e paginação.
- `GET /api/reports/:id/excel`: Transfere o livro Excel em formato multi-folhas contendo o Resumo Executivo, as 18 Secções e a matriz de Risco Provincial.

---

## 6. Endpoints Principais da API RESTful

| Método | Rota | Autenticação / RBAC | Descrição |
|---|---|---|---|
| `POST` | `/api/auth/login` | Público | Autenticação com utilizador e palavra-passe; emite JWT. |
| `GET` | `/api/auth/me` | `protect` | Retorna o perfil do utilizador autenticado. |
| `GET` | `/api/auth/users` | `protect` | Lista todos os utilizadores e permissões RBAC. |
| `GET` | `/api/records/all` | `protect` | Dados consolidados dos 4 módulos (Estratégico, Criminal, Operacional, Digital). |
| `POST` | `/api/records/:module` | `protect` + RBAC | Criação de novo registo e gatilho assíncrono para a Central de IA. |
| `PUT` | `/api/records/:module/:id` | `protect` + RBAC | Actualização de registo existente e reavaliação de IA. |
| `DELETE` | `/api/records/:module/:id` | `protect` (`admin`, `comandante`) | Remoção com auditoria no `AuditLog`. |
| `GET` | `/api/ai/latest` | `protect` | Última avaliação consolidada da IA e cálculo do ICRP. |
| `POST` | `/api/ai/recalculate` | `protect` (`admin`, `comandante`, `analista`) | Solicitação manual de recálculo da inteligência integrada. |
| `POST` | `/api/ai/chat` | `protect` | Assistente Virtual da UTIP para consultas tácticas. |
| `GET` | `/api/reports` | `protect` | Listagem dos relatórios oficiais gerados. |
| `POST` | `/api/reports/generate` | `protect` + RBAC | Produção de novo relatório oficial de 18 secções. |
| `GET` | `/api/reports/:id/pdf` | `protect` | Download de relatório em formato PDF. |
| `GET` | `/api/reports/:id/excel` | `protect` | Download de relatório em formato XLSX. |
| `GET` | `/api/notifications` | `protect` | Alertas activos e notificações de segurança. |
| `GET` | `/api/audit` | `protect` (`admin`, `comandante`, `auditor`) | Trilha formal de auditoria e conformidade. |
| `POST` | `/api/ingest/reload` | `protect` (`admin`, `comandante`) | Recarregamento dos ficheiros Excel de Moçambique. |

---

## 7. Instruções de Inicialização e Verificação

### 7.1. Iniciar o Servidor Backend (MERN)
```powershell
# No directório raiz c:\Users\STARTAPP\Downloads\UTIP:
node server/server.js
```
O servidor inicializará na porta **5000** (`http://localhost:5000`) com WebSocket activo.

### 7.2. Iniciar o Frontend em Desenvolvimento
```powershell
npm run dev
```
O cliente Vite inicializará na porta **5173** (`http://localhost:5173`).

### 7.3. Credenciais de Teste Institucional
- **Administrador:** `admin.demo` / `UTIP-Demo-2026!`
- **Comandante Geral:** `comandante.demo` / `UTIP-Demo-2026!`
- **Analista de Informações:** `analista.demo` / `UTIP-Demo-2026!`
- **Responsável Provincial:** `provincial.demo` / `UTIP-Demo-2026!`

---

## 8. Homologação da Entrega

O Sistema Integrado de Inteligência Policial — UTIP cumpre com distinção todos os requisitos de segurança, escalabilidade, rigor estatístico e fidelidade institucional à República de Moçambique.

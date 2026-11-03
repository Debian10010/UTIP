# UTIP — Sistema Integrado de Inteligência Policial

> **República de Moçambique · Polícia da República de Moçambique**
> MAIS INFORMAÇÃO • MAIS PREVENÇÃO • MAIS SEGURANÇA

---

## Descrição

O **UTIP** (Unidade Técnica de Inteligência Policial) é um sistema web institucional de gestão, análise e visualização de informação de segurança pública desenvolvido para a República de Moçambique.

Este sistema opera inteiramente no lado do cliente (browser), sem backend, utilizando IndexedDB para persistência local de dados e dados simulados para demonstração.

---

## Funcionalidades

- **Autenticação demonstrativa** com perfis de Administrador e Analista
- **Dashboard Nacional** com indicadores consolidados, gráficos e mapa de Moçambique
- **Módulo 1 — Inteligência Estratégica**: Relatório infográfico de 9 secções, risco por província, cenários prospectivos
- **Módulo 2 — Inteligência Criminal**: Categorias criminais, tendências e indicadores operacionais
- **Módulo 3 — Inteligência Operacional e Territorial**: Mapa de operações, execução de actividades, cobertura territorial
- **Módulo 4 — Inteligência Digital, Dados e IA**: Incidentes digitais, qualidade dos dados, estado da IA (99,2% disponibilidade)
- **Relatórios Integrados**: Exportação em PDF, Excel (XLSX) e CSV com painel infográfico nacional
- **Mapa interactivo** das 11 províncias de Moçambique com níveis de risco

---

## Tecnologias Utilizadas

| Tecnologia | Versão | Propósito |
|---|---|---|
| React | 19 | Interface e componentes |
| Vite | 8 | Bundler e servidor de desenvolvimento |
| Tailwind CSS | 4 | Estilos utilitários |
| Recharts | - | Gráficos analíticos |
| idb / IndexedDB | - | Persistência local de dados |
| React Hook Form + Zod | - | Formulários e validação |
| jsPDF + jspdf-autotable | - | Exportação em PDF |
| XLSX | - | Exportação em Excel |
| Lucide React | - | Ícones institucionais |

---

## Instalação e Execução

```bash
# Clonar o repositório
git clone https://github.com/Debian10010/UTIP.git
cd UTIP/utip-react

# Instalar dependências
npm install --legacy-peer-deps

# Executar em modo de desenvolvimento
npm run dev

# Compilar para produção
npm run build
```

Abra `http://localhost:5173` no navegador.

---

## Credenciais de Demonstração

> ⚠️ **ATENÇÃO**: Estas credenciais são exclusivamente para demonstração local. Não representam contas reais.

| Perfil | Utilizador | Palavra-passe |
|---|---|---|
| Administrador | `admin.demo` | `UTIP-Demo-2026!` |
| Analista | `analista.demo` | `UTIP-Analise-2026!` |

---

## Deploy na Vercel

O ficheiro `vercel.json` já está configurado para SPA:

```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

Basta importar a pasta `utip-react` na plataforma [Vercel](https://vercel.com).

---

## Estrutura do Projecto

```
utip-react/
├── src/
│   ├── components/
│   │   ├── auth/         # LoginView
│   │   ├── common/       # MozambiqueMap, Badges, RecordModal
│   │   ├── dashboard/    # NationalDashboard
│   │   ├── layout/       # Navbar, Sidebar
│   │   ├── modules/      # Module1–4
│   │   └── reports/      # ReportsView
│   ├── hooks/
│   │   ├── useAuth.jsx   # Autenticação demonstrativa
│   │   └── useData.jsx   # Contexto IndexedDB
│   ├── services/
│   │   ├── db.js         # Wrapper IndexedDB
│   │   ├── demoData.js   # Dados simulados
│   │   └── exportService.js # PDF, XLSX, CSV
│   ├── constants.js
│   └── App.jsx
├── vercel.json
└── package.json
```

---

## Aviso Legal

> **DADOS SIMULADOS — NÃO REPRESENTAM ESTATÍSTICAS OFICIAIS**
>
> Este sistema é uma demonstração técnica. Os dados apresentados são fictícios e destinam-se exclusivamente a fins de prototipagem e validação de interface.

---

*UTIP · Unidade Técnica de Inteligência Policial · República de Moçambique*

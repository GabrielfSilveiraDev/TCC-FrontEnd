# Dashboard — Remuneração de Servidores Públicos

> **EN:** React + TypeScript dashboard from an undergraduate thesis (Information Systems, UFSC) for exploring the payroll of staff at 7 Brazilian State Courts of Accounts (ES, MG, PR, RJ, RS, SC, SP). It consumes the FastAPI backend in [GabrielfSilveiraDev/TCC](https://github.com/GabrielfSilveiraDev/TCC). Live site: <https://tcc-remuneracao-tce.onrender.com>.

> TCC — Sistemas de Informação | UFSC

Dashboard analítico para comparar remunerações de servidores dos Tribunais de Contas Estaduais (TCEs) de 7 estados — ES, MG, PR, RJ, RS, SC e SP — por estado, cargo e pessoa.

**Site publicado:** <https://tcc-remuneracao-tce.onrender.com> (plano gratuito do Render: depois de 15 minutos sem
acesso, a primeira abertura leva cerca de um minuto).

## Contexto no TCC

Este repositório é a última etapa (visualização) do pipeline do TCC:

```text
web scraping (Python) → normalização → data warehouse → API REST (FastAPI) → dashboard (este repositório)
```

| Repositório | Conteúdo |
|---|---|
| [GabrielfSilveiraDev/TCC](https://github.com/GabrielfSilveiraDev/TCC) | Coletores, normalização, carga no SQL Server, API FastAPI, exportação para DuckDB e a imagem do site (`Dockerfile`, `render.yaml`) |
| GabrielfSilveiraDev/TCC-FrontEnd (este) | Só o painel React. Sem a API, as páginas não carregam dados |

O site público é uma imagem só, montada pelo `Dockerfile` do backend: ela baixa este repositório no build, no commit
fixado em `ARG PAINEL_REF`, gera o `dist/` com `VITE_API_URL=/api` e o serve na mesma origem da API. Um merge no
`main` daqui não muda o site sozinho: para publicá-lo, troque `PAINEL_REF` no `Dockerfile` do backend pelo commit novo
e faça o push do backend. O commit fixo também impede que o cache de build do Render reaproveite um painel antigo.

A versão que corresponde à monografia final é a tag `versao-final-tcc2`.

## Stack

| Camada | Tecnologia |
|---|---|
| Framework | React 18 + Vite 6 |
| Linguagem | TypeScript |
| Estilos | Tailwind CSS v3 |
| Componentes UI | Shadcn/UI (Radix UI) |
| Tabelas | TanStack Table v8 |
| Gráficos | Recharts |
| Roteamento | React Router v6 |
| Cliente HTTP | Axios |
| Backend (consumido) | FastAPI (Python), no repositório [TCC](https://github.com/GabrielfSilveiraDev/TCC) |

## Páginas

| Rota | Página | Conteúdo |
|---|---|---|
| `/overview` | Visão Geral | KPIs gerais, remuneração média por estado e evolução das médias desde 2020 |
| `/servidores` | Servidores | Tabela paginada com filtros (inclusive por cargo padronizado e grupo) e ordenação |
| `/servidores/:id` | Detalhe do servidor | Remuneração por competência e histórico mensal |
| `/estados` | Por Estado | Comparativo e ranking das médias por estado |
| `/estados/:sigla` | Detalhe do estado | KPIs, top 10 cargos e servidores do estado |
| `/cargos` | Por Cargo | Remuneração média por cargo |
| `/cargos/:cargo` | Detalhe do cargo | KPIs, distribuição por estado e servidores do cargo |
| `/cargos-padronizados` | Cargo entre TCEs | Um cargo padronizado comparado entre os tribunais (média e mediana) |
| `/comparativo` | Comparativo | Comparação de estados ou cargos selecionados por métrica |

A rota `/` redireciona para `/overview`.

## Estrutura de Pastas

```
src/
├── components/
│   ├── ui/               # Primitivos Shadcn/UI (Button, Card, Table…)
│   ├── layout/           # AppShell, Sidebar, Topbar, KpiCard
│   ├── tables/           # DataTable genérico + SortableHeader
│   └── charts/           # SalaryBarChart, SalaryLineChart, SalaryPieChart, SalaryRadarChart
├── features/
│   ├── servidores/           # columns.tsx + ServidoresFilters.tsx
│   └── cargos-padronizados/  # CargoPadronizadoCombobox.tsx
├── hooks/                # Hooks de dados (useServidores, useEstados, useCargosPadronizados…) + useDebounce
├── lib/                  # utils.ts (cn, formatCurrency…), constants.ts (estados, API_BASE_URL)
├── pages/                # Overview, Servidores, Estados, Cargos, CargosPadronizados, Comparativo + detalhes
├── services/             # apiClient.ts e um serviço por recurso (servidor, estado, cargo, cargoPadronizado, overview)
└── types/                # Interfaces TypeScript (Servidor, ResumoEstado…)
```

## Executar em Desenvolvimento

Pré-requisito: Node.js 22 (a versão da imagem do site; o build também passa no Node 24).

```bash
# Instalar dependências (exatamente as do package-lock.json)
npm ci

# Iniciar dev server (porta 5173, proxy /api → localhost:8000)
npm run dev

# Build de produção (checagem de tipos + bundle em dist/)
npm run build
```

O proxy do Vite remove o prefixo `/api`: `GET /api/servidores` é repassado para `http://localhost:8000/servidores`.
Sem a API rodando nessa porta, as páginas não conseguem carregar os dados. Há dois jeitos de subir a API, ambos
descritos no README do [backend](https://github.com/GabrielfSilveiraDev/TCC):

- **sobre o arquivo DuckDB publicado** (não precisa de banco): baixar `remuneracao_painel.duckdb` da release
  `dados-2026-12-01` do backend e rodar `uvicorn api.main:app --port 8000` com `DB_BACKEND=duckdb`;
- **sobre o SQL Server** carregado pelo pipeline: `uvicorn api.main:app --port 8000` com o `.env` do backend.

Para ver o painel como no site, numa porta só, gere o `dist/` e aponte a variável `PAINEL_DIR` do backend para ele
(`uvicorn api.site:app`); nesse caso o build usa `VITE_API_URL=/api`, o padrão.

## Variáveis de Ambiente

Copie `.env.example` para `.env` e ajuste conforme necessário:

```bash
cp .env.example .env
```

| Variável | Padrão | Descrição |
|---|---|---|
| `VITE_API_URL` | `/api` | URL base da API FastAPI, sem barra final (em produção, informe a URL completa) |

## Endpoints esperados na API

Rotas relativas a `VITE_API_URL`:

| Método | Rota | Descrição |
|---|---|---|
| GET | `/servidores` | Lista paginada com filtros (nome, cargo, cargo padronizado, grupo, estado, competencia) e ordenação (sort_by, sort_order) |
| GET | `/servidores/{id}` | Detalhe de um servidor |
| GET | `/servidores/{estado}/{matricula}/historico` | Histórico mensal de um servidor |
| GET | `/estados/resumo` | Resumo agregado por UF |
| GET | `/estados/{sigla}/resumo` | Resumo de um estado |
| GET | `/estados/{sigla}/cargos/resumo` | Resumo por cargo dentro de um estado |
| GET | `/cargos` | Lista de cargos (usada no filtro de servidores) |
| GET | `/cargos/resumo` | Resumo agregado por cargo |
| GET | `/cargos/{cargo}/resumo` | Resumo de um cargo |
| GET | `/cargos/{cargo}/estados/resumo` | Distribuição de um cargo por estado |
| GET | `/cargos/padronizados` | Lista dos cargos padronizados, com o grupo |
| GET | `/cargos/padronizados/resumo` | Resumo por cargo padronizado |
| GET | `/cargos/padronizados/{cargo}/estados/resumo` | Um cargo padronizado comparado entre os tribunais |
| GET | `/overview/kpis` | KPIs da Visão Geral (parâmetro opcional `competencia`) |
| GET | `/overview/historico` | Série histórica das médias (`inicio`, padrão `2020-01`; `fim` opcional) |

A documentação interativa das rotas fica em `/docs` na API local e em
<https://tcc-remuneracao-tce.onrender.com/api/docs> no site.

### Parâmetros de paginação

```text
GET /servidores?page=1&page_size=25&nome=joao&estado=SC&sort_by=remuneracao_bruta&sort_order=desc
```

### Formato da resposta paginada

Valores ilustrativos:

```json
{
  "items": [...],
  "total": 1250,
  "page": 1,
  "page_size": 25,
  "total_pages": 50
}
```

## Licença

Código sob a licença MIT (arquivo [`LICENSE`](LICENSE)), © 2026 Gabriel Fornaza da Silveira.
